// A blade fuse as in cars and robots: two blades of metal, between them a strip that is thinnest in the middle, and a clear body round it. Its styles are in blade.css.

import { say, svg, text } from "./draw.js";

const WHOLE = "M-27 -34V-66Q-27 -86 -12 -86Q0 -86 0 -68V-58Q0 -40 12 -40Q27 -40 27 -60V-34"; // the strip
const PIECES = "M-27 -34V-66Q-27 -86 -14 -86L-7 -83M27 -34V-60Q27 -40 14 -40L7 -44"; // and what is left of it

/** It stands with its two blades on y = 0, at x = -27 and 27, and is 138 high. `melt(0 to 1)` heats the thin place, `blow(true)` breaks it. */
export function blade(amps = "") {
  const number = text(0, -100, "", { class: "blade-number" });
  const node = svg("g", { class: "blade-fuse" },
    svg("path", { class: "blade-metal", d: "M-36 0V-46H-18V0L-27 5ZM36 0V-46H18V0L27 5Z" }),
    svg("path", { class: "blade-body", d: "M-48 -26V-132Q-48 -138 -42 -138H42Q48 -138 48 -132V-26Q48 -22 44 -22H-44Q-48 -22 -48 -26Z" }),
    svg("path", { class: "blade-strip whole-strip", d: WHOLE }), svg("path", { class: "blade-strip thin-place", d: "M0 -76V-50" }), svg("path", { class: "blade-strip broken-strip", d: PIECES }),
    svg("path", { class: "blade-soot", d: "M-13 -90Q0 -98 11 -84Q18 -62 9 -42Q-3 -34 -11 -48Q-20 -70 -13 -90Z" }),
    svg("rect", { class: "blade-spot", x: -40, y: -135, width: 12, height: 9, rx: 2 }), svg("rect", { class: "blade-spot", x: 28, y: -135, width: 12, height: 9, rx: 2 }), number);
  const own = {
    node,
    spots: [[-34, -131], [34, -131]], // bare metal, where a meter can touch while the fuse sits in its holder
    says: (words) => say(number, String(words)),
    melt: (part) => node.style.setProperty("--melting", part.toFixed(2)),
    blow: (on) => node.classList.toggle("blown", on),
  };
  own.says(amps);
  return own;
}
