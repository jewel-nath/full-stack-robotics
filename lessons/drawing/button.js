// A push button for a breadboard, seen from above.

import { svg } from "./draw.js";

/** Its middle is at (0, 0), and it is `mm` units large for each millimetre. The legs stand out above and below, 5.08 mm apart: pressed, it joins the left ones with the right ones. `press(true)` pushes its cap down. */
export function button(mm, reach = 3.8) {
  const leg = (x, side) => svg("rect", { class: "button-leg", x: (x - 0.35) * mm, y: side < 0 ? -reach * mm : 0, width: 0.7 * mm, height: reach * mm, rx: 0.2 * mm });
  const node = svg("g", { class: "push-button" }, [-2.54, 2.54].flatMap((x) => [leg(x, -1), leg(x, 1)]),
    svg("rect", { class: "button-body", x: -3 * mm, y: -3 * mm, width: 6 * mm, height: 6 * mm, rx: 0.5 * mm }), svg("circle", { class: "button-cap", r: 1.75 * mm }));
  return { node, press: (on) => node.classList.toggle("pressed", on) };
}
