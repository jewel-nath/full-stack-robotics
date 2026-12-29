// The numbers of this lesson: what a part bears along its layers and across them, what hangs in the air, how many lines a wall has, and where the plastic helps most.
// PLA along the layers and between them: data sheet of Prusament, ../stress-and-strain/stress.js. The width of a line: Prusa. The holder: ../cad/holder.js.
// All forces, shares and grams are computed. Assumed: parts are solid where nothing else is said, the corner of the holder adds no stress, infill is as stiff as the share that it fills, and support fills 15%.

import { ARM, inertia } from "../bending/bend.js";
import { FLOOR, FOOT, HOLES, LEFT, ROUND, THICK, WIDE, height, holes, tall } from "../cad/holder.js";
import { MADE } from "../stress-and-strain/stress.js";

export const { most: ALONG, across: ACROSS } = MADE.pla; // MPa
const DENSE = 1.24; // g/cm³ of PLA
export const LINE = { wide: 0.45, high: 0.2 }; // mm
const SPARSE = 0.15; // share of the space that support and usual infill fill
export const BRIDGE = 5; // mm that a line spans cleanly: Protolabs Network
export const STEEP = { clean: 45, most: 60 }; // degrees from upright
export const POST = { wide: 8, long: 20 }; // mm: an axle that stands on an arm, and how far out its load pulls
export const CUBE = 20; // mm, in Build

const grams = (mm3) => (mm3 / 1000) * DENSE;
const right = Math.SQRT1_2; // sine and cosine of 45°

// ---- three ways to lay the holder ----

/** The pull in N at the shaft that tears a cut of the holder which stands `arm` mm away from it and bears `mpa`. */
const tears = (mpa, arm) => (mpa * WIDE * THICK ** 2) / 6 / arm;
const SHAFT = height(THICK); // above the floor
export const CUTS = { plate: SHAFT - THICK - ROUND, foot: SHAFT - THICK / 2 }; // mm from the pull to the two places where the holder may tear
const both = (plate, foot) => ({ plate: tears(plate, CUTS.plate), foot: tears(foot, CUTS.foot) });
/** Which way it lies on the bed: standing on its foot, on its plate, on its side. The layers cross the plate, the foot, or none of them. */
export const WAYS = { stand: both(ACROSS, ALONG), flat: both(ALONG, ACROSS), side: both(ALONG, ALONG) };
export const bears = (way) => Math.min(...Object.values(WAYS[way]));
export const gives = (way) => (WAYS[way].plate < WAYS[way].foot ? "plate" : "foot");
/** The holder in mm: `left` is how far its shaft stands to the right of its middle, `pierced` are the holes of the plate and `floor` those of the foot, from the shaft on. */
export const HOLDER = { wide: WIDE, tall: tall(), foot: FOOT, thick: THICK, round: ROUND, shaft: SHAFT, left: -WIDE / 2 - LEFT, holes: HOLES, pierced: holes(), floor: FLOOR.x, deep: FLOOR.z };

const circle = (wide) => (Math.PI * wide ** 2) / 4;
/** What the holder weighs, with its rounded corner and without its holes. */
export const holderGrams = () => grams(WIDE * THICK * (tall() + FOOT) + WIDE * ROUND ** 2 * (1 - Math.PI / 4) - THICK * (4 * circle(HOLES.screw) + circle(HOLES.shaft) + circle(HOLES.bump)));

// ---- what hangs in the air ----

/** Which share of a line lies on the line below, when the wall leans so many degrees from upright. */
export const lies = (degrees, { wide, high } = LINE) => Math.max(0, 1 - (high * Math.tan((degrees * Math.PI) / 180)) / wide);
const support = (mm3) => grams(mm3 * SPARSE);
export const GAP = { deep: 20, high: 20 }; // mm: the two walls with a bridge between them
export const underBridge = (gap) => support(gap * GAP.deep * GAP.high);

export const ROUNDED = 8; // mm: the radius of a lower edge
export const SHELF = { out: 20, under: 30 }; // mm: how far it sticks out, and how high above the bed it hangs
/** Support in g of the three shapes of Learn 5, and what a slope under the shelf takes instead. All are as deep as the holder is wide, but the hole, which goes through its plate. */
export const PROPS = {
  edge: support(ROUNDED ** 2 * (right - (Math.PI / 4 + 0.5) / 2) * WIDE),
  hole: support(2 * (HOLES.shaft / 2) ** 2 * (Math.PI / 4 + 0.5) * THICK),
  shelf: support(SHELF.out * SHELF.under * WIDE),
  slope: support((SHELF.out ** 2 / 2) * WIDE),
};
export const tip = (wide = HOLES.shaft) => (wide / 2) * (Math.SQRT2 - 1); // mm that a teardrop is higher than its circle

// ---- lines, walls and infill ----

/** How many whole lines a wall has, and what is left between them, in mm. */
export function lines(wall) {
  const count = Math.floor(wall / LINE.wide + 1e-6);
  return { count, left: count ? wall - count * LINE.wide : wall };
}
/** An arm of 20 × 10 mm with so many lines all round and infill inside: its weight, and its stiffness as a share of a solid one. */
export function arm(walls, fill) {
  const [wide, high] = [ARM.wide, ARM.high].map((one) => one - 2 * walls * LINE.wide);
  const solid = ARM.wide * ARM.high;
  return { grams: grams((solid - (1 - fill) * wide * high) * ARM.long), stiff: 1 - ((1 - fill) * inertia(wide, high)) / inertia(ARM.wide, ARM.high) };
}
export const ARMS = { infill: arm(2, 0.5), walls: arm(4, 0.15), plain: arm(2, 0.15), solid: arm(0, 1) };

/** The load in N that snaps a round post at its root. */
export const snaps = (mpa, { wide, long } = POST) => (mpa * Math.PI * wide ** 3) / 32 / long;
export const layers = (high, each = LINE.high) => Math.round(high / each);

/** 1.5, 0.33 or −2: as few digits as it needs. */
export const show = (value, digits = 2) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
const near = (value, goal, off) => Math.abs(value - goal) <= off;

/** Practice 2: a wall of four lines. */
export function judgeWall(value) {
  if (near(value, 1.8, 0.01)) return "right";
  if (near(value, 1.6, 0.01)) return "nozzle";
  if (near(value, 0.8, 0.01)) return "layer";
  if (near(value, 18, 0.1)) return "point";
  return "wrong";
}
/** Build: the layers of a cube in the slicer. */
export function judgeLayers(value) {
  if (near(value, layers(CUBE), 1)) return "right";
  if (near(value, 10, 0.1) || near(value, 1000, 1)) return "ten";
  if (near(value, 44, 1)) return "width";
  if (near(value, 4, 0.1)) return "times";
  return "wrong";
}
