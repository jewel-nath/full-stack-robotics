// The numbers of this lesson: how hard each square millimetre is pulled, how much longer that makes a thing, and where it no longer comes back.
// Printed PLA and PETG: data sheets of Prusament, printed flat. Aluminium 6061-T6: a data sheet of Protolabs. Steel: ordinary structural steel, A36.
// `ends` is how much longer each gets before it breaks. For the metals it is a usual figure, for the prints it is assumed, and so are the shapes of the lines beyond yield.

export const MADE = {
  steel: { stiff: 200000, gives: 250, most: 400, ends: 0.2 }, // MPa, and a share of the length
  alu: { stiff: 69000, gives: 276, most: 310, ends: 0.12 },
  pla: { stiff: 2300, gives: 51, most: 51, ends: 0.035, across: 17 },
  petg: { stiff: 1500, gives: 47, most: 47, ends: 0.07, across: 18 },
};
export const BOLT = { area: 5.03, gives: 640 }; // M3, class 8.8: mm² and MPa
export const STRIP = { thick: 4 }; // mm, of the strip that is pulled
export const ROD = { newtons: 500, wide: 10, thick: 5, long: 200 }; // N and mm: the rod that gets longer
export const TIE = { wide: 10, thick: 4 }; // mm: the printed part
export const PART = { newtons: 300, wide: 5, thick: 3 }; // Practice 1
export const LONGER = { stress: 23, long: 100 }; // MPa and mm of printed PLA, Practice 3
const G = 9.81; // N for 1 kg

/** N on each mm², which is MPa. */
export const stress = (newtons, wide, thick) => newtons / (wide * thick);
/** By which share of its length it gets longer, as long as it comes back. */
export const strain = (mpa, stiff) => mpa / stiff;
/** How much longer, in mm. */
export const longer = (mpa, stiff, long) => strain(mpa, stiff) * long;

/** The pull in MPa at a strain: straight up to yield, then bent. */
export function curve(at, { stiff, gives, most, ends }) {
  const bend = gives / stiff;
  if (at <= bend) return at * stiff;
  const part = Math.min(1, (at - bend) / (0.75 * ends - bend));
  return gives + (most - gives) * (1 - (1 - part) ** 2);
}
/** The strain that stays when it was stretched to `at` and let go: it goes back as steeply as it came. */
export const stays = (at, made) => Math.max(0, at - curve(at, made) / made.stiff);

/** MPa in a strip of `wide` mm that carries so many grams. */
export const bagStress = (grams, wide, thick) => stress((grams / 1000) * G, wide, thick);

/** 1.5, 0.33 or −2: as few digits as it needs. */
export const show = (value, digits = 2) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
const near = (value, goal, off) => Math.abs(value - goal) <= off;

/** Practice 1: 300 N on 5 × 3 mm. */
export function judgeStress(value) {
  if (near(value, 20, 0.05)) return "right";
  if (near(value, 60, 0.1) || near(value, 100, 0.1)) return "side";
  if (near(value, 4500, 1)) return "times";
  if (near(value, 37.5, 0.1)) return "plus";
  return "wrong";
}
/** Practice 3: 23 MPa in 100 mm of PLA with 2300 MPa. */
export function judgeLonger(value) {
  if (near(value, 1, 0.01)) return "right";
  if (near(value, 0.01, 0.0005)) return "strain";
  if (near(value, 100, 0.1)) return "upside";
  return "wrong";
}
/** Build: the grams at which the strip runs away. Nearly any number is possible, so only what cannot be is refused. */
export function judgeGrams(value) {
  if (value >= 60 && value <= 1500) return "right";
  if (value > 0 && value < 3) return "kilo";
  return "wrong";
}
