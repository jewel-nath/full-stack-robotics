// A small part as one sees it on the table, built of boxes and turned by a few lines of sums. For things of a handful of blocks this is enough, and nothing has to be loaded.

import { svg } from "../drawing/draw.js";

const FACES = [ // which corners make each face, which way it looks, and how dark it is
  { corners: [4, 5, 7, 6], look: [0, 0, 1], shade: "top" }, { corners: [2, 3, 7, 6], look: [0, 1, 0], shade: "front" }, { corners: [0, 1, 5, 4], look: [0, -1, 0], shade: "front" }, { corners: [1, 3, 7, 5], look: [1, 0, 0], shade: "side" }, { corners: [0, 2, 6, 4], look: [-1, 0, 0], shade: "side" },
];

/**
 * Parts of blocks: { box: [x, y, z, wide, deep, high], kind } in mm, x to the right, y towards us, z up, or { disc: [x, y, z, radius], kind }, a round face that looks up. They stand from
 * the back to the front as they are listed when seen from the front. `turn(angle)` draws them as seen after a turn round the upright axis, in radians.
 * `tilt` says how far one looks from above: 0 from the side, 1 straight from above.
 */
export function solid(blocks, mm, tilt = 0.62) {
  const side = Math.sqrt(1 - tilt ** 2);
  const node = svg("g", { class: "solid" });
  return {
    node,
    turn(angle) {
      const [c, s] = [Math.cos(angle), Math.sin(angle)];
      const spin = ([x, y, z]) => [x * c - y * s, x * s + y * c, z];
      const flat = (at) => {
        const [x, y, z] = spin(at);
        return `${(x * mm).toFixed(1)} ${((y * tilt - z * side) * mm).toFixed(1)}`;
      };
      const faces = blocks.flatMap(({ box, disc, kind }) => {
        if (disc) {
          const [x, y, z, r] = disc; // nothing lies on it
          const round = Array.from({ length: 28 }, (_, n) => [x + r * Math.cos((n * Math.PI) / 14), y + r * Math.sin((n * Math.PI) / 14), z]);
          return [{ deep: Infinity, node: svg("path", { class: `solid-face top ${kind}`, d: `M${round.map(flat).join("L")}Z` }) }];
        }
        const [x, y, z, wide, long, high] = box;
        const corners = Array.from({ length: 8 }, (_, n) => [x + (n & 1 ? wide : 0), y + (n & 2 ? long : 0), z + (n & 4 ? high : 0)]);
        const middle = spin([x + wide / 2, y + long / 2, z + high / 2]);
        return FACES.filter(({ look }) => look[2] || spin(look)[1] > 0.001).map(({ corners: own, look, shade }) => {
          const out = spin([(look[0] * wide) / 2, (look[1] * long) / 2, 0]);
          return { deep: (middle[1] + out[1]) * side + (middle[2] + (look[2] * high) / 2) * tilt, node: svg("path", { class: `solid-face ${shade} ${kind}`, d: `M${own.map((n) => flat(corners[n])).join("L")}Z` }) };
        });
      });
      node.replaceChildren(...faces.sort((a, b) => a.deep - b.deep).map((one) => one.node));
    },
  };
}
