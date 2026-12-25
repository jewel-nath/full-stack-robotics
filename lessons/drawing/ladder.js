// Voltage as height: a battery is a ladder that lifts the voltage step by step, and something in the loop takes it down again.

import { Fade, say, svg, text, tint } from "./draw.js";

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
      for (const one of [high, low]) one.style.opacity = Math.max(0, Math.min(1, (tall - 62) / 14)); // the signs need room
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
