// The same with real parts on a table: what one needs, and then three measurements with one meter.
//
// WIRES, RESISTOR and PROBES say what is joined in each step, hole by hole. The picture is drawn from them, and circuit.test.js checks them.

import { Flow, svg, text, tint } from "../drawing/draw.js";
import { breadboard, cable, cells, meter, place, probe, resistor } from "../drawing/parts.js";
import { batterySign, zigzag } from "../drawing/symbols.js";
import { PACE } from "./circuit.js";

export const [PARTS, OHMS, VOLTS, AMPS] = [0, 1, 2, 3]; // the steps
export const RESISTOR = ["H8", "H16"];
export const WIRES = [
  { steps: [VOLTS, AMPS], colour: "red", from: "battery +", to: "+2", bend: [40, 4, -40, 0] },
  { steps: [VOLTS, AMPS], colour: "black", from: "battery −", to: "-2", bend: [54, -6, -58, 10] },
  { steps: [VOLTS], colour: "red", from: "+8", to: "J8", bend: [-10, 22, -10, -22] },
  { steps: [VOLTS, AMPS], colour: "black", from: "J16", to: "-16", bend: [10, -18, 10, 16] },
];
export const PROBES = { // where the two probes touch
  [OHMS]: { red: "end 1", black: "end 2" },
  [VOLTS]: { red: "H8", black: "H16" },
  [AMPS]: { red: "+5", black: "H8" },
};
const [BOARD, SCALE, CELLS, METER] = [[300, 40], 1.3, [40, 84], [36, 348]];
const LARGE = { at: [336, 556], long: 236, lead: 80 }; // the resistor that lies beside the board
const SMALL = { long: 62, lead: 29 }; // the same between its two holes, 8 × 15 units
const DIAGRAM = [462, 486];
const HANDS = { // how each probe is held: beside its spot, leaning so many degrees, and where its cable bends before it
  [OHMS]: { red: { aside: 0, lean: 40, bend: [-40, 34] }, black: { aside: 0, lean: -34, bend: [-230, 66] } },
  [VOLTS]: { red: { aside: 20, lean: 0, bend: [0, 170] }, black: { aside: -20, lean: 0, bend: [0, 200] } },
  [AMPS]: { red: { aside: 0, lean: 0, bend: [0, 170] }, black: { aside: 20, lean: 0, bend: [0, 200] } },
};

export class Bench {
  constructor(words) {
    const [board, holder, dmm] = [breadboard(), cells(), meter("VΩmA")];
    Object.assign(this, { board, meter: dmm });
    const put = ([x, y], [dx, dy]) => [x + dx, y + dy];
    const [large, small] = [resistor(1000, LARGE.long, LARGE.lead), resistor(1000, SMALL.long, SMALL.lead)];
    this.spots = {
      "battery +": put(CELLS, holder.plus), "battery −": put(CELLS, holder.minus),
      "meter red": put(METER, dmm.sockets["VΩmA"]), "meter black": put(METER, dmm.sockets.COM),
      "end 1": put(LARGE.at, [34, 0]), "end 2": put(LARGE.at, [LARGE.long + 2 * LARGE.lead - 34, 0]),
    };
    this.wires = WIRES.map((wire) => {
      const [a, b] = [this.at(wire.from), this.at(wire.to)];
      const [x1, y1, x2, y2] = wire.bend;
      return { ...wire, ...cable(a, [a[0] + x1, a[1] + y1, b[0] + x2, b[1] + y2, ...b]) };
    });
    this.hands = Object.entries(PROBES).map(([step, ends]) => this.hold(Number(step), ends));
    this.flow = new Flow();
    this.diagram = diagram();
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" },
      svg("g", { class: "board-large" }, board.node), place(svg("g", { class: "holder-place" }, holder.node), ...CELLS),
      svg("g", { class: "on-board" }, svg("g", { transform: `translate(${this.at(RESISTOR[0])}) scale(${SCALE})` }, small.node)),
      this.wires.map(({ steps, colour, d }) => svg("g", { class: `cable in ${colour}`, "data-steps": steps.join(" ") }, svg("path", { d, pathLength: 1 }))),
      svg("g", { class: "large-resistor" }, place(large.node, ...LARGE.at), rings(large.spots)),
      place(dmm.node, ...METER), this.hands.map((one) => one.node), this.flow.node,
      svg("g", { class: "with-diagram" }, place(this.diagram.node, ...DIAGRAM)), kit(words.kit));
  }

  /** The place of a hole or of an end on the table. */
  at(name) {
    if (this.spots?.[name]) return this.spots[name];
    const [x, y] = this.board.at(name);
    return [BOARD[0] + SCALE * x, BOARD[1] + SCALE * y];
  }

  /** Both probes in one step, with their cables. */
  hold(step, ends) {
    const [node, leads] = [svg("g", { "data-steps": step }), {}];
    for (const [colour, spot] of Object.entries(ends)) {
      const [{ aside, lean, bend }, pen, from] = [HANDS[step][colour], probe(colour), this.at(`meter ${colour}`)];
      const [x, y] = [this.at(spot)[0] + aside, this.at(spot)[1] + 3];
      const angle = (lean * Math.PI) / 180;
      const tail = [x - pen.tail[1] * Math.sin(angle), y + pen.tail[1] * Math.cos(angle)];
      const lead = cable(from, [from[0], from[1] + (colour === "red" ? 36 : 58), tail[0] + bend[0], tail[1] + bend[1], ...tail]);
      leads[colour] = { ...lead, tip: [x, y], tail };
      node.append(svg("path", { class: `lead ${colour}`, d: lead.d }), place(pen.node, x, y, lean));
    }
    return { node, step, leads };
  }

  /** The way of the current, from the battery's + round to its −, and where on it the beads are hidden in the resistor. */
  way(step) {
    const line = (...places) => places.map((one) => `L${(typeof one === "string" ? this.at(one) : one).join(" ")}`).join("");
    const find = (from, to) => this.wires.find((one) => one.from === from && one.to === to);
    const supply = find("battery +", "+2");
    const { red, black } = this.hands.find((one) => one.step === AMPS).leads;
    const throughWire = `${line("+8")}${find("+8", "J8").forth}${line(RESISTOR[0])}`;
    const throughMeter = `${line("+5", red.tip, red.tail)}${red.back}${line(black.start)}${black.forth}${line(black.tip)}`;
    const before = `M${supply.start.join(" ")}${supply.forth}${step === VOLTS ? throughWire : throughMeter}`;
    const [x, y] = this.at(RESISTOR[0]);
    const body = [SMALL.lead, SMALL.lead + SMALL.long].map((on) => svg("path", { d: `${before}${line([x + SCALE * on, y])}` }).getTotalLength());
    return { way: `${before}${line(RESISTOR[1], "J16")}${find("J16", "-16").forth}${line("-2")}${find("battery −", "-2").back}`, body };
  }

  /** `reading` is what the meter shows, `amps` what flows. */
  update(step, reading, amps, seconds) {
    if (step !== this.step) {
      this.step = step;
      this.node.dataset.step = step;
      for (const one of this.node.querySelectorAll("[data-steps]")) one.classList.toggle("away", !one.dataset.steps.split(" ").includes(String(step)));
      this.meter.dial(["OFF", "Ω", "V", "mA"][step]);
      this.diagram.show(step);
      const { way = null, body = null } = step >= VOLTS ? this.way(step) : {};
      this.flow.along(way);
      this.flow.hole = body;
    }
    this.meter.show(reading, ["", "Ω", "V", "mA"][step]);
    this.flow.move(amps * PACE * seconds);
  }
}

/** What each ring of the large resistor says. */
function rings(spots) {
  const [x, y] = LARGE.at;
  return [["1", -6], ["0", -4], ["× 100", 16], ["± 5%", 20]].map(([words, aside], n) =>
    svg("g", { class: "ring-word" }, svg("path", { d: `M${x + spots[n]} ${y - 47}L${x + spots[n] + aside} ${y - 66}` }), text(x + spots[n] + aside, y - 76, words)));
}

/** The names of what one needs, and the two wires. */
function kit(words) {
  const loose = [["red", 276], ["black", 300]].map(([colour, x]) => svg("g", { class: `loose ${colour}` }, svg("path", { d: `M${x} 394C${x - 14} 416 ${x + 28} 430 ${x + 12} 456` })));
  const names = [[540, 40, words.board], [135, 66, words.battery], [130, 336, words.meter], [534, 660, words.resistor], [318, 500, words.wires]];
  return svg("g", { class: "kit" }, loose, names.map((one) => text(...one)));
}

/** The circuit in signs, and how the meter sits in it: V beside the resistor, mA in the way of the current. */
function diagram() {
  const [left, right, top, bottom] = [46, 196, 26, 186];
  const line = (d, part) => svg("path", { class: "wire", d, style: `stroke:${tint(part)}` });
  const dial = (x, y, words) => svg("g", { class: "dial-sign" }, svg("circle", { cx: x, cy: y, r: 27 }), text(x, y + 9, words));
  const resistorSign = svg("path", { class: "resistor-sign", d: `M${right} 58${zigzag(96, 15, { down: true })}` });
  const beside = svg("g", {}, line(`M${left} 74V${top}H${right}V58`, 1), line(`M${right} ${top}H288V79`, 1), line(`M288 133V${bottom}H${right}`, 0), dial(288, 106, "V"));
  const within = svg("g", {}, line(`M${left} 74V${top}H94`, 1), line(`M148 ${top}H${right}V58`, 1), dial(121, top, "mA"));
  return {
    node: svg("g", { class: "diagram" }, line(`M${right} 154V${bottom}H${left}V138`, 0), beside, within, resistorSign, svg("g", { transform: `translate(${left} 106) scale(0.55)`, class: "battery-sign" }, batterySign())),
    show(step) {
      beside.classList.toggle("away", step !== VOLTS);
      within.classList.toggle("away", step !== AMPS);
    },
  };
}
