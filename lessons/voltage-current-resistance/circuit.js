// The sums of this lesson: a battery of AA cells, and things that stand one after the other in a loop from its + to its −.

export const CELL = 1.5; // V, what is printed on an AA cell
export const CELLS = 4;
export const FULL = CELL * CELLS; // V: orange in the pictures
export const LED = { keeps: 2, limit: 0.02 }; // V that it keeps for itself, and the A it bears for good: data sheet of Vishay's TLUR5400
export const INSIDE = 13; // Ω that are left without a resistor: about 12 in the LED, computed from the curve in that data sheet, and 1 in four new cells (Energizer)
export const SAVER = 330; // Ω: with it the LED lives
export const GOAL = 0.04; // A, in the question "how many ohms?"
export const TOO_MUCH = 0.2; // A: from here on the number in the picture is red, as danger is. Ten times what an LED bears
export const LONG_WIRE = 0.5; // Ω, there and back: 1.2 m of 28 AWG, computed
export const SERVO = 2; // A, the most that TowerPro gives for a moving SG90
export const PACE = 3600; // units a second that the beads run at 1 A: at 20 mA two of them pass each second
export const LIFE = 1; // s, assumed: how long an LED shines when it gets too much

/**
 * The current in a loop, and the voltage before the first thing and after each one.
 * A thing may have `ohms`, `keeps` (V) or be `open`. Where nothing is joined to the battery, the voltage is null.
 */
export function solve(volts, things) {
  const sum = (what) => things.reduce((all, one) => all + (one[what] ?? 0), 0);
  const [ohms, keeps] = [sum("ohms"), sum("keeps")];
  const open = things.map((one) => Boolean(one.open || (one.keeps && volts <= keeps))); // an LED that does not get its volts lets nothing through
  const [first, last] = [open.indexOf(true), open.lastIndexOf(true)];
  if (first >= 0) return { amps: 0, levels: [volts, ...things.map((_, n) => (n < first ? volts : n >= last ? 0 : null))] };
  const amps = (volts - keeps) / ohms;
  let level = volts;
  return { amps, levels: [volts, ...things.map((one) => (level -= amps * (one.ohms ?? 0) + (one.keeps ?? 0)))] };
}

/** A current with two digits that count, in A and in mA: 0.0064 and 6.4. */
export const digits = (amps) => ({ amps: String(Number(amps.toPrecision(2))), milli: String(Number((amps * 1000).toPrecision(2))) });

/** The same with its unit, as an instrument shows it. */
export const shown = (amps) => (amps >= 1 ? `${digits(amps).amps} A` : `${digits(amps).milli} mA`);

/** The circuit of the flat pictures. Its things stand in this order: switch, resistor, cut, LED. */
export class Circuit {
  cells = CELLS;
  ohms = 300; // of the resistor, or 0 for none
  led = false; // whether there is one
  closed = true; // the switch
  cut = false; // a wire is broken between resistor and LED
  burnt = false;
  hot = 0; // s that the LED has had too much
  life = LIFE; // s that it bears it

  get volts() {
    return this.cells * CELL;
  }

  get state() {
    const lamp = { keeps: LED.keeps, ohms: this.ohms ? 0 : INSIDE, open: this.burnt }; // at 20 mA what is inside is in the 2 V already
    return solve(this.volts, [{ open: !this.closed }, { ohms: this.ohms }, { open: this.cut }, this.led ? lamp : {}]);
  }

  set(change) {
    if ("led" in change || "closed" in change || "ohms" in change) this.hot = 0;
    Object.assign(this, change);
  }

  /** Lets time go on. Returns true when the LED has just burnt out. */
  step(seconds) {
    if (!this.led || this.burnt || this.state.amps <= LED.limit) return false;
    this.hot += seconds;
    this.burnt = this.hot >= this.life;
    return this.burnt;
  }
}

// ---- the inside of a film resistor: a groove winds round the film and leaves the current a long, narrow way ----

export const FILM = { round: 2 * Math.PI * 8.2, long: 46, groove: 1.5 }; // in the units of the 3D picture

/** The resistance of the film with so many turns of the groove, in squares: the length of the way over its width. */
export function squares(turns) {
  const pitch = FILM.long / turns;
  const turn = Math.hypot(FILM.round, pitch); // the way of one turn
  return (turns * turn ** 2) / ((pitch - FILM.groove) * FILM.round);
}

/** How many turns the same film needs for so many ohms, when 100 Ω has 2.5. */
export function turns(ohms) {
  const goal = (squares(2.5) * ohms) / 100;
  let [low, high] = [0.5, 20];
  for (let n = 0; n < 40; n++) {
    const middle = (low + high) / 2;
    if (squares(middle) < goal) low = middle;
    else high = middle;
  }
  return low;
}
