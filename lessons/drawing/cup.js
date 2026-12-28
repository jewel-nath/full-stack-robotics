// A cup from the side with something hot in it: the hotter, the more waves rise.

import { svg } from "./draw.js";
import { waves } from "./heat.js";

/** It stands on (0, 0), 150 units wide. `steam(strength, seconds)` lets so many waves rise, 0 to 4. */
export function cup() {
  const steam = waves({ count: 4, gap: 30 });
  return {
    node: svg("g", { class: "cup" }, svg("g", { transform: "translate(0 -112)" }, steam.node),
      svg("path", { class: "cup-handle", d: "M70 -76C118 -82 118 -26 62 -30" }), svg("path", { class: "cup-body", d: "M-75 -98H75L62 -14Q60 0 46 0H-46Q-60 0 -62 -14Z" }), svg("path", { class: "cup-tea", d: "M-72 -80H72L62 -16Q60 -4 48 -4H-48Q-60 -4 -62 -16Z" })),
    steam: (strength, seconds) => steam.move(strength, seconds),
  };
}
