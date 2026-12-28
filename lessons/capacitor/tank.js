// The same as water: a large tank that always stays full, a narrow pipe, and a glass tank that fills until both stand equally high. How wide the glass is
// is how much it holds for each volt.

import { Flow, follow, svg, text, tint } from "../drawing/draw.js";
import { CIRCUIT, FULL, holds, show, step } from "./fill.js";

const [FOOT, VOLT] = [540, 62]; // y of the floor of both tanks, and units for a volt
const PIPE = 512; // y of the pipe
const [BIG, GLASS] = [[60, 230], 500]; // x of the large tank, and where the glass one begins
const JOINT = 320; // x where the pipe goes down to the drain
const WIDE = 210; // units for 1000 µF

export class Tank {
  now = { volts: 0, wide: WIDE };

  constructor(words, state) {
    const { names } = words;
    Object.assign(this, { names, state });
    const top = FOOT - FULL * VOLT;
    const pipe = (name, d) => svg("path", { class: name, d });
    this.big = svg("g", {}, svg("rect", { class: "tank-wall", x: BIG[0] - 12, y: top - 34, width: BIG[1] - BIG[0] + 24, height: FOOT - top + 46, rx: 8 }), svg("rect", { class: "tank-air", x: BIG[0], y: top - 34, width: BIG[1] - BIG[0], height: 36 }),
      svg("rect", { x: BIG[0], y: top, width: BIG[1] - BIG[0], height: FOOT - top, fill: tint(1) }), text((BIG[0] + BIG[1]) / 2, top - 54, names.source), text((BIG[0] + BIG[1]) / 2, FOOT + 46, names.always, { class: "tank-note" }));
    this.water = { left: pipe("pipe-water", `M${BIG[1] + 4} ${PIPE}H${JOINT}`), right: pipe("pipe-water thin", `M${JOINT} ${PIPE}H${GLASS}`), drain: pipe("pipe-water", `M${JOINT} ${PIPE}V640`) };
    this.pipes = svg("g", {}, pipe("pipe-wall", `M${BIG[1] + 8} ${PIPE}H${JOINT}V640`), pipe("pipe-wall thin", `M${JOINT} ${PIPE}H${GLASS}`), Object.values(this.water), text(410, PIPE - 32, names.narrow), text(JOINT + 40, 634, names.drain, { "text-anchor": "start", class: "tank-note" }));
    this.taps = [[JOINT - 42, PIPE, 0], [JOINT, 584, 90]].map(([x, y, turn]) => ({ gate: svg("rect", { class: "tap-shut", x: -6, y: -19, width: 12, height: 38, rx: 3 }), x, y, turn }));
    this.gates = this.taps.map(({ gate, x, y, turn }) => svg("g", { transform: `translate(${x} ${y}) rotate(${turn})` }, gate));
    [this.fill, this.glass, this.surface] = [svg("rect", { class: "glass-water" }), svg("path", { class: "glass-pipe" }), svg("path", { class: "level-with" })];
    this.marks = Array.from({ length: FULL + 1 }, (_, n) => text(0, FOOT - n * VOLT + 9, `${n} V`, { class: "tank-mark", "text-anchor": "end" }));
    this.scale = svg("path", { class: "tank-ticks" });
    this.says = text(0, 0, "", { class: "tank-says" });
    this.width = text(0, FOOT + 46, "", { class: "tank-note" });
    this.flow = new Flow();
    this.node = svg("svg", { class: "tank-picture", viewBox: "0 0 800 700", role: "group" }, this.big, this.pipes, this.gates, this.fill, this.glass, this.surface, this.scale, this.marks, this.flow.node, this.says, this.width);
  }

  open(key) {
    this.alone = key === "learn-3"; // only the glass tank, with two sliders
    for (const one of [this.big, this.pipes, ...this.gates, this.surface]) one.style.display = this.alone ? "none" : "";
    this.now.volts = this.alone ? this.state.height : 0;
    this.now.wide = this.alone ? (this.state.micro / 1000) * WIDE * 1.6 : WIDE;
  }

  update(seconds) {
    const { now, state, alone, names } = this;
    const { mode } = state;
    const micro = alone ? state.micro : 1000;
    const from = alone ? 250 : GLASS;
    if (alone) now.volts = follow(now.volts, state.height, seconds * 8);
    else if (mode !== "off") now.volts = step(now.volts, Math.min(0.1, seconds), CIRCUIT.farads, [[mode === "fill" ? FULL : 0, CIRCUIT.ohms]]);
    now.wide = follow(now.wide, (micro / 1000) * WIDE * (alone ? 1.6 : 1), seconds * 8);
    const [top, right] = [FOOT - now.volts * VOLT, from + now.wide];
    for (const [name, value] of Object.entries({ x: from, y: top, width: now.wide, height: FOOT - top })) this.fill.setAttribute(name, Math.max(0, value));
    this.fill.style.fill = tint(now.volts / FULL);
    this.glass.setAttribute("d", `M${from} ${FOOT - FULL * VOLT - 34}V${FOOT}H${right}V${FOOT - FULL * VOLT - 34}`);
    this.surface.setAttribute("d", `M${BIG[1] + 12} ${FOOT - FULL * VOLT}H${right}`);
    const side = alone ? from - 22 : right + 74;
    this.scale.setAttribute("d", this.marks.map((_, n) => `M${alone ? from - 14 : right + 4} ${FOOT - n * VOLT}h${alone ? 14 : 10}`).join(""));
    this.marks.forEach((one, n) => { one.setAttribute("x", side); one.style.display = alone || n % 2 === 0 ? "" : "none"; });
    this.says.setAttribute("x", from + now.wide / 2);
    this.says.setAttribute("y", Math.min(FOOT - 20, top + 48));
    this.says.style.fill = now.volts > 1.1 ? "var(--paper)" : "var(--ink)";
    if (now.volts <= 1.1) this.says.setAttribute("y", top - 16);
    this.says.textContent = alone ? `${show(holds(micro * 1e-6, now.volts) * 1000)} mA·s` : `${show(now.volts)} V`;
    this.width.setAttribute("x", from + now.wide / 2);
    this.width.textContent = alone ? `${micro} µF` : names.can;
    if (alone) return this.flow.along(null);

    const shut = [mode !== "fill", mode !== "empty"];
    this.taps.forEach(({ gate }, n) => (gate.style.opacity = shut[n] ? 1 : 0));
    this.water.left.style.stroke = tint(1);
    this.water.right.style.stroke = tint(now.volts / FULL);
    this.water.drain.style.stroke = tint(0);
    const gap = mode === "fill" ? FULL - now.volts : mode === "empty" ? now.volts : 0;
    this.flow.along(gap < 0.03 ? null : mode === "fill" ? `M${BIG[1]} ${PIPE}H${GLASS + 30}` : `M${GLASS + 30} ${PIPE}H${JOINT}V640`);
    this.flow.move(gap * 42 * seconds);
  }
}
