// Squares that one can count: a way, metre by metre, or the tiles of a floor.

import { svg, text } from "./draw.js";

/** So many squares of a kind, such as "driven", each with the same words in it. `set(places, size)`: [x, y] of the upper left corner of each that is seen. */
export function squares(kind, most, words = "") {
  const all = Array.from({ length: most }, () => ({ box: svg("rect", { class: kind }), name: text(0, 0, words, { class: "square-words" }) }));
  const nodes = all.map(({ box, name }) => svg("g", {}, box, name));
  return {
    node: svg("g", {}, nodes),
    set(places, size) {
      all.forEach(({ box, name }, n) => {
        nodes[n].style.opacity = places[n] ? 1 : 0;
        if (!places[n]) return;
        const [x, y] = places[n];
        for (const [key, value] of Object.entries({ x, y, width: size, height: size })) box.setAttribute(key, value);
        name.setAttribute("x", x + size / 2);
        name.setAttribute("y", y + size / 2 + 10);
      });
    },
  };
}

/** The places of so many squares that stand on (x, foot) in columns of `high`, filled from below. */
export const columns = (count, high, x, foot, size) => Array.from({ length: count }, (_, n) => [x + Math.floor(n / high) * size, foot - ((n % high) + 1) * size]);
