// A spring between two places. Its ends stay straight, and its turns lie closer or farther apart.

import { svg } from "./draw.js";

/** `set(x1, y1, x2, y2)` stretches it from one place to the other. */
export function spring({ turns = 9, wide = 22 } = {}) {
  const node = svg("path", { class: "spring" });
  return {
    node,
    set(x1, y1, x2, y2) {
      const long = Math.hypot(x2 - x1, y2 - y1) || 1;
      const [on, off] = [[(x2 - x1) / long, (y2 - y1) / long], [-(y2 - y1) / long, (x2 - x1) / long]];
      const end = Math.min(16, long * 0.12);
      const step = (long - 2 * end) / turns;
      const at = (along, aside) => `${(x1 + on[0] * along + off[0] * aside).toFixed(1)} ${(y1 + on[1] * along + off[1] * aside).toFixed(1)}`;
      node.setAttribute("d", `M${at(0, 0)}L${at(end, 0)}${Array.from({ length: turns }, (_, n) => `L${at(end + (n + 0.25) * step, wide)}L${at(end + (n + 0.75) * step, -wide)}`).join("")}L${at(long - end, 0)}L${at(long, 0)}`);
    },
  };
}
