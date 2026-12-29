// The lines on paper: how hot a short makes a wire, how long a fuse bears how much, and how empty capacitors fill.

import { follow, put, svg, text } from "../drawing/draw.js";
import { graph } from "../drawing/papers.js";
import { plate, sheet } from "../drawing/sheet.js";
import { BEYOND, COAT, FULL_OF, LINE, PACK, opens, show } from "./wire.js";

const line = (kind, d = "") => svg("path", { class: kind, d });
const said = (words = "", anchor = "middle", kind = "beside-word on-paper") => text(0, 0, words, { class: kind, "text-anchor": anchor });

/** How warm the wire gets, up to `until` s. What is hotter than its coat bears is red. `others` are points of lines that are only compared. */
export function heatPaper(names, points, { until, marks, dotted }) {
  const paper = sheet({ left: 130, right: 740, top: 352, foot: 604, across: { to: until, marks, name: names.seconds }, up: { to: 300, marks: [0, 100, 200, 300], name: names.degrees, at: 40 } });
  const n = points.findIndex(([, warm]) => warm > COAT.gives);
  const parts = n < 0 ? [points] : [points.slice(0, n + 1), points.slice(n)];
  const drawn = parts.map((one, k) => graph(paper, one, { kind: k ? "drawn too-warm" : "drawn of-thing" }));
  const [other, dot, says] = [dotted && graph(paper, dotted, { kind: "drawn supposed" }), svg("circle", { class: "here-dot", r: 10 }), plate()];
  other?.to(until);
  return {
    node: [paper.node, line("goal-line danger-line", `M130 ${paper.y(COAT.gives)}H740`), text(730, paper.y(COAT.gives) + 34, names.gives, { class: "beside-word on-paper", "text-anchor": "end" }), other?.node ?? [], drawn.map((one) => one.node), dot, says.node],
    to(at) {
      drawn.forEach((one, k) => one.to(k && at < parts[k][0][0] ? -1 : at));
      const now = at < parts[0].at(-1)[0] || parts.length < 2 ? drawn[0] : drawn[1];
      const warm = now.value(Math.min(at, points.at(-1)[0]));
      dot.setAttribute("transform", `translate(${paper.x(Math.min(at, until))} ${paper.y(warm)})`);
      says.to(Math.max(190, Math.min(690, paper.x(Math.min(at, until)) - 66)), Math.max(384, paper.y(warm) - 40), `${Math.round(warm)} °C`);
    },
  };
}

/** The line of a 5 A fuse: how long it bears how much. Both scales go up tenfold. */
export function bearing(names) {
  const log = Math.log10;
  const back = (value) => 10 ** value;
  const paper = sheet({
    left: 176, right: 740, top: 74, foot: 594,
    across: { from: log(3), to: log(60), marks: [3, 5, 10, 20, 50].map(log), show: (one) => show(back(one), 0), name: names.through },
    up: { from: -2, to: 4, marks: [-2, -1, 0, 1, 2, 3, 4], show: (one) => (one < 0 ? show(back(one), 2) : Number(show(back(one), 0)).toLocaleString("en-US")), name: names.until, at: 40 },
  });
  const spot = ([amps, seconds]) => [log(amps), Math.min(4, log(seconds))];
  const [own, more, dot, says] = [line("drawn of-thing", paper.line(LINE.map(spot))), line("drawn supposed", paper.line([LINE.at(-1), BEYOND].map(spot))), svg("circle", { class: "here-dot", r: 12 }), plate()];
  const never = svg("rect", { class: "never", x: paper.x(log(3)), y: 74, width: paper.x(log(5.5)) - paper.x(log(3)), height: 520 });
  let now = 6;
  return {
    node: [paper.node, never, text(paper.x(log(3.87)), 320, names.whole[0], { class: "beside-word on-paper" }), text(paper.x(log(3.87)), 358, names.whole[1], { class: "beside-word on-paper" }), own, more, line("goal-line", `M${paper.x(log(5))} 74V594`), text(paper.x(log(5)) + 12, 570, names.its_number, { class: "beside-word on-paper", "text-anchor": "start" }), dot, says.node],
    update(_, { hit }, passed) {
      now = follow(now, hit, passed * 9);
      const long = opens(now);
      const [x, y] = [paper.x(log(now)), paper.y(Number.isFinite(long) ? Math.min(4, log(long)) : 4)];
      dot.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      says.to(Math.min(680, x + 74), Math.max(100, y - 34), `${show(hit, 1)} A`);
    },
  };
}

/** The volts of the capacitors while they fill: at once, or slowly through the resistor. */
export function filling(names) {
  const paper = sheet({ left: 130, right: 740, top: 400, foot: 604, across: { to: 0.8, marks: [0, 0.2, 0.4, 0.6, 0.8], name: names.seconds }, up: { to: 14, marks: [0, 5, 10], name: names.their_volts, at: 40 } });
  const tau = { bare: FULL_OF.ohms * FULL_OF.farads, soft: FULL_OF.through * FULL_OF.farads };
  const lines = Object.fromEntries(Object.entries(tau).map(([way, one]) => [way, graph(paper, [0, ...Array.from({ length: 80 }, (_, n) => (n + 1) / 100)].map((t) => [t, PACK.volts * (1 - Math.exp(-t / one))]), { kind: "drawn of-thing" })]));
  const says = said("", "middle");
  return {
    node: [paper.node, Object.values(lines).map((one) => one.node), says],
    volts: (way, at) => PACK.volts * (1 - Math.exp(-at / tau[way])),
    to(way, at) {
      for (const [name, one] of Object.entries(lines)) one.to(name === way ? at : -1);
      const done = way === "soft" && at >= 5 * tau.soft;
      put(says, paper.x(0.5), paper.y(6), done ? names.full_now : "");
    },
  };
}
