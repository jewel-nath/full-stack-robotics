// Squared paper on which a line is drawn while the time runs. What is measured may stand at its side and be its scale, always as high as the
// pencil: a floor with its robot (upright() in lane.js), or a bottle with its water (bottle.js).

import { chart } from "./chart.js";
import { put, svg, text } from "./draw.js";

const PLATES = 4; // at the same time on one sheet
const STRIP = 0.2; // of one unit of the scale below: so thin a strip of what lies below a line
const wideFor = (words) => Math.max(62, words.length * 16 + 22); // units that a plate needs for its words

/**
 * A sheet between `left` and `right`, `top` and `foot`, with the two scales of chart(). `squares` of a scale are the values where a line of the paper
 * runs, else it is its marks. The name of the scale at the side begins at x = `at`. Where something else is the scale, `marks: []` leaves its numbers out.
 * To what chart() gives back comes line(points), the d of a path through [time, value], and tell(all): it hangs dark plates on the scales,
 * each { time, words } or { value, words }, and takes the numbers away that they cover.
 */
export function sheet({ left, right, top, foot, across, up }) {
  const own = chart({ left, right, top, foot, across: { ...across, name: "" }, up: { ...up, name: "" } });
  const squares = (scale) => scale.squares ?? scale.marks;
  const numbers = [...own.node.querySelectorAll(".chart-word")].map((node) => ({ node, x: Number(node.getAttribute("x")), y: Number(node.getAttribute("y")) }));
  const plates = Array.from({ length: PLATES }, plate);
  return {
    ...own,
    tell(all) {
      const places = all.map(({ time, value, words }) => (time === undefined ? { x: left - 12 - wideFor(words) / 2, y: own.y(value), words } : { x: own.x(time), y: foot + 32, words }));
      plates.forEach((one, n) => (places[n] ? one.to(places[n].x, places[n].y, places[n].words) : one.to()));
      for (const one of numbers) one.node.style.opacity = places.some(({ x, y, words }) => words && Math.abs(one.x - x) < wideFor(words) / 2 + 16 && Math.abs(one.y - 9 - y) < 34) ? 0 : 1;
    },
    line: (points) => (points.length ? `M${points.map(([time, value]) => `${own.x(time).toFixed(1)} ${own.y(value).toFixed(1)}`).join("L")}` : ""),
    node: svg("g", { class: "sheet" }, svg("rect", { class: "sheet-paper", x: left, y: top, width: right - left, height: foot - top }),
      svg("path", { class: "sheet-squares", d: squares(across).map((value) => `M${own.x(value)} ${foot}V${top}`).concat(squares(up).map((value) => `M${left} ${own.y(value)}H${right}`)).join("") }),
      own.node, text((left + right) / 2, foot + 82, across.name ?? "", { class: "sheet-name" }), text(up.at ?? left - 10, top - 36, up.name ?? "", { class: "sheet-name", "text-anchor": "start" }), plates.map((one) => one.node)),
  };
}

/** The pencil. `to(x, y)` puts its tip there, and without a place it is taken away. */
export function pencil(size = 1) {
  const node = svg("g", { class: "pencil-drawing" }, svg("path", { class: "pencil-wood", d: "M0 0L4 -21L32 -83L50 -75L22 -13Z" }), svg("path", { class: "pencil-tip", d: "M0 0L3 -14L14 -9Z" }));
  return {
    node,
    to(x, y) {
      node.style.opacity = x === undefined ? 0 : 1;
      if (x !== undefined) node.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${size})`);
    },
  };
}

/** A dark plate with a value on it. `to(x, y, words)` puts its middle there. Without words it is gone. */
export function plate() {
  const [face, words] = [svg("rect", { height: 42, rx: 8 }), text(0, 0, "")];
  const node = svg("g", { class: "sheet-plate" }, face, words);
  return {
    node,
    to(x = 0, y = 0, says = "") {
      node.style.opacity = says ? 1 : 0;
      const wide = wideFor(says);
      for (const [name, value] of Object.entries({ x: x - wide / 2, y: y - 21, width: wide })) face.setAttribute(name, value);
      put(words, x, y + 9, says);
    },
  };
}

/**
 * What lies below a line on a sheet, as squares that one can count, with `words` in each. `fill(time)` colours it up to there, and `slice(time)` marks
 * the last thin strip of it, in which the line is almost level. Below a slanted piece some squares are only half: `turn(share)`, from 0 to 1, turns the
 * corner above its middle round, so that it fills the gap beside it.
 */
export function below(own, line, words = "") {
  const { x, y } = own;
  const foot = y(0);
  const [face, strip] = [svg("path", { class: "below-line" }), svg("path", { class: "below-strip" })];
  const slanted = line.slice(1).map((to, n) => [line[n], to]).filter(([a, b]) => a[1] !== b[1]);
  const corners = slanted.map(([a, b]) => {
    const [middle, high] = [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], a[1] > b[1] ? a : b];
    const shape = `${own.line([middle, [high[0], middle[1]], high])}Z`;
    return { middle, way: a[1] < b[1] ? 1 : -1, gap: svg("path", { class: "below-gap", d: shape }), node: svg("path", { class: "below-corner", d: shape }) };
  });
  const last = line.at(-1)[0];
  const high = (time) => { // the height of the line there
    const n = Math.max(1, line.findIndex(([t]) => t >= time));
    const [[t0, y0], [t1, y1]] = [line[n - 1], line[n]];
    return y0 + ((time - t0) / (t1 - t0)) * (y1 - y0);
  };
  const between = (from, to) => `${own.line([[from, high(from)], ...line.filter(([t]) => t > from && t < to), [to, high(to)]])}V${foot}H${x(from).toFixed(1)}Z`;
  const cuts = svg("path", { class: "below-cuts" });
  const most = Math.ceil(Math.max(...line.map((one) => one[1])));
  const levelled = (time) => slanted.reduce((now, [a, b]) => (time > a[0] && time < b[0] ? (a[1] + b[1]) / 2 : now), high(time)); // when the corners are turned
  const cells = Array.from({ length: last * most }, (_, n) => [Math.floor(n / most) + 0.5, (n % most) + 0.5]);
  const names = cells.map(([time, value]) => { // where the line cuts a square in two, the words stand in its upper half
    const rises = high(time + 0.4) - high(time - 0.4);
    const aside = rises && Math.abs(high(time) - value) < 0.5 ? 0.18 : 0;
    return text(x(time - Math.sign(rises) * aside), y(value + aside) + 9, words, { class: "square-words" });
  });
  let turned = -1;
  return {
    node: svg("g", { class: "below" }, face, strip, corners.map((one) => one.gap), cuts, corners.map((one) => one.node), names),
    fill: (time) => face.setAttribute("d", between(line[0][0], Math.min(time, last))),
    slice: (time) => strip.setAttribute("d", time > 0 && time < last ? between(Math.max(0, time - STRIP), time) : ""),
    turn(share) {
      if (share === turned) return;
      turned = share;
      corners.forEach(({ middle, way, node, gap }) => {
        node.setAttribute("transform", `rotate(${(180 * share * way).toFixed(1)} ${x(middle[0])} ${y(middle[1])})`);
        for (const one of [node, gap]) one.style.opacity = share > 0 ? 1 : 0;
      });
      const reach = share < 1 ? high : levelled;
      const uprights = Array.from({ length: last - 1 }, (_, n) => n + 1).map((time) => `M${x(time)} ${foot}V${y(Math.max(reach(time - 0.001), reach(time + 0.001)))}`);
      const levels = Array.from({ length: most - 1 }, (_, n) => n + 1).flatMap((value) => { // each line of the paper, as far as it runs below ours
        const inside = Array.from({ length: last * 20 + 1 }, (_, n) => n / 20).filter((time) => reach(Math.min(last - 0.001, Math.max(0.001, time))) >= value - 0.026);
        return inside.length ? [`M${x(inside[0])} ${y(value)}H${x(inside.at(-1))}`] : [];
      });
      cuts.setAttribute("d", [...uprights, ...levels].join(""));
      names.forEach((one, n) => (one.style.opacity = [-0.49, 0.49].every((aside) => (share < 1 ? high : levelled)(cells[n][0] + aside) >= cells[n][1] + 0.48) ? 1 : 0));
    },
  };
}
