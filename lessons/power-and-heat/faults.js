// Two faults of real robots that make heat: a wheel that is stuck, and a plug that has worked loose. The watts stand in the picture when the learner has
// found them, and until then a question mark.

import { Flow, plain, put, svg, text, tint } from "../drawing/draw.js";
import { powerArea, waves } from "../drawing/heat.js";
import { place } from "../drawing/parts.js";
import { robot } from "../drawing/robot.js";
import { PLUG, STUCK } from "./heat.js";

const FLOOR = 612;
const AREA = { x: 214, foot: 318, volt: 19, amp: 104 };
const WIRES = [330, 398]; // y of the two that run through the plug
const [PACK, HALF, ROBOT] = [212, 86, 560]; // x where the battery ends, the width of half a plug, and x where the robot begins
const MIDDLE = 386; // x of the plug

export class Faults {
  constructor(words, state) {
    this.state = state;
    const only = (part, ...nodes) => svg("g", { class: `in-${part}` }, nodes);
    const big = (one, x, y, size) => svg("g", { transform: `translate(${x} ${y}) scale(${size})` }, one);

    this.stuck = robot();
    this.area = powerArea(AREA);
    this.steam = waves({ count: 5, gap: 30 });
    this.watts = text(0, 0, "", { class: "watts" });
    const stuck = only("stuck", this.area.node, text(AREA.x - 14, AREA.foot - (STUCK.volts * AREA.volt) / 2 + 9, `${STUCK.volts} V`, { "text-anchor": "end" }), text(AREA.x + (STUCK.amps * AREA.amp) / 2, AREA.foot - STUCK.volts * AREA.volt - 14, `${STUCK.amps} A`),
      svg("path", { class: "floor", d: `M-700 ${FLOOR}H1500` }), big(this.stuck.node, 336, FLOOR, 1.75), svg("path", { class: "stone", d: `M480 ${FLOOR}L474 ${FLOOR - 34}L496 ${FLOOR - 66}L540 ${FLOOR - 74}L586 ${FLOOR - 58}L608 ${FLOOR - 22}L604 ${FLOOR}Z` }), place(this.steam.node, 424, FLOOR - 172));

    this.flows = [`M${PACK} ${WIRES[0]}H${ROBOT + 20}`, `M${ROBOT + 20} ${WIRES[1]}H${PACK}`].map((way) => {
      const flow = new Flow();
      flow.along(way);
      return flow;
    });
    this.plugged = robot();
    this.plugSteam = waves({ count: 5, gap: 34 });
    const plug = only("plug", svg("rect", { class: "pack", x: 40, y: 278, width: PACK - 40, height: 172, rx: 14 }), svg("rect", { class: "pack-band", x: 40, y: 312, width: PACK - 40, height: 104 }),
      text(126, 374, `${PLUG.volts} V`, { class: "pack-word" }), WIRES.map((y, n) => svg("path", { class: "wire", style: `stroke:${tint(1 - n)}`, d: `M${PACK} ${y}H${ROBOT + 20}` })),
      big(this.plugged.node, 672, 478, 1.28), halves(), this.flows.map((one) => one.node), text(MIDDLE, 500, `${PLUG.ohms} Ω`), text((PACK + MIDDLE - HALF) / 2 + 2, WIRES[0] - 46, `${PLUG.amps} A`), place(this.plugSteam.node, MIDDLE, 276));

    this.node = svg("svg", { class: "faults-picture", viewBox: "0 0 800 700", role: "group" }, stuck, plug, this.watts);
  }

  open(key) {
    this.plug = key === "practice-4";
    this.watts.classList.toggle("within", !this.plug);
    this.node.classList.toggle("has-plug", this.plug);
    this.clock = 0;
  }

  /** `guess` is the number that was written, and `right` whether it is the right one. A wrong one is not shown as if it were true. */
  update(seconds) {
    const { guess, right } = this.state;
    const said = right ? `${plain(guess)} W` : "? W";
    this.clock += seconds;
    this.node.classList.toggle("hot", right);
    if (this.plug) {
      put(this.watts, MIDDLE, 178, said);
      this.flows.forEach((flow) => flow.move(PLUG.amps * 26 * seconds));
    } else {
      put(this.watts, AREA.x + (STUCK.amps * AREA.amp) / 2, AREA.foot - (STUCK.volts * AREA.volt) / 2 + 15, said);
      this.area.set(STUCK.volts, STUCK.amps, right ? 1 : 0, seconds);
      this.stuck.turn(Math.sin(this.clock * 26) * 0.02); // it wants to, but cannot
    }
    (this.plug ? this.plugSteam : this.steam).move(right ? 5 : 1.6, seconds);
  }
}

/** The two halves of a plug, a little apart: their pins hardly touch. */
function halves() {
  const half = (x, name) => svg("rect", { class: `plug-half ${name}`, x, y: 292, width: HALF, height: 144, rx: 12 });
  const pins = WIRES.map((y) => svg("rect", { class: "plug-pin", x: MIDDLE - 16, y: y - 9, width: 32, height: 18 }));
  return svg("g", { class: "plug" }, pins, half(MIDDLE - HALF - 9, "left"), half(MIDDLE + 9, "right"), svg("path", { class: "plug-lines", d: `M${MIDDLE - 34} 310V418M${MIDDLE - 50} 310V418M${MIDDLE + 34} 310V418M${MIDDLE + 50} 310V418` }));
}
