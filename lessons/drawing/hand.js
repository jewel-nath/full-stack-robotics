// A person's hand, white with a thin line round it. Its push is an arrow in ink: arrow("own") in force.js.

import { lined, svg } from "./draw.js";

const round = (x, y, width, height, rx) => svg("rect", { x, y, width, height, rx });

/** A hand from above that pushes upwards. It touches at (0, 0), and its arm comes from below. */
export const pushing = () => svg("g", { class: "person" }, lined("hand", round(-15, 30, 30, 74, 10), round(-26, 0, 52, 44, 17), round(18, 12, 17, 30, 8)), svg("path", { class: "hand-line", d: "M-10 3V17M2 2V17M13 3V17" }));

/** A finger that points up. What lies on it lies at (0, 0). */
export const finger = () => svg("g", { class: "person" }, lined("hand", round(-12, 0, 24, 100, 12), round(-14, 70, 84, 74, 20), round(2, 126, 56, 420, 12)), svg("path", { class: "hand-line", d: "M-6 9Q0 5 6 9V22Q0 25 -6 22ZM12 78V100M32 76V100M51 77V100" }), lined("hand", round(-24, 104, 66, 25, 12)));
