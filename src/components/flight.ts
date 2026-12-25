/*
 * Carries a picture from the page being left to its place on the next one, so a game's poster
 * becomes its banner. Copies do the flying: cards behind both pages, so titles stay readable on
 * them, and drawings in front, so nothing covers them on the way. Only their `transform` and `opacity` change: that is what keeps it smooth on a phone.
 *
 * Mark both ends with `data-hero="<same name>"`. Inside, `data-hero-art` is the picture and
 * `data-hero-box` the plain card behind it. Add `data-hero-main` to the end that fills its page,
 * which is the one that flies when going back.
 */

const TIME = 380;
const EASE = "cubic-bezier(0.3, 0.9, 0.25, 1)";

type Part = { copy: HTMLElement | SVGElement; from: DOMRect; radius: string };
type Flight = { name: string; box?: Part; art?: Part; hidden: HTMLElement[]; landing: boolean };

let layer: HTMLElement | null = null;
let front: HTMLElement | null = null;
let hero: HTMLElement | null | undefined;
let flight: Flight | undefined;

export const setFlightLayer = (element: HTMLElement | null) => {
  layer = element;
};
export const setFrontLayer = (element: HTMLElement | null) => {
  front = element;
};

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const find = (hero: Element, part: "box" | "art") =>
  hero.querySelector<HTMLElement>(`[data-hero-${part}]`);
const onScreen = ({ top, bottom, width }: DOMRect) =>
  width > 0 && bottom > 0 && top < window.innerHeight;

/** Puts a copy exactly over `original`. */
function copyOf(original: HTMLElement): Part {
  const copy = original.cloneNode(true) as HTMLElement;
  const from = original.getBoundingClientRect();
  const radius = getComputedStyle(original).borderRadius;
  Object.assign(copy.style, {
    position: "absolute",
    inset: "auto",
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    maxWidth: "none",
    borderRadius: radius,
    transformOrigin: "0 0",
    visibility: "visible",
  });
  // A card cuts off what sticks out of its top, such as the controller's cable. So must the copy.
  const card = original.closest("[data-hero]")?.getBoundingClientRect();
  if (card && original instanceof SVGElement)
    copy.style.clipPath = `inset(${card.top - from.top}px -100px -100px)`;
  (original instanceof SVGElement ? front : layer)?.append(copy);
  return { copy, from, radius };
}

/** Starts at `from` and ends in place. Pictures keep their shape; the card behind may stretch. */
function fly({ copy, from: to }: Part, from: DOMRect, keepShape: boolean) {
  const x = from.width / to.width;
  const y = keepShape ? x : from.height / to.height;
  const left = from.left + (from.width - to.width * x) / 2 - to.left;
  const top = from.top + (from.height - to.height * y) / 2 - to.top;
  return copy.animate(
    { transform: [`translate(${left}px, ${top}px) scale(${x}, ${y})`, "none"] },
    { duration: TIME, easing: EASE, fill: "both" },
  );
}

const fade = ({ copy }: Part, opacity: [number, number], duration: number) =>
  copy.animate({ opacity }, { duration, easing: "ease-out", fill: "both" });

/** Notes what was tapped. */
export function chooseHero(link: HTMLElement, back: boolean) {
  clearFlight();
  hero = back
    ? document.querySelector<HTMLElement>("[data-hero-main]")
    : link.closest<HTMLElement>("[data-hero]");
}

/** Called as the old page starts to dim. The copies stay bright behind it. */
export function liftOff() {
  if (!hero?.isConnected || !layer || still()) return;
  const [box, art] = [find(hero, "box"), find(hero, "art")];
  if (!onScreen((box ?? art ?? hero).getBoundingClientRect())) return;
  flight = {
    name: hero.dataset.hero ?? "",
    box: box ? copyOf(box) : undefined,
    art: art ? copyOf(art) : undefined,
    hidden: [],
    landing: false,
  };
}

export const inFlight = () => flight !== undefined;

/** Called once the new page is in place, before it is drawn. */
export function land() {
  if (!flight || flight.landing) return;
  const mine = flight;
  const target = document.querySelector<HTMLElement>(
    `[data-page] [data-hero="${CSS.escape(mine.name)}"]`,
  );
  const [box, art] = target ? [find(target, "box"), find(target, "art")] : [];
  const { box: oldBox, art: oldArt } = mine;
  const from = (oldBox ?? oldArt)?.from;
  const end = box ?? art;
  mine.landing = true;
  if (!from || !end || !onScreen(end.getBoundingClientRect())) {
    for (const part of [oldBox, oldArt]) if (part) fade(part, [1, 0], 150);
    setTimeout(() => flight === mine && clearFlight(), 150);
    return;
  }

  const moves: Animation[] = [];
  // The card: the new page's if it has one, else the old one shrinks away into the picture.
  const card = copyOf(box ?? end);
  if (!box && oldBox) {
    card.copy.replaceWith(oldBox.copy);
    const { left, top, width, height } = card.from;
    Object.assign(oldBox.copy.style, {
      left: `${left}px`,
      top: `${top}px`,
      width: `${width}px`,
      height: `${height}px`,
    });
    card.copy = oldBox.copy;
    front?.append(card.copy);
    moves.push(fade(card, [1, 0], TIME));
  } else oldBox?.copy.remove();
  if (box || oldBox) {
    moves.push(fly(card, from, false));
    card.copy.animate(
      { borderRadius: [(oldBox ?? oldArt)!.radius, card.radius] },
      { duration: TIME, easing: EASE },
    );
  } else card.copy.remove();

  if (art) {
    const next = copyOf(art);
    const drawing = art instanceof SVGElement;
    // Nothing is written on a picture without a card, so it can fly in front too.
    if (!box) front?.append(next.copy);
    if (drawing && oldArt?.copy instanceof SVGElement) {
      // The same drawing on both pages: it simply travels.
      oldArt.copy.remove();
      moves.push(fly(next, oldArt.from, true));
    } else {
      if (oldArt) {
        if (!(oldArt.copy instanceof SVGElement)) (box ? layer : front)?.append(oldArt.copy);
        fade(oldArt, [1, 0], 160);
      }
      moves.push(fade(next, [0, 1], 240));
      if (!drawing) moves.push(fly(next, from, true));
    }
  }

  for (const part of [box, art]) {
    if (!part) continue;
    part.style.visibility = "hidden";
    mine.hidden.push(part);
  }
  Promise.allSettled(moves.map((move) => move.finished)).then(() => {
    if (flight === mine) clearFlight();
  });
}

/** Shows the real thing and drops the copies. Does nothing mid-landing unless `force` is set. */
export function clearFlight(force = true) {
  if (!force && flight?.landing) return;
  flight?.hidden.forEach((part) => part.style.removeProperty("visibility"));
  flight = undefined;
  hero = undefined;
  layer?.replaceChildren();
  front?.replaceChildren();
}
