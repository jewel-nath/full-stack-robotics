// The numbers of this lesson: what a wire takes in volts, how many amperes it bears, how hot a short makes it, and when a fuse opens.
// Copper, tables and the example are those of the Robotics Wiki; fuses are Littelfuse's. What is assumed says so.

export const COPPER = 0.0172; // Ω for 1 m of 1 mm², at 20 °C
const WARMER = 0.00393; // so much more of its Ω for each °C
const STORES = 3.45; // J that warm 1 cm³ of copper by 1 °C: the figure behind the k of IEC 60364, which wire.test.js compares
export const ROOM = 25; // °C

/** The pack of ../battery/cell.js: 3S2P of Molicel P28A, full. V, and the Ω inside. */
export const PACK = { volts: 12.6, ohms: 0.03 };
export const ARM = { amps: 3.5, long: 1, size: 0.5 }; // assumed: what an arm takes, m of its cable one way, and mm²

/**
 * mm², the AWG that shops sell for it, and the A that a wire with a coat of PVC bears for good in air of 40 °C: closed in, and free in air. IEC 60204-1, table 6, as in the
 * calculator of the Robotics Wiki. For 0.5 mm² closed in the standard has no figure: there it is the wiki's careful half of another table.
 */
export const SIZES = [
  { size: 0.5, awg: 20, closed: 5.3, free: 7.1 }, { size: 0.75, awg: 19, closed: 7.6, free: 9.1 }, { size: 1, awg: 18, closed: 10.3, free: 12.4 }, { size: 1.5, awg: 16, closed: 13.5, free: 16.1 },
  { size: 2.5, awg: 14, closed: 18.3, free: 22 }, { size: 4, awg: 12, closed: 24, free: 30 }, { size: 6, awg: 10, closed: 31, free: 37 },
];
export const PAIRS = 4; // loaded pairs in one bundle
export const COAT = { always: 70, gives: 160, silicone: 200 }; // °C: PVC for good and in a short, and silicone for good
export const FUSES = [1, 2, 3, 5, 7.5, 10, 15, 20, 25, 30, 40]; // A
export const LOADED = 0.75; // of its number: more a fuse should not carry for long, says Littelfuse's guide
export const HUGE = 40;
export const LOOSE = 30; // A, when two wires touch only lightly: assumed

/** Littelfuse ATOF: A²s until the strip has melted, the Ω of a cold one, and for 5 A its line, [A, s], read from the drawing in its data sheet. */
export const BLADE = { melts: { 1: 0.4, 5: 26, 15: 340, 40: 3300 }, ohms: { 5: 0.01785 }, volts: 32, breaks: 1000, holds: 1.1 };
export const LINE = [[5.5, 10000], [5.75, 1230], [6.27, 40.7], [6.76, 3.55], [6.99, 2.14], [7.38, 1.4], [7.76, 1.02], [8.02, 0.861], [8.36, 0.671], [8.75, 0.554], [9.24, 0.457], [10, 0.362], [11.24, 0.273], [13, 0.199], [15.1, 0.145], [17.47, 0.107], [20.3, 0.0791], [23.78, 0.0581], [27.28, 0.0445], [30.02, 0.0369]];
export const BEYOND = [50, 0.0104]; // where the drawing has ended: from the 26 A²s

export const FULL_OF = { farads: 0.001, ohms: 0.1, through: 100 }; // capacitors of the motor drivers, assumed; the Ω of pack and wire; and the resistor for the pre-charge
export const RUBBED = 30; // cm from the battery

export const WHEEL = { amps: 8, long: 2, size: 1 }; // Practice 1
export const PLAIN = { amps: 6, bears: 10.3 }; // Practice 2

/** Build: 5 m of a pair of 24 AWG, so 10 m of wire, three times 22 Ω as a load, and one new AA. */
export const CABLE = { long: 5, awg: 24, copper: 0.095, aluminium: 0.145 }; // Ω for 1 m, the most that a maker allows
export const CELL = { volts: 1.58, ohms: 0.2 }; // as in ../battery/cell.js
export const LOAD = { each: 22, count: 3 };
export const SOFT = { ohms: 330, farads: 0.001, waits: 2 }; // Ω, F, and s that one counts

export const areaOf = (awg) => (Math.PI / 4) * (0.127 * 92 ** ((36 - awg) / 39)) ** 2; // mm²
/** Ω of a cable of so many m, there and back. */
export const ohmsOf = (long, size) => (COPPER * 2 * long) / size;
export const lost = (amps, long, size) => amps * ohmsOf(long, size);
/** The A that a size bears in this place. In a bundle n pairs cool like one, so each bears √n less: the wiki's own rule. */
export const bears = (one, place) => (place === "bundle" ? one.closed / Math.sqrt(PAIRS) : one[place]);
export const fuseFor = (amps) => FUSES.find((one) => one >= amps / LOADED - 1e-9);
export const wireFor = (fuse) => SIZES.find((one) => one.closed >= fuse);

/** How warm a wire of 1 mm² × `size` gets: [s, °C], and after how many s its fuse has melted. `amps(ohms)` is what flows when the cable has so many Ω. No heat leaves it in so short a time. */
export function heated({ size, long = 1, until = 1, melts = Infinity, from = ROOM, amps }) {
  const points = [[0, from]];
  const step = until / 20000;
  let [warm, squares, ended] = [from, 0, null];
  for (let n = 1; n <= 20000; n++) {
    const more = 1 + WARMER * (warm - 20);
    const now = ended === null ? amps(ohmsOf(long, size) * more) : 0;
    warm += ((now * now * COPPER * more) / (size * size) / STORES) * step; // W in 1 cm³, over what warms it
    squares += now * now * step;
    if (ended === null && squares >= melts) ended = n * step;
    if (n % 100 === 0) points.push([n * step, warm]);
  }
  return { points, ended, warm, squares };
}
/** The A of a short over this cable, with a fuse in it or without. */
export const shorted = (more = 0) => (ohms) => PACK.volts / (PACK.ohms + more + ohms);
/** When a line of heated() reaches so many °C. */
export const reaches = ({ points }, degrees) => points.find(([, warm]) => warm >= degrees)?.[0];

const SHORT = { size: ARM.size, long: ARM.long };
export const BARE = heated({ ...SHORT, amps: shorted() });
export const FUSED = heated({ ...SHORT, until: 0.01, melts: BLADE.melts[5], amps: shorted(BLADE.ohms[5]) });
export const LIGHTLY = heated({ ...SHORT, until: 10, amps: () => LOOSE });

/** After how many s a 5 A fuse opens, typically. Up to 1.1 times its number it does not. */
export function opens(amps) {
  if (amps <= 5 * BLADE.holds) return Infinity;
  const line = [...LINE, BEYOND];
  const n = Math.max(1, line.findIndex(([at]) => at >= amps));
  const [[a0, s0], [a1, s1]] = [line[n - 1], line[n]];
  return s0 * (s1 / s0) ** (Math.log(amps / a0) / Math.log(a1 / a0));
}
/** What goes through a fuse, in A²s, when empty capacitors fill through so many Ω. */
export const surge = ({ farads, ohms }, volts = PACK.volts) => (volts * volts * farads) / (2 * ohms);

export const loadOhms = LOAD.each / LOAD.count;
/** What flows in Build when a metre of its cable has so many Ω, and what is lost there. */
export function built(each = COPPER / areaOf(CABLE.awg)) {
  const cable = 2 * CABLE.long * each;
  const amps = CELL.volts / (CELL.ohms + loadOhms + cable);
  return { cable, amps, lost: amps * cable, held: amps * loadOhms };
}
/** The Ω of the reader's own cable, from the mV lost in it and the V at the load. */
export const cableOhms = (milli, held) => milli / 1000 / (held / loadOhms);

/** 1.5, 0.33 or 12: as few digits as it needs. */
export const show = (value, digits = 2) => String(Number(value.toFixed(digits)) || 0);
const near = (value, goal, off) => Math.abs(value - goal) <= off;

/** Practice 1: the volts that the wheel's cable takes. */
export function judgeLost(value) {
  const right = lost(WHEEL.amps, WHEEL.long, WHEEL.size);
  if (near(value, right, 0.012)) return "right";
  if (near(value, right / 2, 0.01)) return "one";
  if (near(value, ohmsOf(WHEEL.long, WHEEL.size), 0.002)) return "ohms";
  if (near(value, PACK.volts - right, 0.06)) return "left";
  return "wrong";
}
/** Practice 2: the fuse for 6 A and a wire that bears 10.3. */
export function judgeFuse(value) {
  if (value === fuseFor(PLAIN.amps)) return "right";
  if (near(value, PLAIN.amps / LOADED, 0.01)) return "between";
  if (value > PLAIN.bears) return "large";
  if (value === 7.5) return "tight";
  return value < 7.5 ? "small" : "none";
}
/** Build: the volts that the reader foretells for the cable. */
export function judgeForetold(value) {
  const { amps, cable, lost: right, held } = built();
  if (near(value, right, 0.006)) return "right";
  if (near(value, held, 0.03)) return "all";
  if (near(value, amps / cable, 0.01) || near(value, cable / amps, 0.1)) return "turned";
  return "wrong";
}
/** Build: the Ω of the reader's own cable. */
export function judgeCable(value, milli, held) {
  const own = cableOhms(milli, held);
  if (near(value, own, own * 0.06)) return "right";
  if (near(value, own / (2 * CABLE.long), own * 0.006)) return "metre";
  if (near(value, own * 1000, own * 60)) return "milli";
  if (near(value, 1 / own, 0.06 / own)) return "turned";
  return "wrong";
}
