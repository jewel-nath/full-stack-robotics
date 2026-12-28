// The numbers of this lesson: springs, the beat of their own, and what a push in that beat does. All of them are computed.
// The arm, its damping and the rubber below the camera are assumed.

export const HANG = { stiff: 200 }; // N/m, the spring on the wall
export const ARM = { hertz: 3, damp: 0.1 }; // the arm that is pushed
export const MOVE = { hertz: 2, damp: 0.04, way: 10 }; // the arm that is moved by 10 cm
export const MOTOR = 30; // Hz, what shakes under the camera
export const RUBBER = 0.1; // damping of the rubber under the camera
export const HEAVIER = { hertz: 4, times: 4 }; // Practice 1
export const PULLED = { newtons: 6, cm: 2, ask: 15 }; // Practice 2
export const DRONE = 90; // Hz, Practice 4
const G = 9.81; // m/s²
const TURN = 2 * Math.PI;

/** How far a spring stretches, in m. */
export const stretch = (newtons, stiff) => newtons / stiff;
/** The beat of its own, in Hz: `stiff` in N/m, `mass` in kg. */
export const own = (stiff, mass) => Math.sqrt(stiff / mass) / TURN;

/** What is left of the way at the time t, from 1 on, when a thing is let go. `damp` is the damping ratio: 0 never rests, 1 just does not go past. */
export function left(t, hertz, damp) {
  const w = TURN * hertz;
  if (Math.abs(damp - 1) < 1e-6) return Math.exp(-w * t) * (1 + w * t);
  if (damp < 1) {
    const slower = w * Math.sqrt(1 - damp * damp);
    return Math.exp(-damp * w * t) * (Math.cos(slower * t) + ((damp * w) / slower) * Math.sin(slower * t));
  }
  const root = Math.sqrt(damp * damp - 1);
  const [a, b] = [-w * (damp - root), -w * (damp + root)];
  return (a * Math.exp(b * t) - b * Math.exp(a * t)) / (a - b);
}

/** How many times as far it swings as the same push would hold it, when it is pushed `pushes` times a second. */
export function times(pushes, hertz, damp) {
  const r = pushes / hertz;
  return 1 / Math.hypot(1 - r * r, 2 * damp * r);
}
/** How much of a shaking floor gets through to what stands on a spring. */
export function through(pushes, hertz, damp) {
  const r = pushes / hertz;
  return Math.hypot(1, 2 * damp * r) / Math.hypot(1 - r * r, 2 * damp * r);
}

/** How far the hand is off, in cm, when its joint moves by `way` cm in `long` seconds at a steady speed. The stop starts a second shake, the opposite of the first. */
export function off(t, long, { hertz, damp, way } = MOVE) {
  const w = TURN * hertz;
  const one = (since) => (since > 0 ? Math.exp(-damp * w * since) * Math.sin(w * since) : 0);
  return (-way / long / w) * (one(t) - one(t - long));
}
/** How far it swings just after the stop, in cm. */
export function trembles(long, move = MOVE) {
  let most = 0;
  for (let t = long; t < long + 1 / move.hertz; t += 0.002) most = Math.max(most, Math.abs(off(t, long, move)));
  return most;
}

/** The beat of what sinks by so many cm under its own weight, and the seconds of ten shakes. */
export const beatOf = (cm) => Math.sqrt(G / (cm / 100)) / TURN;
export const ten = (cm) => 10 / beatOf(cm);

/** 1.5, 0.33 or −2: as few digits as it needs. */
export const show = (value, digits = 2) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
const near = (value, goal, off) => Math.abs(value - goal) <= off;

/** Practice 1: four times the mass. */
export function judgeHeavier(value) {
  if (near(value, 2, 0.05)) return "right";
  if (near(value, 1, 0.05)) return "quarter";
  if (near(value, 8, 0.1) || near(value, 16, 0.1)) return "faster";
  if (near(value, 4, 0.05)) return "same";
  return "wrong";
}
/** Practice 2: 6 N make 2 cm, so 15 N make 5. */
export function judgePulled(value) {
  if (near(value, 5, 0.05)) return "right";
  if (near(value, 45, 0.1) || near(value, 7.5, 0.05)) return "round";
  if (near(value, 3, 0.05)) return "stiff";
  if (near(value, 11, 0.05)) return "plus";
  return "wrong";
}
/** Build: the seconds that ten shakes took, beside the ones that were foretold. */
export function judgeTen(value, cm) {
  const said = ten(cm);
  if (near(value, said, said * 0.2)) return "right";
  if (near(value, said / 2, said * 0.12)) return "half";
  if (near(value, said * 2, said * 0.3)) return "double";
  if (near(value, said / 10, said * 0.04)) return "one";
  return "wrong";
}
