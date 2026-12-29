// Lines of a program on a card, in ink on paper, with the number of each line before it. The line that was just done lies on yellow.
// It shows any language: whoever wants to run C++ gives the same text to machine.js. Its styles are in code.css.

import { say, svg, text } from "./draw.js";

const [EDGE, GUTTER] = [14, 2.6]; // units inside the card, and letters before a line
const WIDTH = 0.6; // of a letter, as part of its height: no usual font for programs is wider
const REMARK = /^((?:[^"'#/]|"[^"]*"|'[^']*'|\/(?!\/)|#(?=include|define))*)(\/\/.*|#(?!include|define).*)?$/; // what stands behind // or # is only for people

/**
 * A card with its upper left corner at (x, y), `wide` units wide. The letters are as large as the longest line allows, up to `most` units, and a line is 1.5 times as high.
 * `first` is the number of its first line, where the card shows a part of a program.
 * `longest` and `count` keep the size the same where one card shows several programs: letters of the longest line, and lines.
 */
export function program({ x, y, wide, source = "", most = 29, longest = 0, count = 0, first = 1 }) {
  const letters = (lines) => Math.max(longest, ...lines.map((one) => one.length)) + GUTTER + 0.2;
  const size = Math.min(most, (wide - 2 * EDGE) / (WIDTH * letters(source.split("\n"))));
  const line = size * 1.5;
  const rows = Math.max(count, source.split("\n").length);
  const card = svg("rect", { class: "code-card", x, y, width: wide, height: rows * line + 24, rx: 12 });
  const [lit, second, part] = ["code-lit", "code-lit second", "code-part"].map((name) => svg("rect", { class: `${name} away`, height: line - 4, rx: 7 }));
  const top = (n) => y + 12 + n * line;
  const left = x + EDGE + GUTTER * WIDTH * size;
  const own = Array.from({ length: rows }, (_, n) => {
    const at = { y: top(n) + line * 0.7, "text-anchor": "start", style: `font-size: ${size}px` };
    const [code, remark] = [svg("tspan"), svg("tspan", { class: "code-remark" })];
    return { number: text(x + EDGE, at.y, "", { ...at, class: "code-text code-number" }), code, remark, node: svg("text", { ...at, x: left, class: "code-text" }, code, remark) };
  });
  let shown = [];

  const put = (box, n, from = null, long = 0) => {
    box.classList.toggle("away", n < 0);
    if (n < 0) return;
    box.setAttribute("y", top(n) + 2);
    box.setAttribute("x", from === null ? x + 8 : from - 4);
    box.setAttribute("width", from === null ? wide - 16 : long + 8);
  };

  /** Other lines on the same card. */
  const write = (words) => {
    shown = words.split("\n");
    own.forEach(({ number, code, remark }, n) => {
      const [, before = "", behind = ""] = REMARK.exec(shown[n] ?? "") ?? [null, shown[n]];
      say(number, n < shown.length ? String(first + n) : "");
      say(code, before.replaceAll(" ", "\u00a0")); // or SVG makes one space of several
      say(remark, behind.replaceAll(" ", "\u00a0"));
    });
  };
  write(source);

  return {
    write,
    node: svg("g", { class: "program" }, card, lit, second, part, own.map((one) => [one.number, one.node])),
    foot: y + rows * line + 24,
    /** The middle of a line, counted from 0, a little to the right of where it begins. */
    at: (n) => [left + 7 * WIDTH * size, top(n) + line / 2],
    /** `line` was just done, counted from 0, or -1 for none. `other` is a second place, such as that of a second job. `part` is a word of a line that is spoken of: { line, words, nth }. */
    show({ line: at = -1, other = -1, part: spoken = null } = {}) {
      put(lit, at);
      put(second, other);
      const from = spoken ? place(shown[spoken.line] ?? "", spoken.words, spoken.nth) : -1;
      if (from < 0) return put(part, -1);
      const { node } = own[spoken.line];
      const [a, b] = [from, from + spoken.words.length].map((n) => (n ? node.getSubStringLength(0, n) : 0)); // as wide as this browser's letters are
      put(part, spoken.line, left + a, b - a);
    },
  };
}

/** Where these words stand in a line for the nth time, counted from 0, or -1. */
export function place(line, words, nth = 0) {
  let at = -1;
  for (let n = 0; n <= nth; n += 1) {
    at = line.indexOf(words, at + 1);
    if (at < 0) return -1;
  }
  return at;
}
