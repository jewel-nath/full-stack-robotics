// The scope on the desk, and below it the wires that its probe touches: the tip on one of them, the clip on the ground.

import { svg, text, tint } from "../drawing/draw.js";
import { clip, probe } from "../drawing/parts.js";
import { SCOPE, scope } from "../drawing/scope.js";
import { ASKED, BRAIN, FILLS, FIRST, MOTOR, SENSOR, brain, filling, pulses, sensor, starting } from "./signals.js";

const PLACE = [14, 4]; // of the scope
const [FROM, END, BITE] = [262, 470, 340]; // x: a wire goes from there to there, and the clip bites it here
const ROWS = { 2: [608, 658], 3: [592, 627, 662] }; // y of the wires
const PEN = 0.72; // the size of the probe
const HANG = SCOPE.plug.map((one, n) => one + PLACE[n]); // where its lead comes out

/** The volts at the tip on Learn 2, over a time that one can follow: a capacitor that takes its time. */
const slowly = (time) => filling((time * FILLS.every) / 6);
const TIPS = { plus: { full: FILLS.volts, at: () => FILLS.volts }, cap: { full: FILLS.volts, at: slowly }, ground: { full: FILLS.volts, at: () => 0 } };

/** What is measured on each screen: the signal, the volts that are orange, and the names of the wires from above to below. The last one is the ground. */
const SIGNALS = {
  "learn-0": { from: brain, full: BRAIN.volts, wires: ["brain", "ground"] },
  "learn-1": { full: FILLS.volts, wires: ["plus", "cap", "ground"] },
  "learn-2": { at: sensor, full: SENSOR.volts, wires: ["sensor", "ground"] },
  "learn-3": { at: sensor, full: SENSOR.volts, wires: ["sensor", "ground"] },
  "learn-4": { at: sensor, full: SENSOR.volts, wires: ["sensor", "ground"] },
  "learn-5": { at: filling, full: FILLS.volts, wires: ["cap", "ground"] },
  "learn-6": { from: brain, full: BRAIN.volts, wires: ["brain", "ground"] },
  "practice-0": { at: pulses(ASKED), full: ASKED.volts, wires: ["sensor", "ground"] },
  "practice-1": { from: starting, full: MOTOR.volts, wires: ["battery", "ground"] },
};

export class Desk {
  time = 0;

  constructor({ names }, state, turn) {
    Object.assign(this, { names, state });
    this.scope = scope({ turn });
    this.wires = [0, 1, 2].map(() => svg("path", { class: "desk-wire" }));
    this.ends = this.wires.map(() => svg("circle", { class: "desk-end", cx: END, r: 9 }));
    this.words = this.wires.map(() => text(FROM - 16, 0, "", { class: "desk-name", "text-anchor": "end" }));
    this.leads = ["tip", "clip"].map((name) => svg("path", { class: `desk-lead ${name}` }));
    this.pen = svg("g", { class: "desk-pen" }, svg("g", { transform: `rotate(-90) scale(${PEN})` }, probe("black").node));
    this.bite = svg("g", { class: "black" });
    this.node = svg("svg", { class: "desk", viewBox: "0 0 800 700", role: "group" }, this.leads, svg("g", { transform: `translate(${PLACE.join(" ")})` }, this.scope.node), this.wires, this.ends, this.words, this.bite, this.pen);
  }

  open(key) {
    const own = SIGNALS[key];
    const rows = ROWS[own.wires.length];
    Object.assign(this, { key, own, rows, time: 0, tips: [] });
    this.wires.forEach((one, n) => {
      const y = rows[n];
      for (const part of [one, this.ends[n], this.words[n]]) part.style.display = y ? "" : "none";
      if (!y) return;
      one.setAttribute("d", `M${FROM} ${y}H${END}`);
      this.ends[n].setAttribute("cy", y);
      this.words[n].setAttribute("y", y + 9);
      this.words[n].textContent = this.names[own.wires[n]];
    });
    const ground = rows.at(-1);
    this.bite.replaceChildren(svg("g", { transform: `translate(${BITE} ${ground + 3}) scale(0.72)` }, clip([0, 0])));
    this.leads[1].setAttribute("d", `M${BITE} ${ground + 34}C${BITE} ${ground + 52} ${HANG[0] + 34} ${ground + 70} ${HANG[0] + 6} ${HANG[1]}`);
    this.arm();
  }

  /** Begins to look out from now on, and the next dip comes soon. */
  arm() {
    if (this.own.from) this.at = this.own.from(this.time + FIRST);
    else this.at = this.own.at;
    this.scope.arm(this.time);
  }

  /** The signal under the tip, which may have been moved while the line was drawn. */
  moved(tip) {
    const { tips } = this;
    if (tips.at(-1)?.tip !== tip) tips.push({ tip, since: this.time });
    return (time) => TIPS[tips.findLast(({ since }) => since <= time)?.tip ?? tips[0].tip].at(time);
  }

  update(seconds) {
    this.time += seconds;
    const { state, own, rows, time } = this;
    const at = own.wires.length > 2 ? this.moved(state.tip) : this.at;
    this.scope.look([{ at, full: own.full }], time, state);
    const row = own.wires.length > 2 ? own.wires.indexOf(state.tip) : 0;
    own.wires.forEach((name, n) => {
      const colour = tint(name === "ground" ? 0 : own.wires.length > 2 ? TIPS[name].at(time) / own.full : 1);
      this.wires[n].style.stroke = colour;
      this.ends[n].style.fill = colour;
    });
    if (row === this.row && rows === this.drawn) return;
    Object.assign(this, { row, drawn: rows });
    const tail = END + 128 * PEN;
    this.pen.style.transform = `translate(${END}px, ${rows[row]}px)`;
    this.leads[0].setAttribute("d", `M${tail} ${rows[row]}C${tail + 60} ${rows[row]} ${HANG[0] - 4} ${rows[row] - 6} ${HANG[0] - 4} ${HANG[1]}`);
  }
}
