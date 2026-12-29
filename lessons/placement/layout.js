// Where the parts of a board stand, and what that costs: the thin lines between pads that belong together, how often they cross, and the quick loop. All in mm, computed, no
// drawing here. The board is the motor switch of ../drawing/motor-switch.js. Its ground has no thin lines, for it is the sheet of copper on the underside.

import { rim } from "../drawing/copper.js";
import { PARTS, POUR, SCREWS, SHAPES, SIZE, bodyOf } from "../drawing/motor-switch.js";

export const GRID = 0.5; // mm: one step of a part that is moved
export const GAP = 0.2; // mm between two parts at least, as the maker wants it between small ones: words.js has the page
export const EDGE = 2.5; // mm that the same maker wants between a part and the edge of the board
export const LOOSE = ["C1", "D1", "Q1", "R1", "R2", "R3", "D2"]; // what the learner moves. The plugs and screws stay where cables reach them
export const MADE = Object.fromEntries(PARTS.map(({ name, at, turn }) => [name, { at, turn }])); // the board as it was drawn

const PART = Object.fromEntries(PARTS.map((one) => [one.name, one]));
const TURNS = { 0: ([x, y]) => [x, y], 90: ([x, y]) => [-y, x], 180: ([x, y]) => [-x, -y], 270: ([x, y]) => [y, -x] }; // clockwise, as in copper.js
const turned = (place, turn) => TURNS[turn](place).map((one) => one || 0);
const minus = ([a, b], [c, d]) => [a - c, b - d];
export const far = ([a, b], [c, d]) => Math.hypot(c - a, d - b);

/** The pads and the body of each part as it lies when nobody has turned it, seen from its own middle. */
export const PIECES = Object.fromEntries(PARTS.map((part) => {
  const back = (place) => turned(minus(place, part.at), (360 - part.turn) % 360);
  const pads = SHAPES.filter((one) => one.part === part.name).map((one) => ({ ...one, points: one.points.map(back), middle: back(one.middle) }));
  const body = bodyOf({ ...part, at: [0, 0], turn: 0 });
  const edge = [...pads.flatMap((one) => rim(one)), [body[0], body[1]], [body[0] + body[2], body[1] + body[3]]];
  const box = [0, 1].flatMap((axis) => [Math.min(...edge.map((one) => one[axis])), Math.max(...edge.map((one) => one[axis]))]);
  return [part.name, { ...part, pads, body, box }];
}));

/** Where its pads are: [{ part, n, net, at }]. */
export const padsOf = (name, { at, turn }) => PIECES[name].pads.map(({ n, net, middle }) => {
  const [x, y] = turned(middle, turn);
  return { part: name, n, net, at: [at[0] + x, at[1] + y] };
});
/** The room that a part takes, with its pads: [left, top, right, foot]. */
export function roomOf(name, { at: [x, y], turn }) {
  const [left, right, top, foot] = PIECES[name].box;
  const [[a, b], [c, d]] = [turned([left, top], turn), turned([right, foot], turn)];
  return [x + Math.min(a, c), y + Math.min(b, d), x + Math.max(a, c), y + Math.max(b, d)];
}

/** The thin lines: for each net the shortest ones that join all its pads. */
export function thin(placed) {
  const pads = Object.entries(placed).flatMap(([name, place]) => padsOf(name, place)).filter((one) => one.net && one.net !== POUR.net);
  return [...new Set(pads.map((one) => one.net))].flatMap((net) => tree(pads.filter((one) => one.net === net)));
}
export function tree(pads) {
  const [joined, left, lines] = [[pads[0]], pads.slice(1), []];
  while (left.length) {
    const [from, to] = joined.flatMap((a) => left.map((b) => [a, b])).reduce((best, one) => (far(one[0].at, one[1].at) < far(best[0].at, best[1].at) ? one : best));
    lines.push({ net: from.net, from, to });
    joined.push(to);
    left.splice(left.indexOf(to), 1);
  }
  return lines;
}
export const lengthOf = (lines) => lines.reduce((sum, { from, to }) => sum + far(from.at, to.at), 0);

/** Where two straight lines meet between their ends, or null. */
function meeting([a, b], [c, d]) {
  const [one, other] = [minus(b, a), minus(d, c)];
  const flat = one[0] * other[1] - one[1] * other[0];
  if (!flat) return null;
  const [x, y] = minus(c, a);
  const [along, across] = [(x * other[1] - y * other[0]) / flat, (x * one[1] - y * one[0]) / flat];
  return along > 0 && along < 1 && across > 0 && across < 1 ? [a[0] + one[0] * along, a[1] + one[1] * along] : null;
}
/** The places where lines of two nets cross. */
export const crossings = (lines) => lines.flatMap((one, n) => lines.slice(n + 1).filter((other) => other.net !== one.net).map((other) => meeting([one.from.at, one.to.at], [other.from.at, other.to.at])).filter(Boolean));

const LOOP = [["C1", 1], ["D1", 1], ["D1", 2], ["Q1", 3], ["Q1", 2], ["C1", 2]];
/** The quick loop: its corners and how many mm it is once round. When Q1 switches a motor with PWM, the current jumps to and fro between Q1 and D1, and C1 feeds the jump. */
export function quickLoop(placed) {
  const pads = LOOP.map(([name, n]) => padsOf(name, placed[name]).find((one) => one.n === n));
  const points = pads.map((one) => one.at);
  return { pads, points, round: points.reduce((sum, one, n) => sum + far(one, points[(n + 1) % points.length]), 0) };
}
/** What a placement costs. */
export function costs(placed) {
  const lines = thin(placed);
  return { lines, long: lengthOf(lines), crossed: crossings(lines), loop: quickLoop(placed) };
}

/** mm of nothing between two boxes. Less than 0: they overlap. */
export const between = ([a, b, c, d], [e, f, g, h]) => {
  const [x, y] = [Math.max(e - c, a - g), Math.max(f - d, b - h)];
  return x > 0 && y > 0 ? Math.hypot(x, y) : Math.max(x, y);
};
const HEADS = SCREWS.map(({ points: [[x, y]] }) => [x - 3, y - 3, x + 3, y + 3]); // the head of an M3 screw with its washer, 6 mm, assumed
/** Whether a part may stand there. What was too near before, may stay as near as it is. */
export function fits(name, place, placed) {
  const room = roomOf(name, place);
  const [before, now] = [placed[name] && roomOf(name, placed[name]), room];
  const others = [...Object.keys(placed).filter((one) => one !== name).map((one) => roomOf(one, placed[one])), ...HEADS];
  const inside = now[0] >= EDGE && now[1] >= EDGE && now[2] <= SIZE.wide - EDGE && now[3] <= SIZE.high - EDGE;
  return inside && others.every((other) => between(now, other) >= Math.min(GAP, before ? between(before, other) : GAP) - 1e-9);
}
const NAME = [1.5, 1.3]; // mm: half the width of a name, and half its height with a little air
/** Where the name of each part stands, in mm: below, above or beside it, wherever it covers the least of the parts and lines. */
export function namesOf(placed) {
  const rooms = Object.fromEntries(Object.entries(placed).map(([name, place]) => [name, roomOf(name, place)]));
  const covers = ([a, b, c, d], [e, f, g, h]) => Math.max(0, Math.min(c, g) - Math.max(a, e)) * Math.max(0, Math.min(d, h) - Math.max(b, f));
  const [wide, high] = NAME;
  const taken = Object.values(rooms);
  const dots = [...thin(placed).map(({ from, to }) => [from.at, to.at]), ...quickLoop(placed).points.map((one, n, all) => [one, all[(n + 1) % all.length]])].flatMap(([[a, b], [c, d]]) => Array.from({ length: 25 }, (_, n) => [a + ((c - a) * n) / 24, b + ((d - b) * n) / 24]));
  return Object.fromEntries(LOOSE.map((name) => {
    const [left, top, right, foot] = rooms[name];
    const [x, y] = [(left + right) / 2, (top + foot) / 2];
    const tries = [[x, foot + high], [right + wide + 0.1, y], [left - wide - 0.1, y], [x, top - high]].map(([a, b]) => ({ at: [a, b], box: [a - wide, b - high + 0.3, a + wide, b + high - 0.3] }));
    const cost = ({ box }) => taken.reduce((sum, one) => sum + covers(box, one), 0) + dots.filter(([x, y]) => x > box[0] && x < box[2] && y > box[1] && y < box[3]).length * 0.2;
    const best = tries.reduce((a, b) => (cost(b) < cost(a) - 0.02 ? b : a));
    taken.push(best.box);
    return [name, best.at];
  }));
}
const snap = (mm) => Math.round(mm / GRID) * GRID;
/** Where a part goes when a hand wants it at `goal`: there, or along the thing in its way. */
export function moved(name, goal, placed) {
  const { at, turn } = placed[name];
  const to = goal.map(snap);
  const found = [to, [to[0], at[1]], [at[0], to[1]]].find((one) => fits(name, { at: one, turn }, placed));
  return found ? { at: found, turn } : placed[name];
}
/** The part a quarter turn further, clockwise. Where it does not fit it goes to the nearest place where it does. */
export function quarter(name, placed) {
  const { at, turn } = placed[name];
  const next = (turn + 90) % 360;
  const steps = Array.from({ length: 21 }, (_, n) => (n - 10) * GRID);
  const near = steps.flatMap((x) => steps.map((y) => [x, y])).sort((a, b) => Math.hypot(...a) - Math.hypot(...b)).map(([x, y]) => [snap(at[0]) + x, snap(at[1]) + y]);
  const found = [at, ...near].find((one) => fits(name, { at: one, turn: next }, placed));
  return found ? { at: found, turn: next } : placed[name];
}

const stands = (list) => Object.fromEntries(Object.entries(list).map(([name, [x, y, turn]]) => [name, { at: [x, y], turn }]));
const HELD = { J1: MADE.J1, J2: MADE.J2, J3: MADE.J3 };
/** The same ten parts, placed in other ways. */
export const MESS = { ...HELD, ...stands({ C1: [7.5, 5.5, 270], D1: [25, 21.5, 90], Q1: [15, 14.5, 0], R1: [31.5, 25, 180], R2: [28.5, 4.5, 180], R3: [8.5, 25, 270], D2: [18.5, 22, 90] }) };
export const OURS = { ...HELD, ...stands({ C1: [17, 14.5, 90], Q1: [20, 17, 0], D1: [23.5, 15, 90], R1: [20, 11.5, 90], R2: [17.5, 11, 180], R3: [27, 13.5, 90], D2: [27, 17, 270] }) };
/** Found by a program that tried out placements: `tries` of them for `short`, and it looked at nothing but the thin lines. For INSIDE it could move the plugs too, and tried `inside`. */
export const FOUND = { inside: 150000, tries: 120000, short: { ...HELD, ...stands({ C1: [16, 13, 0], D1: [25.5, 15, 90], Q1: [22, 16.5, 0], R1: [20.5, 11.5, 90], R2: [20, 14, 180], R3: [28, 13.5, 90], D2: [28, 17, 270] }) } };
export const INSIDE = stands({ C1: [30, 11, 0], D1: [23, 10.5, 90], Q1: [20, 15.5, 270], R1: [15, 24.5, 0], R2: [19, 19, 90], R3: [26, 9, 0], D2: [26, 11, 0], J1: [29.5, 15, 90], J2: [16.5, 11, 270], J3: [14, 19, 180] });

/** A plug with some lines in a row, and a chip below it that has them on one side, in the same order. Not every pin of it is used, as on most chips. `turn` says how far it is turned. */
export const PLUG = { pitch: 2.54, chip: { at: [0, 9], side: 3.6, pitch: 1.5, used: { 3: [0, 3, 4], 4: [0, 1, 4, 5], 5: [0, 1, 2, 4, 5] } } };
export function faced(count, turn) {
  const row = (n, pitch) => (n - (count - 1) / 2) * pitch;
  const { at: [x, y], side, pitch, used } = PLUG.chip;
  const last = used[count].at(-1);
  return Array.from({ length: count }, (_, n) => {
    const [a, b] = turned([side, (used[count][n] - last / 2) * pitch], turn);
    return { net: String(n), from: { at: [row(n, PLUG.pitch), 0] }, to: { at: [x + a, y + b] } };
  });
}
