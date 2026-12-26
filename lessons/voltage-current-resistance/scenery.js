// What stands in the loop on some screens only: the robot on a road at night, and the servo at the end of a long wire.

import { Fade, say, svg, text } from "../drawing/draw.js";
import { place } from "../drawing/parts.js";
import { ROBOT_WHEEL, robot } from "../drawing/robot.js";
import { FULL, LONG_WIRE, SERVO } from "./circuit.js";

/** The robot on a road at night, with a lamp in front. */
export function night() {
  const [one, id] = [robot(), `night-${(nights += 1)}`];
  const [x, y, wide, high, floor] = [196, 190, 344, 306, 430];
  const beam = svg("linearGradient", { id: `${id}-beam` }, [0.95, 0].map((opacity, offset) => svg("stop", { offset, "stop-color": "var(--lit)", "stop-opacity": opacity })));
  const marks = svg("path", { class: "night-marks", d: Array.from({ length: 12 }, (_, n) => `M${n * 60 - 120} ${floor + 34}h30`).join("") });
  const light = svg("g", { class: "beam" }, svg("path", { d: "M104 -70L330 -140V6H128L104 -58Z", fill: `url(#${id}-beam)` }));
  const lamp = svg("path", { class: "head-lamp", d: "M86 -74h12q9 0 9 10t-9 10h-12z" });
  let gone = 0;
  return {
    node: svg("g", { class: "night" }, beam, svg("clipPath", { id: `${id}-window` }, svg("rect", { x, y, width: wide, height: high, rx: 22 })),
      svg("g", { "clip-path": `url(#${id}-window)` }, svg("rect", { class: "night-sky", x, y, width: wide, height: high }), svg("circle", { class: "moon", cx: 480, cy: 246, r: 17 }),
        svg("rect", { class: "night-road", x, y: floor, width: wide, height: high }), marks, place(svg("g", {}, light, one.node, lamp), 312, floor))),
    /** `shine` from 0 to 1 lights the lamp. While `seconds` pass the robot drives, if it can see. */
    update(shine, seconds) {
      const bright = Math.min(1, shine);
      light.style.opacity = bright;
      lamp.classList.toggle("on", bright > 0.05);
      if (bright < 0.2) return;
      gone += seconds * 70;
      one.turn(gone / ROBOT_WHEEL);
      marks.setAttribute("transform", `translate(${-(gone % 60) + x - 100} 0)`);
    },
  };
}

let nights = 0;

/** A servo at the end of two long, thin wires, in which a part of the voltage gets lost. The wires run between the four sides of the loop. */
export function far(words, { left, right, top, bottom }) {
  const waves = 8;
  const step = (right - left) / waves;
  const wave = (way) => `q${(way * step) / 2} 46 ${way * step} 0${`t${way * step} 0`.repeat(waves - 1)}`;
  const [out, back] = [wave(1), wave(-1)];
  const [ends, both] = [[290, 420], SERVO * LONG_WIRE]; // V lost in the two wires together
  const fades = [new Fade([left, top], [right, top]), new Fade([right, bottom], [left, bottom])];
  const horn = svg("path", { class: "horn", d: "M-9 0A9 9 0 0 1 9 0L6 -64A6 6 0 0 1 -6 -64Z" });
  const [lost, gets, middle] = [text(330, 376, "", { class: "volts-lost" }), text(642, 462, "", { class: "servo-gets" }), 330];
  let clock = 0;
  return {
    out, back,
    wires: [`M${left} ${top}${out}V${ends[0]}`, `M${right} ${ends[1]}V${bottom}${back}`].map((d, n) => [fades[n].node, svg("path", { class: "thin", d, stroke: fades[n].paint })]),
    node: svg("g", { class: "servo" },
      svg("path", { class: "points-to", d: `M${middle} 272V${top + 44}M${middle} 448V${bottom - 40}` }),
      text(middle, 316, `${words.wire} ${LONG_WIRE} Ω`), lost, text(middle, 426, words.lost),
      svg("rect", { class: "servo-ear", x: 554, y: 318, width: 176, height: 20, rx: 5 }),
      svg("rect", { class: "servo-body", x: 576, y: 290, width: 132, height: 130, rx: 10 }),
      svg("circle", { class: "servo-hub", cx: 660, cy: 332, r: 20 }), place(horn, 660, 332), text(642, 396, words.servo, { class: "servo-name" }), gets),
    /** `known`: whether the learner has worked out how much is lost. The servo gets the rest. */
    update(known, seconds) {
      fades[0].set(1, 1 - both / 2 / FULL);
      fades[1].set(both / 2 / FULL, 0);
      clock += seconds * 1.3;
      horn.setAttribute("transform", `rotate(${(Math.sin(clock) * 55).toFixed(1)})`);
      say(lost, known ? `${both} V` : "? V");
      say(gets, known ? `${FULL - both} V` : "");
    },
  };
}
