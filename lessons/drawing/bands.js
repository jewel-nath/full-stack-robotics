// A pin as a strip that is as high as its volts: above it is surely a 1, below surely a 0, and between them nobody promises anything. All strips of a picture stand on one line and have
// one scale, so parts with 3.3 V and with 5 V can be compared by eye.

import { say, svg, text } from "./draw.js";

export const [FOOT, VOLT] = [600, 96]; // y of 0 V, and units for one volt
export const up = (volts) => FOOT - volts * VOLT;

/**
 * A strip from x on, `wide` units wide, with `name` above it. `show({ volts, one, zero, bears, notes, grey })`: V of its supply, the [from, to] of a sure 1 and of a sure 0, and V that it bears:
 * what lies above is red. `notes` are words beside it, each with its V: [[2.48, "from 2.48 V"]]. `left` puts them on the other side. Without `grey` nothing is
 * said about what lies between. `volt` is another scale, for more than 5.5 V.
 */
export function bands({ x, wide = 120, left = false, notes: most = 4, volt = VOLT }) {
  const up = (volts) => FOOT - volts * volt;
  const box = (kind) => svg("rect", { class: kind, x, width: wide });
  const zones = { back: box("band-back"), grey: box("band-grey"), over: box("band-over"), one: box("band-sure"), zero: box("band-sure"), edge: box("band-edge") };
  const signs = Object.fromEntries(["one", "zero", "grey"].map((name) => [name, text(x + wide / 2, 0, { one: "1", zero: "0", grey: "?" }[name], { class: "band-sign" })]));
  const name = text(x + wide / 2, 0, "", { class: "band-name" });
  const notes = Array.from({ length: most }, () => text(left ? x - 12 : x + wide + 12, 0, "", { class: "band-note", "text-anchor": left ? "end" : "start" }));
  const lay = (kind, range) => {
    zones[kind].style.display = range ? "" : "none";
    if (!range) return;
    zones[kind].setAttribute("y", up(range[1]));
    zones[kind].setAttribute("height", (range[1] - range[0]) * volt);
  };
  const middle = ([from, to]) => from + (to - from) * (to - from > 2.5 ? 0.7 : to - from > 1.4 ? 0.3 : 0.5); // where its sign stands: out of the middle in a tall part, for wires often lie there
  return {
    up,
    node: svg("g", { class: "bands" }, Object.values(zones), Object.values(signs), name, notes),
    show({ name: words = "", volts, one = null, zero = null, bears = null, notes: said = [], grey = true }) {
      const top = bears ? 5.5 : volts;
      const between = zero && grey ? [zero[1], one ? one[0] : top] : null;
      for (const [kind, range] of Object.entries({ back: [0, top], grey: between, over: bears && [bears, top], one, zero, edge: [0, top] })) lay(kind, range);
      for (const [kind, range] of Object.entries({ one, zero, grey: between })) {
        signs[kind].style.display = range ? "" : "none";
        if (range) signs[kind].setAttribute("y", up(middle(range)) + 11);
      }
      say(name, words);
      name.setAttribute("y", up(top) - 20);
      notes.forEach((one, n) => {
        say(one, said[n]?.[1] ?? "");
        one.setAttribute("y", up(said[n]?.[0] ?? 0) + 9);
      });
    },
  };
}

/** What a program reads at a pin, on a plate with its upper left corner at (x, y): `show(1)`, `show(0)`, `show("?")`, or `show("1?")` for one that nobody promises. */
export function reading(x, y, words) {
  const value = text(x + 65, y + 98, "", { class: "reading-value" });
  const node = svg("g", { class: "reading-plate" }, svg("rect", { x, y, width: 130, height: 114, rx: 12 }), text(x + 65, y + 34, words, { class: "reading-name" }), value);
  return {
    node,
    show(what) {
      say(value, String(what));
      node.dataset.reads = String(what)[0];
    },
  };
}
