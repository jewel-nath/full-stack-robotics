// Places on a floor from above, and who counts them: a floor with squares, and the two axes of a frame. The room's are ink, the robot's are teal.

import { put, svg, text } from "./draw.js";
import { arrow } from "./force.js";
import { fromAbove } from "./robot.js";

const whole = (from, to) => Array.from({ length: to - from + 1 }, (_, n) => from + n);

const written = (n) => String(n).replace("-", "−");

/** A floor with lines on every whole number. Its zero is at `at`, one step is `step` units. `spot(place)` tells where a place is. With `numbers` they stand below and at the left. */
export function plan({ at: [x0, y0], step, across: [left, right], up: [low, high], numbers = false }) {
  const spot = ([x, y]) => [x0 + x * step, y0 - y * step];
  const [[x1, y1], [x2, y2]] = [spot([left, high]), spot([right, low])];
  const below = whole(left, right).map((n) => ({ n, node: text(spot([n, 0])[0], y2 + 36, written(n), { class: "plan-number" }) }));
  const beside = whole(low, high).map((n) => ({ n, node: text(x1 - 16, spot([0, n])[1] + 9, written(n), { class: "plan-number", "text-anchor": "end" }) }));
  return {
    spot,
    node: svg("g", { class: "plan" }, svg("rect", { class: "plan-floor", x: x1, y: y1, width: x2 - x1, height: y2 - y1 }),
      svg("path", { class: "plan-lines", d: whole(left, right).map((n) => `M${spot([n, 0])[0]} ${y1}V${y2}`).concat(whole(low, high).map((n) => `M${x1} ${spot([0, n])[1]}H${x2}`)).join("") }), numbers ? [below, beside].flat().map((one) => one.node) : []),
    /** Takes away the numbers that a plate at this place would cover, or gives all of them back. */
    clear(place) {
      for (const [row, value] of [[below, place?.[0]], [beside, place?.[1]]]) for (const one of row) one.node.style.opacity = value !== undefined && Math.abs(one.n - value) * step < 52 ? 0 : 1;
    },
  };
}

/**
 * The two axes of a frame. `kind` says whose they are: "room" or "body". `set(zero, angle, long, high, aside)` puts them there, in units, and
 * turns them against the clock. With `aside` the name of the first stands beside its arrow, to the left of it, because something lies ahead of its tip. */
export function axes(kind, names = ["x", "y"]) {
  const [first, second] = [arrow(`axis ${kind}`), arrow(`axis second ${kind}`)];
  const words = names.map((one) => text(0, 0, one, { class: `axis-name ${kind}` }));
  return {
    node: svg("g", {}, second.node, first.node, words),
    set([x, y], angle, long = 110, high = long, aside = 0) {
      const [c, s] = [Math.cos((angle * Math.PI) / 180), Math.sin((angle * Math.PI) / 180)];
      first.set(x, y, c * long, -s * long);
      second.set(x, y, -s * high, -c * high);
      const on = aside ? long - 14 : long + 22;
      put(words[0], x + c * on - s * aside, y - s * on - c * aside + 9, names[0]);
      put(words[1], x - s * (high + 22), y - c * (high + 22) + 9, names[1]);
    },
    /** The same for axes that are no right angle any more or not equally long: each is [dx, dy], in units. */
    each([x, y], ways) {
      const [[ax, ay], [bx, by]] = ways;
      const together = ax * bx + ay * by > 0.97 * Math.hypot(ax, ay) * Math.hypot(bx, by); // then the second name steps aside
      ways.forEach(([dx, dy], n) => {
        const long = Math.hypot(dx, dy);
        [first, second][n].set(x, y, dx, dy);
        const aside = n && together ? 34 : 0;
        if (long < 4) put(words[n], x, y, "");
        else put(words[n], x + dx + (dx / long) * 22 + (dy / long) * aside, y + dy + (dy / long) * 22 - (dx / long) * aside + 9, names[n]);
      });
    },
  };
}

/** The robot from above, with its middle at a place and its nose along its own x. */
export function standing(size = 1) {
  const node = svg("g", {}, svg("g", { transform: `scale(${size}) translate(0 -33)` }, fromAbove()));
  return { node, set: ([x, y], angle) => node.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(90 - angle).toFixed(2)})`) };
}
