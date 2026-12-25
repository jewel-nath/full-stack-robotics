// A resistor on 6 V, and beside it two squares: the frame is as large as the watts that it bears all day, the square as the watts it gets now.

import { Flow, follow, plain, put, say, svg, text, tint } from "../drawing/draw.js";
import { waves } from "../drawing/heat.js";
import { resistor } from "../drawing/parts.js";
import { BATTERY } from "../h-bridge/circuit.js";
import { LARGE, SMALL, fate, power } from "./heat.js";

const MM = 17; // units for 1 mm of the resistors
const [Y, MIDDLE] = [196, 410]; // where they lie
const [SIDE, FOOT] = [70, 664]; // the corner of the squares
const PER_ROOT = 150; // units that the side of 1 W has
const LEAD = 60;
const FAR = 600; // units that the wires go on beyond the picture, for wide screens
const PACE = 900; // units a second for 1 A

export class Limit {
  now = { watts: 0, limit: SMALL.watts, burnt: 0 };

  constructor(words, state) {
    Object.assign(this, { words, state });
    this.wires = [0, 1].map((part) => svg("path", { class: "wire", style: `stroke:${tint(1 - part)}` }));
    this.body = svg("g", { class: "lying" });
    this.large = block();
    this.flow = new Flow();
    this.steam = waves({ count: 9, gap: 38 });
    this.smoke = svg("g", { class: "smoke" }, [[-26, -40, 24], [14, -78, 34], [-14, -128, 44]].map(([cx, cy, r]) => svg("circle", { cx, cy, r })));
    this.frame = svg("rect", { class: "limit-frame", x: SIDE });
    this.square = svg("rect", { class: "limit-square", x: SIDE });
    this.labels = { limit: text(0, 0, "", { class: "limit-name", "text-anchor": "start" }), watts: text(0, 0, "", { class: "watts", "text-anchor": "start" }) };
    this.node = svg("svg", { class: "limit-picture", viewBox: "0 0 800 700", role: "group" }, this.wires, text(20, Y - 28, `${BATTERY} V`, { class: "volts warm", "text-anchor": "start" }), text(780, Y - 28, "0 V", { class: "volts cool", "text-anchor": "end" }),
      this.body, this.large, this.flow.node, (this.above = svg("g", {}, this.steam.node, this.smoke)), this.square, this.frame, Object.values(this.labels));
  }

  get kind() {
    return this.state.large ? LARGE : SMALL;
  }

  open() {
    Object.assign(this.now, { watts: power(BATTERY, BATTERY / this.state.ohms), limit: this.kind.watts, burnt: 0 });
  }

  lay() {
    const { ohms, large } = this.state;
    this.laid = `${ohms} ${large}`;
    const long = this.kind.long * MM;
    const [from, to] = [MIDDLE - long / 2, MIDDLE + long / 2];
    this.body.replaceChildren(resistor(ohms, long, LEAD).node);
    this.body.setAttribute("transform", `translate(${from - LEAD} ${Y})`);
    this.body.style.display = large ? "none" : "";
    this.large.style.display = large ? "" : "none";
    say(this.large.querySelector(".block-word"), `5 W ${ohms} Ω`);
    this.wires[0].setAttribute("d", `M${-FAR} ${Y}H${from - (large ? 26 : LEAD)}`);
    this.wires[1].setAttribute("d", `M${to + (large ? 26 : LEAD)} ${Y}H${800 + FAR}`);
    this.above.setAttribute("transform", `translate(${MIDDLE} ${Y - 20 - (this.kind.thick * MM) / 2})`);
    this.flow.along(`M${-FAR} ${Y}H${800 + FAR}`);
    this.flow.hole = [from + FAR, to + FAR];
  }

  update(seconds) {
    const { state, now, kind } = this;
    if (this.laid !== `${state.ohms} ${state.large}`) {
      this.lay();
      now.burnt = 0;
    }
    const watts = power(BATTERY, BATTERY / state.ohms);
    const end = fate(watts, kind);
    now.watts = follow(now.watts, watts, seconds * 8);
    now.limit = follow(now.limit, kind.watts, seconds * 8);
    now.burnt += end === "burnt" ? seconds : 0;
    const gone = now.burnt > 1.4; // s, for the picture: then it lets nothing through any more
    this.flow.move(gone ? 0 : (BATTERY / state.ohms) * PACE * seconds);
    this.steam.move(gone ? 0 : watts * 10, seconds);
    this.node.classList.toggle("hot", watts > kind.watts);
    this.node.classList.toggle("burnt", gone);
    this.node.style.setProperty("--heat", end === "over" || end === "burnt" ? 1 : 0);

    const [inner, outer] = [now.watts, now.limit].map((one) => Math.sqrt(one) * PER_ROOT);
    for (const [one, side] of [[this.square, inner], [this.frame, outer]]) for (const [name, value] of Object.entries({ y: FOOT - side, width: side, height: side })) one.setAttribute(name, value);
    const beside = SIDE + Math.max(inner, outer) + 30;
    put(this.labels.watts, beside, FOOT - 72, `${plain(watts)} W`, "start");
    put(this.labels.limit, beside, FOOT - 14, `${this.words.limit} ${kind.watts} W`, "start");
  }
}

/** The white block of a 5 W resistor, in the same scale as the small one. */
function block() {
  const [long, thick] = [LARGE.long * MM, LARGE.thick * MM];
  return svg("g", { class: "block", transform: `translate(${MIDDLE} ${Y})` }, svg("path", { class: "resistor-lead", d: `M${-long / 2 - 34} 0H${long / 2 + 34}`, "stroke-width": 13 }),
    svg("rect", { x: -long / 2, y: -thick / 2, width: long, height: thick, rx: 6 }), text(0, 12, "", { class: "block-word" }));
}
