// Build: the same scope, now for sound. Its signal comes from the microphone, or is computed where there is none. The last screen has real wires.

import { say, svg, text, tint } from "../drawing/draw.js";
import { lane } from "../drawing/lanes.js";
import { resistor } from "../drawing/parts.js";
import { scope } from "../drawing/scope.js";
import { EVERY, FIRST, bounces, knocks, tone, voice } from "./signals.js";

const PLACE = [14, 4];
const SOUNDS = { 1: () => voice, 2: () => tone, 3: knocks, 4: knocks }; // what is computed on each screen
const LAST = 5;

const phone = () => svg("g", {}, svg("rect", { class: "phone-body", x: -52, y: -96, width: 104, height: 192, rx: 16 }), svg("rect", { class: "phone-face", x: -43, y: -82, width: 86, height: 158, rx: 4 }), svg("path", { class: "phone-line", d: "M-36 -4h14l8 -34l12 62l12 -44l8 22l6 -6h12" }), svg("circle", { class: "phone-hole", cy: 86, r: 4 }));
const spoon = () => svg("g", { transform: "rotate(35)" }, svg("path", { class: "spoon", d: "M-7 -10L-5 92Q0 100 5 92L7 -10Z" }), svg("ellipse", { class: "spoon", cy: -46, rx: 27, ry: 42 }));
const table = () => svg("g", {}, svg("rect", { class: "wood", x: -100, y: -22, width: 200, height: 22, rx: 4 }), svg("rect", { class: "wood", x: -84, y: 0, width: 18, height: 86 }), svg("rect", { class: "wood", x: 66, y: 0, width: 18, height: 86 }));
const microphone = () => svg("g", { class: "mic" }, svg("rect", { class: "mic-head", x: -13, y: -34, width: 26, height: 44, rx: 13 }), svg("path", { class: "mic-stand", d: "M-22 -6a22 22 0 0 0 44 0M0 16V30M-14 30H14" }));

/** Two cells, a button and a resistor, and where the two wires of the analyzer go. */
function wiring(names) {
  const line = lane({ left: 150, right: 750, foot: 610, high: 90 });
  line.show(bounces, -0.001, 0.007);
  const wire = (d, part) => svg("path", { class: "desk-wire", d, style: `stroke:${tint(part)}` });
  const words = (x, y, one, anchor = "start") => text(x, y, one, { class: "scene-word", "text-anchor": anchor });
  return svg("g", {}, wire("M120 150V90H300", 1), wire("M390 90H520V160M520 90H640", 0), wire("M520 320V390H120V310M520 390H640", 0),
    svg("rect", { class: "holder", x: 62, y: 150, width: 116, height: 160, rx: 12 }), svg("g", { class: "on-thing" }, words(120, 222, "3 V", "middle"), words(120, 254, "2 × AA", "middle")),
    svg("path", { class: "two-way", d: "M300 90L384 56" }), [300, 390].map((cx) => svg("circle", { class: "contact", cx, cy: 90, r: 9 })), words(345, 136, names.button, "middle"),
    svg("g", { transform: "translate(520 160) rotate(90)" }, resistor(10000, 96, 32).node), words(498, 250, "10 kΩ", "end"),
    svg("rect", { class: "thing-box", x: 640, y: 56, width: 130, height: 368, rx: 14 }), svg("g", { class: "on-thing" }, words(705, 98, "D0", "middle"), words(705, 400, "GND", "middle"), words(705, 240, names.analyzer, "middle")),
    [[520, 90], [520, 390]].map(([cx, cy]) => svg("circle", { class: "desk-end joint", cx, cy, r: 9 })),
    line.node, text(136, 532, names.high, { class: "lane-name", "text-anchor": "end" }), text(136, 618, names.low, { class: "lane-name", "text-anchor": "end" }), words(150, 490, names.bounce));
}

export class Bench {
  time = 0;

  constructor({ names, kit }, state, ear, turn) {
    Object.assign(this, { names, state, ear });
    this.scope = scope({ turn, height: "LOUDNESS" });
    this.source = text(336, 646, "", { class: "beside-word", "text-anchor": "start" });
    const drawings = { phone: phone(), spoon: spoon(), table: table() };
    this.kit = svg("g", {}, Object.entries(kit).map(([name, [what, job]], n) => svg("g", { transform: `translate(${[210, 590, 400][n]} ${[180, 180, 490][n]})` }, drawings[name], text(0, 134, what, { class: "kit-name" }), text(0, 166, job, { class: "kit-job" }))));
    this.screen = svg("g", {}, svg("g", { transform: `translate(${PLACE.join(" ")})` }, this.scope.node), svg("g", { transform: "translate(300 636)" }, microphone()), this.source);
    this.real = wiring(names);
    this.node = svg("svg", { class: "sound-bench", viewBox: "0 0 800 700", role: "group" }, this.kit, this.screen, this.real);
  }

  open(index) {
    this.index = index;
    for (const [node, on] of [[this.kit, index === 0], [this.screen, index > 0 && index < LAST], [this.real, index === LAST]]) node.style.display = on ? "" : "none";
    this.arm();
  }

  arm() {
    const make = SOUNDS[this.index];
    if (!make) return;
    this.computed = make(this.time + FIRST, EVERY);
    this.heard = null;
    this.scope.arm(this.now);
  }

  /** The clock of what is heard: the microphone has one of its own. */
  get now() {
    return this.ear.state === "on" ? this.ear.context.currentTime : this.time;
  }

  update(seconds) {
    this.time += seconds;
    const { ear, state, index, names, scope: own } = this;
    if (!SOUNDS[index]) return;
    const on = ear.state === "on";
    if (on !== this.was) {
      this.was = on;
      this.arm();
    }
    const quiet = (index === 2 && !state.told) || (index === 3 && state.picked === null); // what was to be foretold is not shown before
    const kept = state.single && own.sweep.state === "stopped";
    if (on && !(kept && this.heard)) this.heard = ear.listen(); // the picture that was caught stays as it is
    const { signal, now, finest } = on ? this.heard : { signal: this.computed, now: this.time };
    own.node.classList.toggle("hush", quiet);
    own.look([{ at: quiet ? () => 0 : signal }], now, { ...state, plain: true, zero: 4, finest });
    say(this.source, on ? names.microphone : names.computed[index - 1]);
  }
}
