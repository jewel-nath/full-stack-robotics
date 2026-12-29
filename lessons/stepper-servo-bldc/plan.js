// The circuit of the clock, small, beside the board: what is ticked off in the text is drawn dark, what comes next lies on yellow, and the rest waits in grey.

import { diodeSign } from "../drawing/diode.js";
import { svg, text } from "../drawing/draw.js";

const line = (d) => svg("path", { class: "plan-line", d });
const word = (x, y, words, anchor = "middle") => text(x, y, words, { class: "plan-word", "text-anchor": anchor });
const zigzag = (x, y) => line(`M${x} ${y}h8l4 -9l8 18l8 -18l8 18l8 -18l4 9h8`); // 56 long
const leg = (x, y, words, r = 15) => [svg("circle", { class: "plan-leg", cx: x, cy: y, r }), word(x, y + 7, words)];

/** Its parts have the names of table.js. It stands in x from 232 to 792 and y from 486 to 700. */
export function plan(names) {
  const parts = {
    first: [[250, 512, 66, 32], line("M244 528h8"), zigzag(254, 528), word(284, 500, "1000 Ω")],
    fixed: [[330, 512, 66, 32], line("M310 528H334"), zigzag(334, 528), word(364, 500, "10 kΩ")],
    knob: [[412, 512, 92, 32], line("M390 528H416M500 528H540"), svg("rect", { class: "plan-knob", x: 416, y: 517, width: 84, height: 22, rx: 5 }), line("M440 552L478 506M478 506l-13 4M478 506l-2 13"), word(458, 578, names.knob)],
    fills: [[584, 508, 52, 40], line("M555 528H595M621 528H664"), svg("g", { transform: "translate(608 528)" }, diodeSign(13)), word(610, 498, names.filling)],
    rest: [[578, 588, 66, 32], line("M540 543V604H582M638 604H680V552"), zigzag(582, 604), word(610, 646, names.emptying)],
    small: [[726, 572, 52, 52], line("M704 528H752V590M732 590h40M732 602h40M752 602V640M736 640h32"), word(724, 664, "0.1 µF", "end")],
    saver: [[262, 628, 152, 40], line("M259 648H268"), zigzag(268, 648), line("M324 648H362"), svg("g", { transform: "translate(376 648)" }, diodeSign(13, { light: true })), line("M390 648H412V672M396 672h32")],
  };
  const groups = Object.fromEntries(Object.entries(parts).map(([name, [[x, y, width, height], ...drawn]]) => [name, svg("g", { class: "plan-part" }, svg("rect", { class: "plan-due", x, y, width, height, rx: 10 }), drawn)]));
  return {
    node: svg("g", { class: "plan" }, Object.values(groups), word(238, 536, "+", "end"), leg(540, 528, "7"), leg(682, 528, "2, 6", 24), leg(244, 648, "3")),
    /** `lies` are the things on the board, `next` those that the next line brings. */
    show(lies, next) {
      for (const [name, one] of Object.entries(groups)) {
        const has = (all) => (name === "rest" ? all.includes("slow") : all.includes(name));
        one.classList.toggle("done", has([...lies]));
        one.classList.toggle("due", has(next));
      }
    },
  };
}
