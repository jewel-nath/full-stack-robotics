// A small finite element program for flat parts that are equally thick everywhere (plane stress). A part is cut into triangles whose sides stay straight.
// Each triangle is a spring between its three corners, the nodes. What is looked for is how far each node moves until the forces on it are balanced.

export const SIDEWAYS = 0.35; // Poisson's ratio: how much narrower a part gets while it is pulled longer, usual for plastics

/** How the corners of a triangle move, turned into strain: the slopes of its three corner functions, and its area in mm². */
function shape([[x1, y1], [x2, y2], [x3, y3]]) {
  const twice = (x2 - x1) * (y3 - y1) - (x3 - x1) * (y2 - y1);
  return { area: twice / 2, along: [y2 - y3, y3 - y1, y1 - y2].map((one) => one / twice), up: [x3 - x2, x1 - x3, x2 - x1].map((one) => one / twice) };
}

/** The rows of one triangle's spring: the force on `i` along x and up when `j` moves by 1 mm along x or up. */
function spring({ area, along: a, up: b }, i, j, hard, thick) {
  const [w, s] = [area * thick * hard, (1 - SIDEWAYS) / 2];
  return [[w * (a[i] * a[j] + s * b[i] * b[j]), w * (SIDEWAYS * a[i] * b[j] + s * b[i] * a[j])], [w * (SIDEWAYS * b[i] * a[j] + s * a[i] * b[j]), w * (b[i] * b[j] + s * a[i] * a[j])]];
}

/**
 * All springs in one matrix, already taken apart (Cholesky), so that any load is solved quickly. `mesh` has `nodes` [x, y] in mm and `triangles` of three nodes.
 * `fixed` are the numbers that stay 0: 2 × node for along x, and one more for up. `extra` is added to each place on the diagonal. Each row is kept from its first number that is not 0.
 */
export function assemble({ nodes, triangles }, { thick, stiff, fixed, extra = 0 }) {
  const size = 2 * nodes.length;
  const hard = stiff / (1 - SIDEWAYS ** 2);
  const first = Int32Array.from({ length: size }, (_, n) => n);
  for (const corners of triangles) {
    const least = 2 * Math.min(...corners);
    for (const node of corners) for (const row of [2 * node, 2 * node + 1]) first[row] = Math.min(first[row], least);
  }
  const start = new Int32Array(size + 1); // where place (row, 0) of a row would stand
  let room = 0;
  for (let row = 0; row < size; row++) {
    start[row] = room - first[row];
    room += row - first[row] + 1;
  }
  const all = new Float64Array(room);
  const shapes = triangles.map((corners) => shape(corners.map((node) => nodes[node])));
  triangles.forEach((corners, n) => {
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) spring(shapes[n], i, j, hard, thick).forEach((pair, p) => pair.forEach((value, q) => {
      const [row, column] = [2 * corners[i] + p, 2 * corners[j] + q];
      if (column <= row) all[start[row] + column] += value;
    }));
  });
  for (let row = 0; row < size; row++) all[start[row] + row] += extra;
  for (const row of fixed) all[start[row] + row] += stiff * 1e9; // held by a spring so stiff that nothing moves it
  for (let row = 0; row < size; row++) {
    for (let column = first[row]; column <= row; column++) {
      let sum = all[start[row] + column];
      for (let k = Math.max(first[row], first[column]); k < column; k++) sum -= all[start[row] + k] * all[start[column] + k];
      all[start[row] + column] = column === row ? Math.sqrt(sum) : sum / all[start[column] + column];
    }
  }
  return { nodes, triangles, shapes, hard, thick, first, start, all };
}

/** How far each node moves under `forces`, both as x and y of one node after the other, in mm and N. */
export function moved({ first, start, all }, forces) {
  const way = Float64Array.from(forces);
  for (let row = 0; row < way.length; row++) {
    for (let k = first[row]; k < row; k++) way[row] -= all[start[row] + k] * way[k];
    way[row] /= all[start[row] + row];
  }
  for (let row = way.length - 1; row >= 0; row--) {
    way[row] /= all[start[row] + row];
    for (let k = first[row]; k < row; k++) way[k] -= all[start[row] + k] * way[row];
  }
  return way;
}

/** The force in N with which the triangles hold against such a movement, for each node: x, y, x, y … */
export function held({ triangles, shapes, hard, thick, nodes }, way) {
  const force = new Float64Array(2 * nodes.length);
  triangles.forEach((corners, n) => {
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) spring(shapes[n], i, j, hard, thick).forEach((pair, p) => pair.forEach((value, q) => (force[2 * corners[i] + p] += value * way[2 * corners[j] + q])));
  });
  return force;
}

/** The stress at each node in MPa: along x, up, and the one that shears. In a triangle it is the same everywhere, so a node gets the mean of those round it. */
export function stresses({ triangles, shapes, hard, nodes }, way) {
  const [sum, share] = [Array.from(nodes, () => [0, 0, 0]), new Float64Array(nodes.length)];
  triangles.forEach((corners, n) => {
    const { area, along, up } = shapes[n];
    let [x, y, both] = [0, 0, 0];
    corners.forEach((node, k) => {
      x += along[k] * way[2 * node];
      y += up[k] * way[2 * node + 1];
      both += up[k] * way[2 * node] + along[k] * way[2 * node + 1];
    });
    const own = [hard * (x + SIDEWAYS * y), hard * (y + SIDEWAYS * x), (hard * (1 - SIDEWAYS) * both) / 2];
    for (const node of corners) {
      share[node] += area;
      own.forEach((value, k) => (sum[node][k] += value * area));
    }
  });
  return sum.map((all, node) => all.map((value) => value / share[node]));
}

/** The two pulls that such a stress is made of, at right angles to each other, the larger one first. Less than 0 is a push. `turn` is the way of the first, in radians above the level. */
export function pulls([x, y, shear]) {
  const [middle, half] = [(x + y) / 2, Math.hypot((x - y) / 2, shear)];
  return { most: middle + half, least: middle - half, turn: Math.atan2(2 * shear, x - y) / 2 };
}
/** Von Mises: the one plain pull that is as bad for a ductile metal as these two together. */
export const mises = (most, least) => Math.sqrt(most ** 2 - most * least + least ** 2);
export const misesOf = (stress) => (({ most, least }) => mises(most, least))(pulls(stress));
