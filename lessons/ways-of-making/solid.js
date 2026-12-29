// The five holders as solids, seen from the side of the motor as in ../design-for-printing/stacked.js, and how each comes about.
// Drawn flat: each body is an outline in y (up) and z (from the foot's end at −16 over the plate, 0 to 3), pulled along x. All in mm.

import { svg } from "../drawing/draw.js";
import { FLOOR, LEFT, holes } from "../cad/holder.js";
import { bent } from "./bent.js";
import { DRAFT, HOLDER, SHEETS, TAB, leans } from "./ways.js";

const { wide: WIDE, tall: TALL, foot: FOOT, thick: THICK, round: ROUND, shaft: SHAFT } = HOLDER;
const TURN = Math.PI / 180;
const [YAW, PITCH] = [145 * TURN, 27 * TURN];
const EACH = 2; // mm: a layer is drawn 10 times as thick as it is
const SHARP = 0.9; // the cosine between two sides, below which their edge gets a line

const seen = ([x, y, z]) => {
  const near = -x * Math.sin(YAW) + z * Math.cos(YAW);
  return [x * Math.cos(YAW) + z * Math.sin(YAW), -(y * Math.cos(PITCH) - near * Math.sin(PITCH)), y * Math.sin(PITCH) + near * Math.cos(PITCH)];
};
const LIGHT = [0.23, 0.38, -0.9];
const dot = (a, b) => a.reduce((sum, one, n) => sum + one * b[n], 0);

/** A body from its outline, whose corners run round so that the outside lies on their left. */
function faces({ outline, from = -WIDE / 2, to = WIDE / 2 }) {
  const next = (n) => outline[(n + 1) % outline.length];
  const out = outline.map(([y, z], n) => {
    const [dy, dz] = [next(n)[0] - y, next(n)[1] - z];
    const long = Math.hypot(dy, dz) || 1;
    return [0, dz / long, -dy / long];
  });
  const sides = outline.map(([y, z], n) => ({ out: out[n], corners: [[from, y, z], [from, ...next(n)], [to, ...next(n)], [to, y, z]] }));
  const caps = [from, to].map((x) => ({ out: [x === from ? -1 : 1, 0, 0], corners: outline.map(([y, z]) => [x, y, z]) }));
  const edges = outline.flatMap(([y, z], n) => (dot(out[n], out.at(n - 1)) < SHARP ? [{ ends: [[from, y, z], [to, y, z]], of: [out[n], out.at(n - 1)] }] : []));
  for (const [n, side] of sides.entries()) for (const [cap, x] of [[caps[0], from], [caps[1], to]]) edges.push({ ends: [[x, ...outline[n]], [x, ...next(n)]], of: [side.out, cap.out] });
  return { all: [...sides, ...caps], edges };
}

/** Where a plane across `axis` cuts a face, as lines. */
function cuts(corners, axis, value) {
  const met = corners.flatMap((one, n) => {
    const other = corners[(n + 1) % corners.length];
    const [a, b] = [one[axis] - value, other[axis] - value];
    return a * b < 0 ? [one.map((from, k) => from + (other[k] - from) * (a / (a - b)))] : [];
  }).sort((a, b) => a[1] - b[1] || a[2] - b[2]);
  return Array.from({ length: Math.floor(met.length / 2) }, (_, n) => [met[2 * n], met[2 * n + 1]]);
}

export class Solid {
  node = svg("g");

  constructor({ scale = 8, x = 400, y = 400 } = {}) {
    Object.assign(this, { scale, x, y });
  }

  /** A place in mm on the stage. */
  at([x, y, z]) {
    const [right, down] = seen([x, y - TALL / 2, z + 7]);
    return [this.x + right * this.scale, this.y + down * this.scale];
  }
  line = (corners, closed = true) => `M${corners.map((one) => this.at(one).map((value) => value.toFixed(1)).join(" ")).join("L")}${closed ? "Z" : ""}`;

  /** Bodies from the farthest to the nearest: { outline, from, to, kind, marks, layers }. `marks` are holes, `layers` the axis along which a print is stacked. */
  set(bodies) {
    const facing = (out) => seen(out)[2] > 0.001;
    this.node.replaceChildren(...bodies.map(({ kind, marks = [], layers = null, faint = 1, ...shape }) => {
      const { all, edges } = faces(shape);
      const body = svg("g", { class: `made ${kind}`, opacity: faint });
      for (const { out, corners } of all.filter((one) => facing(one.out)).sort((a, b) => a.corners.length - b.corners.length)) {
        const face = svg("path", { class: "made-face", d: this.line(corners) });
        face.style.setProperty("--light", `${(56 + 44 * Math.max(0, dot(out, LIGHT))).toFixed(0)}%`);
        body.append(face);
        if (layers === null) continue;
        const reach = corners.map((one) => one[layers]);
        const [low, high] = [Math.min(...reach), Math.max(...reach)];
        const lines = Array.from({ length: 40 }, (_, n) => -WIDE / 2 + 0.01 + n * EACH).filter((value) => value > low && value < high).flatMap((value) => cuts(corners, layers, value));
        body.append(svg("path", { class: "made-layers", d: lines.map((ends) => this.line(ends, false)).join("") }));
      }
      body.append(...marks.filter((one) => facing(one.out)).map(({ corners }) => svg("path", { class: "made-hole", d: this.line(corners) })));
      body.append(svg("path", { class: "made-edge", d: edges.filter(({ of }) => of.some(facing)).map(({ ends }) => this.line(ends, false)).join("") }));
      return body;
    }));
  }
}

// ---- the holder ----

const X = (fromShaft) => fromShaft - LEFT - WIDE / 2; // from the middle of the holder
const ring = (of) => Array.from({ length: 24 }, (_, n) => of((n / 24) * 2 * Math.PI));
/** The holes of the plate, on its side to the motor, as far as they lie below `most`. */
const inPlate = (most = TALL, low = 0) => holes().filter(({ y, wide }) => SHAFT + y + wide / 2 < most && SHAFT + y - wide / 2 > low).map(({ x, y, wide }) => ({ out: [0, 0, -1], corners: ring((at) => [X(x) + (wide / 2) * Math.cos(at), SHAFT + y + (wide / 2) * Math.sin(at), 0]) }));
const inFoot = (thick = THICK, off = 0) => FLOOR.x.map((x) => ({ out: [0, 1, 0], corners: ring((at) => [X(x) + 1.7 * Math.cos(at), thick, FLOOR.z + off + 1.7 * Math.sin(at)]) }));
/** Slots that go on to the end of the foot, seen from above and at that end. */
const slots = (lean) => FLOOR.x.flatMap((x) => {
  const half = Array.from({ length: 13 }, (_, n) => (n / 12) * Math.PI).map((at) => [X(x) + 1.7 * Math.cos(at), THICK, FLOOR.z + 1.7 * Math.sin(at)]);
  const [a, b] = [X(x) - 1.7, X(x) + 1.7];
  return [{ out: [0, 1, 0], corners: [[b, THICK - lean, -FOOT], ...half, [a, THICK - lean, -FOOT]] }, { out: [0, 0, -1], corners: [[a, 0, -FOOT], [b, 0, -FOOT], [b, THICK - lean, -FOOT], [a, THICK - lean, -FOOT]] }];
});

/** The L with a round inner corner, up to a height. With `lean` its two free ends get thinner. */
function angled({ round = ROUND, high = TALL, lean = 0 } = {}) {
  const foot = [[0, THICK], [0, -FOOT]];
  if (high <= THICK) return [...foot, [high, -FOOT], [high, THICK]];
  const arc = Array.from({ length: 9 }, (_, n) => (n / 8) * (Math.PI / 2)).map((at) => [THICK + round - round * Math.cos(at), -round + round * Math.sin(at)]).filter(([y]) => y < high);
  return [...foot, [THICK - lean, -FOOT], ...arc, [high, lean], [high, THICK]];
}
const box = (low, high, near, far) => [[low, far], [low, near], [high, near], [high, far]];
const TABS = [-9, 9].map((middle) => [middle - TAB / 2, middle + TAB / 2]);
const part = (share, from, to) => Math.max(0, Math.min(1, (share - from) / (to - from)));

/** The bodies of the holder made in one way, when a `share` of the work is done. */
export const MAKING = {
  print(share, layers = 1) {
    const high = 0.5 + share * (TALL - 0.5);
    return [{ kind: "plastic", outline: angled({ high }), layers, marks: [...(high > THICK ? inFoot() : []), ...inPlate(high)] }];
  },
  mill(share) {
    const top = TALL - (TALL - THICK) * part(share, 0, 0.8);
    const done = top <= THICK + 0.1;
    return [
      { kind: "metal", outline: angled({ round: 1 }), marks: share >= 0.9 ? [...inPlate(), ...inFoot()] : [] },
      ...(done ? [] : [{ kind: "metal", outline: box(THICK, top, -FOOT, 0) }]),
    ];
  },
  laser(share) {
    const off = -22 * (1 - part(share, 0.2, 0.9));
    const notches = off < -1 ? TABS.map(([a, b]) => ({ out: [0, 0, -1], corners: [[a, 0, 0], [b, 0, 0], [b, THICK, 0], [a, THICK, 0]] })) : [];
    return [
      { kind: "plastic", outline: box(0, TALL, 0, THICK), marks: [...inPlate(), ...notches] },
      ...(off < -THICK ? TABS.map(([from, to]) => ({ kind: "plastic", outline: box(0, THICK, off, off + THICK), from, to })) : []),
      { kind: "plastic", outline: box(0, THICK, -FOOT + off, off), marks: inFoot(THICK, off) },
    ];
  },
  bend(share) {
    const sheet = SHEETS[2];
    const degrees = 90 * part(share, 0.15, 0.85);
    const shape = bent(sheet, TALL, 18, degrees);
    const place = ([right, up]) => [up, right - FOOT];
    const start = shape.foot + shape.bend;
    const [a, b] = [shape.at(start, 0), shape.at(start + 1, 0)].map(place);
    const along = [b[0] - a[0], b[1] - a[1]];
    const marks = holes().map(({ x, y, wide }) => ({ out: [0, along[1], -along[0]], corners: ring((at) => {
      const far = SHAFT + y + (wide / 2) * Math.sin(at) - sheet.thick - sheet.radius;
      return [X(x) + (wide / 2) * Math.cos(at), a[0] + along[0] * far, a[1] + along[1] * far];
    }) }));
    return [{ kind: "metal", outline: shape.piece().map(place).reverse(), marks: [...marks, ...inFoot(sheet.thick)] }];
  },
  mould(share) {
    const lean = leans(DRAFT) / 2;
    const [filled, open] = [part(share, 0, 0.45), part(share, 0.55, 1)];
    const high = 0.5 + filled * (TALL - 0.5);
    const steel = (near, far) => ({ kind: "steel", outline: box(-4, TALL + 4, near, far), from: -WIDE / 2 - 4, to: WIDE / 2 + 4, faint: 0.45 * (1 - open) });
    return [
      ...(open < 1 ? [steel(THICK + 26 * open, THICK + 5 + 26 * open)] : []),
      { kind: "plastic", outline: angled({ high, lean }), marks: [...(high > THICK ? slots(lean) : []), ...inPlate(high)] },
      ...(open < 1 ? [steel(-FOOT - 5 - 26 * open, -FOOT - 26 * open)] : []),
    ];
  },
};
export const WAYS = Object.keys(MAKING);
