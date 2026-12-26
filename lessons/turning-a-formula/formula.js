// The numbers of this lesson, and which reply an answer gets. Distances are in m, times in s and speeds in m/s, where nothing else is said.

export const [DISTANCE, TIME] = [6, 4]; // assumed. The corridor is that of "Proportion"
export const TRIED = [1, 2, 3]; // m/s
/** What is put back in: the right answer, one that was multiplied, and one that was divided the wrong way round. */
export const ANSWERS = { a: DISTANCE / TIME, b: DISTANCE * TIME, c: 0.67 };

export const FARE = { start: 40, each: 12, money: 100 }; // taka, and taka for each km. Assumed
export const PRINTER = { warm: 10, each: 5, all: 60, found: 14 }; // minutes, and the wrong number of parts that somebody found. Assumed
export const PLATE = { wide: 20, room: 600 }; // cm and cm², assumed
export const BELT = { distance: 2, time: 5 }; // assumed

/** The TMP36, a sensor for the temperature: its data sheet gives an offset of 0.5 V, 10 mV for each °C, and 750 mV at 25 °C. */
export const SENSOR = { start: 0.5, each: 0.01, read: 0.75 };
export const sends = (celsius) => SENSOR.start + SENSOR.each * celsius;

export const LOOSE = 3; // coins beside the two packets
export const [FEWEST, MOST] = [2, 4]; // coins in a packet
export const EXAMPLE = { all: 11 }; // until the learner has counted
/** How many coins are in one packet. */
export const packed = ({ all }) => (all - LOOSE) / 2;

/** 1.5, 0.67 or 8.33: two digits after the point at most. */
export const short = (number) => String(Math.round(number * 100) / 100);

// ---- what was typed, and the name of the reply ----

const near = (value, goal, off = 0.02) => Math.abs(value - goal) <= Math.abs(goal) * off;
/** The first of the slips that the number fits to, or whether it is too low or too high. */
function judge(value, right, slips, off) {
  const found = Object.entries({ right, ...slips }).find(([, all]) => [all].flat().some((goal) => near(value, goal, off)));
  return found?.[0] ?? (value < right ? "low" : "high");
}

export function judgePlate(value) {
  const { wide, room } = PLATE;
  return judge(value, room / wide, { times: room * wide, upside: wide / room, minus: room - wide });
}

export function judgeBelt(value) {
  const { distance, time } = BELT;
  return judge(value, distance / time, { times: distance * time, upside: time / distance });
}

export function judgeSensor(value) {
  const { start, each, read } = SENSOR;
  const right = (read - start) / each;
  return judge(value, right, { order: read / each - start, kept: read / each, added: (read + start) / each, half: read - start, times: (read - start) * each, point: [right / 10, right * 10] }, 0.003);
}

/** How many coins the ruler asked for. */
export function judgeAll(all) {
  if (all < LOOSE + 2 * FEWEST) return "few";
  if (all > LOOSE + 2 * MOST) return "many";
  return Number.isInteger(packed({ all })) ? "right" : "odd";
}

/** How many are in one packet, when so many were counted before. */
export function judgePacket(value, mine) {
  if (value === packed(mine)) return "right";
  if (value === mine.all - LOOSE) return "both";
  return Math.abs(value - mine.all / 2) <= 0.5 ? "kept" : "off";
}
