// A page of a data sheet, drawn by us: its part and number at the top, then tables whose rows can be lit and pressed. The words are those of the maker, so they stay English.

import { pressable, svg, text } from "./draw.js";

const PAD = 18;

/**
 * A page from (x, y) on, `wide` units wide and at least `tall` high. `name` and `number` stand at its top, `foot` at its end. `lines` are below each other, `line` units each:
 * { title }, { small }, { head: [words] } and { key, cells: [words] }, a row. `columns` holds for each cell how far it is from the left edge, and which end of its words stands there. With `press(key)` the
 * rows can be pressed. `light(...keys)` lights rows, and `top(key)` is the y of the middle of one.
 */
export function leaf({ x, y, wide, tall = 0, name, number = "", foot = "", columns = [[0, "start"]], lines, line = 44, press = null }) {
  const [rows, tops] = [new Map(), new Map()];
  const word = (at, down, words, kind, anchor = "start") => text(x + PAD + at, down, words, { class: `leaf-word ${kind}`, "text-anchor": anchor });
  const cells = (words, down, kind) => words.map((one, n) => word(...[columns[n][0], down, one, kind, columns[n][1]]));
  const end = wide - 2 * PAD;
  let at = y + 62;
  const body = lines.map((one) => {
    const down = at + 30;
    at += line;
    if (one.title) return word(0, down, one.title, "leaf-title");
    if (one.small !== undefined) return word(0, down, one.small, "leaf-small");
    if (one.head) return [cells(one.head, down, "leaf-head"), svg("path", { class: "leaf-line", d: `M${x + PAD} ${at - 1}h${end}` })];
    const row = svg("g", { class: "leaf-row" }, svg("rect", { class: "leaf-lit", x: x + 8, y: at - line + 1, width: wide - 16, height: line - 3, rx: 6 }), cells(one.cells, down, ""), svg("path", { class: "leaf-line", d: `M${x + PAD} ${at - 1}h${end}` }),
      press ? svg("rect", { class: "hit", x: x + 8, y: at - line + 1, width: wide - 16, height: line - 3, rx: 6 }) : []);
    rows.set(one.key, press ? pressable(row, () => press(one.key)) : row);
    tops.set(one.key, at - line / 2);
    return row;
  });
  const high = Math.max(tall, at - y + (foot ? 46 : 14));
  return {
    node: svg("g", { class: "leaf" }, svg("rect", { class: "leaf-paper", x, y, width: wide, height: high }), word(0, y + 38, name, "leaf-name"), word(end, y + 38, number, "leaf-small", "end"), svg("path", { class: "leaf-edge", d: `M${x + PAD} ${y + 52}h${end}` }), body, foot ? word(0, y + high - 16, foot, "leaf-small") : []),
    top: (key) => tops.get(key),
    light: (...keys) => rows.forEach((row, key) => row.classList.toggle("lit", keys.includes(key))),
  };
}
