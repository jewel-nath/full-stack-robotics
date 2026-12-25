// Voltage as height: a battery is a ladder that lifts the voltage step by step, and something in the loop takes it down again.

import { Fade, svg, text, tint } from "./draw.js";

/**
 * A battery of cells that stand on each other, with its foot at (x, foot). Each lifts the voltage by `each` volts and `step` units, and goes
 * from the colour of its lower step to that of its upper one. `show(count, all)` says how many are in, and whether every step has its number.
 */
export function ladder({ x, foot, step, count: most, each }) {
  const cells = Array.from({ length: most }, (_, n) => {
    const low = foot - n * step;
    const fade = new Fade([0, low], [0, low - step]);
    fade.set(n / most, (n + 1) / most);
    return svg("g", { class: "lift" }, fade.node,
      svg("rect", { x: x - 13, y: low - step, width: 26, height: 16, rx: 3, fill: tint((n + 1) / most) }),
      svg("rect", { x: x - 30, y: low - step + 10, width: 60, height: step - 10, rx: 9, fill: fade.paint }),
      text(x - 17, low - step + 37, "+"), text(x - 17, low - 12, "−"));
  });
  const rungs = Array.from({ length: most + 1 }, (_, n) =>
    text(x - 44, foot - n * step + (n ? 14 : 4), `${n * each} V`, { class: "rung", "text-anchor": "end", style: `fill:${tint(n / most, true)}` }));
  return {
    node: svg("g", { class: "battery" }, cells, rungs),
    show: (count, all) => {
      cells.forEach((one, n) => one.classList.toggle("away", n >= count));
      rungs.forEach((one, n) => one.classList.toggle("away", n > count || (!all && n > 0 && n < count)));
    },
  };
}

/** The body of a resistor that lets one see what is inside. The zigzag there gets the class "inner". */
export function glass(x, y, wide, high, name = "") {
  const upright = high > wide;
  const [long, thick] = upright ? [high, wide] : [wide, high];
  const [end, slim] = [long * 0.24, thick * 0.07];
  const slab = (from, to, less) => {
    const [along, across] = [to - from, thick - 2 * less];
    const place = upright ? { x: x + less, y: y + from, width: across, height: along } : { x: x + from, y: y + less, width: along, height: across };
    return svg("rect", { ...place, rx: less ? 0 : end * 0.42 });
  };
  return svg("g", { class: `body ${name}` }, slab(end / 2, long - end / 2, slim), slab(0, end, 0), slab(long - end, long, 0));
}
