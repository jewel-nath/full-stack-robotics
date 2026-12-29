// The numbers of the ADC, without any drawing. V, Ω, F and s. Words say where each is from: measured, a maker's figure, computed or assumed.

export const TRY = { ref: 4, bits: 3 }; // the small one with which one learns, assumed
export const GUESSED = 3.3; // V that the first of the three screens looks for
export const ROUNDS = [1.3, 2.3, 3.8, 0.4]; // V that the learner looks for, one after the other
export const JOINT = { ref: 3.3, bits: 12, turn: 300 }; // the knob in a joint, and the ADC of an ESP32
export const USB = { full: 5, sunk: 4.5, bits: 10, sensor: 1 }; // V: a computer's USB, and how far it is assumed to sink
export const SHUNT = { volts: 0.15, amps: 1.5 }; // of the held motor in the lesson on the op-amp

/** The number that an ADC gives: how many whole steps lie below these volts, from 0 to 2^bits − 1. */
export const read = (volts, ref, bits) => Math.max(0, Math.min(2 ** bits - 1, Math.floor((volts / ref) * 2 ** bits + 1e-9)));
export const step = (ref, bits) => ref / 2 ** bits;
/** Back into volts: where this step begins. */
export const back = (number, ref, bits) => number * step(ref, bits);
export const degrees = (number) => (number * JOINT.turn) / 2 ** JOINT.bits;

/** Its questions, one after the other: { trial, bit, low, high }, in V, with what is left after the answer. */
export function questions(volts, ref = TRY.ref, bits = TRY.bits) {
  let [low, high] = [0, ref];
  return Array.from({ length: bits }, () => {
    const trial = (low + high) / 2;
    const bit = volts >= trial ? 1 : 0;
    [low, high] = bit ? [trial, high] : [low, trial];
    return { trial, bit, low, high };
  });
}
/** What bits stand for, the first one for the half: [1, 0, 1] is 4 + 1. */
export const worth = (bits) => bits.reduce((sum, bit) => 2 * sum + bit, 0);

// ---- real chips, from their makers' data sheets ----

/** Readings of one ESP32 at every 50 mV, from its maker's graph: { mV, number }. Read off from the picture, so ±10. */
export const DOTS = [0, 83, 195, 307, 420, 527, 644, 756, 863, 976, 1088, 1205, 1317, 1424, 1551, 1659, 1776, 1893, 2010, 2127, 2244, 2361, 2478, 2605, 2712, 2829, 2946, 3063, 3180, 3298, 3415, 3532, 3649, 3766, 3883, 4000, 4095, 4095, 4095].map((number, n) => ({ mv: (n + 1) * 50, number }));
export const STRAIGHT = 1.85; // V at which it is full: a straight ruler would go from 0 to there
export const believed = (number) => (number * STRAIGHT) / 4096;
export const CHIPS = [ // V of one step, V that it may be wrong at the most, and from where to where the maker promises that
  { name: "ESP32", step: step(3.3, 12), wrong: 0.06, from: 0.15, to: 2.45 },
  { name: "ESP32-S3", step: step(3.3, 12), wrong: 0.05, from: 0, to: 2.9 },
  { name: "ATmega328P (Uno)", step: step(4, 10), wrong: 3.5 * step(4, 10), from: 0, to: 4 },
  { name: "ADS1115", step: 0.000125, wrong: 2.45 * 0.0015 + 3 * 0.000125, from: 0, to: 2.45 }, // 0.15% and 3 steps, computed for the volts up to which the ESP32 is good
];
export const TREMBLES = { none: [1592, 1621], can: [1603, 1611], mean: [1606, 1608] }; // the lowest and highest number in the maker's graph
export const LOW = { mv: 100, number: DOTS[1].number }; // where the ESP32 is most wrong

/** The small capacitor in an ATmega328P: F, Ω on the way to it (the maker says 1 to 100 kΩ, so assumed), and s that its switch is closed: 1.5 beats of 200 kHz. */
export const INSIDE = { farads: 14e-12, ohms: 10000, seconds: 1.5 / 200000 };
export const WEAK = { volts: 3, before: 0, ref: 5, bits: 10 }; // the source, what the pin before has left, and the ruler
export const CAN = 1e-7; // F at the pin

/** What part is still missing after so many s, when a source with so many ohms fills it. */
export const missing = (ohms, seconds = INSIDE.seconds) => Math.exp(-seconds / ((ohms + INSIDE.ohms) * INSIDE.farads));
/** V in the small capacitor when its switch opens. */
export const caught = (ohms, { volts, before } = WEAK) => volts + (before - volts) * missing(ohms);

/** The battery of Practice 3 behind two large resistors: its middle wire, the ohms behind it, and what the pin before has. */
export const HALVES = { battery: 6, each: 1e6, low: 0, high: 5, meter: 1e7 };
export const middle = HALVES.battery / 2;
export const shown = HALVES.battery / (2 + HALVES.each / HALVES.meter); // what a meter makes of it, for its own ohms lie beside the lower one
export const after = (before) => caught(HALVES.each / 2, { volts: middle, before });

// ---- how often ----

export const MOVES = { hertz: 2, cut: 6 }; // Hz of the arm, and the cut-off that belongs to it
export const passes = (hertz, cut) => 1 / Math.sqrt(1 + (hertz / cut) ** 2); // as in the lesson on the filter
/** The shaking that looks just like the movement when one reads so often, and how much of it the filter leaves. */
export function worst(readings, { hertz, cut } = MOVES) {
  const shakes = readings - hertz;
  return { shakes, left: passes(shakes, cut) };
}
export const GRIPPER = { hertz: 4, motor: 97 }; // Practice 4

/** What a program reads of the gripper: [s, V] around 0, for each of the three plans. `cut` is null without a filter, and `mean` is of how many readings. */
export const PLANS = [{ cut: null, readings: 100, mean: 10 }, { cut: 12, readings: 120, mean: 1 }, { cut: 1, readings: 120, mean: 1 }];
export function plan({ cut, readings, mean }, long = 1) {
  const part = (hertz, tall) => {
    const by = cut === null ? 1 : passes(hertz, cut);
    const late = cut === null ? 0 : Math.atan(hertz / cut);
    return (t) => tall * by * Math.sin(2 * Math.PI * hertz * t - late);
  };
  const [own, motor] = [part(GRIPPER.hertz, 1), part(GRIPPER.motor, 0.6)];
  const at = (n) => own(n / readings) + motor(n / readings);
  return Array.from({ length: Math.round(readings * long) + 1 }, (_, n) => [n / readings, Array.from({ length: mean }, (_, k) => at(n - k)).reduce((sum, one) => sum + one, 0) / mean]);
}

/** 1.5, 0.33 or −2: as few digits as it needs. */
export const show = (value, digits = 2) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
export const milli = (volts, digits = 0) => show(volts * 1000, digits);

// ---- the answers that a learner writes ----

const kinds = (rows, other) => (value) => rows.find(([, from, to]) => value >= from && value <= to)?.[0] ?? other;

/** Practice 1: 614 of 10 bits on 5 V. */
export const judgeVolts = kinds([["right", 2.95, 3.05], ["milli", 2950, 3050], ["other", 1.95, 2], ["share", 0.59, 0.61]], "wrong");
/** Practice 2: 2 m in steps of 1 cm. */
export const judgeBits = kinds([["right", 8, 8], ["few", 1, 7.99], ["more", 9, 32], ["steps", 200, 256]], "wrong");

// ---- Build: ten resistors, a knob, and one half of an LM358 ----

export const KIT = { cells: 6, each: 1000, stairs: 8, above: 2, knob: 10000, half: 10000, red: 2, short: 1.5 }; // V, Ω, how many, Ω of the knob and of the two for the fourth question, V of a red LED, and V that the LM358 stays below its supply
/** V at the top of the ruler: the knob lies beside the eight stairs. */
export function ruler(battery = KIT.cells) {
  const stairs = KIT.stairs * KIT.each;
  const both = 1 / (1 / stairs + 1 / KIT.knob);
  return (battery * both) / (both + KIT.above * KIT.each);
}
export const reaches = (battery = KIT.cells) => battery - KIT.short; // the highest V that an input of the LM358 feels, and that its output gives

/** The stair at which the next question is asked, after these answers: the middle of what is left. Null when all three are known. */
export const stair = (bits) => (bits.length === 3 ? null : ((worth(bits) + 0.5) / 2 ** bits.length) * 8);

export const judgeRuler = kinds([["none", -0.1, 0.1], ["right", 2.9, 4.6], ["alone", 4.6, 5.3], ["whole", 5.3, 7]], "off");
/** The fourth stair of a ruler that was measured: a resistor may be 5% off. */
export function judgeHalf(top) {
  return (value) => {
    if (Math.abs(value - top / 2) <= 0.04 * top) return "right";
    if (value < 0.05) return "none";
    return value > top * 1.04 ? "above" : "other";
  };
}
/** The number that belongs to the three answers. */
export const judgeNumber = (bits) => (value) => {
  if (bits.length < 3) return "early";
  if (value === worth(bits)) return "right";
  if (bits.some(Boolean) && value === Number(bits.join(""))) return "digits";
  return value === worth([...bits].reverse()) ? "turned" : "wrong";
};
/** The volts at the knob, when the three questions have given this number. */
export function judgeKnob(top, number) {
  const own = top / 8;
  return (value) => {
    if (value >= number * own - 0.02 && value <= (number + 1) * own + 0.02) return "right";
    if (value >= (number - 1) * own - 0.02 && value <= (number + 2) * own + 0.02) return "near";
    return value > top * 1.04 ? "above" : "off";
  };
}
