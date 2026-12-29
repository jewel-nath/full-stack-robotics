// The numbers of this lesson, without any drawing: when a program looks, how far a robot drives meanwhile, what a clock says that begins again at 0, and how long a round of
// loop() takes. Times are ms and ways are mm, so that all sums are whole. What is assumed says so.

export const ROBOT = { speed: 0.5, start: 1400, near: 300 }; // m/s, which is mm in a ms, and mm from the wall. It stops at once. Assumed
export const ROUND = 7; // ms for one round of a loop that waits for nothing. Assumed, and long: a real one often takes far less
export const BLINK = 1000; // ms, of the first screen

/** How far the wall is after so many ms, if nobody stops the robot. */
export const wallAfter = (ms) => Math.max(0, ROBOT.start - ROBOT.speed * ms);
export const HIT = ROBOT.start / ROBOT.speed; // ms
/** How many mm it drives from one look to the next, when a loop has two delays of so many ms. */
export const blind = (delay) => 2 * delay * ROBOT.speed;
/** When a robot that looks every `gap` ms stops: the first look that finds the wall nearer than 300 mm. Null when it has hit the wall before. */
export function stops(gap) {
  for (let now = 0; now < HIT; now += gap) if (wallAfter(now) < ROBOT.near) return now;
  return null;
}
/** All looks up to a time. */
export const looks = (gap, until) => Array.from({ length: Math.floor(until / gap) + 1 }, (_, n) => n * gap);

/** The moments at which a light turns round that is due every `every` ms, in rounds of `round` ms. `drifts` is `last = now`, else it is `last += every`. */
export function turns(every, round, until, drifts = true) {
  const all = [];
  for (let now = 0, last = 0; now <= until; now += round) {
    if (now - last < every) continue;
    last = drifts ? now : last + every;
    all.push(now);
  }
  return all;
}

// ---- a clock that begins again at 0 ----

export const FULL = 2 ** 32; // so many ms fit into a uint32_t
export const DAYS = FULL / 1000 / 60 / 60 / 24;
/** What a uint32_t makes of a sum: what is below 0 goes on at the top, and what is too large at 0. */
export const wrapped = (sum) => ((sum % FULL) + FULL) % FULL;
export const LAST = FULL - 96; // 4,294,967,200: 96 ms before the clock begins again
export const EVERY = 500;
/** What two programs do from LAST on, in rounds of 7 ms: after how many ms each of them turns its light round. One asks `now >= next`, the other `now - last >= 500`. */
export function overTheEnd(until) {
  const [byNext, bySince] = [[], []];
  let [next, last] = [wrapped(LAST + EVERY), LAST];
  for (let gone = ROUND; gone <= until; gone += ROUND) {
    const now = wrapped(LAST + gone);
    if (now >= next) {
      byNext.push(gone);
      next = wrapped(now + EVERY);
    }
    if (wrapped(now - last) >= EVERY) {
      bySince.push(gone);
      last = wrapped(last + EVERY);
    }
  }
  return { byNext, bySince };
}

// ---- drift ----

/** How long one beat really is with `last = now`: the first round that ends at 500 ms or later. */
export const beat = (round, every = EVERY) => Math.ceil(every / round) * round;
export const MINUTE = 60000 / EVERY; // beats
/** How many ms the light is behind after so many beats: [last = now, last += 500]. */
export const behind = (beats, round) => [beats * (beat(round) - EVERY), beat(round, beats * EVERY) - beats * EVERY];

// ---- one round, with all that it has to do ----

export const LETTERS = 48; // in one line that is printed. An example of ours
export const [SLOW, QUICK] = [9600, 115200]; // baud
export const STORE = 64; // letters that wait in an Arduino Uno to be sent: HardwareSerial.h of Arduino's core. An ESP32 has room for 128
export const letter = (baud) => 10000 / baud; // ms: 10 bits for each, as in "UART, I2C, SPI"
export const ECHO = 8 / 343 * 1000; // ms, for a wall 4 m away: "Distance from sound and light"
export const LIGHTS = 1; // ms for clock, lights and button. Assumed, and more than they need

/** The jobs of one round and how many ms each takes, once the store is full. The letters leave while the echo is waited for, so the print waits only for the rest. */
export function round({ echo = false, print = false, baud = SLOW }) {
  const jobs = [{ name: "lights", ms: LIGHTS }];
  if (echo) jobs.push({ name: "echo", ms: Math.round(ECHO) });
  const others = jobs.reduce((sum, one) => sum + one.ms, 0);
  if (print) jobs.push({ name: "print", ms: Math.max(0, LETTERS * letter(baud) - others) });
  return { jobs, all: jobs.reduce((sum, one) => sum + one.ms, 0) };
}
/** The same, letter by letter: how long each of the first rounds takes when every round prints 48 letters into the store. */
export function printing(count, others, baud = SLOW) {
  const each = letter(baud);
  const leaves = []; // when each letter has left
  let now = 0;
  return Array.from({ length: count }, () => {
    const from = now;
    now += others;
    for (let n = 0; n < LETTERS; n += 1) {
      const waiting = leaves.filter((one) => one > now);
      if (waiting.length >= STORE) now = waiting[0];
      leaves.push(Math.max(now, leaves.at(-1) ?? 0) + each);
    }
    return now - from;
  });
}

// ---- a speed from a way and a time ----

export const STEP = 10; // ms, how long a round should take
export const ROUNDS = [10, 10, 10, 10, 60, 10, 10, 10, 10]; // ms, how long they took. An example of ours
/** What a program believes of the speed in m/s after a round of so many ms: it divides by 10, or by the true time. */
export const believed = (ms, measured) => (ROBOT.speed * ms) / (measured ? ms : STEP);

// ---- a long job in pieces ----

export const STATES = [["drive", 1000], ["wait", 500], ["scan", 300], ["turn", 800]]; // ms. Driving lasts until a wall is near. Assumed
export const LAP = STATES.reduce((sum, [, ms]) => sum + ms, 0);
/** The state at a time, and when it began. */
export function stateAt(ms) {
  let from = Math.floor(ms / LAP) * LAP;
  for (const [n, [name, lasts]] of STATES.entries()) {
    if (ms < from + lasts) return { n, name, from };
    from += lasts;
  }
}
/** When a stop button is answered that is pressed at a time: by states in the next round, by delays when the last of them is over. */
export function answered(pressed, byStates) {
  const next = (Math.floor(pressed / ROUND) + 1) * ROUND;
  const { n } = stateAt(pressed);
  return byStates || n === 0 ? next : (Math.floor(pressed / LAP) + 1) * LAP;
}

// ---- two that change one number ----

export const COUNT = 7; // what stands there before both add 1. An example of ours
/** What the memory and the two hold after these steps, such as "AABBAB": the first step of each reads, the second adds, the third writes. */
export function counting(order) {
  const own = { A: { done: 0, holds: null }, B: { done: 0, holds: null } };
  let count = COUNT;
  for (const who of order) {
    const one = own[who];
    if (one.done === 0) one.holds = count;
    if (one.done === 1) one.holds += 1;
    if (one.done === 2) count = one.holds;
    one.done += 1;
  }
  return { ...own, count, over: own.A.done === 3 && own.B.done === 3 };
}
export const TRIED = { steps: 100000, least: 117260, most: 154303 }; // two threads in C++, g++ 13.3 without -O2, eight runs on one computer: measured

// ---- Practice ----

export const GAP = { every: 2000, lasts: 400 }; // ms, of the horn
/** A loop that looks at its button, turns light A every 500 ms and sounds a horn that holds everything up: when it looks, turns and sounds. */
export function horn(until) {
  const [seen, lit, sounds] = [[], [], []];
  for (let now = 0, lastA = 0, lastH = 0; now <= until; now += ROUND) {
    seen.push(now);
    if (now - lastA >= EVERY) lit.push((lastA = now));
    if (now - lastH >= GAP.every) {
      sounds.push((lastH = now));
      now += GAP.lasts;
    }
  }
  return { seen, lit, sounds };
}
export const LATE = { every: 1000, round: 30, beats: 100 };
export const BUTTON = [6, 14, 25]; // ms, the jobs of one round

// ---- Build ----

export const HOLD = 600; // ms, each of the two delays
export const EXTRA = 30; // ms, the slow job
export const [RED_LED, SAVER] = [2, 330]; // V and Ω, as in "Diode and LED"
export const amps = (volts) => ((volts - RED_LED) / SAVER) * 1000; // mA

// ---- numbers as words ----

/** 4294967200 as "4,294,967,200", 0.5 or −2: as few digits as it needs. */
export const show = (value, digits = 0) => {
  const [whole, part] = String(Math.abs(Number(value.toFixed(digits)))).split(".");
  return `${value < 0 && Number(value.toFixed(digits)) ? "−" : ""}${whole.length > 4 ? whole.replace(/\B(?=(\d{3})+$)/g, ",") : whole}${part ? `.${part}` : ""}`;
};

const near = (value, goal, off = 0) => Math.abs(value - goal) <= off;

/** Practice 2: how many ms behind after 100 beats. */
export function judgeLate(value) {
  const { every, round: own, beats } = LATE;
  const one = Math.ceil(every / own) * own;
  if (value === beats * (one - every)) return "right";
  if (value === one - every) return "once";
  if (value === one || value === one * beats) return "beat";
  if (value === (beats * (one - every)) / 1000) return "seconds";
  if (value === own * beats || value === own) return "round";
  return "wrong";
}
/** Practice 4: how many ms the button waits at the most. */
export function judgeButton(value) {
  const all = BUTTON.reduce((sum, one) => sum + one);
  if (value === all) return "right";
  if (near(value, all / 2, 0.5)) return "mean";
  if (value === Math.max(...BUTTON)) return "largest";
  return "wrong";
}
/** Build: the largest number that the first program prints. */
export function judgeLongest(value) {
  if (near(value, 2 * HOLD, 25)) return "right";
  if (near(value, HOLD, 25)) return "once";
  if (value < 50) return "early";
  return "wrong";
}
/** Build: the same after the two ifs. */
export const judgeMended = (value) => (value >= 0 && value <= 20 ? "right" : near(value, 2 * HOLD, 25) ? "old" : "wrong");
/** Build: and with a slow job in the loop. */
export const judgeSlow = (value) => (value >= EXTRA - 2 && value <= 50 ? "right" : value <= 20 ? "before" : "wrong");
