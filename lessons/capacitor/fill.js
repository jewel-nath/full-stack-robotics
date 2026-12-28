// The numbers of this lesson: how a capacitor fills and empties, and what it holds. Computed from the law of the last lesson.

export const FULL = 6; // V: four cells
export const CIRCUIT = { ohms: 1000, farads: 1000e-6 }; // τ = 1 s
export const LAMP = { ohms: 330, volts: 2, farads: 1000e-6 }; // the LED of the first screen and of Build takes 2 V
export const WIRES = 0.2; // Ω of the wires and the battery alone, assumed
export const BURST = { amps: 0.7, long: 0.001, volts: 3.3, least: 3 }; // A, s, V, V: the radio of a brain begins to send. An ESP32 module takes 3.0 to 3.6 V, its maker says. The current is that of the wiki's example
export const ASKED = { ohms: 10000, farads: 470e-6 }; // Practice 1
export const SERVO = { amps: 0.5, long: 0.002, drop: 0.5 }; // Practice 3
export const BENCH = { ohms: 10000, farads: 1000e-6, drain: 330 }; // Build: τ = 10 s

export const tau = (ohms, farads) => ohms * farads;
/** The volts of a capacitor that was at `from`, after so many seconds on its way to `to`. */
export const volts = (seconds, long, to, from = 0) => to + (from - to) * Math.exp(-seconds / long);
/** What it holds, in ampere-seconds: that many amperes for one second. */
export const holds = (farads, height) => farads * height;
/** By how many volts it sinks while it gives a current. */
export const sinks = (amps, seconds, farads) => (amps * seconds) / farads;
export const needs = (amps, seconds, drop) => (amps * seconds) / drop; // F
export const energy = (farads, height) => (farads * height * height) / 2; // J

/** One step of whatever hangs at it: `ways` are [volts at the far end, ohms]. An LED lets nothing back and wants its 2 V first. */
export function step(height, seconds, farads, ways) {
  let now = height;
  const slices = Math.max(1, Math.ceil(seconds / 0.01));
  for (let n = 0; n < slices; n++) for (const [to, ohms] of ways) now = volts(seconds / slices, ohms * farads, to, now);
  return now;
}
/** How bright an LED looks to an eye, from 0 to 1: a tenth of the current still looks well lit. */
export const looks = (amps, most) => Math.max(0, amps / most) ** 0.4;

/** 4.7, 0.05 or −3: as few digits as it needs. */
export const show = (value, digits = 1) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
const near = (value, goal, share = 0.04) => Math.abs(value - goal) <= goal * share;

/** Practice 1: τ of 10 kΩ and 470 µF, in s. */
export function judgeTau(value) {
  if (near(value, 4.7)) return "right";
  if (near(value, 4700) || near(value, 4700000)) return "micro";
  if (near(value, 23.5)) return "five";
  if (near(value, 0.0047) || near(value, 0.47) || near(value, 47)) return "kilo";
  return "wrong";
}

/** Practice 3: 0.5 A for 2 ms, and it may sink by 0.5 V. How many µF? */
export function judgeServo(value) {
  if (near(value, 2000)) return "right";
  if (near(value, 0.002) || near(value, 2)) return "unit";
  if (near(value, 2000000)) return "seconds";
  if (near(value, 1000) || near(value, 500)) return "half";
  return "wrong";
}

/** Build: the volts after ten seconds, on 6 V or on 4.8 V, with a capacitor that has up to a fifth more or less than is printed on it. */
export function judgeTen(value) {
  if (value >= 2.6 && value <= 4.7) return "right";
  if (value < 0.3) return "none";
  if (value < 2.6) return "early";
  if (value <= 6.8) return "full";
  return "wrong";
}
/** Build: the µF of one's own, from the seconds up to 63 %. */
export function judgeOwn(value, seconds) {
  const goal = seconds * 100;
  if (near(value, goal, 0.02)) return "right";
  if (near(value, goal / 1e6) || near(value, goal / 1000)) return "farads";
  if (near(value, seconds * 10) || near(value, seconds * 1000) || near(value, seconds * 10000)) return "point";
  return "wrong";
}
