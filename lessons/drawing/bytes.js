// The memory as rows of boxes, one byte in each, with its number below. What has a name is one plate over all its boxes: machine.js says what lies where.
// A pointer is an arrow in ink to the box whose number it holds. The styles are in code.css.

import { say, svg, text } from "./draw.js";

const [BOX, UNDER, NAME, OVER, GAP] = [64, 32, 36, 42, 44]; // heights: a box, its number below, the name above, the bracket over an array, and the room between two rows for an arrow
const LETTER = 0.58; // of a digit, as part of its height

/** How a byte is written: 200 is "200", "C8" or "11001000". */
export const written = (byte, as) => (byte === null ? "?" : as === "hex" ? byte.toString(16).toUpperCase().padStart(2, "0") : as === "bits" ? byte.toString(2).padStart(8, "0") : String(byte));

/** How a value is written: as C++ prints it, with a true minus. */
export const printed = ({ type, value }) => (value === null ? "?" : type === "char" ? `'${String.fromCharCode(value)}'` : String(/^(float|double)$/.test(type) ? Number(value.toPrecision(6)) : value).replace("-", "−"));

/**
 * `rows` rows with `per` boxes in each, the first box being number `start`. (x, y) is the upper left corner of the first box's row, `wide` the width of a row.
 * `arrays` leaves room for a bracket with the name of an array over its elements. `every` writes the number of each box, not only of the first one of each plate.
 */
export function street({ x, y, wide, per = 12, rows = 2, start = 1000, arrays = false, every = false }) {
  const step = wide / per;
  const above = NAME + (arrays ? OVER : 0);
  const high = above + BOX + UNDER + GAP;
  const count = per * rows;
  /** Where a box lies: the middle of its upper edge. */
  const spot = (at) => {
    const n = at - start;
    return { row: Math.floor(n / per), x: x + ((n % per) + 0.5) * step, y: y + above + Math.floor(n / per) * high };
  };
  const holds = (at) => at >= start && at < start + count;

  const boxes = Array.from({ length: count }, (_, n) => {
    const place = spot(start + n);
    const [byte, number] = [text(place.x, place.y + BOX / 2 + 9, "", { class: "box-byte" }), text(place.x, place.y + BOX + 25, "", { class: "box-number" })];
    return { at: start + n, place, byte, number, bits: null, frame: svg("rect", { class: "box", x: place.x - step / 2, y: place.y, width: step, height: BOX }), over: svg("g", {}, byte, number) };
  });
  const plates = boxes.map(() => {
    const [plate, ticks, value, name] = [svg("rect", { class: "plate", height: BOX, rx: 4 }), svg("path", { class: "plate-ticks" }), text(0, 0, "", { class: "plate-value" }), text(0, 0, "", { class: "plate-name" })];
    return { plate, ticks, value, name, node: svg("g", { class: "plated away" }, plate, ticks, value, name) };
  });
  const brackets = Array.from({ length: arrays ? 2 * rows : 0 }, () => {
    const [line, name] = [svg("path", { class: "array-line" }), text(0, 0, "", { class: "plate-name", "text-anchor": "start" })];
    return { line, name, node: svg("g", {}, line, name) };
  });
  const arrows = Array.from({ length: 4 }, () => {
    const [line, tip] = [svg("path", { class: "points-line" }), svg("path", { class: "points-tip" })];
    return { line, tip, node: svg("g", { class: "away" }, line, tip) };
  });

  function plateOf(own, cell, { as, name, kind, wrote }) {
    own.node.classList.toggle("away", !cell);
    if (!cell) return;
    const first = spot(cell.at);
    const left = first.x - step / 2;
    const width = cell.size * step;
    const lit = wrote && cell.at < wrote[0] + wrote[1] && cell.at + cell.size > wrote[0];
    own.node.setAttribute("class", ["plated", lit && "lit", cell.gone && "gone", cell.hurt && "hurt", kind(cell)].filter(Boolean).join(" "));
    own.plate.setAttribute("x", left + 1.5);
    own.plate.setAttribute("y", first.y);
    own.plate.setAttribute("width", width - 3);
    own.ticks.setAttribute("d", Array.from({ length: cell.size - 1 }, (_, n) => `M${left + (n + 1) * step} ${first.y}v9M${left + (n + 1) * step} ${first.y + BOX}v-9`).join(""));
    const words = as === "value" ? printed(cell) : "";
    say(own.value, words);
    own.value.style.fontSize = `${Math.min(35, (width * 0.86) / (LETTER * Math.max(1, words.length)))}px`;
    own.value.setAttribute("x", left + width / 2);
    own.value.setAttribute("y", first.y + BOX / 2 + 12);
    const inArray = arrays && cell.index !== null;
    say(own.name, inArray ? `[${cell.index}]` : name(cell));
    own.name.setAttribute("x", inArray ? left + width / 2 : left + 4);
    own.name.setAttribute("text-anchor", inArray ? "middle" : "start");
    own.name.setAttribute("y", first.y - 11);
  }

  function bracketsOf(cells, name) {
    const found = [];
    for (const cell of cells) {
      if (cell.index === null || cell.gone) continue;
      const { row } = spot(cell.at);
      const last = found.at(-1);
      if (last && last.name === name(cell) && last.row === row) last.to = cell.at + cell.size - 1;
      else found.push({ name: name(cell), row, from: cell.at, to: cell.at + cell.size - 1 });
    }
    brackets.forEach(({ node, line, name: label }, n) => {
      const own = found[n];
      node.classList.toggle("away", !own);
      if (!own) return;
      const [a, b] = [spot(own.from), spot(own.to)];
      const [left, right, top] = [a.x - step / 2 + 2, b.x + step / 2 - 2, a.y - NAME - 4];
      line.setAttribute("d", `M${left} ${top + 9}V${top}H${right}V${top + 9}`);
      label.setAttribute("x", left + 2);
      label.setAttribute("y", top - 11);
      say(label, own.name);
    });
  }

  function arrowOf({ node, line, tip }, cell) {
    node.classList.toggle("away", !cell);
    if (!cell) return;
    const [from, to] = [spot(cell.at), spot(cell.to)];
    const right = from.x + (cell.size - 1.5) * step; // between two boxes, beside the name and the numbers
    const foot = to.y + BOX + UNDER;
    const down = to.row > from.row;
    const lane = down ? from.y + BOX + UNDER + 6 : from.row === to.row ? foot + 24 : foot + 18;
    const [startY, endX, endY] = [from.row === to.row || down ? from.y + BOX : from.y, down ? to.x + step * 1.6 : to.x, down ? to.y - 3 : foot + 1];
    line.setAttribute("d", `M${right} ${startY}V${lane}H${endX}V${endY + (down ? -14 : 14)}`);
    tip.setAttribute("d", `M${endX} ${endY}l-10 ${down ? -17 : 17}h20Z`);
  }

  function bitsOf(box, byte, as, marks) {
    if (as !== "bits" && !box.bits) return;
    const wide = Math.min(26, (step * 0.9) / 8);
    box.bits ??= Array.from({ length: 8 }, (_, n) => {
      const at = box.place.x + (n - 3.5) * wide;
      const [mark, digit] = [svg("rect", { class: "bit-mark", x: at - wide / 2, y: box.place.y + 10, width: wide, height: BOX - 20, rx: 4 }), text(at, box.place.y + BOX / 2 + wide * 0.55, "", { class: "box-bit", style: `font-size: ${wide * 1.55}px` })];
      const node = svg("g", {}, mark, digit);
      box.over.append(node);
      return { node, mark, digit };
    });
    const digits = written(byte, "bits");
    box.bits.forEach(({ node, mark, digit }, n) => {
      node.classList.toggle("away", as !== "bits");
      mark.classList.toggle("away", !marks.some((one) => one.at === box.at && one.bit === 7 - n));
      say(digit, byte === null ? "" : digits[n]);
    });
  }

  return {
    spot, step, box: BOX,
    foot: y + rows * high - GAP,
    node: svg("g", { class: "street" }, boxes.map((one) => one.frame), plates.map((one) => one.node), brackets.map((one) => one.node), boxes.map((one) => one.over), arrows.map((one) => one.node)),
    /**
     * Shows a step of machine.js. `as` says what stands in the boxes: "value", one number on each plate, or in each box its own byte as "decimal", "hex" or "bits".
     * `marks` are bits on yellow: [{ at: 1000, bit: 7 }], bit 7 being the first one from the left. `name(cell)` is what stands above a plate, and `kind(cell)` a class of its own, such as "robot".
     * `points` turns the arrows off. A pointer that is gone has none.
     */
    show({ cells, wrote, byte }, { as = "value", marks = [], name = (cell) => cell.name, kind = () => "", points = true } = {}) {
      const seen = cells.filter(({ at }) => holds(at));
      const firsts = new Set(seen.map(({ at }) => at));
      const named = (at) => seen.some((one) => at >= one.at && at < one.at + one.size);
      plates.forEach((one, n) => plateOf(one, seen[n], { as, name, kind, wrote }));
      bracketsOf(seen, name);
      for (const box of boxes) {
        const own = as === "value" ? null : byte(box.at);
        say(box.byte, as === "value" || (as === "bits" && own !== null) || (own === null && !named(box.at)) ? "" : written(own, as));
        say(box.number, every || firsts.has(box.at) ? String(box.at) : "");
        bitsOf(box, own, as, marks);
      }
      const pointers = points ? seen.filter(({ to, gone }) => to && !gone && holds(to)) : [];
      arrows.forEach((one, n) => arrowOf(one, pointers[n]));
    },
  };
}
