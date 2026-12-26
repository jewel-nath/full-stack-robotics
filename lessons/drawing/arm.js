// A small robot arm from the side, like the SO-101: a base, three parts that turn, and a hand that holds a box.

import { svg } from "./draw.js";

export const CM = 11; // units for one centimetre in the pictures of arms and levers
export const SHOULDER = 128; // units from the table up to the shoulder

const box = (x, y, width, height, rx, name) => svg("rect", { class: name, x, y, width, height, rx });
const disc = (radius) => [svg("circle", { class: "joint", r: radius }), svg("circle", { class: "hub", r: radius * 0.3 })];

/** One part, from its own joint at (0, 0) to the next, which has its motor there. */
const part = (long, high) => svg("g", {},
  box(long - 36, -high * 0.68, 58, high * 1.36, 7, "arm-motor"), box(-high / 2, -high / 2, long + high * 0.2, high, high / 2, "arm-part"),
  svg("path", { class: "arm-band", d: `M${high} 0H${long - 34}` }));

function hand(long) {
  return svg("g", {}, box(-13, -13, 66, 26, 13, "arm-part"), box(40, -20, 54, 40, 7, "arm-motor"),
    svg("path", { class: "finger", d: `M90 4L${long - 28} 17H${long + 17}V25H${long - 32}L90 16Z` }), svg("path", { class: "finger", d: `M90 -4L${long - 28} -17H${long + 17}V-25H${long - 32}L90 -16Z` }));
}

/** The thing that is carried: 34 × 34, round (0, 0). */
export const parcel = () => svg("g", { class: "parcel" }, box(-17, -17, 34, 34, 4, "parcel-box"), svg("path", { class: "parcel-tape", d: "M0 -17V17" }));

/** `longs` are the lengths of its three parts in cm. `pose` sets how each leans, in degrees above the level. The shoulder is at (0, 0). */
export function arm(longs) {
  const [upper, fore, end] = longs.map((long) => long * CM);
  const load = parcel();
  const parts = [part(upper, 32), part(fore, 28), svg("g", {}, hand(end), svg("g", { transform: `translate(${end} 0)` }, load))];
  const joints = [disc(20), disc(15), disc(13)].map((one) => svg("g", {}, one));
  const base = svg("g", { class: "arm-base" },
    svg("path", { class: "arm-part", d: "M-30 18H30L46 94H-46Z" }), svg("path", { class: "arm-band", d: "M-37 70H37" }), box(-70, 92, 140, SHOULDER - 92, 9, "arm-motor"), box(-36, -26, 72, 52, 9, "arm-motor"));
  return {
    node: svg("g", { class: "arm" }, base, parts[2], parts[1], parts[0], joints),
    pose(angles) {
      let [x, y] = [0, 0];
      angles.forEach((angle, n) => {
        parts[n].setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(-angle).toFixed(2)})`);
        joints[n].setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
        x += [upper, fore, end][n] * Math.cos((angle * Math.PI) / 180);
        y -= [upper, fore, end][n] * Math.sin((angle * Math.PI) / 180);
      });
      return [x, y]; // where the box is
    },
    holds: (on) => (load.style.opacity = on ? 1 : 0),
    /** 0 is cool. At 1 the motor of the shoulder has more to hold than it can bear. */
    heat: (part) => joints[0].style.setProperty("--heat", part.toFixed(2)),
  };
}
