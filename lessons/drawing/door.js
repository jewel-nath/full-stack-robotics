// A door from above, as if there were no ceiling: the course's picture for torque. Its hinge is at (0, 0), and closed it lies on the x axis.
// `leaf` is the group that turns with it, for whatever goes along: a hand, an arrow.

import { svg } from "./draw.js";

/** `wide` and `handle` in units from the hinge. `open(degrees)` swings it upwards. */
export function door(wide, handle) {
  const box = (name, x, y, width, height, rx) => svg("rect", { class: name, x, y, width, height, rx });
  const leaf = svg("g", {}, box("door-leaf", 0, -9, wide, 18, 3), [-1, 1].map((side) => [box("door-handle", handle - 4, side > 0 ? 9 : -23, 8, 14, 0), box("door-handle", handle - 30, side > 0 ? 20 : -28, 36, 8, 4)]));
  return {
    node: svg("g", { class: "door" }, box("door-wall", -900, -13, 882, 26, 2), box("door-wall", wide + 8, -13, 900, 26, 2), svg("path", { class: "door-sill", d: `M18 0H${wide + 8}` }), leaf, svg("circle", { class: "door-hinge", r: 21 }), svg("circle", { class: "hub", r: 6 })),
    leaf,
    open: (degrees) => leaf.setAttribute("transform", `rotate(${-degrees})`),
  };
}
