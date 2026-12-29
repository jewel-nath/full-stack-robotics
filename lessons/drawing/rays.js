// What a ray meets on a floor plan, without any drawing: for sensors that look into a room, and later for maps. Places are [x, y] in metres, y to the
// left of x as in frame.js, and angles are degrees against the clock.
//
// A room is a list of things. Each is one straight piece, { from: [x, y], to: [x, y], what: "wall" }, and `what` says what it is made of.

const rad = (degrees) => (degrees * Math.PI) / 180;
const deg = (angle) => (angle * 180) / Math.PI;

/** The place that is so far from another one, in this direction. */
export const ahead = ([x, y], degrees, far) => [x + far * Math.cos(rad(degrees)), y + far * Math.sin(rad(degrees))];
/** The same angle between −180 and 180. */
export const near0 = (degrees) => ((((degrees + 180) % 360) + 360) % 360) - 180;

/** Straight pieces from corner to corner. With `closed` the last one leads back to the first, as round a box. */
export const pieces = (corners, what = "wall", closed = false) => corners.slice(closed ? 0 : 1).map((to, n) => ({ from: closed ? corners.at(n - 1) : corners[n], to, what }));
/** A box with its lower left corner at a place, such as a cupboard or the leg of a table. */
export const box = ([x, y], wide, deep, what = "wall") => pieces([[x, y], [x + wide, y], [x + wide, y + deep], [x, y + deep]], what, true);

/**
 * The first thing that a ray from `place` meets, or null: how `far` it is, `at` which place, `what` it is made of, by how many degrees the ray falls on it aslant
 * (`slant`, 0 is head-on), and in which direction a mirror would throw it (`thrown`).
 */
export function ray(things, place, degrees) {
  const [dx, dy] = [Math.cos(rad(degrees)), Math.sin(rad(degrees))];
  let first = null;
  for (const { from, to, what } of things) {
    const [ex, ey] = [to[0] - from[0], to[1] - from[1]];
    const across = dx * ey - dy * ex;
    if (Math.abs(across) < 1e-12) continue; // it runs beside the thing
    const [ox, oy] = [from[0] - place[0], from[1] - place[1]];
    const far = (ox * ey - oy * ex) / across;
    const along = (ox * dy - oy * dx) / across;
    if (far < 1e-6 || along < -1e-9 || along > 1 + 1e-9 || (first && far >= first.far)) continue;
    const lies = deg(Math.atan2(ey, ex));
    first = { far, at: ahead(place, degrees, far), what, slant: deg(Math.asin(Math.min(1, Math.abs(dx * ex + dy * ey) / Math.hypot(ex, ey)))), thrown: near0(2 * lies - degrees) };
  }
  return first;
}

/** Where a straight piece is nearest to a place: straight across from it, or null where that lies beside the piece. */
export function foot({ from, to }, place) {
  const [ex, ey] = [to[0] - from[0], to[1] - from[1]];
  const along = ((place[0] - from[0]) * ex + (place[1] - from[1]) * ey) / (ex * ex + ey * ey);
  return along < 0 || along > 1 ? null : [from[0] + along * ex, from[1] + along * ey];
}

/** How far a place is, and in which direction. */
export const towards = ([x, y], to) => ({ far: Math.hypot(to[0] - x, to[1] - y), degrees: deg(Math.atan2(to[1] - y, to[0] - x)) });

/** So many directions, evenly spread over `wide` degrees round a middle one. */
export const fan = (middle, wide, count) => Array.from({ length: count }, (_, n) => middle + ((n + 0.5) / count - 0.5) * wide);
