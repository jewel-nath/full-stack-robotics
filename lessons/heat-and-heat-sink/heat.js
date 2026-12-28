// The numbers of this lesson: heat on its way out of a motor and of a chip. The motor is a maxon RE 26 and the chip sits in a TO-220 body, both as their
// makers say. Mounts, fans and the ice are assumed, and what comes out of them is computed.

export const ROOM = 25; // °C
export const MOTOR = { inside: 4.2, outside: 9.7, quick: 15.9, slow: 728, most: 125 }; // °C/W from winding to housing and from housing to air, s and s of the two time constants, °C that the winding bears: maxon's data sheet
export const MOUNTS = { air: 9.7, plate: 4, box: 20 }; // °C/W from the housing outwards: hanging in air, bolted to a metal plate, in a closed printed box. The last two are assumed
export const CHIP = { alone: 62, inside: 1.4, grease: 0.5, most: 150, watts: 3 }; // °C/W, °C and W: a transistor in a TO-220 body, Infineon's IRLZ44N. The watts are assumed, and 150 °C is a little below its 175
export const SINK = { base: 0.0016, fin: 0.002, still: 10, blown: 40 }; // m² of a plate of 4 × 4 cm and of a fin of 2.5 cm on both sides, and W for each m² and °C that still and moving air take. The last two are assumed
export const SLAB = { area: 0.0016, thick: 0.005, gap: 0.0001 }; // m², m, m
export const PASSES = { aluminium: 167, steel: 50, plastic: 0.13, gap: 0.026 }; // W for each m and °C: 6061, plain steel, PLA and still air
export const ICE = 334; // J that melt a gram of ice

export const warm = (watts, ...ways) => ROOM + watts * ways.reduce((sum, one) => sum + one, 0);
/** °C/W of something 4 × 4 cm large that lies in the way. */
export const through = (kind) => (kind === "gap" ? SLAB.gap : SLAB.thick) / (PASSES[kind] * SLAB.area);
/** °C/W of a heat sink with so many fins, to the air. */
export const sink = (fins, blown) => 1 / ((blown ? SINK.blown : SINK.still) * (SINK.base + SINK.fin * fins));
/** The chip, with its heat sink or without. */
export const chip = (fins, blown) => (fins ? warm(CHIP.watts, CHIP.inside, CHIP.grease, sink(fins, blown)) : warm(CHIP.watts, blown ? CHIP.alone / 2 : CHIP.alone));

/** Winding and housing after so many seconds with so many watts, from cold: the one is quick, the other slow. */
export function motorAt(seconds, watts) {
  const housing = ROOM + watts * MOTOR.outside * (1 - Math.exp(-seconds / MOTOR.slow));
  return { housing, winding: housing + watts * MOTOR.inside * (1 - Math.exp(-seconds / MOTOR.quick)) };
}

/** How long a motor bears `times` its rated torque: twice the torque is four times the heat. `before` is the share that it did until then. */
export const bears = (times, before = 0) => (times <= 1 ? Infinity : MOTOR.quick * Math.log((times ** 2 - before ** 2) / (times ** 2 - 1)));

/** Pushes of `on` seconds with `off` seconds of rest, as a share of what the winding bears: [time, warmth]. */
export function pushes(times, on, off, count) {
  let warmth = 0;
  const all = [[0, 0]];
  for (let n = 0; n < count; n++) for (const [long, goal] of [[on, times ** 2], [off, 0]]) {
    const [from, start] = [warmth, all.at(-1)[0]];
    for (let k = 1; k <= 12; k++) all.push([start + (long * k) / 12, goal + (from - goal) * Math.exp(-(long * k) / 12 / MOTOR.quick)]);
    warmth = all.at(-1)[1];
  }
  return all;
}

export const melts = (grams, minutes) => (grams * ICE) / (minutes * 60); // W

/** 4.6, 85 or −3: as few digits as it needs. */
export const show = (value, digits = 1) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
const near = (value, goal, off) => Math.abs(value - goal) <= off;

/** Practice 1: 3 W, 20 °C/W altogether, a room of 30 °C. */
export function judgeChip(value) {
  if (near(value, 90, 0.5)) return "right";
  if (near(value, 60, 0.5)) return "room";
  if (near(value, 85, 0.5)) return "other";
  if (near(value, 6.7, 0.1) || near(value, 36.7, 0.3)) return "divided";
  return "wrong";
}
/** Practice 3: a housing with 8 °C/W may get 85 °C warm in a room of 25 °C. How many W? */
export function judgeWatts(value) {
  if (near(value, 7.5, 0.06)) return "right";
  if (near(value, 10.6, 0.1)) return "room";
  if (near(value, 480, 1)) return "times";
  if (near(value, 60, 0.5)) return "half";
  return "wrong";
}
/** Build: the W that go into the ice. */
export function judgeIce(value, grams, minutes) {
  const goal = melts(grams, minutes);
  if (near(value, goal, goal * 0.03)) return "right";
  if (near(value, goal * 60, goal * 2)) return "minutes";
  if (near(value, grams * ICE, 5)) return "joules";
  return "wrong";
}
