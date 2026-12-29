// How the parts of this lesson are cut into triangles. All sizes are in mm. Near a corner the triangles are small and grow away from it.

/** Squares between the lines `xs` and `ys`, each cut into two triangles, to and fro. Only those whose middle is `inside`. `shift` turns the cuts round. */
export function squares(xs, ys, { inside = () => true, shift = 0 } = {}) {
  const [nodes, triangles, known] = [[], [], new Map()];
  const node = (i, j) => {
    const name = i * ys.length + j;
    if (!known.has(name)) known.set(name, nodes.push([xs[i], ys[j]]) - 1);
    return known.get(name);
  };
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) {
    if (!inside((xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2)) continue;
    const [a, b, c, d] = [node(i, j), node(i + 1, j), node(i + 1, j + 1), node(i, j + 1)];
    triangles.push(...((i + j + shift) % 2 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]));
  }
  return { nodes, triangles };
}
const even = (from, to, count) => Array.from({ length: count + 1 }, (_, n) => from + ((to - from) * n) / count);

/** Places from `from` to `to`: the first step is about `step`, each next one `grows` times as long, but never above `most`. */
export function growing(from, to, step, grows = 1.3, most = Infinity) {
  const steps = [];
  for (let [sum, next] = [0, step]; sum < Math.abs(to - from) - 1e-9; next = Math.min(most, next * grows)) sum += steps[steps.push(next) - 1];
  const fit = (to - from) / steps.reduce((sum, one) => sum + one, 0);
  const places = [from];
  for (const one of steps) places.push(places.at(-1) + one * fit);
  places[places.length - 1] = to;
  return places;
}

/** A plain bar, `count` squares high. Its middle line is y = 0. */
export const strip = (long, high, count) => squares(even(0, long, Math.max(1, Math.round((long / high) * count))), even(-high / 2, high / 2, count));

/** The upper half of an arm on a thicker foot, with a sharp corner at (0, high ÷ 2), where the smallest squares have a side of `step`. */
export function sharp({ long, high, block, back }, step, { grows = 1.3, most = 2.5 } = {}) {
  const [half, top] = [high / 2, block / 2];
  const both = [[0, -back, long], [half, 0, top]].map(([at, before, after]) => [growing(at, before, step, grows, most).reverse(), growing(at, after, step, grows, most).slice(1)]);
  const [xs, ys] = both.map((one) => one.flat());
  const shift = both[0][0].length + both[1][0].length; // so that the triangles at the corner always lie the same way
  return squares(xs, ys, { inside: (x, y) => x < 0 || y < half, shift });
}

/** The same with a round corner of `radius`, whose arc is cut into `count` pieces. The squares lie round it like the skins of an onion. */
export function rounded({ long, high, block, back }, radius, count) {
  const [half, top, near] = [high / 2, block / 2, Math.min(high / 2, back)];
  const own = growing(0, 1, ((Math.PI / 2) * radius) / count / half, 1.25);
  const deep = own.length - 1;
  const ring = (corner, away, turn) => { // from the arc out to an edge: `turn` 0 is its upper end, 1 its lower one
    const angle = Math.PI * (1 + turn / 2);
    const [x, y] = [radius * (1 + Math.cos(angle)), half + radius * (1 + Math.sin(angle))];
    return [x + (corner[0] - x) * own[away], y + (corner[1] - y) * own[away]];
  };
  const edge = (turn) => (turn <= 0.5 ? [-near, (half + radius) * (1 - 2 * turn)] : [-near + (near + radius) * (2 * turn - 1), 0]);
  const pieces = 2 * Math.max(1, Math.round(count / 2));
  const far = growing(near, back, 1, 1.3, 2.5);
  const along = growing(radius, long, ((Math.PI / 2) * radius) / count, 1.25, 1.5);
  const upper = top - half - radius;
  const patches = [patch(even(0, 1, pieces), own, (turn, _, i, j) => ring(edge(turn), j, turn)), patch(along, own, (x, share) => [x, half * (1 - share)]), patch(far, even(0, half + radius, pieces / 2), (x, y) => [-x, y])];
  if (upper > 1e-9) {
    const high = growing(half + radius, top, upper / Math.max(1, Math.round(deep / 3)), 1);
    patches.push(patch(own, high, (share, y) => [-near * share, y]), patch(far, high, (x, y) => [-x, y]));
  }
  return welded(patches);
}

/** Squares on a sheet of its own, whose nodes `place(u, v, i, j)` then puts where they belong. */
function patch(us, vs, place) {
  const { nodes, triangles } = squares(even(0, us.length - 1, us.length - 1), even(0, vs.length - 1, vs.length - 1));
  return { nodes: nodes.map(([i, j]) => place(us[Math.round(i)], vs[Math.round(j)], Math.round(i), Math.round(j))), triangles };
}

/** Sheets that touch become one: nodes at the same place are one node. They are numbered from left to right, which keeps the sum short. */
function welded(patches) {
  const [known, nodes] = [new Map(), []];
  const triangles = patches.flatMap((one) => {
    const own = one.nodes.map((place) => {
      const name = place.map((value) => Math.round(value * 1e6)).join(" ");
      if (!known.has(name)) known.set(name, nodes.push(place) - 1);
      return known.get(name);
    });
    return one.triangles.map((corners) => corners.map((node) => own[node]));
  });
  const order = nodes.map((_, n) => n).sort((a, b) => nodes[a][0] - nodes[b][0] || nodes[a][1] - nodes[b][1]);
  const now = new Map(order.map((node, n) => [node, n]));
  const turned = ([a, b, c]) => (nodes[b][0] - nodes[a][0]) * (nodes[c][1] - nodes[a][1]) > (nodes[c][0] - nodes[a][0]) * (nodes[b][1] - nodes[a][1]);
  return { nodes: order.map((node) => nodes[node]), triangles: triangles.map((all) => (turned(all) ? all : [all[0], all[2], all[1]]).map((node) => now.get(node))) };
}
