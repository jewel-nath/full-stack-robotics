// A thing that is cut free, for its free-body diagram: a dashed line runs round it, with a pair of scissors at its end, and what is outside fades away.
// Then arrows come in for all that touched it, each with its name.

import { put, svg, text } from "./draw.js";
import { arrow } from "./force.js";

const STEP = 6; // units between two points of the line

/** A line along `way`, the d of a path that closes. `set(share)` draws so much of it, all with 1. */
export function cutting(way) {
  const ruler = svg("path", { d: way });
  const long = ruler.getTotalLength();
  const points = Array.from({ length: Math.ceil(long / STEP) + 1 }, (_, n) => ruler.getPointAtLength(Math.min(long, n * STEP)));
  const line = svg("path", { class: "cut-line" });
  const scissors = svg("g", { class: "scissors" }, svg("path", { d: "M-6 0L34 -11L36 -7L2 5Z" }), svg("path", { d: "M-6 0L34 11L36 7L2 -5Z" }), svg("circle", { cx: -14, cy: -9, r: 8 }), svg("circle", { cx: -14, cy: 9, r: 8 }));
  return {
    node: svg("g", { class: "cutting" }, line, scissors),
    set(share) {
      const last = Math.round(Math.max(0, Math.min(1, share)) * (points.length - 1));
      line.setAttribute("d", last ? `M${points.slice(0, last + 1).map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}` : "");
      const [here, before] = [points[last], points[Math.max(0, last - 2)]];
      const lean = (Math.atan2(here.y - before.y, here.x - before.x) * 180) / Math.PI;
      scissors.setAttribute("transform", `translate(${here.x.toFixed(1)} ${here.y.toFixed(1)}) rotate(${lean.toFixed(1)})`);
      scissors.style.opacity = last && last < points.length - 1 ? 1 : 0;
    },
  };
}

/** Round the robot from the side, and close under its wheels. In the units of robot() in robot.js. */
export const ROUND_ROBOT = "M-54 9H50Q88 6 91 -32Q106 -34 106 -54V-74Q104 -101 78 -102H40L32 -114Q26 -121 6 -121L2 -133H-74L-78 -120Q-98 -118 -98 -92V-50Q-98 -36 -92 -32Q-92 6 -54 9Z";

/** An arrow with its name. `set(x, y, dx, dy, words, [nameX, nameY, anchor])` puts both there; without words or with an arrow too short to be seen, there is no name. */
export function force(kind) {
  const [own, name] = [arrow(kind), text(0, 0, "", { class: "pull-name" })];
  return {
    node: svg("g", {}, own.node, name),
    set(x, y, dx, dy, words = "", [nameX, nameY, anchor] = [0, 0]) {
      own.set(x, y, dx, dy);
      put(name, nameX, nameY, Math.hypot(dx, dy) < 4 ? "" : words, anchor);
    },
    none: () => {
      own.set(0, 0, 0, 0);
      put(name, 0, 0, "");
    },
  };
}
