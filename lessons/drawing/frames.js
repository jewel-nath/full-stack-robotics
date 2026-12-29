// A message on a wire, bit after bit: the line that a logic analyzer draws, in cells, one for each bit. Above a cell stands its bit, below it what its place counts, or what it is for.
// The time is counted in bits, and levels are edges: [[time, level], ...], each holding until the next. Its styles are in frames.css.

import { say, svg, text } from "./draw.js";

const ROOM = 11; // units that a cell stands out above and below the line

/**
 * A track whose time 0 is at x = `left`, `bit` units wide for one bit, its low line at y = `foot` and its high one `high` units above. `from` and `to` are the times where it begins and ends,
 * and `most` how many cells it can have. `name` stands to the left of it, or with `above` over its beginning.
 */
export function track({ left, foot, high = 84, bit, from = -1, to = 11, most = 11, name = "", above = false }) {
  const x = (time) => left + time * bit;
  const [top, start] = [foot - high, x(from)];
  const line = svg("path", { class: "frame-line" });
  const cells = Array.from({ length: most }, () => {
    const [box, over, under] = [svg("rect", { class: "frame-cell", y: top - ROOM, height: high + 2 * ROOM }), text(0, top - ROOM - 12, "", { class: "frame-bit" }), text(0, foot + ROOM + 29, "", { class: "frame-place" })];
    return { box, over, under, node: svg("g", {}, box, over, under) };
  });
  const label = above ? text(start, top - ROOM - 52, name, { class: "frame-name", "text-anchor": "start" }) : text(start - 12, foot - high / 2 + 9, name, { class: "frame-name", "text-anchor": "end" });
  return {
    x, top, foot,
    node: svg("g", { class: "frames" }, cells.map((one) => one.node), line, label),
    call: (words) => say(label, words),
    /** `cells` are { at, long, frame, over, under }: when one begins, how many bits it lasts, and whether it belongs to the message's frame and not to its number. `until` is how far the line is drawn: a cell gets its bit when it is over. `lit` is the cell that is spoken of. */
    show(edges, all = [], { until = to, lit = -1 } = {}) {
      const end = Math.min(until, to);
      const y = (level) => foot - level * high;
      let level = edges[0][1];
      const parts = [`M${start.toFixed(1)} ${y(level)}`];
      for (const [time, next] of edges) {
        if (time > end || next === level) continue;
        parts.push(time > from ? `H${x(time).toFixed(1)}V${y(next)}` : "");
        if (time <= from) parts.splice(0, parts.length, `M${start.toFixed(1)} ${y(next)}`);
        level = next;
      }
      line.setAttribute("d", `${parts.join("")}H${x(end).toFixed(1)}`);
      cells.forEach(({ box, over, under, node }, n) => {
        const own = all[n];
        node.classList.toggle("away", !own);
        if (!own) return;
        const { at, long = 1, frame = false } = own;
        box.setAttribute("x", x(at));
        box.setAttribute("width", long * bit);
        node.classList.toggle("of-frame", frame);
        node.classList.toggle("lit", n === lit);
        for (const one of [over, under]) one.setAttribute("x", x(at + long / 2));
        say(over, String((end >= at + long * 0.8 ? own.over : "") ?? ""));
        say(under, String(own.under ?? ""));
      });
    },
  };
}
