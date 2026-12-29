// The numbers of this lesson: the arm of the lesson before in five materials, once equally high and once equally stiff, and what else decides.
// Steel, aluminium and PLA: ../stress-and-strain/stress.js, with densities from Engineering Toolbox, Protolabs and Prusament. Nylon: PolyMide CoPA of Polymaker, printed.
// Carbon: HexPly 8552 with AS4 fibres. What it bears is that for a push, for it bears less of that than of a pull. Prices: shops in the USA, small pieces, read on 2026-12-29.
// Assumed: prints are solid, the rulers of Build until they are measured, and which part a designer makes of what.

import { armSinks } from "../bending/bend.js";
import { BLUNT, BORNE, needs, stress } from "../safety-factor/safety.js";
import { ARM as SAME, MANY } from "../stress-concentration-fatigue/fatigue.js";
import { MADE } from "../stress-and-strain/stress.js";

export const ARM = { newtons: SAME.newtons, long: SAME.long, wide: SAME.wide, high: SAME.high }; // 10 N, and 200 × 20 × 10 mm
/** E in MPa, g for each cm³, what it bears once and many times in MPa, null where nobody says it, and USD for a kg. */
export const MATERIALS = {
  steel: { stiff: MADE.steel.stiff, dense: 7.85, once: MADE.steel.gives, often: MANY.steel.many, price: 10, metal: true },
  alu: { stiff: MADE.alu.stiff, dense: 2.7, once: MADE.alu.gives, often: MANY.alu.many, price: 33, metal: true },
  carbon: { stiff: 141000, dense: 1.58, once: 1531, often: null, price: 300 },
  pla: { stiff: MADE.pla.stiff, dense: 1.24, once: MADE.pla.most, often: BORNE.daily, price: 20, printed: true },
  nylon: { stiff: 2700, dense: 1.12, once: 78, often: null, price: 43, printed: true },
};
export const NAMES = Object.keys(MATERIALS);
export const ACROSS = 10000; // MPa: carbon whose fibres lie across the arm
export const WOVEN = 68000; // MPa: carbon with fibres both ways
export const DAMP = 720; // MPa: the same nylon when it is full of water
export const WEEK = 0.56; // of its stiffness PLA has left after a week under a load
export const SOFT = { pla: 55, nylon: 70, carbon: 93 }; // °C
export const AROUND = { motor: 60, car: 69 }; // °C: a warm motor, and a dashboard in the sun
export const BARS = { steel: { usd: 8.5, cm3: 110.6 }, alu: { usd: 9.88, cm3: 110.6 }, carbon: { usd: 28.96, cm3: 60.7 } }; // what was bought: 2 feet of 3/8 × 3/4 inch, and a strip of 5 × 20 mm

export const PLATE = { long: 100, wide: 50, high: 4 }; // mm, of aluminium: Practice 1
export const OTHER = { grams: 80, stiff: 1 / 8, dense: 1 / 4 }; // Practice 2
export const RULERS = { steel: { sag: 50, gram: 29 }, plastic: { sag: 23, gram: 26 }, wood: { sag: 4, gram: 16 } }; // mm under 100 g at 20 cm, and g: assumed

/** How far the tip sinks under the 10 N, in mm. */
export const sinks = (stiff, high = ARM.high) => armSinks({ ...ARM, high }, stiff);
/** The weight of the arm in g. */
export const grams = (name, high = ARM.high) => (ARM.long * ARM.wide * high * MATERIALS[name].dense) / 1000;
/** How high it has to be, in mm, to be as stiff as the one of aluminium that is 10 mm high. */
export const height = (stiff) => ARM.high * Math.cbrt(MATERIALS.alu.stiff / stiff);
/** The same to half a millimetre, as the lesson writes it. */
export const HIGH = Object.fromEntries(NAMES.map((name) => [name, Math.round(2 * height(MATERIALS[name].stiff)) / 2]));

/** What is asked of the arm in MPa, with its round corner and all that is not known: in the worst moment, and every day. Only prints have the 1.2 of a print. */
export function asks(name, high = ARM.high) {
  const { stiff, printed } = MATERIALS[name];
  const alike = high * Math.cbrt(stiff / MADE.pla.stiff); // the height at which PLA would be as stiff, so that the knock is the same
  const need = needs({ high: alike });
  const own = stress({ high, radius: BLUNT });
  return { worst: (own * need.worst) / (printed ? 1 : 1.2), daily: own * (printed ? need.daily : 1.3) };
}

/** What the material of an arm costs, in USD. */
export const costs = (name, high) => (grams(name, high) / 1000) * MATERIALS[name].price;

/** Four parts of a robot, and which of the four questions, from 0, strikes a material out. What is left is taken. */
export const PARTS = {
  arm: { pla: 0, nylon: 0, steel: 3, carbon: 3 },
  finger: { steel: 2, alu: 2, carbon: 2, nylon: 3 },
  bumper: { steel: 0, alu: 0, carbon: 0, pla: 1 },
  drone: { pla: 0, nylon: 0, steel: 3, alu: 3 },
};
export const left = (part) => NAMES.filter((name) => !(name in PARTS[part]));

export const UNSET = { sag: 20, gram: 25 }; // where the sliders of Build stand before anybody measured, all alike, so that they tell nothing

/** Build: how heavy each ruler would be if it were so thick that it sinks as far as the plastic one. */
export const evened = (gram, sag, goal) => gram * Math.cbrt(sag / goal);

/** 0.23, 5.9, 22 or 154: two digits that count, and three from 100 on. */
export const plain = (value) => String(Number(value.toPrecision(value >= 100 ? 3 : 2)));
export const show = (value, digits = 1) => String(Number(value.toFixed(digits)));
const near = (value, goal, off) => Math.abs(value - goal) <= off;

/** Practice 1: a plate of 20 cm³ of aluminium. */
export function judgePlate(value) {
  if (near(value, 54, 0.5)) return "right";
  if (near(value, 20, 0.1)) return "volume";
  if (near(value, 54000, 500)) return "small";
  if (near(value, 7.4, 0.1)) return "upside";
  return "wrong";
}
/** Practice 2: an eighth of the E, a quarter of the density, against 80 g. */
export function judgeStiff(value) {
  if (near(value, 40, 0.5)) return "right";
  if (near(value, 20, 0.2)) return "low";
  if (near(value, 160, 1)) return "eight";
  return "wrong";
}
