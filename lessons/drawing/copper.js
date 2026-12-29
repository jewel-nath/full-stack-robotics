// The copper of a circuit board as shapes in mm, without any drawing: what touches what, how far two are apart, and which way a net runs.
// A shape is { net, side, kind, points, r }: all that lies within r of the hull of its points. One point is a disc, two are a track, four a pad with round corners.
// `side` is "top", "bottom" or "both", `kind` is "pad", "track" or "via", and `hole` is the diameter of what is drilled through it. x goes to the right, y down, seen from above.

const TURNS = { 0: (x, y) => [x, y], 90: (x, y) => [-y, x], 180: (x, y) => [-x, -y], 270: (x, y) => [y, -x] }; // clockwise
const place = ([x, y], [dx, dy], turn = 0) => {
  const [across, down] = TURNS[turn](dx, dy);
  return [x + across, y + down];
};
const ROUND = 0.25; // mm at most, and a quarter of the shorter side: the corners of KiCad's pads

/** A pad on the surface, `wide` × `high` mm, at `from` seen from the middle of its part, which is turned clockwise by so many degrees. */
export function flatPad(net, at, turn, [dx, dy], [wide, high], side = "top") {
  const r = Math.min(ROUND, Math.min(wide, high) / 4);
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => place(at, [dx + a * (wide / 2 - r), dy + b * (high / 2 - r)], turn));
  return { net, side, kind: "pad", points: corners, r, middle: place(at, [dx, dy], turn) };
}
/** A round pad with a hole for a leg, or a via: on both sides, and joined through its hole. */
export const ring = (net, kind, middle, wide, hole) => ({ net, side: "both", kind, points: [middle], r: wide / 2, hole, middle });
/** A track that goes through these places, as one shape for each straight piece. */
export const track = (net, side, wide, ...places) => places.slice(1).map((to, n) => ({ net, side, kind: "track", points: [places[n], to], r: wide / 2 }));
export const legs = place;
/** mm: how wide a piece of a track is, and how long, from the middle of one round end to the middle of the other. */
export const widthOf = ({ r }) => 2 * r;
export const lengthOf = ({ points: [[a, b], [c, d]] }) => Math.hypot(c - a, d - b);

const toLine = ([px, py], [ax, ay], [bx, by]) => {
  const [dx, dy] = [bx - ax, by - ay];
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
};
const sides = (points) => (points.length === 1 ? [[points[0], points[0]]] : points.length === 2 ? [points] : points.map((one, n) => [one, points[(n + 1) % points.length]]));
const cross = ([a, b], [c, d], [e, f]) => (c - a) * (f - b) - (d - b) * (e - a);
const cut = ([a, b], [c, d]) => cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0;
const within = (point, points) => points.length > 2 && new Set(sides(points).map(([a, b]) => cross(a, b, point) > 0)).size === 1;

/** mm of nothing between two shapes, as seen from above. 0 or less: they touch. */
export function apart(one, other) {
  if (within(one.points[0], other.points) || within(other.points[0], one.points)) return -one.r - other.r;
  let near = Infinity;
  for (const a of sides(one.points)) for (const b of sides(other.points)) {
    if (cut(a, b)) return -one.r - other.r;
    near = Math.min(near, toLine(a[0], ...b), toLine(a[1], ...b), toLine(b[0], ...a), toLine(b[1], ...a));
  }
  return near - one.r - other.r;
}
export const meet = (one, other) => one.side === "both" || other.side === "both" || one.side === other.side;

/** Whether a shape lies in a gap of the pour, with so many mm of nothing round it. */
export const cleared = (shape, gap, room) => shape.points.every((one) => Math.min(...sides(gap.points).map((line) => toLine(one, ...line))) + shape.r + room <= gap.r + 1e-9);

/** The groups of shapes that touch each other, on one side or through their holes. A pour joins all of its net that reach its side. */
export function groups(shapes, pour) {
  const left = new Set(shapes);
  const found = [];
  const poured = (one) => pour && one.net === pour.net && one.side !== "top";
  while (left.size) {
    const [first] = left;
    left.delete(first);
    const group = [first];
    for (const one of group) for (const other of left) {
      if ((meet(one, other) && apart(one, other) <= 0) || (poured(one) && poured(other))) {
        left.delete(other);
        group.push(other);
      }
    }
    found.push(group);
  }
  return found;
}
/** Its edge as a row of places, clockwise on the screen, where a round corner is many short pieces: `count` for a full circle. */
export function rim({ points, r }, count = 32) {
  const around = ([x, y], from, by) => {
    const pieces = Math.max(1, Math.round((count * by) / (2 * Math.PI)));
    return Array.from({ length: pieces + 1 }, (_, n) => from + (by * n) / pieces).map((a) => [x + r * Math.cos(a), y + r * Math.sin(a)]);
  };
  if (points.length === 1) return around(points[0], 0, 2 * Math.PI).slice(1);
  const turned = points.length > 2 && cross(points[0], points[1], points[2]) < 0 ? [...points].reverse() : points;
  const facing = turned.map(([x, y], n) => {
    const [a, b] = turned[(n + 1) % turned.length];
    return Math.atan2(b - y, a - x) - Math.PI / 2; // which way the edge after this corner looks
  });
  return turned.flatMap((at, n) => {
    const from = facing.at(n - 1);
    return around(at, from, (((facing[n] - from) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI));
  });
}
/** Places as the d of a closed path. */
export const closed = (places) => `M${places.map(([x, y]) => `${x.toFixed(3)} ${y.toFixed(3)}`).join("L")}Z`;
export const outline = (shape) => closed(rim(shape, 48));
