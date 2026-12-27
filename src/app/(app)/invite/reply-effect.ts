import type { Answer } from "@/lib/nights";
import { still } from "./pop";

type Draw = (pen: CanvasRenderingContext2D, seconds: number, width: number, height: number) => void;

const between = (low: number, high: number) => low + Math.random() * (high - low);
const many = <T>(count: number, make: (index: number) => T) =>
  Array.from({ length: count }, (_, i) => make(i));

const PAPER = ["#f7b267", "#9fd0ff", "#ef4a5b", "#3fbf7f", "#ffd35c", "#8a63e8", "#ffffff"];

/** Coming: confetti fired from both bottom corners, which then flutters down. */
function confetti(): Draw {
  const DRAG = 2.2;
  const FALL = 0.36;
  const pieces = many(150, (i) => ({
    left: i % 2 === 0,
    delay: between(0, 0.18),
    // How far the shot carries, in screens.
    across: between(0.05, 0.95),
    up: between(0.55, 1.25),
    size: between(7, 13),
    round: i % 5 === 0,
    colour: PAPER[i % PAPER.length],
    turn: between(-5, 5),
    flip: between(5, 11),
    sway: between(0, 6),
  }));
  return (pen, seconds, width, height) => {
    for (const one of pieces) {
      const t = seconds - one.delay;
      if (t < 0) continue;
      const shot = 1 - Math.exp(-DRAG * t);
      const across = one.across * width * shot + Math.sin(t * 3 + one.sway) * 10 * shot;
      const x = one.left ? across : width - across;
      const y = height * (1.02 - one.up * shot + FALL * (t - shot / DRAG));
      pen.save();
      pen.translate(x, y);
      pen.rotate(one.turn * t);
      pen.scale(1, Math.cos(one.flip * t));
      pen.fillStyle = one.colour;
      if (one.round) {
        pen.beginPath();
        pen.arc(0, 0, one.size / 2, 0, Math.PI * 2);
        pen.fill();
      } else pen.fillRect(-one.size / 2, -one.size / 3, one.size, one.size / 1.5);
      pen.restore();
    }
  };
}

/** Maybe: question marks that float up, swaying as if they cannot decide. */
function questions(): Draw {
  const font = getComputedStyle(document.body).fontFamily;
  const COLOURS = ["#9fd0ff", "#ffffff", "#7f8cff"];
  const marks = many(26, (i) => ({
    // Spread evenly, so no part of the screen is left empty.
    x: (i * 0.618) % 1,
    delay: between(0, 0.9),
    speed: between(0.55, 0.95),
    size: between(28, 92),
    sway: between(0, 6),
    colour: COLOURS[i % COLOURS.length],
  }));
  return (pen, seconds, width, height) => {
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    for (const one of marks) {
      const t = seconds - one.delay;
      if (t < 0) continue;
      const lean = Math.sin(t * 3.4 + one.sway);
      pen.save();
      pen.translate(one.x * width + lean * 22, height + one.size - t * one.speed * height);
      pen.rotate(lean * 0.35);
      pen.font = `800 ${one.size}px ${font}`;
      pen.fillStyle = one.colour;
      pen.fillText("?", 0, 0);
      pen.restore();
    }
  };
}

/** Can't: the screen dims and it rains. */
function rain(): Draw {
  const drops = many(130, () => ({
    x: between(-0.05, 1.2),
    delay: between(0, 1.7),
    speed: between(1.3, 2.1),
    length: between(16, 40),
    thick: between(1.5, 3),
    alpha: between(0.35, 0.9),
  }));
  return (pen, seconds, width, height) => {
    const whole = pen.globalAlpha;
    pen.globalAlpha = whole * 0.5 * Math.min(1, seconds / 0.3);
    pen.fillStyle = "#050a14";
    pen.fillRect(0, 0, width, height);
    pen.strokeStyle = "#8fb8e8";
    pen.lineCap = "round";
    for (const one of drops) {
      const y = (seconds - one.delay) * one.speed * height - one.length;
      if (seconds < one.delay || y > height) continue;
      const x = one.x * width - y * 0.12;
      pen.globalAlpha = whole * one.alpha;
      pen.lineWidth = one.thick;
      pen.beginPath();
      pen.moveTo(x, y);
      pen.lineTo(x - one.length * 0.12, y + one.length);
      pen.stroke();
    }
  };
}

const EFFECTS: Record<Answer, { make: () => Draw; seconds: number }> = {
  yes: { make: confetti, seconds: 3.2 },
  maybe: { make: questions, seconds: 2.6 },
  no: { make: rain, seconds: 2.3 },
};
const FADE = 0.5;

let stop = () => {};
/** Clears the screen, for when the page is left. */
export const stopReplyEffect = () => stop();

/** Fills the screen for a moment. Taps go through it, and a new answer replaces the old effect. */
export function playReplyEffect(answer: Answer) {
  stop();
  if (still()) return;
  const canvas = document.createElement("canvas");
  const pen = canvas.getContext("2d");
  if (!pen) return;
  const { make, seconds: length } = EFFECTS[answer];
  const width = window.innerWidth;
  const height = window.innerHeight;
  const sharp = Math.min(window.devicePixelRatio, 2);
  canvas.width = width * sharp;
  canvas.height = height * sharp;
  canvas.ariaHidden = "true";
  canvas.dataset.replyEffect = answer;
  canvas.style.cssText = `position:fixed;top:0;left:0;width:${width}px;height:${height}px;pointer-events:none;z-index:100`;
  document.body.append(canvas);

  const draw = make();
  let frame = 0;
  let from: number | undefined;
  stop = () => {
    cancelAnimationFrame(frame);
    canvas.remove();
    stop = () => {};
  };
  const step = (now: number) => {
    from ??= now;
    const seconds = (now - from) / 1000;
    if (seconds >= length) return stop();
    pen.setTransform(sharp, 0, 0, sharp, 0, 0);
    pen.clearRect(0, 0, width, height);
    pen.globalAlpha = Math.min(1, (length - seconds) / FADE);
    draw(pen, seconds, width, height);
    frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
}
