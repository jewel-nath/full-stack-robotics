// The circuit of this lesson: a battery, four switches and a small gear motor.
//
//      + ───┬────────┬───
//          S1       S2
//           ├─ motor ┤
//          S3       S4
//      − ───┴────────┴───

export const BATTERY = 6; // V, four AA cells
export const MOTOR_OHMS = 4; // computed: 6 V ÷ 1.5 A, the current with the wheel blocked
export const SHORT_OHMS = 0.8; // 0.15 Ω in each of the four cells, the low end of what Energizer gives, and 0.1 Ω in each switch, the most that the maker of a slide switch allows
export const FREE_CURRENT = 0.16; // A at 6 V without load. Like the 1.5 A, measured by Adafruit on its TT motor, product 3777
export const FREE_SPEED = 250; // rpm of the wheel, from the same measurement
const SETTLING = 0.35; // s, assumed: how fast the wheel follows
export const VOLTS_PER_RPM = (BATTERY - FREE_CURRENT * MOTOR_OHMS) / FREE_SPEED; // what the motor makes itself when it turns, computed
const INERTIA = (SETTLING * VOLTS_PER_RPM) / MOTOR_OHMS; // A·s per rpm

/** S1 to S4 in each state that has a name. */
export const PAIRS = { forward: [1, 0, 0, 1], back: [0, 1, 1, 0], brake: [0, 0, 1, 1], coast: [0, 0, 0, 0], short: [1, 0, 1, 0] };

export class Circuit {
  on = [0, 0, 0, 0];
  bridge = true; // false: the motor hangs on the battery without switches
  flipped = false; // the battery
  held = false; // the wheel
  byHand = 0; // rpm, while a hand turns the wheel
  load = 0; // A that the motor needs for its load, on top of its own friction
  live = true; // false while the battery is not connected
  volts = BATTERY;
  ohms = MOTOR_OHMS;
  current = 0; // A in the motor, from left to right
  speed = 0; // rpm
  angle = 0; // rad
  rolling = 0; // s since the motor was let go
  stops = {}; // how many seconds it took to stop, for "coast" and for "brake"

  get state() {
    if (!this.bridge) return this.flipped ? "back" : "forward";
    const [s1, s2, s3, s4] = this.on;
    if ((s1 && s3) || (s2 && s4)) return "short";
    if (s1 && s4) return "forward";
    if (s2 && s3) return "back";
    return (s1 && s2) || (s3 && s4) ? "brake" : "coast";
  }

  /** The current that the picture shows, in A. */
  get amps() {
    return this.state === "short" ? this.volts / SHORT_OHMS : Math.abs(this.current);
  }

  /** The voltage that the turning motor makes itself, in V. */
  get own() {
    return VOLTS_PER_RPM * Math.abs(this.speed);
  }

  /** The current with the wheel blocked, in A. */
  get stall() {
    return this.volts / this.ohms;
  }

  /** What each wire carries: "plus", "minus", "short", or "loose" where nothing is joined. */
  get wires() {
    const [up, down] = this.flipped ? ["minus", "plus"] : ["plus", "minus"];
    if (!this.bridge) return { top: up, bottom: down, left: up, right: down };
    const [s1, s2, s3, s4] = this.on;
    const side = (high, low) => (high && low ? "short" : high ? up : low ? down : "loose");
    const [left, right] = [side(s1, s3), side(s2, s4)];
    const joined = (own, other) => (own === "loose" && other !== "short" ? other : own); // through the motor's coil
    return { top: up, bottom: down, left: joined(left, right), right: joined(right, left) };
  }

  set(change) {
    if (change.on || "flipped" in change) this.rolling = 0;
    Object.assign(this, change);
  }

  press(n) {
    this.set({ on: this.on.map((one, i) => (i === n ? Number(!one) : one)) });
  }

  /** Lets time go on. Returns true when the wheel has just come to a stop. */
  step(seconds) {
    const { state } = this;
    const volts = this.live ? this.volts : 0;
    const cut = this.bridge && !this.live && state !== "brake"; // without a battery the way is closed in a brake only
    const across = cut ? undefined : { forward: volts, back: -volts, brake: 0 }[state];
    for (let left = seconds; left > 1e-6; left -= 0.004) {
      const dt = Math.min(left, 0.004);
      this.current = across === undefined ? 0 : (across - VOLTS_PER_RPM * this.speed) / this.ohms;
      if (this.held) this.speed = 0;
      else if (this.byHand) this.speed = this.byHand;
      else {
        const pushed = this.speed * INERTIA + this.current * dt;
        const drag = (FREE_CURRENT + this.load) * dt;
        this.speed = (Math.abs(pushed) <= drag ? 0 : pushed - Math.sign(pushed) * drag) / INERTIA;
      }
      this.angle += (this.speed / 60) * 2 * Math.PI * dt;
    }
    if (state !== "coast" && state !== "brake") return false;
    if (this.speed) this.rolling += seconds;
    else if (this.rolling) {
      this.stops[state] = this.rolling;
      this.rolling = 0;
      return true;
    }
    return false;
  }
}
