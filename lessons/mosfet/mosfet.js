// The numbers of this lesson: how much a MOSFET lets through at how many volts between gate and source, and what that makes of a lamp on a battery. The rows and limits are those
// of the makers' data sheets. How the way opens is read from their graphs, typical parts at 25 °C, which begin at 1 A and at 9 A: what lies below is drawn on.

export const FULL = 6; // V: four AA cells
export const LAMP = { amps: 0.5, ohms: 12 }; // assumed: the small lamp of 3 W from the lesson on power and heat. That it takes more while it is cold is left out
export const PIN = { volts: 5, amps: 0.02, small: 3.3 }; // the signal of a brain with 5 V, what its pin bears, and the signal of a brain with 3.3 V
export const ROOM = 25; // °C
export const WARMS = 62; // °C warmer for each W, without anything that cools it: at most, both parts in the large case
export const HOTTEST = 175; // °C inside, both of them
export const THRESHOLD = 0.00025; // A: so little flows at the threshold, by definition

/** `starts`: the threshold, from the lowest to the highest part. `rows`: [V at the gate, Ω at most]. `gate`: V that it bears there. `grows` and `opens` make the line: A = grows × (V − opens)². */
export const PARTS = {
  logic: { name: "IRLZ44N", starts: [1, 2], rows: [[10, 0.022], [5, 0.025], [4, 0.035]], gate: 16, grows: 18, opens: 2 }, // Infineon Rev. 2.1, Fig. 3: 1 A at 2.24 V, 5.6 A at 2.56 V
  plain: { name: "IRFZ44N", starts: [2, 4], rows: [[10, 0.0175]], gate: 20, grows: 16, opens: 3.74 }, // Infineon Rev. 2.1, Fig. 3: 9 A at 4.49 V, 19 A at 4.85 V
  small: { name: "AO3400A", starts: [0.65, 1.45], rows: [[10, 0.0265], [4.5, 0.032], [2.5, 0.048]], gate: 12 }, // Alpha & Omega Rev. 3.1
};
export const FRONT = 47; // A on the first page of the IRLZ44N, with its back held at 25 °C
export const INNER = 0.7; // V on the diode inside at the lamp's current: typical for the AO3400A at 1 A, taken for the IRLZ44N too
export const GUARD = { amps: 2, step: 0.6 }; // assumed: a robot, and a large Schottky diode with as many volts as the 1N5819 of the last lesson at 1 A

/** Ω when it is on: the row at these volts or the next one below them. Without such a row nobody promises anything, and that is null. */
export const promised = (part, volts) => part.rows.find(([row]) => row <= volts)?.[1] ?? null;

/** A that it lets through at so many volts between gate and source, if there are volts enough on it. */
export const lets = ({ grows, opens }, volts) => (volts > opens ? grows * (volts - opens) ** 2 : 0);
/** V between gate and source at which it lets so much through. */
export const needs = ({ grows, opens }, amps) => opens + Math.sqrt(amps / grows);

/** A lamp or a resistor above the MOSFET: { amps, on: V that stand on the MOSFET, watts: its heat, open: how much of the full current flows }. */
export function meet(part, volts, ohms = LAMP.ohms, battery = FULL) {
  const most = battery / (ohms + (promised(part, volts) ?? part.rows.at(-1)[1]));
  const amps = Math.min(most, lets(part, volts));
  const on = battery - amps * ohms;
  return { amps, on, watts: on * amps, open: amps / most };
}

/** The lamp below the source: it lifts the source, until the volts between gate and source just let through what flows. */
export function under(part, gate, ohms = LAMP.ohms, battery = FULL) {
  let [low, high] = [0, Math.min(battery, gate)];
  for (let n = 0; n < 50; n++) {
    const source = (low + high) / 2;
    if (lets(part, gate - source) > source / ohms) low = source;
    else high = source;
  }
  return { source: low, amps: low / ohms, on: battery - low, watts: ((battery - low) * low) / ohms, between: gate - low };
}

/** Its gate joined to its drain: it opens just as far as the volts that are left on it allow. The same as `meet` gives back. */
export function itself(part, ohms = LOAD.ohms, battery = FULL) {
  let [low, high] = [0, battery];
  for (let n = 0; n < 50; n++) {
    const on = (low + high) / 2;
    if (lets(part, on) > (battery - on) / ohms) high = on;
    else low = on;
  }
  return { on: low, amps: (battery - low) / ohms, watts: (low * (battery - low)) / ohms };
}

/** Fully on it is a small resistor: V on it, W of heat, and °C that it gets warmer. */
export function resists(ohms, amps) {
  const [volts, watts] = [ohms * amps, ohms * amps ** 2];
  return { volts, watts, warmer: watts * WARMS };
}

export const LOAD = { ohms: 22, bears: 5 }; // Build: a large resistor, and the W it bears
export const SAVER = 330; // Ω, for the red LED of Build
export const RED = 1.9; // V on that LED at 12 mA, from the lesson on the diode
export const DARK = 1.3; // V that it keeps when only the meter's own current goes through it: assumed

/** 1.5, 0.33 or −2: as few digits as it needs. */
export const show = (value, digits = 2) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");

const kinds = (rows) => (value) => rows.find(([, from, to]) => value >= from && value <= to)?.[0] ?? "wrong";
/** Practice 3: the heat of 4 A in 0.025 Ω, in W. */
export const ASKED = { amps: 4, ohms: 0.025 };
export const judgeHeat = kinds([["right", 0.38, 0.42], ["volts", 0.095, 0.105], ["squares", 15.9, 16.1], ["battery", 23.5, 24.5], ["milli", 380, 420]]);

/** Build, in V, with the learner's own battery of 4.8 to 6.4 V. A minus sign only means that the probes have changed places. */
const measured = (rows) => (value) => kinds(rows)(Math.abs(value));
export const judgeOn = measured([["right", 0, 0.12], ["part", 0.12, 3.3], ["off", 3.3, 6.9]]);
export const judgeLoad = measured([["right", 0, 0.12], ["part", 0.12, 3.8], ["off", 3.8, 6.9]]);
export const judgeHalf = measured([["on", 0, 0.5], ["right", 0.8, 4.4], ["off", 4.4, 6.9]]);
