// Who sits beside whom, in mm on a board of 40 × 30 mm: a sensor and a can between a hot regulator and the trace of a motor. And the antenna of a module at the edge.

import { between } from "./layout.js";

const BOARD = [40, 30];
export const [HOT, LOUD] = [[3, 4.4, 10, 9], [3, 24.4, 34, 2.8]]; // x, y, wide and high: the regulator, and the motor's trace
const HALF = { sensor: 1.5, can: 4 }; // mm from the middle of each to its side
export const BESIDE = { sensor: [16, 21], can: [18.5, 9] }; // where they sit at first
export const CALM = { sensor: 15, can: 10, loud: 10 }; // mm from which on the picture has shown what it has to: no limit of any maker

const boxOf = (name, [x, y]) => [x - HALF[name], y - HALF[name], x + HALF[name], y + HALF[name]];
const box = ([x, y, wide, high]) => [x, y, x + wide, y + high];
const clamp = (one, low, high) => Math.max(low, Math.min(high, one));

/** mm of nothing between a part and an area, and the two places where they come nearest. */
export function apartFrom(name, place, area) {
  const [one, other] = [boxOf(name, place), box(area)];
  const ends = [0, 1].map((axis) => {
    const [low, high] = [Math.max(one[axis], other[axis]), Math.min(one[axis + 2], other[axis + 2])];
    return low <= high ? [(low + high) / 2, (low + high) / 2] : one[axis] > other[axis] ? [other[axis + 2], one[axis]] : [other[axis], one[axis + 2]];
  });
  return { mm: Math.max(0, between(one, other)), ends: [0, 1].map((n) => ends.map((axis) => axis[n])) };
}
/** The place, on the board and beside all others, that is wanted for one of the two. Where there is no room it stays. */
export function inside(name, mm, spots) {
  const half = HALF[name];
  const place = mm.map((one, axis) => clamp(Math.round(one * 2) / 2, half + 1, BOARD[axis] - half - 1));
  const other = name === "can" ? "sensor" : "can";
  const near = [box(HOT), box(LOUD), boxOf(other, spots[other])].some((one) => between(boxOf(name, place), one) < 0.5);
  return near ? spots[name] : place;
}

export const ANTENNA = { long: 25.5, wide: 18, tip: 6 }; // mm: ESP32-S3-WROOM-1, by its data sheet. `tip` is the antenna at one end
export const ROOM = 15; // mm that stay free round it in the case, by its maker
/** mm of the antenna that lie over copper, when the module was pushed out by so many mm. At first its end is 8 mm inside the edge. `cut`: the board is cut away below it. */
export const over = (out, cut = false) => clamp(8 + (cut ? 0 : ANTENNA.tip) - out, 0, ANTENNA.tip);
