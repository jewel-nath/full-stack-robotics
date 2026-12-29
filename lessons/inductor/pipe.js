// The same as water: a large tank that always stays full, a narrow piece of pipe, and a heavy wheel that no water passes without turning it. Before the tap
// a glass tube shows how hard the water pushes there. When the tap is shut quickly, the wheel turns on, and the water shoots up in the tube.

import { Flow, follow, svg, text, tint } from "../drawing/draw.js";
import { table } from "../drawing/notes.js";
import { COIL, FULL, step, tau } from "./jump.js";

const [FOOT, VOLT, PIPE] = [560, 62, 532]; // y of the floor of the tank, units for a volt, and y of the pipe
const [FROM, TO] = [40, 190]; // x of the tank
const [NECK, WHEEL, TUBE, TAP, END] = [[226, 296], 420, 596, 668, 742]; // x along the pipe
const SPOUT = 74; // y where the tube ends
const SLOW = 100; // times slower than it is
const CYCLE = { shuts: 2.6, ends: 7 }; // s of the screen on which the tap shuts
const radius = (henry) => 42 + 150 * Math.sqrt(henry) * 0.62; // a heavier wheel is larger

export class Pipe {
  now = { flows: 0, angle: 0, time: 0, level: 0, wide: radius(COIL.henry) };

  constructor({ names }, state) {
    Object.assign(this, { names, state });
    const top = FOOT - FULL * VOLT;
    const pipe = (name, d) => svg("path", { class: name, d });
    const tank = svg("g", {}, svg("rect", { class: "tank-wall", x: FROM - 12, y: top - 34, width: TO - FROM + 24, height: FOOT - top + 46, rx: 8 }), svg("rect", { class: "tank-air", x: FROM, y: top - 34, width: TO - FROM, height: 36 }),
      svg("rect", { x: FROM, y: top, width: TO - FROM, height: FOOT - top, fill: tint(1) }), text((FROM + TO) / 2, top - 54, names.battery));
    this.water = [pipe("pipe-water", `M${TO + 4} ${PIPE}H${NECK[0]}`), pipe("pipe-water thin", `M${NECK.join(` ${PIPE}H`)}`), pipe("pipe-water", `M${NECK[1]} ${PIPE}H${WHEEL}`), pipe("pipe-water", `M${WHEEL} ${PIPE}H${TAP}`), pipe("pipe-water", `M${TAP} ${PIPE}H${END}V650`)];
    const walls = [pipe("pipe-wall", `M${TO + 8} ${PIPE}H${NECK[0]}`), pipe("pipe-wall thin", `M${NECK.join(` ${PIPE}H`)}`), pipe("pipe-wall", `M${NECK[1]} ${PIPE}H${END}V650`)];
    [this.house, this.disc, this.rim] = [svg("circle", { class: "wheel-house", cx: WHEEL, cy: PIPE }), svg("circle", { class: "heavy-wheel" }), svg("path", { class: "wheel-blades" })];
    this.wheel = svg("g", {}, this.disc, this.rim, svg("circle", { class: "wheel-pin", r: 8 }));
    [this.inTube, this.tube] = [svg("rect", { class: "tube-water", x: TUBE - 13, width: 26 }), svg("path", { class: "glass-pipe", d: `M${TUBE - 15} ${PIPE - 16}V${SPOUT}M${TUBE + 15} ${PIPE - 16}V${SPOUT}` })];
    this.drops = svg("g", { class: "drops" }, [-34, -14, 12, 32].map((x, n) => svg("circle", { cx: TUBE + x, cy: SPOUT - 18 - (n % 2) * 16, r: 7 })));
    this.level = svg("path", { class: "level-with", d: `M${TO + 12} ${top}H${TUBE + 40}` });
    this.rises = svg("g", {}, this.level, this.inTube, this.tube, this.drops);
    this.gate = svg("rect", { class: "tap-shut", x: TAP - 6, y: PIPE - 19, width: 12, height: 38, rx: 3 });
    const word = (x, y, words) => text(x, y, words, { class: "tank-note" });
    this.wheelWord = word(WHEEL, 0, names.wheel);
    this.sizes = table({ x: 300, y: 40, wide: 440, columns: [[0, "start"], [440, "end"]], line: 48, most: names.sizes.length });
    this.sizes.show(names.sizes);
    this.flow = new Flow();
    this.flow.along(`M${TO + 6} ${PIPE}H${END}V650`);
    this.node = svg("svg", { class: "pipe-picture", viewBox: "0 0 800 700", role: "group" }, tank, walls, this.house, this.water, this.wheel, this.rises, this.gate, this.flow.node, word((NECK[0] + NECK[1]) / 2, PIPE + 62, `${COIL.ohms} Ω`), this.wheelWord, word(TAP - 4, PIPE + 62, names.tap), this.sizes.node);
  }

  open(key) {
    this.shuts = key === "learn-7"; // there the tap is shut again and again
    this.sizes.node.style.display = this.shuts ? "none" : "";
    this.rises.style.display = this.shuts ? "" : "none";
    Object.assign(this.now, { flows: this.shuts ? 1 : 0, time: 0, level: 0, run: this.state.run });
  }

  update(seconds) {
    const { now, state, shuts } = this;
    const henry = shuts ? COIL.henry : state.milli / 1000;
    if (now.run !== state.run) Object.assign(now, { run: state.run, flows: 0, time: 0 });
    now.time += seconds;
    if (shuts && now.time > CYCLE.ends) Object.assign(now, { time: 0, flows: 1, level: 0 });
    const since = now.time - CYCLE.shuts;
    const open = shuts ? since < 0 : now.time > 0.5;
    if (shuts) now.flows = open ? 1 : Math.max(0, 1 - since / 1.1);
    else now.flows = open ? step(now.flows, Math.min(0.1, seconds), tau(henry, COIL.ohms) * SLOW, 1) : 0;
    const spouts = shuts && !open && now.flows > 0;
    now.level = follow(now.level, open ? 0 : spouts ? 1 : 0, seconds * (spouts ? 16 : 5));
    now.angle += now.flows * seconds * 150;

    const top = open ? PIPE : now.level > 0.02 || spouts ? Math.min(FOOT - FULL * VOLT, PIPE - now.level * (PIPE - SPOUT)) : FOOT - FULL * VOLT;
    this.inTube.setAttribute("y", top);
    this.inTube.setAttribute("height", Math.max(0, PIPE - top));
    this.drops.style.opacity = spouts && now.level > 0.8 ? 1 : 0;
    now.wide = follow(now.wide, radius(henry), seconds * 8);
    this.house.setAttribute("r", now.wide + 9);
    this.disc.setAttribute("r", now.wide);
    this.rim.setAttribute("d", Array.from({ length: 6 }, (_, n) => `M0 0L${[Math.cos, Math.sin].map((one) => (one((n * Math.PI) / 3) * now.wide * 0.9).toFixed(1)).join(" ")}`).join(""));
    this.wheel.setAttribute("transform", `translate(${WHEEL} ${PIPE}) rotate(${now.angle.toFixed(1)})`);
    this.wheelWord.setAttribute("y", PIPE + now.wide + 44);
    this.gate.style.opacity = open ? 0 : 1;

    // the water has the colour of its height, as the circuit has: what the narrow piece takes is missing before the wheel
    const before = open ? 1 - now.flows : 1;
    const after = open ? 0 : 1;
    [1, (1 + before) / 2, before, after, 0].forEach((part, n) => (this.water[n].style.stroke = tint(part)));
    this.inTube.style.fill = tint(after);
    this.flow.hole = open ? null : [TUBE - TO, this.flow.long]; // nothing passes a tap that is shut
    this.flow.move(now.flows * 130 * seconds);
  }
}
