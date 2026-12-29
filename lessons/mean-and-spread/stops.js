// The stop watch of Build, without a picture: one press starts it, the next one stops it, and the time is told to nobody until it is asked for.
// The times live here and nowhere else: they are neither stored nor sent, so they are gone when the page is loaded again.

const TWICE = 1; // s: a second press sooner than that was a mistake
const REST = 0.4; // s after a stop in which a press does not begin the next one

export class Stops {
  times = []; // { at, out }: hundredths of a second, and whether the learner took it out
  since = null; // when it was started, in s
  ended = -Infinity;

  constructor(most) {
    this.most = most;
  }
  /** The hand has pressed at the time `now`, in s. `most` is how many this screen asks for. */
  press(now, most = this.most) {
    if (this.since === null) {
      if (this.times.length < most && now - this.ended >= REST) this.since = now;
    } else if (now - this.since >= TWICE) {
      this.times.push({ at: Math.round((now - this.since) * 100), out: false });
      Object.assign(this, { since: null, ended: now });
    }
  }
  /** Forgets all but the first `keep`, and a watch that still runs. */
  forget(keep = 0) {
    this.times.length = Math.min(this.times.length, keep);
    this.since = null;
  }
  get kept() {
    return this.times.filter((one) => !one.out).map((one) => one.at);
  }
}
