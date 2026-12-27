/*
 * Carries a drawing from the page being left to its place on the next one: the clock tower on its
 * poster becomes the one on its banner. Only the drawing moves; its card and the rest of the page
 * just fade. A copy does the flying, above both pages, and only its `transform` and `opacity`
 * change: that is what keeps it smooth on a phone.
 *
 * Mark both ends with `data-hero="<same name>"` and the picture inside with `data-hero-art`. Add
 * `data-hero-main` to the end that fills its page, which is the one that flies when going back.
 *
 * The button at the top of each page (`data-pill`) stays through the change as well: "All games"
 * shrinks into "Back" and grows out of it again.
 *
 * Logging in or out carries the site's name (`data-brand`) between the login page and the header.
 */

const TIME = 380;
const BRAND_TIME = 560;
const EASE = "cubic-bezier(0.3, 0.9, 0.25, 1)";

type Picture = HTMLElement | SVGElement;
type Copy = { copy: Picture; at: DOMRect };
type Pill = { old: Copy; copies: Picture[]; hidden: HTMLElement[]; landing: boolean };
type Brand = {
  from: HTMLElement;
  old: Copy;
  hidden: HTMLElement[];
  copies: Picture[];
  landing: boolean;
};
type Flight = { name: string; old: Copy; copies: Picture[]; hidden?: Picture; landing: boolean };

let layer: HTMLElement | null = null;
let hero: HTMLElement | null | undefined;
let flight: Flight | undefined;
let pill: Pill | undefined;
let brand: Brand | undefined;

export const setFlightLayer = (element: HTMLElement | null) => {
  layer = element;
};

const pictureIn = (hero?: Element | null) => hero?.querySelector<Picture>("[data-hero-art]");
const onScreen = ({ top, bottom, width }: DOMRect) =>
  width > 0 && bottom > 0 && top < window.innerHeight;

/**
 * Where something on the arriving page will be once that page has finished sliding in. The slide is
 * switched off to measure, never worked out: phones disagree on how far along it is before the
 * first frame. Switching it back on starts it again, so never do this to a page already on screen.
 */
function restingPlace(original: Picture) {
  const page = original.closest<HTMLElement>("[data-page]");
  if (page) page.style.animation = "none";
  const at = original.getBoundingClientRect();
  page?.style.removeProperty("animation");
  return at;
}

/** Puts a copy exactly over `original`, which is at `at`. */
function copyOf(original: Picture, at = original.getBoundingClientRect()): Copy {
  const copy = original.cloneNode(true) as Picture;
  Object.assign(copy.style, {
    position: "absolute",
    inset: "auto",
    margin: "0",
    left: `${at.left}px`,
    top: `${at.top}px`,
    width: `${at.width}px`,
    height: `${at.height}px`,
    maxWidth: "none",
    transformOrigin: "0 0",
    visibility: "visible",
  });
  layer?.append(copy);
  return { copy, at };
}

/** The transform that puts something at `at` over the middle of `over`, keeping its shape. */
function onto(over: DOMRect, at: DOMRect) {
  const scale = over.width / at.width;
  const x = over.left - at.left;
  const y = over.top + (over.height - at.height * scale) / 2 - at.top;
  return `translate(${x}px, ${y}px) scale(${scale})`;
}

const move = ({ copy }: Copy, transform: [string, string], duration = TIME) =>
  copy.animate({ transform }, { duration, easing: EASE, fill: "both" });
const fade = ({ copy }: Copy, opacity: [number, number], duration: number) =>
  copy.animate({ opacity }, { duration, easing: "ease-out", fill: "both" });

/** Notes what was tapped. */
export function chooseHero(link: HTMLElement, back: boolean) {
  clearFlight();
  hero = back
    ? document.querySelector<HTMLElement>("[data-hero-main]")
    : link.closest<HTMLElement>("[data-hero]");
}

/** Called as the old page starts to dim. The copy stays bright above it. */
export function liftOff(withBrand = false) {
  if (!layer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const name = withBrand && document.querySelector<HTMLElement>("[data-brand]");
  if (name) {
    const old = copyOf(name);
    // So that looking for its next place never finds the copy.
    old.copy.removeAttribute("data-brand");
    brand = { from: name, old, copies: [old.copy], hidden: [name], landing: false };
    name.style.visibility = "hidden";
    // Its place is in the header, so for once the copies have to pass above that.
    layer.style.zIndex = "40";
  }
  const button = document.querySelector<HTMLElement>("[data-page] [data-pill]");
  if (button) {
    const old = copyOf(button);
    pill = { old, copies: [old.copy], hidden: [button], landing: false };
    button.style.visibility = "hidden";
  }
  const picture = pictureIn(hero);
  if (!hero?.isConnected || !picture) return;
  if (!onScreen(picture.getBoundingClientRect())) return;
  const old = copyOf(picture);
  flight = { name: hero.dataset.hero ?? "", old, copies: [old.copy], landing: false };
}

export const inFlight = () => flight !== undefined;

/** Called once the new page is in place, before it is drawn. */
export function land(back: boolean) {
  landBrand();
  landPill(back);
  landDrawing();
}

function landBrand() {
  if (!brand || brand.landing) return;
  const mine = brand;
  const target = document.querySelector<HTMLElement>("[data-brand]");
  // Still on a login page, so the name never left.
  if (!target || target === mine.from) return clearBrand();
  mine.landing = true;
  const next = copyOf(target);
  mine.copies.push(next.copy);
  target.style.visibility = "hidden";
  mine.hidden.push(target);
  mine.old.copy.remove();
  const done = () => {
    if (brand === mine) clearBrand();
  };
  move(next, [onto(mine.old.at, next.at), "none"], BRAND_TIME).finished.then(done, done);
}

/** One button changes size, colour and place while its old words roll away and the new roll in. */
function landPill(back: boolean) {
  if (!pill || pill.landing) return;
  const mine = pill;
  const { copy, at } = mine.old;
  mine.landing = true;
  const done = () => {
    if (pill === mine) clearPill();
  };
  const target = document.querySelector<HTMLElement>("[data-page] [data-pill]");
  if (!target) {
    fade(mine.old, [1, 0], 150).finished.then(done, done);
    return;
  }
  const next = copyOf(target, restingPlace(target));
  mine.copies.push(next.copy);
  target.style.visibility = "hidden";
  mine.hidden.push(target);

  const roll = back ? -12 : 12;
  const words = (from: Element, opacity: number[], y: [number, number]) => {
    const text = document.createElement("span");
    text.textContent = from.textContent;
    text.style.gridArea = "1 / 1";
    text.animate(
      { opacity, transform: y.map((px) => `translateY(${px}px)`) },
      { duration: TIME, easing: EASE, fill: "both" },
    );
    return text;
  };
  const same = copy.textContent === next.copy.textContent;
  const box = next.copy;
  Object.assign(box.style, {
    display: "inline-grid",
    alignContent: "center",
    justifyContent: "start",
    overflow: "hidden",
    whiteSpace: "nowrap",
  });
  const colour = (element: Element) => getComputedStyle(element).backgroundColor;
  const arriving = box.animate(
    {
      transform: [`translate(${at.left - next.at.left}px, ${at.top - next.at.top}px)`, "none"],
      width: [`${at.width}px`, `${next.at.width}px`],
      backgroundColor: [colour(copy), colour(box)],
    },
    { duration: TIME, easing: EASE, fill: "both" },
  );
  if (!same) {
    box.replaceChildren(words(copy, [1, 0, 0], [0, -roll]), words(target, [0, 0.4, 1], [roll, 0]));
  }
  copy.remove();
  arriving.finished.then(done, done);
}

function landDrawing() {
  if (!flight || flight.landing) return;
  const mine = flight;
  const { old } = mine;
  mine.landing = true;
  const done = () => {
    if (flight === mine) clearDrawing();
  };
  const target = pictureIn(
    document.querySelector(`[data-page] [data-hero="${CSS.escape(mine.name)}"]`),
  );
  if (!target || !onScreen(target.getBoundingClientRect())) {
    fade(old, [1, 0], 150).finished.then(done, done);
    return;
  }
  const next = copyOf(target, restingPlace(target));
  mine.copies.push(next.copy);
  target.style.visibility = "hidden";
  mine.hidden = target;
  // The copy that is already the right size for its new place, so it ends up sharp.
  const arriving = move(next, [onto(old.at, next.at), "none"]);
  if (target instanceof SVGElement) {
    old.copy.remove();
  } else {
    // Two different pictures of one fighter: they travel together while one turns into the other.
    move(old, ["none", onto(next.at, old.at)]);
    fade(old, [1, 0], 200);
    fade(next, [0, 1], 200);
  }
  arriving.finished.then(done, done);
}

/** Shows the real thing and drops the copies. Leaves a landing alone unless `force` is set. */
export function clearFlight(force = true) {
  if (force || !flight?.landing) clearDrawing();
  if (force || !pill?.landing) clearPill();
  if (force || !brand?.landing) clearBrand();
}

function clearBrand() {
  brand?.hidden.forEach((name) => name.style.removeProperty("visibility"));
  brand?.copies.forEach((copy) => copy.remove());
  brand = undefined;
  layer?.style.removeProperty("z-index");
}

function clearDrawing() {
  flight?.hidden?.style.removeProperty("visibility");
  flight?.copies.forEach((copy) => copy.remove());
  flight = undefined;
  hero = undefined;
}

function clearPill() {
  pill?.hidden.forEach((button) => button.style.removeProperty("visibility"));
  pill?.copies.forEach((copy) => copy.remove());
  pill = undefined;
}
