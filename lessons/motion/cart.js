// What is pushed in this lesson: a cart with blocks of 1 kg on it, and the same blocks on the roof of the robot.

import { svg, text } from "../drawing/draw.js";
import { ROBOT_WHEEL, robot, wheel } from "../drawing/robot.js";

const [WIDE, HIGH] = [108, 38]; // units: one block of 1 kg
const R = 24; // of the cart's wheels
export const DECK = 2 * R + 14; // units from the floor up to where the blocks lie

/** Up to so many blocks, one on the other, that stand on (0, 0). `set(count)` shows as many. */
export function blocks(most) {
  const all = Array.from({ length: most }, (_, n) => svg("g", { transform: `translate(0 ${-n * HIGH})` }, svg("rect", { class: "kilo", x: -WIDE / 2, y: -HIGH, width: WIDE, height: HIGH, rx: 4 }), text(0, -10, "1 kg", { class: "kilo-word" })));
  return { node: svg("g", {}, all), set: (count) => all.forEach((one, n) => (one.style.display = n < count ? "" : "none")), high: HIGH, name: (on) => all.forEach((one) => (one.lastChild.style.opacity = on ? 1 : 0)) };
}

/** The cart stands on y = 0 round x = 0 and is 200 units long. */
export function cart(most = 3) {
  const wheels = [-62, 62].map((x) => ({ x, own: wheel(R) }));
  const load = blocks(most);
  return {
    node: svg("g", {}, svg("rect", { class: "steel", x: -100, y: -DECK, width: 200, height: 16, rx: 5 }), wheels.map(({ x, own }) => svg("g", { transform: `translate(${x} ${-R})` }, own.node)), svg("g", { transform: `translate(0 ${-DECK})` }, load.node)),
    half: 100,
    set: load.set,
    top: (count) => DECK + count * HIGH,
    roll: (way) => wheels.forEach(({ own }) => own.turn(way / R)),
  };
}

/** The robot, `size` times as large as in robot.js, with blocks on its roof. */
export function carrier(most = 4, size = 0.85) {
  const own = robot();
  const load = blocks(most);
  return {
    node: svg("g", {}, svg("g", { transform: `scale(${size})` }, own.node), svg("g", { transform: `translate(${-36 * size} ${-120 * size})` }, load.node)),
    half: 88 * size,
    set: load.set,
    top: (count) => 120 * size + count * HIGH,
    roll: (way) => own.turn(way / (ROBOT_WHEEL * size)),
  };
}
