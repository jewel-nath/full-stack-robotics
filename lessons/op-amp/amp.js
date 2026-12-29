// The numbers of the op-amp, without any drawing. V, A and Ω. Words say where each is from: measured, a maker's figure, computed or assumed.

export const BATTERY = 6; // V, four AA
export const MOTOR = { free: 0.16, ohms: 3.9 }; // A that a small gear motor takes on 6 V while it turns, and its Ω while it is held: 1.5 A. Both measured by Adafruit
export const SHUNT = 0.1; // Ω, assumed. With the motor's 3.9 Ω that makes 1.5 A
export const PIN = { least: 0.15, most: 2.45 }; // V between which an ESP32 reads its pin well: its maker
export const BRAIN = 3.3; // V that feed the brain, and here the op-amp too
export const USB = 5; // V that feed the op-amp while one learns how it works
export const CHIPS = { // from their makers' data sheets
  mcp: { offset: 0.0045, short: 0.025, open: 400000 }, // V that the inputs may be apart at the most, V that the output stays below its + at the most, and how many times it makes the difference larger
  lm: { offset: 0.007, short: 1.5, open: 100000 },
  ina: { offset: 0.00015 },
};
export const WIRE = 0.02; // Ω of the piece of ground wire that two share, assumed
export const DIVIDER = { volts: USB, upper: 1000, lower: 2000, load: 2000 }; // of the lesson on the voltage divider

/** A motor in a row with its shunt: A, V on the shunt, V that are left for the motor, and W of heat in the shunt. */
export function drive(held, shunt = SHUNT) {
  const amps = held ? BATTERY / (MOTOR.ohms + shunt) : MOTOR.free;
  return { amps, volts: amps * shunt, left: BATTERY - amps * shunt, watts: amps * amps * shunt };
}

/** How many times the output is the + input: Rf leads from the output to −, Rg from there to ground. */
export const gain = (rf, rg) => 1 + rf / rg;

/** The highest output of a chip on so many V. */
export const ceiling = (supply, chip = "mcp") => (chip === "mcp" ? supply : supply - CHIPS[chip].short); // 0.025 V less is not seen

/** An op-amp with its two resistors at rest: V that are asked for, V that come out, and V at its − input. */
export function amplify(plus, times, supply = USB, chip = "mcp") {
  const asked = plus * times;
  const out = Math.max(0, Math.min(ceiling(supply, chip), asked));
  return { asked, out, minus: out / times };
}

/** The A that a program makes of the volts at its pin. */
export const amps = (volts, times = 16, shunt = SHUNT) => volts / times / shunt;

/** The middle wire of a divider, alone or with a load straight on it. */
export function middle({ volts, upper, lower, load }, loaded) {
  const below = loaded ? 1 / (1 / lower + 1 / load) : lower;
  return (volts * below) / (upper + below);
}

/** 1.5, 0.33 or −2: as few digits as it needs. */
export const show = (value, digits = 2) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
/** V as mV without a point: 16 or 150. */
export const milli = (volts, digits = 0) => show(volts * 1000, digits);

// ---- the answers that a learner writes ----

const kinds = (rows, other) => (value) => rows.find(([, from, to]) => value >= from && value <= to)?.[0] ?? other;

/** Practice 1: 0.2 V at +, 3 kΩ on 1 kΩ. */
export const judgeOut = kinds([["right", 0.78, 0.82], ["one", 0.59, 0.61], ["share", 0.045, 0.07], ["milli", 780, 820]], "wrong");
/** Practice 2: 0.8 V at the pin, 16 times, 0.1 Ω. */
export const judgeAmps = kinds([["right", 0.49, 0.51], ["ohms", 0.049, 0.051], ["shunt", 7.9, 8.1], ["milli", 490, 510]], "wrong");
/** Practice 3: 2 A in 0.05 Ω are to make 2.4 V, with Rg = 1 kΩ. */
export const judgeRf = kinds([["one", 24, 24], ["right", 21.5, 23.9]], "wrong");

// ---- Build: four AA and an LM358 ----

export const KIT = { upper: 10000, lower: 330, rf: 10000, rg: 1000, small: 330, shunt: 1 }; // Ω
const TINY = [0.12, 0.25]; // V that the first divider gives with rechargeable cells, and with new ones

/** What the meter shows at the small voltage. On its finest range it says mV. */
export function judgeTiny(value) {
  const volts = value >= 100 ? value / 1000 : value;
  if (volts >= TINY[0] && volts <= TINY[1]) return "right";
  if (value < 0.02) return "none";
  return volts > 4 && volts < 7 ? "whole" : "off";
}
/** What it was in V, as far as the lesson goes on with it. */
export const tiny = (value) => Number((value >= 100 ? value / 1000 : value).toFixed(2));

/** The output that was foretold: the resistors may be 5% off each, the input was read to 0.01 V, and the chip adds up to 7 mV at its input. */
export const spare = (plus, times) => 0.13 * plus * times + CHIPS.lm.offset * times;
export function judgeFor(plus, times) {
  return (value) => {
    const goal = plus * times;
    if (Math.abs(value - goal) <= spare(plus, times)) return "right";
    if (value < 0.05) return "bottom";
    if (Math.abs(value - plus) < 0.06) return "same";
    return value > 3 && value < 5.2 ? "top" : "off";
  };
}
/** 31 times: more than the chip can give on these cells. */
export const judgeCeiling = kinds([["right", 2.9, 5.2], ["bottom", 0, 0.1], ["battery", 5.2, 7], ["low", 0.1, 2.9]], "off");
/** The motor's current through 1 Ω, 11 times as large. */
export const judgeMotor = kinds([["bottom", 0, 0.1], ["low", 0.1, 0.8], ["right", 0.8, 3.2], ["top", 3.2, 5.2]], "off");
