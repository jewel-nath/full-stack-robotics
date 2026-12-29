// The shapes that the pictures of this lesson are made of: the holder and its motor, seen from the front and from the side. Lengths in mm, y upwards, 0 in the middle of the shaft.

import { svg, text } from "../drawing/draw.js";
import { BODY, FLOOR, FOOT, HOLES, LEFT, MOTOR, RIGHT, THICK, TOP, height, holes } from "./holder.js";

/** Where a place in mm lies in a picture: `mm` units for each, 0 at [x, y]. */
export function view(x, y, mm) {
  const [right, up] = [(at) => x + at * mm, (at) => y - at * mm];
  const at = ([a, b]) => `${right(a).toFixed(1)} ${up(b).toFixed(1)}`;
  return {
    x: right, y: up, mm,
    line: (points, close = "") => `M${points.map(at).join("L")}${close}`,
    box: (left, foot, wide, high) => `M${at([left, foot + high])}h${(wide * mm).toFixed(1)}v${(high * mm).toFixed(1)}h${(-wide * mm).toFixed(1)}Z`,
    ring: (a, b, wide) => {
      const r = (wide * mm) / 2;
      return `M${(right(a) - r).toFixed(1)} ${up(b).toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
    },
  };
}

export const path = (kind, d = "") => svg("path", { class: kind, d, "fill-rule": "evenodd" });

/** A name with a thin line to what it means. */
export const named = (words, [x, y], [toX, toY]) => svg("g", { class: "part-name" }, svg("path", { d: `M${x} ${y + 10}L${toX} ${toY}` }), text(x, y, words, { class: "beside-word" }));

/** The plate from the front with its holes. `wider` mm come on at the left, and `aside` says how far its holes have gone to the left with them. */
export const plate = (on, { wider = 0, aside = 0, up = height(THICK), all = holes() } = {}) => on.box(LEFT - wider, -up, RIGHT - LEFT + wider, TOP + up) + all.map(({ x, y, wide }) => on.ring(x - aside, y, wide)).join("");

/** The motor from the front: the side with its shaft. */
export function motor(on) {
  const { front, box, long } = BODY;
  const { wide, gap, back, hole, bump, bumpBack, shaft } = MOTOR;
  return svg("g", {},
    path("plastic", on.box(-long - 3, -6, 5, 12)), path("steel", on.box(-long, -10.2, long - box + front + 2, 20.4)),
    path("gearbox", `M${on.x(front - box)} ${on.y(wide / 2)}H${on.x(front - 4)}q${4 * on.mm} 0 ${4 * on.mm} ${4 * on.mm}V${on.y(-wide / 2 + 4)}q0 ${4 * on.mm} ${-4 * on.mm} ${4 * on.mm}H${on.x(front - box)}Z`),
    path("gearbox", `${on.box(front, -2.5, 4.8, 5)}${on.ring(14, 0, hole)}`),
    path("motor-hole", on.ring(-back, gap / 2, hole) + on.ring(-back, -gap / 2, hole)), path("plastic", on.ring(-bumpBack, 0, bump) + on.ring(0, 0, shaft)), path("motor-hole", on.ring(0, 0, 1.9)));
}

/** The motor from its side: the box in which its gears are, with the shaft through it. */
export const motorSide = (on) => svg("g", {}, path("plastic", on.box(-MOTOR.deep - MOTOR.out, -MOTOR.shaft / 2, MOTOR.deep + 2 * MOTOR.out, MOTOR.shaft)), path("plastic", on.box(0, -MOTOR.bump / 2, 1.9, MOTOR.bump)), path("gearbox", on.box(-MOTOR.deep, -MOTOR.wide / 2, MOTOR.deep, MOTOR.wide)));

/** An outline with one corner made round. The corner counts from 1, as in the list. */
export function rounded(on, corners, number, round) {
  const all = corners.map(([a, b]) => [on.x(a), on.y(b)]);
  const [before, here, after] = [-1, 0, 1].map((by) => all[(number - 1 + by + all.length) % all.length]);
  const towards = ([x, y]) => {
    const long = Math.hypot(x - here[0], y - here[1]);
    return [(x - here[0]) / long, (y - here[1]) / long];
  };
  const [one, other] = [towards(before), towards(after)];
  const half = Math.acos(one[0] * other[0] + one[1] * other[1]) / 2;
  const r = round * on.mm;
  const [from, to] = [one, other].map(([x, y]) => [here[0] + (x * r) / Math.tan(half), here[1] + (y * r) / Math.tan(half)]);
  const turn = one[0] * other[1] - one[1] * other[0] < 0 ? 1 : 0;
  const write = ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  return `M${all.map((point, n) => (n === number - 1 ? `${write(from)}A${r} ${r} 0 0 ${turn} ${write(to)}` : write(point))).join("L")}Z`;
}

/** The foot from above: x to the right, and up what lies further under the motor. */
export const footAbove = (on) => on.box(LEFT, 0, RIGHT - LEFT, FOOT) + FLOOR.x.map((x) => on.ring(x, -FLOOR.z, HOLES.screw)).join("");
