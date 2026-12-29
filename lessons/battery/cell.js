// The numbers of this lesson: how long a battery lasts, how far its voltage sinks, and what cells in a row and side by side make together.
// The lines of the four kinds are read from their makers' graphs. What is assumed says so.

export const PACK = { label: 2000, share: 0.85 }; // mAh, and the part that one plans with: assumed, as in ../safety-factor/safety.js and in the Robotics Wiki
export const MEAN = { from: 100, to: 1000, first: 200 }; // mA that a robot takes on average
export const TWO = [{ mah: 10000, volts: 3.6 }, { mah: 4000, volts: 18 }]; // a power bank and the battery of a drill
export const BOX = { hours: 1, volts: 3.6 }; // of the boxes in which the two are counted

/** Four AA cells: V with nothing joined to them, and the ohms inside all four. New ones 0.25 Ω each, within the 0.15 to 0.3 Ω of Energizer; old ones assumed. */
export const FOUR = { fresh: { open: 6, ohms: 1 }, old: { open: 5.9, ohms: 2.4 } };
export const STARTS = { amps: 1, least: 4 }; // A when the motors start, and the V that this brain's battery has to keep: assumed

/** V over the part that is used up, in %. AA alkaline through 10 Ω, Eneloop at 400 mA, Molicel P28A at 0.56 A, Lithium Werks 26650 at 2.6 A, each down to where its maker stops. */
export const KINDS = {
  alkaline: [[0, 1.5], [2, 1.48], [5, 1.46], [10, 1.42], [20, 1.37], [30, 1.32], [40, 1.29], [50, 1.26], [60, 1.23], [70, 1.19], [80, 1.15], [90, 1.07], [95, 0.98], [98, 0.88], [100, 0.8]],
  nimh: [[0, 1.42], [2, 1.39], [5, 1.36], [10, 1.33], [20, 1.29], [30, 1.29], [40, 1.28], [50, 1.28], [60, 1.27], [70, 1.25], [80, 1.23], [90, 1.19], [95, 1.15], [98, 1.1], [100, 1]],
  liion: [[0, 4.18], [2, 4.13], [5, 4.1], [10, 4.05], [20, 3.94], [30, 3.85], [40, 3.75], [50, 3.66], [60, 3.6], [70, 3.52], [80, 3.42], [90, 3.21], [95, 3.01], [98, 2.8], [100, 2.5]],
  lfp: [[0, 3.45], [2, 3.3], [5, 3.29], [10, 3.28], [20, 3.27], [30, 3.25], [40, 3.24], [50, 3.23], [60, 3.21], [70, 3.19], [80, 3.15], [90, 3.07], [95, 2.9], [98, 2.62], [100, 2]],
};
/** The same alkaline AA through 10 Ω and through 3.9 Ω: how many mAh it gives until 0.8 V. Added up from its maker's lines, for an hour a day. */
export const PULLED = { soft: { ohms: 10, mah: 2470 }, hard: { ohms: 3.9, mah: 2120, line: [[0, 1.5], [2, 1.43], [5, 1.38], [10, 1.31], [20, 1.22], [30, 1.18], [40, 1.14], [50, 1.11], [60, 1.07], [70, 1.03], [80, 0.99], [90, 0.91], [95, 0.85], [100, 0.8]] } };

export const CELL = { volts: 3.6, full: 4.2, empty: 2.5, hours: 2.8, ohms: 0.02, amps: 35 }; // Molicel P28A: V, Ah, Ω, and the most A that it may give
export const POUCH = { hours: 2, most: 2 }; // Ah, and C: a flat cell for a gadget gives 1C or 2C, says the Robotics Wiki
/** How the P28A is charged: [min, V], and [min, A] from the moment it has reached 4.2 V. Read from its maker's graph. */
export const CHARGED = {
  amps: 2.8, holds: 53.6, share: 91, ends: 78,
  volts: [[0, 3.14], [1, 3.34], [2.3, 3.44], [12.2, 3.61], [17.3, 3.67], [27.3, 3.77], [32.2, 3.84], [42.2, 3.99], [47.2, 4.07], [53.6, 4.2], [78, 4.2]],
  current: [[0, 2.8], [53.6, 2.8], [54, 2.51], [54.5, 2.2], [55.3, 1.9], [56.2, 1.6], [57.3, 1.3], [58.7, 1], [60.7, 0.7], [63.8, 0.4], [65.5, 0.3], [73.1, 0.1], [78, 0.07]],
};
export const GUARD = { low: 2.7, high: 4.25, amps: 50 }; // V for one cell, and A: LLT's board for three cells in a row, from the Robotics Wiki
export const PLANE = { free: 100, asked: 160 }; // Wh: up to here it may come along, and up to there if the airline says yes (FAA)

export const LAMPS = { label: 2600, mean: 650 }; // Practice 1: mAh and mA
export const LABEL = { rows: 2, aside: 2 }; // Practice 2
export const CLIMB = { amps: 1.5 }; // Practice 3

/** Build: three resistors side by side as a load, and what we expect of a new and a used cell. The used one is assumed. */
export const LOAD = { each: 22, count: 3, watts: 0.25, from: 70, to: 155 }; // Ω and W; °C of the air up to which it bears all of its W, and where it bears none: Yageo CFR-25
/** How warm a resistor gets in a room of so many °C, from these two limits. */
export const gets = (watts, room = 25) => room + (watts / LOAD.watts) * (LOAD.to - LOAD.from);
export const EXPECT = { fresh: { open: 1.58, ohms: 0.2 }, used: { open: 1.35, ohms: 0.6 } };
export const HOUR = { volts: 1.2, mah: 2300, amps: 0.16, sinks: { 0: 1.5, 30: 1.44, 60: 1.4 } }; // for the 0.16 A that our load takes on average, between the two lines of PULLED: mAh, and V after so many min

export const loadOhms = LOAD.each / LOAD.count;
export const hoursOf = (mah, share, mean) => (mah * share) / mean;
export const energyOf = (mah, volts) => (mah / 1000) * volts; // Wh
/** What is left at the poles while so many A flow. */
export const under = ({ open, ohms }, amps) => open - amps * ohms;
export const warms = (amps, ohms) => amps * amps * ohms; // W inside the battery
/** The same when the load is a resistor, whose current follows the volts. */
export const loaded = ({ open, ohms }, load) => (open * load) / (load + ohms);
/** So many cells in a row, and so many rows side by side. */
export const pack = (rows, aside, cell = CELL) => ({ volts: rows * cell.volts, full: rows * cell.full, empty: rows * cell.empty, hours: aside * cell.hours, watts: rows * cell.volts * aside * cell.hours, ohms: (rows * cell.ohms) / aside });
/** The volts of a kind when so many % are used up. */
export function voltsAt(line, used) {
  const n = Math.max(1, line.findIndex(([at]) => at >= used));
  const [[x0, y0], [x1, y1]] = [line[n - 1], line[n]];
  return y0 + ((used - x0) / (x1 - x0)) * (y1 - y0);
}
/** The ohms inside a cell that loses so many mV while it keeps so many V on our load. */
export const inner = (milli, volts) => milli / 1000 / (volts / loadOhms);

/** 1.5, 0.33 or 12: as few digits as it needs. */
export const show = (value, digits = 2) => String(Number(value.toFixed(digits)) || 0);
const near = (value, goal, off) => Math.abs(value - goal) <= off;

/** Practice 1: how many hours. */
export function judgeHours(value) {
  if (near(value, hoursOf(LAMPS.label, PACK.share, LAMPS.mean), 0.06)) return "right";
  if (near(value, LAMPS.label / LAMPS.mean, 0.05)) return "all";
  if (near(value, LAMPS.mean / LAMPS.label, 0.05)) return "turned";
  return "wrong";
}
/** Practice 2: the volts of a full 2S2P. */
export function judgeFull(value) {
  if (near(value, pack(LABEL.rows, LABEL.aside).full, 0.05)) return "right";
  if (near(value, pack(LABEL.rows, LABEL.aside).volts, 0.05)) return "usual";
  if (near(value, 4 * CELL.full, 0.05) || near(value, 4 * CELL.volts, 0.05)) return "four";
  if (near(value, CELL.full, 0.05)) return "one";
  return "wrong";
}
/** Practice 3: four new AA uphill. */
export function judgeUnder(value) {
  const lost = CLIMB.amps * FOUR.fresh.ohms;
  if (near(value, FOUR.fresh.open - lost, 0.05)) return "right";
  if (near(value, lost, 0.05)) return "lost";
  if (near(value, FOUR.fresh.open - lost / 4, 0.05)) return "one";
  return "wrong";
}
/** Build: the ohms inside the reader's own cell. */
export function judgeInner(value, milli, volts) {
  const own = inner(milli, volts);
  if (near(value, own, Math.max(0.006, own * 0.1))) return "right";
  if (near(value, own * 1000, own * 100)) return "milli";
  if (near(value, 1 / own, 0.1 / own)) return "turned";
  if (near(value, volts / loadOhms, 0.012)) return "amps";
  return "wrong";
}
/** Build: for how many hours a new cell feeds the load. */
export function judgeLasts(value) {
  if (value >= 12 && value <= 17) return "right";
  if (near(value, HOUR.mah / HOUR.amps, 2000)) return "milli";
  if (near(value, HOUR.amps / (HOUR.mah / 1000), 0.01)) return "turned";
  return "wrong";
}
