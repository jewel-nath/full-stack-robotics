// The motor holder as a print: a solid whose layers are seen on its outside. It can be turned on the bed, printed up to a height, set up and torn between two layers.
// Drawn flat, without three.js: each piece is convex, so whatever faces us of it can be seen, and pieces further away are drawn first.
// Its places are in mm: x along its width, y up as it stands on the robot, z from the foot's end (−16) over the plate (0 to 3) to its back.

import { svg } from "../drawing/draw.js";
import { HOLDER } from "./print.js";

const { wide: WIDE, tall: TALL, foot: FOOT, thick: THICK, shaft: SHAFT, round: ROUND, holes: HOLES } = HOLDER;
const TURN = Math.PI / 180;
const EACH = 2; // mm: a layer is drawn 10 times as thick as it is
const VIEW = { yaw: 145 * TURN, pitch: 27 * TURN };

const add = (a, b, times = 1) => a.map((one, n) => one + b[n] * times);
const dot = (a, b) => a.reduce((sum, one, n) => sum + one * b[n], 0);
const cross = ([a, b, c], [d, e, f]) => [b * f - c * e, c * d - a * f, a * e - b * d];
const unit = (a) => a.map((one) => one / Math.hypot(...a));
const middle = (all) => all.reduce((sum, one) => add(sum, one)).map((one) => one / all.length);

// ---- turning, as quaternions [x, y, z, w] ----

/** How far the part is turned for each way to lie on the bed. In all three the inside of the L faces us. */
export const POSES = { stand: [0, 0, 0, 1], flat: [0, Math.SQRT1_2, -Math.SQRT1_2, 0], side: [0, 0, Math.SQRT1_2, Math.SQRT1_2] };
/** Which way the layers are stacked in the part, once it is printed like that. */
export const STACKED = { stand: [0, 1, 0], flat: [0, 0, -1], side: [1, 0, 0] };

export function between(a, b, share) {
  let near = dot(a, b);
  const other = near < 0 ? b.map((one) => -one) : b;
  near = Math.min(1, Math.abs(near));
  if (near > 0.9995) return other;
  const angle = Math.acos(near);
  return a.map((one, n) => (one * Math.sin((1 - share) * angle) + other[n] * Math.sin(share * angle)) / Math.sin(angle));
}
function turned([x, y, z, w], p) {
  const t = cross([x, y, z], p).map((one) => 2 * one);
  return add(add(p, t, w), cross([x, y, z], t));
}
const back = ([x, y, z, w]) => [-x, -y, -z, w];
const seen = ([x, y, z]) => {
  const near = -x * Math.sin(VIEW.yaw) + z * Math.cos(VIEW.yaw);
  return [x * Math.cos(VIEW.yaw) + z * Math.sin(VIEW.yaw), -(y * Math.cos(VIEW.pitch) - near * Math.sin(VIEW.pitch)), y * Math.sin(VIEW.pitch) + near * Math.cos(VIEW.pitch)];
};

// ---- the part, in convex pieces ----

/**
 * A piece from its outline in y and z, all along the width: its faces, each with its corners in order and the way it looks. `free` are the sides of the outline that no
 * other piece touches, and `sharp` the corners of the outline that are an edge of the part: only there it gets a line.
 */
function piece(name, outline, free, sharp, marks = []) {
  const [left, right] = [-1, 1].map((side) => outline.map(([y, z]) => [(side * WIDE) / 2, y, z]));
  const centre = middle([...left, ...right]);
  const faces = [left, right, ...outline.map((_, n) => [left[n], left[(n + 1) % left.length], right[(n + 1) % left.length], right[n]])].map((corners) => {
    const out = unit(cross(add(corners[1], corners[0], -1), add(corners[2], corners[1], -1)));
    return { corners, out: dot(out, add(corners[0], centre, -1)) < 0 ? out.map((one) => -one) : out };
  });
  const [a, b, ...sides] = faces;
  const next = (n) => (n + 1) % outline.length;
  const edges = [
    ...free.flatMap((n) => [[left, a], [right, b]].map(([own, cap]) => ({ ends: [own[n], own[next(n)]], of: [cap, sides[n]] }))),
    ...sharp.map((n) => ({ ends: [left[n], right[n]], of: [sides[n], sides[(n + outline.length - 1) % outline.length]] })),
  ];
  return { name, centre, faces: [a, b, ...free.map((n) => sides[n])], edges, marks, sides };
}
const SLAB = (low, high, near, far) => [[low, near], [high, near], [high, far], [low, far]];
const MIDDLE = HOLDER.left; // x of the shaft: the plate goes further to its left
const ring = (count, of) => Array.from({ length: count }, (_, n) => of((n / count) * 2 * Math.PI));
const inPlate = ([x, y, across]) => [0, THICK].map((z) => ({ out: [0, 0, z ? 1 : -1], corners: ring(24, (at) => [MIDDLE + x + (across / 2) * Math.cos(at), SHAFT + y + (across / 2) * Math.sin(at), z]) }));
const inFoot = ([x, across]) => ({ out: [0, 1, 0], corners: ring(20, (at) => [MIDDLE + x + (across / 2) * Math.cos(at), THICK, HOLDER.deep + (across / 2) * Math.sin(at)]) });

const PIECES = [
  piece("end", SLAB(0, THICK, -FOOT, -ROUND), [0, 1, 3], [0, 1], [...HOLDER.floor.map((x) => inFoot([x, HOLES.screw]))]),
  piece("root", SLAB(0, THICK, -ROUND, 0), [3], []),
  piece("corner", SLAB(0, THICK, 0, THICK), [2, 3], [3]),
  ...Array.from({ length: 4 }, (_, n) => { // the rounded corner, in slices that are convex
    const at = (k) => [THICK + ROUND - ROUND * Math.sin((k / 4) * (Math.PI / 2)), -ROUND + ROUND * Math.cos((k / 4) * (Math.PI / 2))];
    const [a, b] = [at(n), at(n + 1)];
    return piece("fillet", [[THICK, a[1]], [a[0], a[1]], [b[0], b[1]], [THICK, b[1]]], [1], []);
  }),
  piece("low", SLAB(THICK, THICK + ROUND, 0, THICK), [2], []),
  piece("high", SLAB(THICK + ROUND, TALL, 0, THICK), [0, 1, 2], [1, 2], HOLDER.pierced.map(({ x, y, wide }) => [x, y, wide]).flatMap(inPlate)),
];
const CORNERS = PIECES.flatMap(({ faces }) => faces.flatMap(({ corners }) => corners));

/** Where it may tear: which pieces go away, round which line they tip, and the sides that were one before. */
const TEARS = {
  plate: { goes: ["high"], y: THICK + ROUND, z: 0, sides: { high: 3, low: 1 } },
  foot: { goes: ["root", "corner", "fillet", "low", "high"], y: THICK, z: -ROUND, sides: { end: 2, root: 0 } },
};

/** What is left of a face below a height, along `up`. */
function below(corners, up, high) {
  return corners.flatMap((one, n) => {
    const next = corners[(n + 1) % corners.length];
    const [a, b] = [dot(one, up) - high, dot(next, up) - high];
    return [...(a <= 0 ? [one] : []), ...(a * b < 0 ? [add(one, add(next, one, -1), a / (a - b))] : [])];
  });
}
/** Where a plane cuts a face, or null. */
function cut(corners, up, high) {
  const ends = corners.flatMap((one, n) => {
    const next = corners[(n + 1) % corners.length];
    const [a, b] = [dot(one, up) - high, dot(next, up) - high];
    return a * b < 0 ? [add(one, add(next, one, -1), a / (a - b))] : [];
  });
  return ends.length === 2 ? ends : null;
}

const flat = (points) => points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L");

export class Stacked {
  constructor({ scale = 8, x = 400, y = 520 } = {}) {
    Object.assign(this, { scale, x, y });
    this.bed = svg("path", { class: "bed" });
    this.edge = svg("path", { class: "bed-edge" });
    this.body = svg("g");
    this.node = svg("g", {}, this.edge, this.bed, this.body);
  }

  /** A place of the world, in mm, on the stage. */
  at(p) {
    const [x, y] = seen(p);
    return [this.x + x * this.scale, this.y + y * this.scale];
  }
  /** Where a place of the part is now. */
  place = (p) => this.at(add(turned(this.pose, p), this.shift));

  /**
   * `pose` is how it is turned, `up` the way its layers are stacked in it (null: just as it lies), `grown` how many mm are printed, `tear` the name of a tear and
   * `open` how many degrees it has opened. `floor` is "bed" or "robot".
   */
  set({ pose, up = null, grown = Infinity, tear = null, open = 0, floor = "bed" }) {
    const layers = up ?? turned(back(pose), [0, 1, 0]);
    const lowest = Math.min(...CORNERS.map((one) => dot(one, layers)));
    const world = CORNERS.map((one) => turned(pose, one));
    const [low, high] = [0, 1, 2].map((n) => [Math.min(...world.map((one) => one[n])), Math.max(...world.map((one) => one[n]))]).reduce(([a, b], [c, d]) => [[...a, c], [...b, d]], [[], []]);
    this.pose = pose;
    this.shift = [-(low[0] + high[0]) / 2, -low[1], -(low[2] + high[2]) / 2];
    const torn = TEARS[tear];
    const spin = [Math.sin((-open * TURN) / 2), 0, 0, Math.cos((open * TURN) / 2)];
    const hinge = torn && [0, torn.y, torn.z];
    const moved = (name) => (torn?.goes.includes(name) ? (p) => add(turned(spin, add(p, hinge, -1)), hinge) : (p) => p);

    const all = PIECES.map(({ name, centre, faces, edges, marks, sides }) => ({ faces, sides, edges, marks, gap: open ? sides[torn?.sides[name]] : null, move: moved(name), far: seen(turned(pose, moved(name)(centre)))[2] })).sort((a, b) => a.far - b.far);
    const top = lowest + grown;
    this.body.replaceChildren(...all.flatMap(({ faces, sides, edges, marks, gap, move }) => {
      const shown = [];
      const caps = [];
      const looks = (out) => turned(pose, add(move(out), move([0, 0, 0]), -1));
      const faced = (out) => seen(looks(out))[2] > 0.001;
      const draw = (kind, corners, out) => {
        const way = looks(out);
        if (!faced(out) || corners.length < 3) return false;
        const face = svg("path", { class: kind, d: `M${flat(corners.map((one) => this.place(move(one))))}Z` });
        if (kind.startsWith("print-face")) face.style.setProperty("--light", `${(58 + 42 * Math.max(0, dot(way, unit([0.25, 0.4, -0.88])))).toFixed(0)}%`);
        shown.push(face);
        return true;
      };
      for (const { corners } of [...faces.slice(0, 2), ...sides]) caps.push(...(cut(corners, layers, top) ?? []));
      for (const { corners, out } of faces) {
        const left = below(corners, layers, top);
        if (!draw("print-face", left, out)) continue;
        let d = "";
        for (let high = lowest + EACH; high < Math.min(top, lowest + 60); high += EACH) {
          const ends = cut(corners, layers, high + 0.0001);
          if (ends) d += `M${flat(ends.map((one) => this.place(move(one))))}`;
        }
        shown.push(svg("path", { class: "layer-lines", d }));
      }
      for (const { corners, out } of marks) draw("print-hole", below(corners, layers, top), out);
      if (caps.length > 2) { // the last layer, seen from above
        const centre = middle(caps);
        const one = unit(add(caps[0], centre, -1));
        const two = cross(layers, one);
        const round = (p) => Math.atan2(dot(add(p, centre, -1), two), dot(add(p, centre, -1), one));
        draw("print-face fresh", caps.sort((a, b) => round(a) - round(b)), layers);
      }
      if (gap) draw("torn-face", gap.corners, gap.out);
      const trace = (ends) => `M${flat(ends.map((one) => this.place(move(one))))}`;
      const lined = edges.filter(({ of }) => of.some(({ out }) => faced(out))).map(({ ends }) => below(ends, layers, top)).filter((ends) => ends.length > 1);
      shown.push(svg("path", { class: "print-edge", d: lined.map((ends) => trace(ends.slice(0, 2))).join("") }));
      if (gap) shown.push(svg("path", { class: "crack", d: faces.slice(0, 2).filter(({ out }) => faced(out)).map(({ out }) => trace(gap.corners.filter(([x]) => x * out[0] > 0))).join("") }));
      return shown;
    }));

    const [halfX, halfZ] = [Math.max(24, (high[0] - low[0]) / 2 + 7), Math.max(17, (high[2] - low[2]) / 2 + 7)];
    const plate = (y) => [[-halfX, y, -halfZ], [halfX, y, -halfZ], [halfX, y, halfZ], [-halfX, y, halfZ]].map((one) => this.at(one));
    this.bed.setAttribute("d", `M${flat(plate(0))}Z`);
    const [upper, lower] = [plate(0), plate(-2)];
    this.edge.setAttribute("d", `M${flat([upper[0], upper[1], lower[1], lower[0]])}ZM${flat([upper[3], upper[0], lower[0], lower[3]])}Z`); // the two sides of it that face us
    this.bed.setAttribute("class", `bed ${floor}`);
    this.edge.setAttribute("class", `bed-edge ${floor}`);
  }

  /** The shaft's hole, from which the load pulls. */
  get shaft() {
    return [MIDDLE, SHAFT, 0];
  }
}
