// The two units of torque side by side, like the two scales of a thermometer: N·m above, kg·cm below.

import { follow, plain, say, svg, text } from "../drawing/draw.js";
import { PER_NEWTON_METRE } from "./torque.js";

export const MARKED = 2; // N·m, written on the motor
const [LEFT, WIDE, MOST, Y] = [86, 628, 3, 430]; // 3 N·m over the whole width
const at = (newtonMetres) => LEFT + (newtonMetres / MOST) * WIDE;

export class Units {
  place = 0;

  constructor(state) {
    this.state = state;
    const above = Array.from({ length: 31 }, (_, n) => `M${at(n / 10)} ${Y}v${n % 10 ? (n % 5 ? -12 : -20) : -32}`).join("");
    const below = Array.from({ length: 31 }, (_, n) => `M${at(n / PER_NEWTON_METRE)} ${Y}v${n % 10 ? (n % 5 ? 12 : 20) : 32}`).join("");
    this.line = svg("path", { class: "hold-line", d: `M${at(MARKED)} 256V${Y - 86}M${at(MARKED)} ${Y - 30}V${Y + 34}` }); // it leaves room for the number
    this.guess = svg("path", { class: "guess", d: `M0 ${Y + 6}l17 34h-34z` });
    this.words = text(0, Y + 124, "", { class: "guess-words" });
    this.node = svg("svg", { class: "units-picture", viewBox: "0 0 800 700", role: "group" },
      svg("g", { transform: `translate(${at(MARKED)} 176)` },
        svg("rect", { class: "arm-motor", x: -108, y: -72, width: 216, height: 144, rx: 14 }), svg("circle", { class: "joint", cx: 58, r: 34 }), svg("circle", { class: "hub", cx: 58, r: 10 }), text(-42, 12, `${MARKED} N·m`, { class: "on-motor" })),
      svg("rect", { class: "scale-back", x: LEFT - 26, y: Y - 80, width: WIDE + 52, height: 160, rx: 16 }), svg("path", { class: "scale-lines", d: `M${LEFT} ${Y}H${LEFT + WIDE}${above}${below}` }),
      [0, 1, 2, 3].map((n) => text(at(n), Y - 44, String(n))), [0, 10, 20, 30].map((n) => text(at(n / PER_NEWTON_METRE), Y + 62, String(n))),
      text(LEFT - 26, Y - 96, "N·m", { "text-anchor": "start" }), text(LEFT - 26, Y + 114, "kg·cm", { "text-anchor": "start" }), this.line, this.guess, this.words);
  }

  open() {
    this.place = 0;
  }

  /** The learner's number stands on the lower scale, at its end if it is larger than that. */
  update(seconds) {
    const { guess } = this.state;
    const seen = guess !== null;
    this.guess.style.opacity = this.words.style.opacity = seen ? 1 : 0;
    if (!seen) return;
    this.place = follow(this.place, Math.max(0, Math.min(MOST + 0.08, guess / PER_NEWTON_METRE)), seconds * 5);
    this.guess.setAttribute("transform", `translate(${at(this.place)} 0)`);
    this.words.setAttribute("x", Math.max(LEFT + 90, Math.min(LEFT + WIDE - 40, at(this.place))));
    say(this.words, plain(guess));
  }
}
