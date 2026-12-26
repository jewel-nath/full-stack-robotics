// Two resistors on the same battery, for the question which one gets hotter. Only the answer lets the current flow.

import { Fade, Flow, follow, plain, put, svg, text, tint } from "../drawing/draw.js";
import { powerArea, waves } from "../drawing/heat.js";
import { glass, ladder } from "../drawing/ladder.js";
import { zigzag } from "../drawing/symbols.js";
import { BATTERY } from "../h-bridge/circuit.js";
import { power } from "./heat.js";
import { AMP, VOLT } from "./power.js";

const [LEFT, TOP, BOTTOM, FOOT] = [96, 92, 654, 612]; // the loop, and where 0 V is
const INNER = [336, 526]; // y where the zigzags begin and end
const PACE = 480; // units a second that the beads run at 1 A
const NARROW = 100; // units: an area that is narrower than its label
const BOTH = [{ ohms: 10, x: 290, swing: 12, area: 366 }, { ohms: 100, x: 610, swing: 34, area: 686 }]; // where each stands, how far its zigzag swings, and where its power stands

export class Pair {
  shown = 0; // from 0 to 1: how much of the answer is seen

  constructor(words, state) {
    this.state = state;
    const [first, second] = BOTH;
    this.battery = ladder({ x: LEFT, foot: FOOT, step: (BATTERY * VOLT) / 4, count: 4, each: BATTERY / 4 });
    this.battery.show(4, false);
    this.sides = BOTH.map(({ ohms, x, swing, area }) => {
      const inside = zigzag(INNER[1] - INNER[0], swing, { down: true, teeth: 7 });
      const fade = new Fade([0, INNER[0]], [0, INNER[1]]);
      fade.set(1, 0);
      const one = { ohms, x, area, inside, flow: new Flow(), steam: waves({ count: 4, gap: 26 }), power: powerArea({ x: area, foot: FOOT, volt: VOLT, amp: AMP }), watts: text(0, 0, "", { class: "watts" }) };
      one.node = svg("g", {}, fade.node, glass(x - 48, 300, 96, 262), svg("path", { class: "inner", stroke: fade.paint, d: `M${x} ${INNER[0]}${inside}` }), one.power.node,
        text(x + 22, 164, `${ohms} Ω`, { class: "ohms", "text-anchor": "start" }), one.watts, one.flow.node, svg("g", { transform: `translate(${x - (ohms > 50 ? 30 : 62)} 288)` }, one.steam.node));
      return one;
    });
    const drop = (x) => `M${x} ${TOP}V${INNER[0]}`;
    const rise = (x) => `M${x} ${INNER[1]}V${BOTTOM}`;
    this.node = svg("svg", { class: "pair-picture", viewBox: "0 0 800 700", role: "group" },
      svg("path", { class: "wire", style: `stroke:${tint(1)}`, d: `M${LEFT} ${FOOT - BATTERY * VOLT}V${TOP}H${second.x}${drop(second.x).slice(drop(second.x).indexOf("V"))}${drop(first.x)}` }),
      svg("path", { class: "wire", style: `stroke:${tint(0)}`, d: `M${LEFT} ${FOOT}V${BOTTOM}H${second.x}V${INNER[1]}${rise(first.x)}` }),
      this.battery.node, this.sides.map(({ node }) => node));
    const [a, b] = this.sides;
    a.flow.along(`M${LEFT} ${FOOT}V${TOP}H${first.x}V${INNER[0]}${a.inside}V${BOTTOM}H${LEFT}V${FOOT}`);
    b.flow.along(`M${first.x} ${TOP}H${second.x}V${INNER[0]}${b.inside}V${BOTTOM}H${first.x}`); // what the first one leaves
  }

  open() {
    this.shown = this.state.answered ? 1 : 0;
  }

  update(seconds) {
    this.shown = follow(this.shown, this.state.answered ? 1 : 0, seconds * 5);
    this.node.classList.toggle("asking", !this.state.answered);
    for (const { ohms, x, area, flow, steam, power: square, watts } of this.sides) {
      const amps = BATTERY / ohms;
      const wide = amps * this.shown;
      square.set(BATTERY, wide, 1, seconds);
      steam.move(this.state.answered ? power(BATTERY, amps) : 0, seconds);
      flow.move(wide * PACE * seconds);
      const [label, above] = [`${plain(power(BATTERY, amps))} W`, FOOT - BATTERY * VOLT - 16];
      if (this.state.answered && amps * AMP < NARROW) put(watts, x + 22, above, label, "start"); // centred, it would lie on the wire
      else if (this.state.answered) put(watts, area + (wide * AMP) / 2, above, label);
      else put(watts, area + 40, FOOT - (BATTERY * VOLT) / 2 + 14, "?");
    }
  }
}
