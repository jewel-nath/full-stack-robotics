// What pulls and what holds: arrows, straight and round a joint, and torque as an area.
// The kind gives the colour: "load" is orange, for whatever pulls, and "hold" is blue, for whatever holds against it.

import { say, svg, text } from "./draw.js";

/** An arrow. `set(x, y, dx, dy)` puts it there; one that is too short to be seen vanishes. */
export function arrow(kind) {
  const [line, tip] = [svg("path", { class: "arrow-line" }), svg("path", { class: "arrow-tip" })];
  const node = svg("g", { class: `arrow ${kind}` }, line, tip);
  return {
    node,
    set(x, y, dx, dy) {
      const long = Math.hypot(dx, dy);
      node.style.opacity = long < 4 ? 0 : 1;
      const head = Math.min(28, long * 0.7);
      const [on, off] = [[dx / (long || 1), dy / (long || 1)], [-dy / (long || 1), dx / (long || 1)]];
      const at = (along, aside) => `${x + on[0] * along + off[0] * aside} ${y + on[1] * along + off[1] * aside}`;
      line.setAttribute("d", `M${at(0, 0)}L${at(long - head * 0.8, 0)}`);
      tip.setAttribute("d", `M${at(long, 0)}L${at(long - head, head * 0.52)}L${at(long - head, -head * 0.52)}Z`);
    },
  };
}

/** An arrow round (0, 0): `set(from, to)` in degrees above the level, where a smaller `to` turns it clockwise. */
export function turning(kind, radius) {
  const [line, tip] = [svg("path", { class: "arrow-line" }), svg("path", { class: "arrow-tip" })];
  const node = svg("g", { class: `arrow turning ${kind}` }, line, tip);
  const at = (degrees, r = radius) => `${(r * Math.cos((degrees * Math.PI) / 180)).toFixed(2)} ${(-r * Math.sin((degrees * Math.PI) / 180)).toFixed(2)}`;
  return {
    node,
    set(from, to) {
      const way = Math.sign(to - from);
      node.style.opacity = Math.abs(to - from) < 6 ? 0 : 1;
      const head = Math.min(20, Math.abs(to - from) * 0.6) * (46 / radius); // degrees that the head takes
      const neck = to - way * head;
      line.setAttribute("d", `M${at(from)}A${radius} ${radius} 0 ${Math.abs(neck - from) > 180 ? 1 : 0} ${way > 0 ? 0 : 1} ${at(to - way * head * 0.8)}`);
      tip.setAttribute("d", `M${at(to)}L${at(neck, radius + 13)}L${at(neck, radius - 13)}Z`);
    },
  };
}

/**
 * Weight times distance, drawn as a rectangle: as wide as the distance, as high as the weight. So its area is the torque.
 * `set(x, y, wide, high, words)` writes the words inside, or beside it where they have no room. A negative width goes to the left.
 */
export function area(kind) {
  const [box, words] = [svg("rect"), text(0, 0, "", { class: "area-words" })];
  return {
    node: svg("g", { class: `area ${kind}` }, box, words),
    set(x, y, wide, high, what = "", room = 168) {
      const [from, long] = [Math.min(x, x + wide), Math.abs(wide)];
      for (const [name, value] of Object.entries({ x: from, y, width: long, height: Math.max(0, high) })) box.setAttribute(name, value);
      const inside = long >= room;
      const side = wide < 0 ? -1 : 1;
      words.setAttribute("x", inside ? from + long / 2 : x + wide + side * 34);
      words.setAttribute("y", y + high / 2 + 11);
      words.setAttribute("text-anchor", inside ? "middle" : side > 0 ? "start" : "end");
      say(words, what);
    },
  };
}

/** How far it is from one place to another, on the level: a thin line with an end on both sides, and words above it. */
export function distance() {
  const [line, words] = [svg("path"), text(0, 0, "", { class: "distance-words" })];
  return {
    node: svg("g", { class: "distance" }, line, words),
    set(from, to, y, what) {
      const short = Math.abs(to - from) < 6;
      line.setAttribute("d", short ? "" : `M${from} ${y - 9}V${y + 9}M${to} ${y - 9}V${y + 9}M${from} ${y}H${to}`);
      words.setAttribute("x", (from + to) / 2);
      words.setAttribute("y", y - 14);
      say(words, what);
    },
  };
}
