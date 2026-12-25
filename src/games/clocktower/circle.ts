/** The space one seat takes, in pixels. */
export const SEAT = { width: 76, height: 84 };
const GAP = 4;
const MIN_HEIGHT = 330;

/** The narrowest circle we draw: a 320px phone less its gutters. */
export const NARROWEST = 288;

type Point = { x: number; y: number };
const STEPS = 720;

/** Clockwise from the top, as fractions of the way from the centre to the edge. */
function ellipse(): Point[] {
  return Array.from({ length: STEPS + 1 }, (_, i) => {
    const angle = (i / STEPS) * Math.PI * 2;
    return { x: Math.sin(angle), y: -Math.cos(angle) };
  });
}

/**
 * Places seats round an oval that grows taller as people join. Distance is
 * measured in seat sizes along the larger axis, because seats are boxes: two
 * of them clear each other once they are a full seat apart either way.
 */
export function seatLayout(count: number): { height: number; seats: Point[] } {
  const points = ellipse();
  const rx = (NARROWEST - SEAT.width) / 2;
  for (let height = MIN_HEIGHT; ; height += 10) {
    const ry = (height - SEAT.height) / 2;
    const lengths = [0];
    for (let i = 1; i < points.length; i++) {
      const dx = (Math.abs(points[i].x - points[i - 1].x) * rx) / (SEAT.width + GAP);
      const dy = (Math.abs(points[i].y - points[i - 1].y) * ry) / (SEAT.height + GAP);
      lengths.push(lengths[i - 1] + Math.max(dx, dy));
    }
    const total = lengths[STEPS];
    const seats = Array.from({ length: count }, (_, i) => {
      const point = points[lengths.findIndex((length) => length >= (total * i) / count)];
      // Rounded so the server and browser print identical markup.
      return { x: Number(point.x.toFixed(4)), y: Number(point.y.toFixed(4)) };
    });
    if (count > 40 || !overlaps(seats, rx, ry)) return { height, seats };
  }
}

export function overlaps(seats: Point[], rx: number, ry: number) {
  return seats.some((a, i) =>
    seats
      .slice(i + 1)
      .some(
        (b) =>
          Math.abs(a.x - b.x) * rx < SEAT.width && Math.abs(a.y - b.y) * ry < SEAT.height,
      ),
  );
}
