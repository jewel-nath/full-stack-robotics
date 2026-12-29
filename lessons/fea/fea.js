// The numbers of this lesson. Every answer of the FEA is computed here, in the learner's browser, by solver.js: none is written down or drawn by feel.
// The arm, its loads and what PLA bears come from the lessons before. Assumed: the foot with its two screws, how much narrower a pulled part gets, and E of the ruler until it was measured.

import { inertia, sinks } from "../bending/bend.js";
import { GRIPPER } from "../safety-factor/safety.js";
import { ARM as SAME, BLUNT, factor, PLAIN } from "../stress-concentration-fatigue/fatigue.js";
import { MADE, longer } from "../stress-and-strain/stress.js";
import { rounded, sharp, strip } from "./mesh.js";
import { assemble, held, misesOf, moved, stresses } from "./solver.js";

export const ARM = { newtons: SAME.newtons, long: SAME.long, wide: SAME.wide, high: SAME.high }; // 10 N, about 1 kg, and 200 × 20 × 10 mm
export const BLOCK = { ...ARM, block: SAME.block, back: 25 }; // mm: what the arm grows out of, and how deep it is
export const FOOT = { ...ARM, block: 40, back: 5, screw: 15 }; // mm: a thin foot, its screws 15 mm above and below the middle
export const COUNTS = [1, 2, 4, 8, 16]; // squares one above the other, in finer and finer meshes
export const PIECES = [0.4, 0.2, 0.1, 0.05, 0.025]; // mm: the side of the smallest triangles in a corner
export const GENTLE = 1; // mm: the radius of the corner beside the sharp one
export const ASIDE = 3; // mm: so far beside the sharp corner the stress no longer cares how fine the mesh is
export const BEARS = MADE.pla.most; // MPa, along the layers, once
export const KILO = 10; // N, as the course counts it: 1 kg is about 10 N
export const HAND = PLAIN * factor(BLUNT); // MPa in the round corner, by hand

const known = new Map(); // a mesh that was solved once stays solved
const once = (name, make) => known.get(name) ?? known.set(name, make()).get(name);

/** The nodes that lie on the line x = `at`. */
const on = ({ nodes }, at) => nodes.flatMap(([x], n) => (Math.abs(x - at) < 1e-6 ? [n] : []));

/**
 * A part under 1 N at its tip: how far its nodes move, the stress at each and von Mises. Twice the load is twice of everything, so nothing has to be solved again for another load.
 * Of a part that is the same above and below, only the upper half is solved (`half`): the middle line then goes straight down, and each half carries half the load.
 */
function solved(mesh, { fixed, stiff, wide, long, half = false }) {
  const tip = on(mesh, long);
  const forces = new Float64Array(2 * mesh.nodes.length);
  for (const node of tip) forces[2 * node + 1] = -(half ? 0.5 : 1) / tip.length;
  const matrix = assemble(mesh, { thick: wide, stiff, fixed });
  const way = moved(matrix, forces);
  const stress = stresses(matrix, way);
  const middle = tip.reduce((best, node) => (Math.abs(mesh.nodes[node][1]) < Math.abs(mesh.nodes[best][1]) ? node : best));
  return { ...mesh, half, matrix, way, stress, mises: stress.map(misesOf), sinks: -way[2 * middle + 1] };
}
/** Both numbers of these nodes: they move neither along x nor up. */
const still = (nodes) => nodes.flatMap((node) => [2 * node, 2 * node + 1]);
/** What holds the upper half: the nodes at its back that are `caught`, and the middle line, which moves only up and down. */
const halved = (mesh, back, caught = () => true) => [...still(on(mesh, -back).filter((node) => caught(mesh.nodes[node][1]))), ...mesh.nodes.flatMap(([, y], n) => (Math.abs(y) < 1e-6 ? [2 * n] : []))];

/** A plain bar that is held at x = 0, cut into `count` squares over its height. */
export const plainBar = (count, { long, high, wide } = ARM, stiff = MADE.alu.stiff) => once(`bar ${count} ${long} ${high} ${wide} ${stiff}`, () => {
  const mesh = strip(long, high, count);
  return solved(mesh, { fixed: still(on(mesh, 0)), stiff, wide, long });
});
/** The PLA arm on its thin foot, whose back is glued on as a `whole`, or held only by two `screws`. */
export const footed = (hold) => once(`foot ${hold}`, () => {
  const mesh = sharp(FOOT, 0.3, { most: 2 });
  const caught = hold === "whole" ? () => true : (y) => Math.abs(y - FOOT.screw) < 1.2;
  return solved(mesh, { ...FOOT, stiff: MADE.pla.stiff, half: true, fixed: halved(mesh, FOOT.back, caught) });
});
/** The PLA arm out of its block, with a corner of `radius`, or a sharp one with 0, whose smallest triangles have a side of `size`. */
export const cornered = (radius, size) => once(`corner ${radius} ${size}`, () => {
  const mesh = radius ? rounded(BLOCK, radius, Math.max(2, ((Math.PI / 2) * radius) / size)) : sharp(BLOCK, size);
  return solved(mesh, { ...BLOCK, stiff: MADE.pla.stiff, half: true, fixed: halved(mesh, BLOCK.back) });
});
/** The arm of the lesson, with its round corner. */
export const blunt = () => cornered(BLUNT, 0.2);

/** The largest von Mises stress near the corner for 1 N, not at the back, where the part is held. */
export const worst = ({ nodes, mises }) => mises.reduce((most, value, n) => (nodes[n][0] > -FOOT.back && nodes[n][0] < 30 ? Math.max(most, value) : most), 0);
/** Von Mises for 1 N on the upper edge of the arm, `far` mm from its block. */
export function onEdge({ nodes, mises }, far) {
  const edge = nodes.flatMap(([x, y], n) => (x >= 0 && Math.abs(y - ARM.high / 2) < 1e-6 ? [[x, mises[n]]] : [])).sort((one, other) => one[0] - other[0]);
  const next = edge.findIndex(([x]) => x > far);
  const [[x0, from], [x1, to]] = [edge[next - 1], edge[next]];
  return from + ((far - x0) / (x1 - x0)) * (to - from);
}

export const byHand = (newtons, stiff, { long, wide, high } = ARM) => sinks(newtons, long, stiff, inertia(wide, high));
export const SNAPS = BEARS / (worst(blunt()) * KILO); // kg: where the corner of the real arm reaches what PLA bears
export const LIFTED = { newtons: ARM.newtons + (GRIPPER / 1000) * KILO, typed: (ARM.newtons + (GRIPPER / 1000) * KILO) / KILO }; // N with the gripper, and what the program reads when somebody types the kg
export const ALONG = longer(LIFTED.newtons / (ARM.wide * ARM.high), MADE.pla.stiff, ARM.long); // mm: how far the same load pulls the arm out when it pulls along it

/** How the coarse mesh comes to rest: from its place at one moment to that a little later. Each node gives way as fast as the force that is left on it is large. */
export function settling(newtons) {
  const { nodes, triangles, matrix } = plainBar(1);
  const fixed = still(on({ nodes }, 0));
  const forces = new Float64Array(2 * nodes.length);
  for (const node of on({ nodes }, ARM.long)) forces[2 * node + 1] = -newtons / 2;
  const [STEP, SLOW] = [0.02, 26]; // s, and N·s/mm: how much the nodes are braked, chosen so that one can watch it
  const braked = assemble({ nodes, triangles }, { thick: ARM.wide, stiff: MADE.alu.stiff, fixed, extra: SLOW / STEP });
  let [way, time] = [new Float64Array(forces.length), 0];
  return {
    nodes, triangles, half: false,
    restart: () => ([way, time] = [new Float64Array(forces.length), 0]),
    to(goal) {
      for (; time + STEP <= goal; time += STEP) way = moved(braked, forces.map((force, n) => force + (way[n] * SLOW) / STEP));
    },
    get way() {
      return way;
    },
    /** What is left on each node, in N: the load less what the triangles hold. */
    left() {
      const all = held(matrix, way).map((force, n) => forces[n] - force);
      for (const n of fixed) all[n] = 0;
      return all;
    },
  };
}

// ---- Practice and Build ----

export const FOUR = [4.1, 5.4, 5.8, 5.9]; // mm: Practice 1, from ever finer meshes
export const PICTURE = { ends: 17 }; // MPa: Practice 2, where the scale ends. The part is of PLA
export const RISING = [12, 16, 21]; // MPa: Practice 4
export const RULER = { long: 200, short: 150 }; // mm that stick out
export const PLASTIC = 3000; // MPa, usual for the clear, hard plastics of rulers
export const FINE = [1, 2, 4, 8]; // squares over the thickness of the ruler

/** How many coins of `gram` make the ruler sink by about a sixteenth of its length: enough to measure, and few enough for the sum to hold. */
export const coinsFor = ({ wide, thick, gram }) => Math.max(1, Math.round((RULER.long / 16 / byHand(0.00981, PLASTIC, { long: RULER.long, wide, high: thick })) / gram));
export const weighs = (own) => (coinsFor(own) * own.gram * 9.81) / 1000; // N
/** How far it sinks in mm, by hand and by the FEA with `count` squares over its thickness. */
export const ruledByHand = (own, stiff = PLASTIC, long = RULER.long) => byHand(weighs(own), stiff, { long, wide: own.wide, high: own.thick });
export const ruled = (own, count, stiff = PLASTIC, long = RULER.long) => (plainBar(count, { long, wide: own.wide, high: own.thick }, PLASTIC).sinks * weighs(own) * PLASTIC) / stiff;
/** What the FEA says for 15 cm once its stiffness was fitted to what was measured at 20. */
export const foretold = (own, measured) => (measured * ruled(own, FINE.at(-1), PLASTIC, RULER.short)) / ruled(own, FINE.at(-1));

export const show = (value, digits = 1) => String(Number(value.toFixed(digits)));
const near = (value, goal, share) => Math.abs(value - goal) <= Math.abs(goal * share);

/** Practice 2: 51 MPa borne, 17 at the end of the scale. */
export function judgeFactor(value) {
  if (near(value, 3, 0.02)) return "right";
  if (near(value, 1 / 3, 0.03)) return "upside";
  if (near(value, 34, 0.01)) return "minus";
  return "wrong";
}
/** Build: the sum by hand. A tenth or ten times is a slip with N or MPa. */
export function judgeHand(value, goal) {
  if (near(value, goal, 0.08)) return "right";
  if (near(value, goal * 8, 0.1) || near(value, goal / 8, 0.1)) return "height";
  if (value > goal * 90) return "grams";
  return "wrong";
}
/** Build: what was measured, beside the sum. `limit` is a tenth of the length. */
export function judgeMeasured(value, goal) {
  if (value > RULER.long / 8) return "far";
  if (value < 3) return "little";
  if (near(value, goal, 0.12)) return "right";
  return value > goal ? "more" : "less";
}
/** Build: the ruler at 15 cm, from what was measured at 20. */
export function judgeShort(value, long) {
  const goal = long * (RULER.short / RULER.long) ** 3;
  if (near(value, goal, 0.08)) return "right";
  if (near(value, long * 0.75, 0.05)) return "once";
  if (near(value, long * 0.75 ** 2, 0.05)) return "twice";
  return "wrong";
}
