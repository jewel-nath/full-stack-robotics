// Power and heat. Power is a pale yellow area: as high as the voltage and as wide as the current. Heat is waves that rise, and a thermometer.
// Lines and waves are ink as long as nothing suffers, and red when something gets too hot.

import { say, svg, text } from "./draw.js";

/**
 * Waves that rise from something warm, side by side round (0, 0). The more heat, the more of them: `move(1.5, seconds)` lets one and a half
 * rise. Turned by 90° they leave an upright body to its side.
 */
export function waves({ count, gap = 26 }) {
  const all = Array.from({ length: count }, (_, n) => svg("path", { class: "wave", d: "M0 0q15 -9 0 -18t0 -18t0 -18" }));
  let clock = 0;
  return {
    node: svg("g", { class: "waves" }, all),
    move(strength, seconds) {
      clock += seconds;
      const some = Math.min(count, Math.ceil(strength - 0.05));
      all.forEach((one, n) => {
        const part = (clock * 0.55 + n * 0.37) % 1; // of its way up
        one.style.opacity = n < some ? Math.min(1, strength - n + 0.25) * Math.min(1, part * 4, (1 - part) * 3) : 0;
        one.setAttribute("transform", `translate(${(n - (some - 1) / 2) * gap} ${(-26 * part).toFixed(2)})`);
      });
    },
  };
}

/** A thermometer with its bulb at (x, foot). Above `limit` its glass is red, and so is its column when it gets there. */
export function thermometer({ x, foot, tall, low, high, limit }) {
  const [wide, base] = [34, foot - 34];
  const at = (degrees) => base - ((Math.max(low, Math.min(high, degrees)) - low) / (high - low)) * tall;
  const top = base - tall - 14;
  const [column, value] = [svg("rect", { class: "warmth", x: x - 8, width: 16 }), text(x, top - 20, "", { class: "degrees" })];
  const node = svg("g", { class: "thermometer" },
    svg("rect", { class: "glass-tube", x: x - wide / 2, y: top, width: wide, height: foot - top, rx: wide / 2 }),
    svg("path", { class: "too-hot", d: `M${x - 8} ${at(limit)}V${top + 17}a8 8 0 0 1 16 0V${at(limit)}Z` }), column,
    svg("circle", { class: "glass-tube", cx: x, cy: foot, r: 34 }), svg("circle", { class: "warmth", cx: x, cy: foot, r: 24 }),
    svg("path", { class: "limit-mark", d: `M${x - 26} ${at(limit)}H${x + 26}` }), text(x + 36, at(limit) + 9, `${limit} °C`, { class: "limit-words", "text-anchor": "start" }), value);
  return {
    node,
    show(degrees) {
      const y = at(degrees);
      column.setAttribute("y", y);
      column.setAttribute("height", foot - y);
      say(value, `${Math.round(degrees)} °C`);
      node.classList.toggle("over", degrees > limit);
    },
  };
}

/**
 * Power as an area that stands on (x, foot), with so many units for a volt and for an ampere.
 * `set(volts, amps, hot, seconds)` draws it. `hot` is the part of its height, from below, that is heat: waves run through it.
 */
export function powerArea({ x, foot, volt, amp }) {
  const id = `heat-${(areas += 1)}`;
  const lines = svg("pattern", { id, width: 40, height: 36, patternUnits: "userSpaceOnUse" }, svg("path", { class: "heat-line", d: "M20 0q15 9 0 18t0 18" }));
  const [box, warm] = [svg("rect", { class: "power", x }), svg("rect", { x, fill: `url(#${id})` })];
  let clock = 0;
  return {
    node: svg("g", { class: "power-area" }, lines, box, warm),
    set(volts, amps, hot, seconds) {
      clock += seconds;
      lines.setAttribute("patternTransform", `translate(${x} ${(foot - (clock * 26) % 36).toFixed(2)})`);
      const [wide, high] = [amps * amp, volts * volt];
      for (const [one, tall] of [[box, high], [warm, high * hot]]) {
        one.setAttribute("width", Math.max(0, wide));
        one.setAttribute("y", foot - tall);
        one.setAttribute("height", Math.max(0, tall));
      }
    },
  };
}
let areas = 0;
