// A corridor from the side with places that look alike, some of them with a door, and above each place a bar: how much of a robot's belief lies there.

import { put, say, svg, text } from "./draw.js";
import { robot } from "./robot.js";

const SIZE = 0.37; // of the robot, so that it fits one place

/** A share as a whole percentage. What is not quite nothing never says 0. */
export const percent = (share) => (share > 0 && share < 0.01 ? "<1%" : `${Math.round(share * 100)}%`);

/** Where the places are: `places` of them side by side from x = `left` to `right`, counted from 1. */
export function places({ left = 40, right = 760, count = 10 } = {}) {
  const wide = (right - left) / count;
  return { left, right, count, wide, x: (place) => left + (place - 0.5) * wide };
}

/** The corridor on y = `floor`. `poster` is a place with a picture of a door. `stand(place)` puts the robot there, or takes it away with null. */
export function corridor({ at = places(), floor = 620, high = 140, doors, poster, name = "" }) {
  const [own, size] = [robot(), (SIZE * at.wide) / 72];
  const car = svg("g", {}, own.node);
  const door = (place, kind) => svg("g", { transform: `translate(${at.x(place)} ${floor})` }, svg("rect", { class: `hall-door ${kind}`, x: -24, y: -high * 0.86, width: 48, height: high * 0.86 }), kind ? "" : svg("circle", { class: "hall-knob", cx: 15, cy: -high * 0.42, r: 4 }));
  return {
    node: svg("g", { class: "hall" }, svg("rect", { class: "hall-wall", x: at.left, y: floor - high, width: at.right - at.left, height: high }), svg("path", { class: "hall-seams", d: Array.from({ length: at.count - 1 }, (_, n) => `M${at.left + (n + 1) * at.wide} ${floor}v-${high}`).join("") }),
      doors.map((place) => door(place, "")), poster ? svg("g", { transform: `translate(0 ${-high * 0.07})` }, door(poster, "painted")) : "",
      svg("path", { class: "hall-edge", d: `M${at.left} ${floor - high}V${floor}H${at.right}V${floor - high}` }), Array.from({ length: at.count }, (_, n) => text(at.x(n + 1), floor + 33, n + 1, { class: "chart-word" })), text((at.left + at.right) / 2, floor + 70, name, { class: "note-word" }), car),
    stand(place) {
      car.style.display = place ? "" : "none";
      if (place) car.setAttribute("transform", `translate(${at.x(place).toFixed(1)} ${floor}) scale(${size.toFixed(3)})`);
    },
  };
}

/** A bar for each place, standing on y = `foot`. `full` is the share that is `high` units high. `set(shares, show)` moves them there, with `show(share, n)` written `lift` units above each. */
export function beliefBars({ at = places(), foot = 430, high = 330, full = 1, kind = "belief", lift = 9 }) {
  const wide = at.wide - 10;
  const bars = Array.from({ length: at.count }, (_, n) => svg("rect", { class: `hall-bar ${kind}`, x: at.x(n + 1) - wide / 2, width: wide }));
  const words = bars.map(() => text(0, 0, "", { class: "bar-word" }));
  return {
    node: svg("g", {}, bars, svg("path", { class: "bar-foot", d: `M${at.left} ${foot}H${at.right}` }), words),
    set(shares, show = percent) {
      shares.forEach((share, n) => {
        const tall = Math.min(1.04, share / full) * high;
        bars[n].setAttribute("y", (foot - tall).toFixed(1));
        bars[n].setAttribute("height", Math.max(0, tall).toFixed(1));
        put(words[n], at.x(n + 1), Number((foot - tall - lift).toFixed(1)), show(share, n));
      });
    },
  };
}

/** What a sensor says, on a plate that is as wide as `wide`. `set(words, on)` writes on it, and lights it. */
export function plate({ x, y, wide = 150 }) {
  const words = text(0, 9, "", { class: "say-word" });
  const node = svg("g", { class: "say-plate", transform: `translate(${x} ${y})` }, svg("rect", { x: -wide / 2, y: -24, width: wide, height: 48, rx: 10 }), words);
  return {
    node,
    set(said, on = false) {
      say(words, said);
      node.style.display = said ? "" : "none";
      node.classList.toggle("on", on);
    },
  };
}
