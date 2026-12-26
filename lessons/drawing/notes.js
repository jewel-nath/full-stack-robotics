// What is written into a picture: how much passes a place, and small tables.

import { say, svg, text } from "./draw.js";

/**
 * A ring round a wire and a box that says what passes there.
 * `put(x, y, toX, toY, { tall, wide, r })` places the ring and the middle of its box. A tall box has room for a second line, and `r` is the ring's radius.
 */
export function tag(which = "") {
  const [ring, stem, box] = [svg("circle", { class: "tag-ring" }), svg("path", { class: "tag-stem" }), svg("rect", { class: "tag-box", rx: 12 })];
  const [value, note] = [text(0, 0, "", { class: "tag-value" }), text(0, 0, "", { class: "tag-note" })];
  let passed;
  return {
    node: svg("g", { class: `tag ${which}` }, stem, box, ring, value, note),
    put(x, y, toX, toY, { tall = false, wide = tall ? 230 : 184, r = 18 } = {}) {
      const high = tall ? 104 : 68;
      const middle = toY + (tall ? 18 : 0);
      for (const [name, one] of Object.entries({ cx: x, cy: y, r })) ring.setAttribute(name, one);
      for (const [name, one] of Object.entries({ x: toX - wide / 2, y: middle - high / 2, width: wide, height: high })) box.setAttribute(name, one);
      const [dx, dy] = [Math.sign(toX - x), Math.sign(toY - y)];
      stem.setAttribute("d", `M${x + dx * r} ${y + dy * r}L${dx ? toX - (dx * wide) / 2 : x} ${dy ? middle - (dy * high) / 2 : y}`);
      for (const [one, down] of [[value, 13], [note, 50]]) {
        one.setAttribute("x", toX);
        one.setAttribute("y", toY + down);
      }
    },
    show(words, more = "") {
      say(value, words);
      say(note, more);
    },
    /** Lights up for a moment whenever one more bead has passed. */
    blink(count) {
      if (count !== passed && passed !== undefined) {
        ring.classList.remove("blink");
        void ring.getBoundingClientRect(); // so that the animation begins again
        ring.classList.add("blink");
      }
      passed = count;
    },
  };
}

/**
 * A small table with its upper left corner at (x, y): sizes that one knows, or what was tried so far. `columns` holds for each one how far it is from
 * the left edge, and which end of its words stands there: [[0, "start"], [340, "end"]]. A row is `line` units high.
 * `show(rows, lit)` writes it. Row `lit` is the one that holds now.
 */
export function table({ x, y, wide, columns, line = 50, most = 5, head = [] }) {
  const cells = (words) => columns.map(([at, anchor], n) => text(at, line - 16, words[n] ?? "", { "text-anchor": anchor }));
  const rows = Array.from({ length: most }, (_, n) => {
    const own = cells([]);
    const node = svg("g", { class: "table-row", transform: `translate(0 ${(n + 1) * line})` }, svg("rect", { class: "table-lit", x: -14, y: 3, width: wide + 28, height: line - 6, rx: 8 }), svg("path", { class: "table-line", d: `M0 0H${wide}` }), own);
    return { node, own };
  });
  return {
    node: svg("g", { class: "table", transform: `translate(${x} ${y})` }, svg("g", { class: "table-head" }, cells(head)), rows.map((one) => one.node)),
    show(all, lit = -1) {
      rows.forEach(({ node, own }, n) => {
        node.classList.toggle("away", n >= all.length);
        node.classList.toggle("lit", n === lit);
        own.forEach((one, column) => say(one, String(all[n]?.[column] ?? "")));
      });
    },
  };
}
