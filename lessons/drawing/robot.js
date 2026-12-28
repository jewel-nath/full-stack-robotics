// The robot of all lessons, and its wheel. Real wheels turn too fast for the eye, so both turn at a fifth of their speed.

import { svg } from "./draw.js";
import { centre } from "./force.js";

export const SLOW = 0.2;
export const ROBOT_WHEEL = 30; // units: the radius of the robot's wheels

const around = (radius, degrees) => [radius * Math.sin((degrees * Math.PI) / 180), -radius * Math.cos((degrees * Math.PI) / 180)].map((n) => n.toFixed(2)).join(" ");

/** The yellow wheel of a robot kit, seen from the side. `turn(radians)` rolls it. */
export function wheel(radius) {
  const hole = (n) => {
    const [at, inner, outer] = [n * 72, radius * 0.29, radius * 0.57];
    return svg("path", {
      class: "wheel-hole",
      "stroke-width": radius * 0.07,
      d: `M${around(inner, at - 17)}L${around(outer, at - 21)}A${outer} ${outer} 0 0 1 ${around(outer, at + 21)}L${around(inner, at + 17)}Z`,
    });
  };
  const tread = (n) => svg("rect", { class: "tyre", x: -radius * 0.085, y: -radius * 1.045, width: radius * 0.17, height: radius * 0.14, transform: `rotate(${n * 18})` });
  const turning = svg("g", {},
    Array.from({ length: 20 }, (_, n) => tread(n)),
    svg("circle", { class: "tyre", r: radius * 0.97 }),
    svg("circle", { class: "rim", r: radius * 0.7 }),
    Array.from({ length: 5 }, (_, n) => hole(n)),
    svg("circle", { class: "wheel-mark", cy: -radius * 0.835, r: radius * 0.06 }),
    svg("circle", { class: "hub", r: radius * 0.16 }));
  return { node: svg("g", { class: "wheel" }, turning), turn: (angle) => turning.setAttribute("transform", `rotate(${((angle * 180) / Math.PI) % 360})`) };
}

/** What holds a wheel still: a curved shoe that lies on it, from above. It is seen inside something of the class "held". */
export function shoe(radius) {
  const neck = (radius + 28) * Math.sin((5 * Math.PI) / 180);
  return svg("path", { class: "shoe", d: `M${around(radius, -23)}A${radius} ${radius} 0 0 1 ${around(radius, 23)}L${around(radius + 20, 21)}L${around(radius + 28, 5)}V${-radius - 52}H${-neck}L${around(radius + 28, -5)}L${around(radius + 20, -21)}Z` });
}

/** The same robot from above, driving upwards. Its nose is at (0, 0), and it is 66 units long. */
export const fromAbove = () => svg("g", { class: "robot-above" },
  [-36, 24].flatMap((x) => [9, 40].map((y) => svg("rect", { class: "above-wheel", x, y, width: 12, height: 19, rx: 4 }))),
  svg("rect", { class: "robot-body", x: -26, y: 0, width: 52, height: 66, rx: 12 }), svg("path", { class: "robot-band", d: "M-26 25H26" }), svg("rect", { class: "robot-top", x: -14, y: 35, width: 28, height: 21, rx: 4 }),
  [-12, 12].map((x) => [svg("circle", { class: "robot-eye", cx: x, cy: 10, r: 7 }), svg("circle", { class: "robot-pupil", cx: x, cy: 7.5, r: 3 })]));

/** The robot from the side, facing right. It stands on y = 0 and is about 180 units long. */
export function robot() {
  const wheels = [-54, 50].map((x) => {
    const one = wheel(ROBOT_WHEEL);
    one.node.setAttribute("transform", `translate(${x} ${-ROBOT_WHEEL})`);
    return one;
  });
  const node = svg("g", { class: "robot" },
    svg("path", { class: "robot-body", d: "M-84 -54V-92Q-84 -106 -70 -106H12Q22 -106 28 -98L36 -88H76Q92 -88 92 -72V-54Q92 -44 82 -44H-74Q-84 -44 -84 -54Z" }),
    svg("path", { class: "robot-band", d: "M-84 -70H92" }),
    svg("rect", { class: "robot-top", x: -62, y: -120, width: 52, height: 15, rx: 4 }),
    svg("circle", { class: "robot-eye", cx: 66, cy: -66, r: 11 }),
    svg("circle", { class: "robot-pupil", cx: 70, cy: -66, r: 5 }),
    wheels.map((one) => one.node));
  return { node, turn: (angle) => wheels.forEach((one) => one.turn(angle)) };
}

/** A flat robot whose heavy battery can be moved: its rear wheels stand at x = `rear`, its front ones `wide` further, on y = `floor`. `battery(x)` puts it there, `top` is the y on which it lies. */
export function flatbed({ rear, wide, floor }) {
  const R = 40;
  const top = floor - R - 34;
  const wheels = [rear, rear + wide].map((x) => ({ x, own: wheel(R) }));
  const battery = svg("g", {}, svg("rect", { class: "holder", x: -56, y: -66, width: 112, height: 66, rx: 8 }), svg("rect", { class: "copper", x: 56, y: -48, width: 10, height: 30, rx: 2 }), svg("g", { transform: "translate(0 -33)" }, centre()));
  return {
    top,
    node: svg("g", {}, svg("rect", { class: "robot-body", x: rear - 66, y: top, width: wide + 132, height: 26, rx: 8 }), wheels.map(({ x, own }) => svg("g", { transform: `translate(${x} ${floor - R})` }, own.node)), battery),
    battery: (x) => battery.setAttribute("transform", `translate(${x} ${top})`),
    turn: (angles) => wheels.forEach(({ own }, n) => own.turn(angles[n])),
  };
}

/** A small drone from the side, round the place where its rope is tied. */
export const drone = () => svg("g", { class: "drone" }, [-62, 62].map((x) => [svg("rect", { class: "arm-motor", x: x - 9, y: -52, width: 18, height: 24, rx: 4 }), svg("ellipse", { class: "rotor-disc", cx: x, cy: -56, rx: 46, ry: 6 })]),
  svg("path", { class: "drone-arm", d: "M-62 -30L-20 -22H20L62 -30" }), svg("rect", { class: "robot-body", x: -36, y: -40, width: 72, height: 34, rx: 13 }), svg("circle", { class: "robot-eye", cx: 20, cy: -25, r: 8 }), svg("circle", { class: "robot-pupil", cx: 23, cy: -25, r: 3.5 }));
