// Strips that pins join: what a linkage is made of. Its style is in bars.css.

import { svg } from "./draw.js";

/** A strip between two places, round at its ends. `kind`: "robot", "wood" for what stands still, or "card". `set([x, y], [x, y])` lays it there. */
export function strip(kind = "robot", wide = 34) {
  const lines = ["linked-edge", "linked-body"].map((name, n) => svg("path", { class: name, "stroke-width": wide - n * 5 }));
  return {
    node: svg("g", { class: `linked ${kind}` }, lines),
    set(from, to) {
      for (const one of lines) one.setAttribute("d", `M${from.map((n) => n.toFixed(1)).join(" ")}L${to.map((n) => n.toFixed(1)).join(" ")}`);
    },
  };
}

/** A pin through two strips. `set([x, y])` puts it there. */
export function pin(radius = 11) {
  const node = svg("circle", { class: "linked-pin", r: radius });
  return { node, set: ([x, y]) => node.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`) };
}
