// How a trace warms its board, second after second, seen in a cut across the trace. The table WARMING in trace.js comes from here, and trace.test.js compares the two.
// Half of a board is cut into small squares. The trace makes heat, epoxy and glass lead it on, and air takes it away on both sides. Board and air are assumed.

import { COPPER } from "../fuse-and-wire/wire.js";

const [LEADS, STORES, AIR] = [0.3, 1.9e6, 10]; // of the board: W/m·K and J/m³·K; of still air: W/m²·K
const COPPER_STORES = 3.45e6; // J/m³·K, as in ../fuse-and-wire/
const [HALF, HIGH] = [20e-3, 1.6e-3]; // m: half of the board across the trace, and how thick it is

/** °C warmer than the air at the trace, at each of the seconds `at`: with so many A, in mm wide and thick. `cell` is the side of a small square in mm. */
export function warming({ amps, wide, thick, at, cell = 0.075 }) {
  const side = cell / 1000;
  const [across, down, covered] = [Math.round(HALF / side), Math.round(HIGH / side), Math.round(wide / 2 / cell)];
  const step = (0.2 * side * side * STORES) / LEADS;
  const heat = (amps ** 2 * COPPER * 1e-6) / (wide * thick * 1e-6) / 2; // W for each m of half the trace
  const [holds, copper] = [STORES * side * side, COPPER_STORES * thick * 1e-3 * covered * side]; // J/K for each m of a square, and of half the trace
  let [now, next] = [new Float64Array(across * down), new Float64Array(across * down)];
  const found = [];
  for (let time = 0; found.length < at.length; time += step) {
    if (time >= at[found.length]) found.push(now[0]);
    let below = 0; // what the squares under the trace get together
    for (let y = 0; y < down; y += 1) for (let x = 0; x < across; x += 1) {
      const n = y * across + x;
      const own = now[n];
      let gets = 0;
      if (x) gets += now[n - 1] - own;
      if (x < across - 1) gets += now[n + 1] - own;
      if (y) gets += now[n - across] - own;
      if (y < down - 1) gets += now[n + across] - own;
      gets *= LEADS;
      if (y === 0 || y === down - 1) gets -= AIR * side * own;
      if (y === 0 && x < covered) below += gets;
      else next[n] = own + (gets * step) / holds;
    }
    next.fill(now[0] + ((heat + below) * step) / (copper + covered * holds), 0, covered); // copper leads heat so well that all of it is equally warm
    [now, next] = [next, now];
  }
  return found;
}
