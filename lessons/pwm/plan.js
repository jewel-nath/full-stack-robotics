// The circuit of the clock, small, beside the board: what is ticked off in the text is drawn dark, what comes next lies on yellow, and the rest waits in grey. So one sees which job
// the part in one's hand has. The larger picture with its currents is in timer.js.

import { diodeSign } from "../drawing/diode.js";
import { svg, text } from "../drawing/draw.js";

const line = (d) => svg("path", { class: "plan-line", d });
const word = (x, y, words, anchor = "middle") => text(x, y, words, { class: "plan-word", "text-anchor": anchor });
const zigzag = (x, y) => line(`M${x} ${y}h10l5 -10l10 20l10 -20l10 20l10 -20l5 10h10`); // 70 long
const diode = (x, y, turn = 0) => svg("g", { transform: `translate(${x} ${y}) rotate(${turn})` }, diodeSign(13));

/** Its parts have the names of table.js. It stands in x from 232 to 792 and y from 482 to 700. */
export function plan(names) {
  const [seven, watched] = [[352, 556], [660, 636]];
  const parts = {
    first: [[258, 538, 80, 36], line("M246 556h22"), zigzag(268, 556), line("M338 556H352"), word(303, 598, "1000 Ω")],
    fills: [[404, 566, 56, 40], line("M352 556V586H419M445 586H520V600"), diode(432, 586), word(432, 632, names.filling)],
    empties: [[404, 500, 56, 40], line("M352 556V520H419M445 520H648V600"), diode(432, 520, 180), word(500, 508, names.emptying, "start")],
    knob: [[508, 596, 152, 28], svg("rect", { class: "plan-knob", x: 512, y: 600, width: 144, height: 20, rx: 5 }), line("M552 594V636"), word(584, 582, names.knob)],
    wiper: [[562, 622, 74, 30], line("M552 636H564"), zigzag(564, 636), line("M634 636H660"), word(504, 650, "330 Ω")],
    can: [[632, 652, 58, 46], line("M660 636V660M640 660h40M640 670h40M660 670V692M644 692h32"), word(632, 690, "1000 µF", "end")],
    saver: [[262, 646, 146, 38], line("M252 664H266"), zigzag(266, 664), line("M336 664H362"), svg("g", { transform: "translate(376 664)" }, diodeSign(13, { light: true })), line("M390 664H410V692M394 692h32")],
  };
  const groups = Object.fromEntries(Object.entries(parts).map(([name, [[x, y, width, height], ...drawn]]) => [name, svg("g", { class: "plan-part" }, svg("rect", { class: "plan-due", x, y, width, height, rx: 10 }), drawn)]));
  return {
    node: svg("g", { class: "plan" }, Object.values(groups), word(238, 562, "+", "end"), svg("circle", { class: "plan-leg", cx: seven[0], cy: seven[1], r: 15 }), word(seven[0], seven[1] + 8, "7"),
      svg("circle", { class: "plan-leg", cx: watched[0] + 22, cy: watched[1], r: 24 }), word(watched[0] + 22, watched[1] + 8, "2, 6"), svg("circle", { class: "plan-leg", cx: 244, cy: 664, r: 15 }), word(244, 672, "3")),
    /** `lies` are the things on the board, `next` those that the next line brings. */
    show(lies, next) {
      for (const [name, one] of Object.entries(groups)) {
        one.classList.toggle("done", lies.has(name));
        one.classList.toggle("due", next.includes(name));
      }
    },
  };
}
