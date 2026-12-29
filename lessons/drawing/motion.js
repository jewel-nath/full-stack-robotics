// A motion sensor, an IMU, as one buys it: a small board with its chip, from above with its pins and the two arrows that say which way it counts, or on its
// edge. And the robot that needs one: it stands on two wheels, seen from the side.

import { svg, text } from "./draw.js";
import { arrow } from "./force.js";
import { wheel } from "./robot.js";

const [WIDE, HIGH] = [292, 200]; // of the board from above
const PITCH = 34; // units from one pin to the next
export const PINS = ["VCC", "GND", "SCL", "SDA", "XDA", "XCL", "AD0", "INT"];

/** The board from above, its middle at (0, 0). `pins[name]` is where a wire is put on, and `named` writes their names. Its third arrow, Z, comes towards us. */
export function motionBoard({ named = true } = {}) {
  const at = (n) => (n - (PINS.length - 1) / 2) * PITCH;
  const [x, y] = [arrow("mark"), arrow("mark")];
  x.set(44, 0, 44, 0);
  y.set(44, 0, 0, -44);
  return {
    pins: Object.fromEntries(PINS.map((name, n) => [name, [at(n), HIGH / 2 + 26]])),
    node: svg("g", { class: "motion-board" },
      PINS.map((_, n) => svg("rect", { class: "steel", x: at(n) - 4, y: HIGH / 2 - 8, width: 8, height: 40, rx: 2 })),
      svg("rect", { class: "motion-plate", x: -WIDE / 2, y: -HIGH / 2, width: WIDE, height: HIGH, rx: 10 }), [-1, 1].map((side) => svg("circle", { class: "motion-hole", cx: side * (WIDE / 2 - 22), cy: -HIGH / 2 + 22, r: 11 })),
      svg("rect", { class: "motion-chip", x: -46, y: -50, width: 52, height: 52, rx: 4 }), svg("circle", { class: "motion-dot", cx: -36, cy: -40, r: 4 }),
      x.node, y.node, named ? [text(102, 9, "X", { class: "motion-mark" }), text(44, -54, "Y", { class: "motion-mark" })] : [], named ? PINS.map((name, n) => text(0, 0, name, { class: "motion-pin", "text-anchor": "start", transform: `translate(${at(n) + 7} ${HIGH / 2 - 12}) rotate(-90)` })) : []),
  };
}

/** The same board on its edge, `long` units long. It lies with its middle on (0, 0), and its chip looks up. */
export const motionEdge = (long = 200) => svg("g", { class: "motion-edge" }, svg("rect", { class: "motion-plate", x: -long / 2, y: -long * 0.07, width: long, height: long * 0.07, rx: 3 }), svg("rect", { class: "motion-chip", x: -long * 0.13, y: -long * 0.13, width: long * 0.26, height: long * 0.065, rx: 3 }));

const AXLE = 50; // the radius of its wheels
/** A robot on two wheels from the side, facing right, on y = 0 round x = 0. `lean(degrees)` tilts it round its axle, the nose up with a plus, `turn(radians)` rolls it, and CHIP is how high the sensor sits above the axle. */
export function balancer() {
  const own = wheel(AXLE);
  const body = svg("g", {}, svg("rect", { class: "robot-body", x: -46, y: -300, width: 92, height: 282, rx: 22 }), svg("path", { class: "robot-band", d: "M-46 -96H46" }),
    svg("circle", { class: "robot-eye", cx: 20, cy: -258, r: 14 }), svg("circle", { class: "robot-pupil", cx: 26, cy: -258, r: 6 }), svg("g", { transform: `translate(0 ${-balancer.CHIP})` }, motionEdge(70)));
  const node = svg("g", { class: "balancer" }, svg("g", { transform: `translate(0 ${-AXLE})` }, body, own.node));
  return { node, turn: own.turn, lean: (degrees) => body.setAttribute("transform", `rotate(${(-degrees).toFixed(2)})`) };
}
balancer.CHIP = 160;
balancer.AXLE = AXLE;
