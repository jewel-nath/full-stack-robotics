// Solves a sketch: the corners go where the constraints let them, and move as little as they can.
// Each constraint is one or two equations about the numbers x0, y0, x1, y1 … of the corners. All of them are linear here: level, upright, pinned, so many mm
// across or up. A real CAD program has more kinds, such as an angle or a curve that touches, and solves them in many small steps of this sort.

const NEAR = 1e-7;

/** The equations of a constraint: how often each number counts, and what comes out. */
const KINDS = {
  level: ({ a, b }) => [[[2 * a + 1, -1], [2 * b + 1, 1], 0]],
  upright: ({ a, b }) => [[[2 * a, -1], [2 * b, 1], 0]],
  pinned: ({ a, x, y }) => [[[2 * a, 1], x], [[2 * a + 1, 1], y]],
  across: ({ a, b, mm }) => [[[2 * a, -1], [2 * b, 1], mm]],
  up: ({ a, b, mm }) => [[[2 * a + 1, -1], [2 * b + 1, 1], mm]],
};

/** All equations as rows of numbers, each with the name of the constraint that it belongs to. */
function equations(constraints, count) {
  return constraints.flatMap((one) => KINDS[one.kind](one).map((parts) => {
    const row = new Array(count).fill(0);
    for (const [at, times] of parts.slice(0, -1)) row[at] += times;
    return { name: one.name, row, goal: parts.at(-1) };
  }));
}

/**
 * What a sketch with so many numbers is: `free` numbers are left. `rows` are the equations that say something new. `repeats` names the constraints that say again
 * what others say already, and `clash` all that cannot be true together.
 */
export function diagnose(constraints, count) {
  const all = equations(constraints, count);
  const [rows, solved, repeats, clash] = [[], [], new Set(), new Set()];
  all.forEach((one, n) => {
    const [row, from] = [[...one.row, one.goal], all.map((_, m) => Number(m === n))]; // `from` remembers which equations this one is mixed of
    for (const { lead, row: other, from: its } of solved) {
      const times = row[lead];
      if (Math.abs(times) < NEAR) continue;
      other.forEach((value, k) => (row[k] -= times * value));
      its.forEach((value, k) => (from[k] -= times * value));
    }
    const lead = row.findIndex((value, k) => k < count && Math.abs(value) > NEAR);
    if (lead >= 0) {
      solved.push({ lead, row: row.map((value) => value / row[lead]), from: from.map((value) => value / row[lead]) });
      rows.push(one);
    } else if (Math.abs(row[count]) < NEAR) repeats.add(one.name);
    else from.forEach((value, k) => Math.abs(value) > NEAR && clash.add(all[k].name));
  });
  return { free: count - solved.length, rows, repeats: [...repeats], clash: [...clash] };
}

/** Which corners stand: nailing one down would then say nothing new. */
export function standing(constraints, count) {
  const { free } = diagnose(constraints, count);
  return Array.from({ length: count / 2 }, (_, a) => diagnose([...constraints, { name: "nail", kind: "pinned", a, x: 0, y: 0 }], count).free === free);
}

/** Solves a square set of equations, each a row with its result at the end. */
function eliminated(rows) {
  const all = rows.map((row) => [...row]);
  all.forEach((_, k) => {
    const best = all.reduce((most, row, n) => (n >= k && Math.abs(row[k]) > Math.abs(all[most][k]) ? n : most), k);
    [all[k], all[best]] = [all[best], all[k]];
    all.forEach((row, n) => {
      if (n === k) return;
      const times = row[k] / all[k][k];
      all[k].forEach((value, m) => (row[m] -= times * value));
    });
  });
  return all.map((row, k) => row.at(-1) / row[k]);
}

/** The numbers next to `wish` for which all constraints hold. Of two that have to give way, the one with the greater `weight` moves less. */
export function solve(wish, constraints, weight = wish.map(() => 1)) {
  const { rows } = diagnose(constraints, wish.length);
  if (!rows.length) return [...wish];
  const dot = (one, other) => one.reduce((sum, value, k) => sum + (value * other[k]) / weight[k], 0);
  const wrong = ({ row, goal }) => row.reduce((sum, value, k) => sum + value * wish[k], 0) - goal;
  const pushes = eliminated(rows.map((one) => [...rows.map((other) => dot(one.row, other.row)), wrong(one)]));
  return wish.map((value, k) => value - rows.reduce((sum, { row }, n) => sum + row[k] * pushes[n], 0) / weight[k]);
}

const HELD = 1e6; // how much more a corner counts that a hand holds

/** Pulls corner `n` towards [x, y]. Nothing leaves the box { left, right, foot, top }. */
export function dragged(corners, constraints, n, [x, y], { left, right, foot, top }) {
  const weight = corners.map((_, k) => (k >> 1 === n ? HELD : 1));
  const to = [x, y];
  let now = corners;
  for (let tries = 0; tries < 3; tries++) {
    const wish = [...corners];
    [wish[2 * n], wish[2 * n + 1]] = to;
    now = solve(wish, constraints, weight);
    const beyond = [[left, right], [foot, top]].map(([least, most], way) => { // how far the corner that is furthest out has left the box
      const all = now.filter((_, k) => k % 2 === way);
      return Math.max(0, Math.max(...all) - most) + Math.min(0, Math.min(...all) - least);
    });
    if (beyond.every((far) => Math.abs(far) < 1e-3)) return now;
    beyond.forEach((far, way) => (to[way] = now[2 * n + way] - far));
  }
  return now.some((value, k) => value < [left, foot][k % 2] - 1e-3 || value > [right, top][k % 2] + 1e-3) ? corners : now;
}
