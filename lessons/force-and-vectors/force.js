// The numbers of this lesson: what several pulls do together, and what one pull does in two directions. All of them are computed, none is measured.

export const GRAVITY = 9.8; // N that the earth pulls 1 kg with; NIST: 9.80665
export const MOON = 1.62; // N, the moon: NASA
export const PAIR = { each: 10, apart: 120 }; // N and degrees: the two robots of the first picture. Assumed, like all pulls here
export const TWO = [4, 3]; // N
export const CORNERS = { t34: [4, 3], t68: [8, 6] }; // two triangles whose third side is a whole number
export const ROPE = 20; // N with which the drone pulls the crate
export const LAMP = 10; // N, about 1 kg
export const CLIMBER = 10; // N, a robot of about 1 kg on a slope
export const THREE = [[10, 0], [8, 90], [6, 210]]; // N and degrees: three robots at one crate
export const DRONE = 1.5; // kg
export const HEAVY = { kg: 2, slope: 30 }; // the robot of Practice 3
export const BANDS = { pin: 10, rest: 6, turned: [90, 240, 300], even: [90, 210, 330] }; // cm from the dot to a pin, cm of a slack rubber band (assumed), and where the pins are, in degrees

const radians = (degrees) => (degrees * Math.PI) / 180;
export const along = (newtons, angle) => newtons * Math.cos(radians(angle));
export const up = (newtons, angle) => newtons * Math.sin(radians(angle));

/** Several pulls, each [N, degrees], as one: how far it goes along and up, how strong it is, and its direction. */
export function together(all) {
  const [x, y] = [along, up].map((part) => all.reduce((sum, [newtons, angle]) => sum + part(newtons, angle), 0));
  return { x, y, newtons: Math.hypot(x, y), angle: (Math.atan2(y, x) * 180) / Math.PI };
}

/** How hard each of two ropes pulls that leave a load at the same angle above the level. */
export const eachRope = (load, angle) => load / (2 * Math.sin(radians(angle)));

/** Where a clip comes to rest that equal rubber bands pull to their pins, in cm from the dot. The pull of a band grows with how far it is stretched. */
export function rests(pins) {
  let [x, y] = [0, 0];
  for (let n = 0; n < 4000; n++) {
    const pull = pins.map((angle) => [along(BANDS.pin, angle) - x, up(BANDS.pin, angle) - y]).map(([dx, dy]) => {
      const far = Math.hypot(dx, dy);
      return [dx, dy].map((one) => (one / far) * Math.max(0, far - BANDS.rest));
    });
    x += 0.02 * pull.reduce((sum, one) => sum + one[0], 0);
    y += 0.02 * pull.reduce((sum, one) => sum + one[1], 0);
  }
  return [x, y];
}

/** 14.7, 5 or −3: one digit after the point at most, with a real minus. */
export const show = (value, digits = 1) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
const near = (value, goal, off) => Math.abs(value - goal) <= off;

/** Practice 2: how hard the rotors of a drone of 1.5 kg have to push while it hovers. */
export function judgeHover(value) {
  if (near(value, DRONE * GRAVITY, 0.35)) return "right"; // with 10 instead of 9.8 it is right too
  if (near(value, DRONE, 0.01)) return "mass";
  if (near(value, DRONE / GRAVITY, 0.01) || near(value, GRAVITY / DRONE, 0.1)) return "divided";
  return "wrong";
}

/** Practice 3: how hard a robot of 2 kg is pulled back on a slope of 30°. */
export function judgeSlope(value) {
  const weight = HEAVY.kg * GRAVITY;
  if (near(value, up(weight, HEAVY.slope), 0.25)) return "right";
  if (near(value, along(weight, HEAVY.slope), 0.4)) return "cosine";
  if (near(value, weight, 0.45)) return "whole";
  if (near(value, up(HEAVY.kg, HEAVY.slope), 0.01)) return "mass";
  return "wrong";
}

/** Build: how many mm the clip lies off the dot. */
export const judgeClip = (value) => (value < 0 ? "off" : value <= 8 ? "right" : value <= 25 ? "near" : "off");
