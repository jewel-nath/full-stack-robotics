// The sums of this lesson: a robot whose six parts stand one after the other in a loop, and a meter whose two probes touch it.
//
//   place 1 ─ switch ─ 2 ─ fuse ─ 3 ─ plug ─ 4
//      battery                             motor
//   place 0 ───────────── wire ──────────── 5
//
// The motor is the yellow one of the H-bridge lesson, the meter a DT-830D.

import { FREE_CURRENT, MOTOR_OHMS } from "../h-bridge/circuit.js";
import { LED, SAVER } from "../voltage-current-resistance/circuit.js";

export const BATTERY = 6; // V, four AA cells
export const PARTS = ["battery", "switch", "fuse", "plug", "motor", "wire"]; // part n lies between place n and the next one
export const PLACES = PARTS.length;
const CELLS_OHMS = 0.6; // 0.15 Ω in each of the four cells, the low end of what Energizer gives. It counts only where nothing else holds the current back
const SETTLING = 0.35; // s, assumed in the H-bridge lesson: how fast the wheel follows

/** The inside of the meter, between its two probes. */
export const METER = {
  leads: 0.2, // Ω: lygte-info.dk measured 0.098 Ω in one lead of a DT-830B
  volts: 1e6, // Ω on V: the DT830 manual, and measured by lygte-info.dk
  milli: 1, // Ω on mA: the resistor that lygte-info.dk found in a DT-830B
  large: 0.01, // Ω at 10A: the same
  beep: 50, // Ω: below that it beeps, says the DT830 manual
};
export const FUSE = { amps: 0.25, ohms: 1.23, melts: 0.04 }; // the DT830 manual asks for F 250 mA; Ω and A²s are those of Littelfuse's 0217.250
const KILO = 20000; // Ω: from here on the dial of a DT-830D writes a k
const USUAL = { V: 20, Ω: 2000, mA: 200, "10A": 20 }; // the range that is meant when the dial shows only letters

/** The two places where the probes stand when they lie across a part: the red one on the side of the battery's +. */
export function across(part) {
  const n = PARTS.indexOf(part);
  return n ? { red: n, black: (n + 1) % PLACES } : { red: 1, black: 0 };
}

/** What the screen shows of a value: its digits, or a 1 alone when it is more than the range can show. The most is 1999, without its point. */
export function digits(value, range) {
  const sign = value < 0 ? "−" : "";
  const [size, most] = [Math.abs(value), range].map((one) => (range >= KILO ? one / 1000 : one)); // the 20k counts in thousands, the 2000 beside it does not
  const all = size.toFixed(4 - String(most).length).padStart(3, "0"); // 1.999, 19.99, 199.9 or 1999, and 000 for a zero without a point
  return Number(all.replace(".", "")) > 1999 ? { over: true, text: `${sign}1` } : { over: false, text: (Number(all) ? sign : "") + all };
}

export class Robot {
  battery = BATTERY; // V. Below 0 it is in the wrong way round
  led = false; // whether it is the circuit with the LED: then 330 Ω stand in the place of the fuse, and the LED in that of the motor
  on = false; // the switch
  fault = null; // one of PARTS, which does not let the current through
  own = 0; // V that the turning motor makes itself
  dial = "OFF"; // OFF, V, Ω, beep, mA, 10A
  range = null;
  hole = "VΩmA"; // of the red lead, or 10A. The black one is always in COM
  red = null; // the places of the probes
  black = null;
  fuse = true; // the meter's own
  heat = 0; // A²s that it has had

  set(change) {
    if ("dial" in change) this.range = change.range ?? USUAL[change.dial] ?? null;
    if ("fuse" in change) this.heat = 0;
    Object.assign(this, change);
  }

  get touching() {
    return this.red !== null && this.black !== null && this.red !== this.black;
  }

  /** What the meter is for the circuit: ohms between its two probes. The million on V lets nothing through that counts here. */
  get between() {
    if (!this.touching) return Infinity;
    if (this.hole === "10A") return METER.large + METER.leads; // whatever the dial says
    return this.dial === "mA" && this.fuse ? METER.milli + FUSE.ohms + METER.leads : Infinity;
  }

  /** Whether the meter joins the two ends of the battery. */
  get shorted() {
    return this.between < Infinity && this.red + this.black === 1;
  }

  /** Volts that a part adds on the way from its place to the next, and its ohms. */
  part(name) {
    const open = this.fault === name || (name === "switch" && !this.on);
    if (name === "battery") return { volts: this.battery, ohms: open ? Infinity : this.shorted ? CELLS_OHMS : 0 };
    if (this.led && name === "fuse") return { volts: 0, ohms: SAVER };
    if (this.led && name === "motor") return { volts: this.on || this.between < Infinity ? -LED.keeps : 0, ohms: 0 }; // without a current nothing falls in it
    if (name === "motor") return { volts: -this.own, ohms: open ? Infinity : MOTOR_OHMS };
    return { volts: 0, ohms: open ? Infinity : 0 };
  }

  /** The volts of every place against place 0, null where nothing is joined to it, and the amperes in the motor and in the meter. */
  get state() {
    const TINY = 1e-6; // Ω, so that no way has none at all
    const parts = PARTS.map((name) => this.part(name));
    const [a, b] = this.touching ? [this.red, this.black] : [0, 1];
    const way = (from, to) => {
      const all = [];
      for (let n = from; n !== to; n = (n + 1) % PLACES) all.push(n);
      return { all, volts: all.reduce((sum, n) => sum + parts[n].volts, 0), pass: 1 / (all.reduce((sum, n) => sum + parts[n].ohms, 0) + TINY) };
    };
    const [there, back] = [way(a, b), way(b, a)]; // the two ways round from the red probe to the black one
    const meter = 1 / this.between;
    const all = there.pass + back.pass + meter;
    const drop = all ? (back.volts * back.pass - there.volts * there.pass) / all : 0; // of the red place over the black one
    const amps = PARTS.map((_, n) => (there.all.includes(n) ? (there.volts + drop) * there.pass : (back.volts - drop) * back.pass));
    const volts = Array(PLACES).fill(null);
    volts[0] = 0;
    for (let round = 0; round < PLACES; round++) {
      parts.forEach((part, n) => {
        const next = (n + 1) % PLACES;
        const rise = part.volts - amps[n] * part.ohms;
        if (part.ohms === Infinity) return;
        if (volts[n] !== null && volts[next] === null) volts[next] = volts[n] + rise;
        if (volts[next] !== null && volts[n] === null) volts[n] = volts[next] - rise;
      });
      if (meter && volts[a] !== null && volts[b] === null) volts[b] = volts[a] - drop;
      if (meter && volts[b] !== null && volts[a] === null) volts[a] = volts[b] + drop;
    }
    return { volts, amps: amps[4], through: drop * meter };
  }

  /** What stands on the meter's screen: { text, over, beeps }. `lost` says that another battery pushes too, and that the number means nothing. */
  get reading() {
    const { dial, range, hole, touching, red, black } = this;
    const blank = { text: "", over: false, beeps: false, lost: false };
    if (dial === "OFF") return blank;
    const { volts, through } = this.state;
    const inside = touching && hole !== "10A"; // whether the probes lead to what the dial asks for
    const apart = inside && volts[red] !== null && volts[black] !== null ? volts[red] - volts[black] : 0;
    if (dial === "V") return { ...blank, ...digits(apart, range) };
    if (dial === "10A") return { ...blank, ...digits(hole === "10A" ? through : 0, range) };
    if (dial === "mA") return { ...blank, ...digits(hole === "10A" ? 0 : through * 1000, range) };
    if (Math.abs(apart) > 0.01) return { ...blank, lost: true };
    const ohms = inside ? this.ohms(red, black) : Infinity;
    if (dial === "Ω") return { ...blank, ...(ohms === Infinity ? { over: true, text: "1" } : digits(ohms, range)) };
    return ohms < METER.beep ? { ...blank, text: "000", beeps: true } : { ...blank, over: true, text: "1" };
  }

  /** The ohms between two places, by both ways round. */
  ohms(a, b) {
    const way = (from, to) => {
      let sum = 0;
      for (let n = from; n !== to; n = (n + 1) % PLACES) sum += this.part(PARTS[n]).ohms;
      return sum;
    };
    const [one, other] = [way(a, b), way(b, a)];
    if (one === Infinity || other === Infinity) return Math.min(one, other);
    return one + other ? (one * other) / (one + other) : 0;
  }

  /** Lets time go on. Returns true when the meter's fuse has just melted. */
  step(seconds) {
    for (let left = seconds; left > 1e-9; left -= 0.002) {
      const dt = Math.min(left, 0.002);
      const { amps, through } = this.state;
      const gain = this.led ? 0 : (MOTOR_OHMS / SETTLING) * dt;
      const pushed = this.own + amps * gain;
      this.own = Math.abs(pushed) <= FREE_CURRENT * gain ? 0 : pushed - Math.sign(pushed) * FREE_CURRENT * gain;
      if (this.hole === "10A" || this.dial !== "mA" || !this.fuse) continue;
      this.heat = Math.abs(through) > FUSE.amps ? this.heat + through ** 2 * dt : 0;
      if (this.heat < FUSE.melts) continue;
      this.fuse = false;
      return true;
    }
    return false;
  }
}

/** Of so many parts in a row, how many touches find the broken one when each cuts what is left in half. */
export const touches = (parts) => Math.ceil(Math.log2(parts));

/** The value of the common row E24 that is nearest to a measured one: what the rings of that resistor should say. */
export function nearest(ohms) {
  const E24 = [10, 11, 12, 13, 15, 16, 18, 20, 22, 24, 27, 30, 33, 36, 39, 43, 47, 51, 56, 62, 68, 75, 82, 91, 100];
  const tens = 10 ** (Math.floor(Math.log10(ohms)) - 1);
  return Math.round(E24.reduce((best, one) => (Math.abs(one * tens - ohms) < Math.abs(best * tens - ohms) ? one : best)) * tens);
}
