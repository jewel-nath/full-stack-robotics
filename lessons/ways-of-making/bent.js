// A sheet that is bent into an L, in a cut: how it lies at each angle between flat and folded. Its neutral axis stays equally long.
// Places are in mm from the outer corner of the finished L: right along the foot's inside to the bend, up along the plate.

import { flat } from "./ways.js";

const RIGHT = Math.PI / 2;

/**
 * `sheet` has its thick, radius and k, `up` and `deep` are the outer sizes. The foot lies still and ends at 0, the plate turns.
 * at(s, d) is the place s mm along the neutral axis from the foot's end, and d mm away from the inside of the bend.
 */
export function bent(sheet, up, deep, degrees) {
  const { straight: [plate, foot], bend, whole } = flat(sheet, up, deep);
  const turn = Math.max(0.0005, (degrees / 90) * RIGHT);
  const line = bend / turn; // the radius of the neutral axis: the flatter, the larger
  const inside = line - sheet.k * sheet.thick;
  const centre = [foot, sheet.thick + inside]; // the foot lies on 0
  const at = (s, d) => {
    if (s <= foot) return [s, sheet.thick - d];
    const angle = Math.min(turn, (s - foot) / line);
    const [x, y] = [centre[0] + (inside + d) * Math.sin(angle), centre[1] - (inside + d) * Math.cos(angle)];
    const more = Math.max(0, s - foot - bend);
    return [x + more * Math.cos(turn), y + more * Math.sin(turn)];
  };
  const along = (from, to, d) => {
    const steps = [from, ...Array.from({ length: 19 }, (_, n) => foot + (bend * n) / 18), to].filter((s) => s >= from && s <= to);
    return steps.map((s) => at(s, d));
  };
  return {
    at, along, foot, bend, plate, whole, centre,
    /** The outline of a piece of it. */
    piece: (from = 0, to = whole) => [...along(from, to, 0), ...along(from, to, sheet.thick).reverse()],
  };
}

/** The d of a path through places in mm, `mm` units each, with its 0 at x and y. */
export const drawn = (points, { x, y, mm }, closed = true) => `M${points.map(([right, up]) => `${(x + right * mm).toFixed(1)} ${(y - up * mm).toFixed(1)}`).join("L")}${closed ? "Z" : ""}`;
