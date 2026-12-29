// When an oscilloscope begins a new picture: the part of scope.js that thinks and draws nothing. A signal is a function of the time in s that gives volts.

export const [WIDE, HIGH] = [10, 8]; // squares of its screen
export const BEFORE = 3; // squares to the left of the place where the trigger fires
const FINEST = 1e-4; // s between two looks at a signal, so that nothing that lasts 1 ms slips through
const LOOKS = 4000; // at most, in one go
const AGAIN = 0.28; // s that each picture stays, so that an eye can follow
const SLOW = 1; // s: a picture that takes longer is seen while it is drawn
const REST = 1; // s before such a one begins anew
const SPREAD = (Math.sqrt(5) - 1) / 2; // steps of this share never meet a signal in the same place again

/** The first time between `from` and `to` when the signal passes the level: on its way up, or with `rising` false on its way down. Null when it never does. */
export function crossing(signal, { level, rising }, from, to, step) {
  const over = (time) => (rising ? signal(time) >= level : signal(time) <= level);
  let was = over(from);
  for (let n = 1; from + n * step <= to; n++) {
    const is = over(from + n * step);
    if (is && !was) {
      let [low, high] = [from + (n - 1) * step, from + n * step];
      for (let half = 0; half < 20; half++) {
        const middle = (low + high) / 2;
        if (over(middle)) high = middle;
        else low = middle;
      }
      return high;
    }
    was = is;
  }
  return null;
}

/**
 * The pictures that a scope takes, one after the other. `start` is the time at the left edge of the present one, null while there is none, and `until` how
 * far it is drawn. `state` is "stopped" when the trigger has fired and the picture stays, "waiting" while it looks out for that, "steady" when each picture
 * begins where the trigger fired, and "free" when nothing passes the level and the scope begins wherever it is.
 */
export class Sweep {
  constructor() {
    this.arm(0);
  }

  /** Forgets the picture and begins to look out from now on. */
  arm(now) {
    Object.assign(this, { fired: null, start: null, until: null, seen: now, next: now, taken: 0, state: "waiting" });
  }

  /** The picture round the moment when the trigger fired. */
  round(fired, seconds) {
    Object.assign(this, { fired, start: fired - BEFORE * seconds, until: fired + (WIDE - BEFORE) * seconds });
  }

  /** Goes on to the time `now`. `seconds` is one square, and `single` waits for the trigger and then keeps the picture. */
  look(signal, now, { seconds, level, rising, single, finest = FINEST }) {
    if (single && this.state === "stopped") return this.round(this.fired, seconds); // one may still look closer
    if (seconds * WIDE > SLOW) return this.follow(now, seconds * WIDE);
    if (now < this.next) return;
    const end = now - (WIDE - BEFORE) * seconds; // what comes after the trigger has to be there too
    const found = end > this.seen ? crossing(signal, { level, rising }, this.seen, end, Math.max(Math.min(finest, seconds / 20), (end - this.seen) / LOOKS)) : null;
    if (end > this.seen) this.seen = end;
    if (found === null && single) return;
    this.round(found ?? now - WIDE * seconds * (1 + ((this.taken * SPREAD) % 1)) + BEFORE * seconds, seconds);
    this.state = found === null ? "free" : single ? "stopped" : "steady";
    this.taken += 1;
    this.next = now + AGAIN;
  }

  /** A slow picture, drawn while the time runs. */
  follow(now, long) {
    if (this.start === null || now > this.start + long + REST) this.start = now;
    this.until = Math.min(now, this.start + long);
    this.state = "free";
  }
}
