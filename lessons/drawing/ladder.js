// Voltage as height: a battery is a ladder that lifts the voltage step by step, and something in the loop takes it down again.

import { Fade, lined, say, svg, text, tint } from "./draw.js";

/**
 * The battery of all lessons: cells that stand on each other, with its foot at (x, foot). Each lifts the voltage by `each` volts and `step` units,
 * and goes from the colour of its lower step to that of its upper one. Without `each` there are no numbers beside it.
 * `show(count, all)` says how many cells are in, and whether every step has its number.
 */
export function ladder({ x, foot, step, count: most, each }) {
  const cells = Array.from({ length: most }, (_, n) => {
    const low = foot - n * step;
    const fade = new Fade([0, low], [0, low - step]);
    fade.set(n / most, (n + 1) / most);
    return svg("g", { class: "lift" }, fade.node,
      svg("rect", { x: x - 13, y: low - step, width: 26, height: 16, rx: 3, fill: tint((n + 1) / most) }),
      svg("rect", { x: x - 30, y: low - step + 10, width: 60, height: step - 10, rx: 9, fill: fade.paint }),
      text(x - 17, low - step + 34, "+"), text(x - 17, low - 9, "−"));
  });
  const rungs = Array.from({ length: each ? most + 1 : 0 }, (_, n) =>
    text(x - 44, foot - n * step + (n ? 14 : 4), `${n * each} V`, { class: "rung", "text-anchor": "end", style: `fill:${tint(n / most, true)}` }));
  return {
    node: svg("g", { class: "battery" }, cells, rungs),
    show: (count, all) => {
      cells.forEach((one, n) => one.classList.toggle("away", n >= count));
      rungs.forEach((one, n) => one.classList.toggle("away", n > count || (!all && n > 0 && n < count)));
    },
  };
}

/**
 * One source whose voltage changes, like a cell that grows. Its foot stands at (x, foot), a volt is `volt` units high, and `full` volts are
 * orange. `show(volts)` sets it. Below 0 its poles have changed places.
 */
export function tower({ x, foot, volt, full }) {
  const fade = new Fade([0, foot], [0, foot - full * volt]);
  const [nub, body, high, low] = [svg("rect", { x: x - 13, width: 26, height: 16, rx: 3 }), svg("rect", { x: x - 30, width: 60, rx: 9, fill: fade.paint }), text(x - 17, 0, "+"), text(x - 17, foot - 12, "−")];
  const node = svg("g", { class: "lift" }, fade.node, nub, body, high, low);
  return {
    node,
    show(volts) {
      const [tall, part] = [Math.abs(volts) * volt, Math.abs(volts) / full];
      const top = foot - tall;
      const turned = volts < 0;
      fade.set(turned ? part : 0, turned ? part - 1 : 1);
      nub.setAttribute("y", top);
      nub.setAttribute("fill", tint(turned ? 0 : part));
      body.setAttribute("y", top + 10);
      body.setAttribute("height", Math.max(0, tall - 10));
      high.setAttribute("y", top + 37);
      say(high, turned ? "−" : "+");
      say(low, turned ? "+" : "−");
      node.style.opacity = Math.min(1, tall / 26);
      for (const one of [high, low]) one.style.opacity = Math.max(0, Math.min(1, (tall - 72) / 14)); // the signs need room
    },
  };
}

/**
 * The cell of `tower()` lying down, for a motor in a level wire: the voltage that it makes itself while it turns. Its foot, the − end, lies at (x, y), and a
 * volt is `volt` units long. `show(volts, x)` sets it: with more than 0 V its + looks to the left, with less to the right. Its volts stand in it as long
 * as there is room.
 */
export function lying({ y, volt, full }) {
  const fade = new Fade([0, y], [1, y]);
  const [nub, body] = [svg("rect", { width: 16, y: y - 11, height: 22, rx: 3 }), svg("rect", { y: y - 22, height: 44, rx: 9, fill: fade.paint })];
  const [plus, minus, words] = [text(0, y + 8, "+"), text(0, y + 8, "−"), text(0, y + 8, "", { class: "cell-volts" })];
  const node = svg("g", { class: "lift lying" }, fade.node, nub, body, plus, minus, words);
  return {
    node,
    show(volts, x) {
      const [long, way] = [Math.abs(volts) * volt, volts < 0 ? 1 : -1]; // `way` leads from − to +
      const head = x + way * long;
      for (const [name, value] of Object.entries({ x1: x, x2: head })) fade.node.setAttribute(name, value);
      fade.set(0, Math.abs(volts) / full);
      nub.setAttribute("x", way < 0 ? head : head - 16);
      nub.setAttribute("fill", tint(Math.abs(volts) / full));
      body.setAttribute("x", way < 0 ? head + 10 : x);
      body.setAttribute("width", Math.max(0, long - 10));
      plus.setAttribute("x", head - way * 25);
      minus.setAttribute("x", x + way * 14);
      words.setAttribute("x", x + way * (long - 10) * 0.5);
      say(words, `${Math.abs(volts).toFixed(2)} V`);
      node.style.opacity = Math.min(1, long / 26);
      for (const one of [plus, minus]) one.style.opacity = Math.max(0, Math.min(1, (long - 52) / 14)); // the signs need room, and the number more
      words.style.opacity = Math.max(0, Math.min(1, (long - 116) / 6));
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
  return lined(`body ${name}`, slab(end / 2, long - end / 2, slim), slab(0, end, 0), slab(long - end, long, 0));
}
