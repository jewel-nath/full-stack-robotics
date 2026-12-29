// How warm a circuit board gets where a chip heats it: two sheets, top and ground, with the core between them, vias that join the two, and air on both sides.
// Each sheet is cut into cells, small near the chip and larger further off. In each cell what comes in goes out again, so all their temperatures are one set of
// equations, which is solved step by step (conjugate gradients). No drawing here. All lengths in mm, temperatures in °C above the air.

const LEADS = { copper: 390, core: 0.3 }; // W for each m and °C. Copper 377 and 400, FR-4 0.23 and 0.35 in two notes of Texas Instruments, SNVA183 and SNVA419: taken between
export { LEADS };
const FINE = 0.25; // mm: a cell at the chip
const COARSE = 2; // mm: the largest

/** The borders of the cells from 0 to `long`. Every one of `stops` is a border, and near `spots` the cells are small. */
function borders(long, stops, spots) {
  const marks = [...new Set([0, long, ...stops].filter((one) => one >= 0 && one <= long).map((one) => Number(one.toFixed(4))))].sort((a, b) => a - b);
  const size = (at) => Math.min(COARSE, FINE + 0.28 * Math.max(0, Math.min(...spots.map((one) => Math.abs(one - at))) - 2.5));
  const all = [0];
  marks.slice(1).forEach((to, n) => {
    const from = marks[n];
    const steps = [from];
    while (steps.at(-1) < to - 1e-9) steps.push(steps.at(-1) + size(steps.at(-1) + FINE / 2));
    const stretch = (to - from) / (steps.at(-1) - from); // so that the last one ends at the mark
    all.push(...steps.slice(1).map((one) => from + (one - from) * stretch));
  });
  return all;
}

/**
 * `size` [wide, high] of the board. `top(x, y)` and `ground(x, y)` say where copper is. `chips`: [{ x, y, wide, high, watts }], the pads through which heat comes
 * in. `vias`: [[x, y]], each of which leads `via` W for each °C. `stops`: { x: [], y: [] }, where copper begins or ends. `air`: W for each m² and °C, on each side.
 *
 * What comes back: `pad(n)`, how warm the copper under chip n is, `below(n)`, how warm the ground is under it, `mean`, what both sides of the board have on
 * average, and row(y) with column(x) for a picture of the ground.
 */
export function heated({ size: [wide, high], thick = 1.6, copper = 0.035, top, ground, chips, vias = [], via = 0, stops = { x: [], y: [] }, air = 10 }) {
  const edges = (from, long) => chips.flatMap((one) => [one[from] - one[long] / 2, one[from] + one[long] / 2]);
  const xs = borders(wide, [...stops.x, ...edges("x", "wide"), ...vias.map(([x]) => x)], chips.map((one) => one.x));
  const ys = borders(high, [...stops.y, ...edges("y", "high"), ...vias.map(([, y]) => y)], chips.map((one) => one.y));
  const [across, down] = [xs.length - 1, ys.length - 1];
  const count = across * down;
  const middle = (all) => all.slice(1).map((one, n) => (one + all[n]) / 2);
  const length = (all) => all.slice(1).map((one, n) => one - all[n]);
  const [mx, my, dx, dy] = [middle(xs), middle(ys), length(xs), length(ys)];

  // W for each °C along a square of each sheet, from cell to cell, through the core, and into the air
  const [covered, solid] = [top, ground].map((has) => Uint8Array.from({ length: count }, (_, c) => has(mx[c % across], my[Math.floor(c / across)])));
  const sheets = [covered, solid].map((has) => Float64Array.from(has, (one) => (one * LEADS.copper * copper) / 1000 + (LEADS.core * thick) / 2000));
  const [right, under, through, lost] = [new Float64Array(2 * count), new Float64Array(2 * count), new Float64Array(count), new Float64Array(count)];
  sheets.forEach((sheet, side) => {
    for (let c = 0; c < count; c++) {
      const [i, j] = [c % across, Math.floor(c / across)];
      if (i < across - 1) right[side * count + c] = (2 * dy[j]) / (dx[i] / sheet[c] + dx[i + 1] / sheet[c + 1]);
      if (j < down - 1) under[side * count + c] = (2 * dx[i]) / (dy[j] / sheet[c] + dy[j + 1] / sheet[c + across]);
    }
  });
  for (let c = 0; c < count; c++) {
    const area = dx[c % across] * dy[Math.floor(c / across)] * 1e-6;
    through[c] = (LEADS.core * area) / (thick / 1000);
    lost[c] = air * area;
  }
  const near = (all, at) => all.map((one, n) => [Math.abs(one - at), n]).sort(([a], [b]) => a - b).slice(0, 2).map(([, n]) => n);
  for (const [x, y] of vias) for (const i of near(mx, x)) for (const j of near(my, y)) through[j * across + i] += via / 4; // its wall is round, so it lies on four cells

  const own = new Float64Array(2 * count); // what leaves a cell for each °C that it is warmer than all round it
  for (let n = 0; n < 2 * count; n++) {
    const c = n % count;
    own[n] = lost[c] + through[c] + right[n] + under[n] + (c % across ? right[n - 1] : 0) + (c >= across ? under[n - across] : 0);
  }
  const leaves = (warm, out) => { // W that leave each cell when they are so warm
    for (let n = 0; n < 2 * count; n++) {
      const c = n % count;
      out[n] = own[n] * warm[n] - through[c] * warm[(n + count) % (2 * count)] - (c % across < across - 1 ? right[n] * warm[n + 1] : 0) - (c % across ? right[n - 1] * warm[n - 1] : 0) - (c + across < count ? under[n] * warm[n + across] : 0) - (c >= across ? under[n - across] * warm[n - across] : 0);
    }
  };

  const inside = chips.map((one) => Array.from({ length: count }, (_, c) => c).filter((c) => Math.abs(mx[c % across] - one.x) < one.wide / 2 && Math.abs(my[Math.floor(c / across)] - one.y) < one.high / 2));
  const area = (c) => dx[c % across] * dy[Math.floor(c / across)];
  const rest = new Float64Array(2 * count); // W that are not yet accounted for
  chips.forEach(({ watts, wide: w, high: h }, n) => inside[n].forEach((c) => (rest[c] += (watts * area(c)) / (w * h))));
  const [warm, way, out, guess] = [new Float64Array(2 * count), new Float64Array(2 * count), new Float64Array(2 * count), new Float64Array(2 * count)];
  let size2 = 0;
  for (let n = 0; n < 2 * count; n++) size2 += rest[n] * (way[n] = guess[n] = rest[n] / own[n]);
  const enough = size2 * 1e-9;
  for (let round = 0; round < 3000 && size2 > enough; round++) {
    leaves(way, out);
    let push = 0;
    for (let n = 0; n < 2 * count; n++) push += way[n] * out[n];
    const step = size2 / push;
    let next = 0;
    for (let n = 0; n < 2 * count; n++) {
      warm[n] += step * way[n];
      rest[n] -= step * out[n];
      guess[n] = rest[n] / own[n];
      next += rest[n] * guess[n];
    }
    for (let n = 0; n < 2 * count; n++) way[n] = guess[n] + (next / size2) * way[n];
    size2 = next;
  }

  const over = (cells, side) => cells.reduce((sum, c) => sum + warm[side * count + c] * area(c), 0) / cells.reduce((sum, c) => sum + area(c), 0);
  const every = Array.from({ length: count }, (_, c) => c);
  /** Between which two of the cells a place lies: the first, how far from its middle to that of the second, and in which cell it is. */
  const place = (middles, ends, at) => {
    const next = middles.findIndex((one) => one > at);
    const n = Math.max(0, Math.min(middles.length - 2, (next < 0 ? middles.length : next) - 1));
    const cell = ends.findIndex((one) => one > at) - 1;
    return { n, share: Math.max(0, Math.min(1, (at - middles[n]) / (middles[n + 1] - middles[n]))), cell: cell < 0 ? middles.length - 1 : cell };
  };
  return {
    pad: (n = 0) => over(inside[n], 0), below: (n = 0) => over(inside[n], 1), mean: (over(every, 0) + over(every, 1)) / 2,
    /** The ground along a line across the board at the height y: how warm its cells are, and in which of them is copper. For a place on it, see column(x). */
    row(y) {
      const { n, share, cell } = place(my, ys, y);
      const from = count + n * across;
      return { warm: Float64Array.from({ length: across }, (_, i) => warm[from + i] * (1 - share) + warm[from + across + i] * share), copper: solid.subarray(cell * across, (cell + 1) * across) };
    },
    column: (x) => place(mx, xs, x),
  };
}
