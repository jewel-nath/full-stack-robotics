// The first picture: two robots at night, from the front and without their covers. The same two lights and the same battery, but other wires.

import { follow, pressable, svg, text, tint } from "../drawing/draw.js";
import { Fork } from "../drawing/fork.js";

const [LAMPS, EYE, ENDS, NECK] = [[-74, 74], 232, 16, 282]; // x and y of the two lights, how far the two ends of each are from its middle, and y where they leave it
const CELLS = { x: 96, y: 520, high: 46 }; // the battery: half its width, its middle and its height
const SIDE = 24; // how far the outer wires of the second robot stand aside
const DIM = 0.42; // how bright a light looks that gets half of the volts. Not to scale
const PASS = 14; // units below the middle of a light, where the beads go through it
const [A, B] = LAMPS;
const [FAR, NEAR] = [A - ENDS - SIDE, B + ENDS + SIDE];

/** The wires of both, as corners round the middle of a robot, with the part of the full voltage that each has. The beads take `ways`. The battery's + is on the left, and the light there comes first, as on the breadboard. */
const WIRING = [
  {
    wires: [[1, [-CELLS.x, CELLS.y], [A - ENDS, CELLS.y], [A - ENDS, NECK]], [0.5, [A + ENDS, NECK], [A + ENDS, 350], [B - ENDS, 350], [B - ENDS, NECK]], [0, [B + ENDS, NECK], [B + ENDS, CELLS.y], [CELLS.x, CELLS.y]]],
    trunk: [[B + ENDS, 420], [B + ENDS, CELLS.y], [A - ENDS, CELLS.y], [A - ENDS, 420]],
    ways: [[[A - ENDS, 420], [A - ENDS, EYE + PASS], [A + ENDS, EYE + PASS], [A + ENDS, 350], [B - ENDS, 350], [B - ENDS, EYE + PASS], [B + ENDS, EYE + PASS], [B + ENDS, 420]]],
  },
  {
    wires: [
      [1, [-CELLS.x, CELLS.y], [-CELLS.x, 430], [0, 430], [0, 350], [A + ENDS, 350], [A + ENDS, NECK]], [1, [0, 350], [B - ENDS, 350], [B - ENDS, NECK]],
      [0, [A - ENDS, NECK], [A - ENDS, NECK + 30], [FAR, NECK + 30], [FAR, 566], [NEAR, 566], [NEAR, CELLS.y]], [0, [B + ENDS, NECK], [B + ENDS, NECK + 30], [NEAR, NECK + 30], [NEAR, CELLS.y], [CELLS.x, CELLS.y]],
    ],
    trunk: [[NEAR, CELLS.y], [-CELLS.x, CELLS.y], [-CELLS.x, 430], [0, 430], [0, 350]],
    ways: [
      [[0, 350], [A + ENDS, 350], [A + ENDS, EYE + PASS], [A - ENDS, EYE + PASS], [A - ENDS, NECK + 30], [FAR, NECK + 30], [FAR, 566], [NEAR, 566], [NEAR, CELLS.y]],
      [[0, 350], [B - ENDS, 350], [B - ENDS, EYE + PASS], [B + ENDS, EYE + PASS], [B + ENDS, NECK + 30], [NEAR, NECK + 30], [NEAR, CELLS.y]],
    ],
  },
];

export class Robots {
  whole = [[true, true], [true, true]]; // the two lights of each robot

  constructor(names) {
    this.both = names.map((name, n) => robot(n, name, (light) => (this.whole[n][light] = !this.whole[n][light])));
    this.both.forEach((one, n) => one.node.setAttribute("transform", `translate(${[206, 594][n]} 0)`));
    this.node = svg("svg", { class: "robots", viewBox: "0 0 800 700", role: "group" }, shine(),
      svg("rect", { class: "night-sky", x: 12, y: 12, width: 776, height: 676, rx: 24 }), svg("path", { class: "night-road", d: "M12 612H788V664Q788 688 764 688H36Q12 688 12 664Z" }), this.both.map((one) => one.node));
  }

  /** `broken`: whether the light on the right does not work any more, in both of them. */
  open(broken) {
    this.whole = [[true, !broken], [true, !broken]];
  }

  update(seconds) {
    this.both.forEach((one, n) => one.update(this.whole[n], seconds));
  }
}

const line = (corners) => `M${corners.map((one) => one.join(" ")).join("L")}`;

/** One of the two, round x = 0: 0 has its lights in series, 1 in parallel. `press(n)` hears a light. */
export function robot(kind, name, press) {
  const { wires, trunk, ways } = WIRING[kind];
  const row = ways.length === 1;
  const lines = wires.map(([, ...corners]) => svg("path", { class: "wire", d: line(corners) }));
  const lights = LAMPS.map((at, n) => headlight(at, EYE, () => press(n)));
  const cells = [0, 1, 2, 3].map((n) => svg("rect", { x: -CELLS.x + n * 48, y: CELLS.y - CELLS.high / 2, width: 46, height: CELLS.high, rx: 7, fill: tint((3.5 - n) / 4) }));
  const flow = new Fork();
  const node = svg("g", { class: "front" },
    [-150, 150].map((at) => svg("rect", { class: "front-tyre", x: at - 24, y: 500, width: 48, height: 152, rx: 16 })), lights.map((one) => one.glow),
    svg("rect", { class: "robot-body", x: -138, y: 168, width: 276, height: 440, rx: 34 }), svg("rect", { class: "front-top", x: -52, y: 146, width: 104, height: 24, rx: 8 }), svg("rect", { class: "front-inside", x: -122, y: 296, width: 244, height: 296, rx: 18 }),
    lines, cells, text(-CELLS.x + 27, CELLS.y - 32, "+", { class: "pole" }), text(CELLS.x - 28, CELLS.y - 32, "−", { class: "pole" }), flow.node, lights.map((one) => one.node), text(0, 112, name, { class: "robot-name" }));
  return {
    node,
    /** `whole` says which of its lights work, and `live` whether its battery is in. */
    update(whole, seconds, live = true) {
      const runs = (row ? [whole.every(Boolean)] : whole).map((one) => one && live);
      const between = whole[0] ? 1 : whole[1] ? 0 : null; // where the way is cut, the wire between two lights has the voltage of the side that it is still joined to
      wires.forEach(([part], n) => {
        const volts = row && !runs[0] && n === 1 ? between : part;
        lines[n].style.stroke = live && volts !== null ? tint(volts) : "";
      });
      lights.forEach((light, n) => light.show(whole[n], (row ? runs[0] : runs[n]) ? (row ? DIM : 1) : 0, seconds));
      flow.lay(trunk, ways, runs.map(Number));
      flow.move((row ? 1 : 2 * runs.filter(Boolean).length) * seconds);
    },
  };
}

/** The glow of all lights. A picture with lights needs it once. */
export const shine = () => svg("radialGradient", { id: "headlight" }, [[0.25, 0.95], [0.6, 0.35], [1, 0]].map(([offset, opacity]) => svg("stop", { offset, "stop-color": "var(--lit)", "stop-opacity": opacity })));

/** Glass with so much light behind it: slate when it is off, pale yellow when it is dim, and yellow when it is on. */
const lit = (bright) => `color-mix(in srgb, var(--lit) ${(bright * 100).toFixed(0)}%, color-mix(in srgb, var(--thing) ${(Math.max(0, 1 - bright / DIM) * 58).toFixed(0)}%, var(--paper)))`;

/** A light in front of a robot, round (x, y). Its glow is a node of its own, so that it can lie behind the robot. */
export function headlight(x, y, press, radius = 42) {
  const glow = svg("circle", { cx: x, cy: y, r: radius * 3.2, fill: "url(#headlight)" });
  const glass = svg("circle", { class: "headlight", cx: x, cy: y, r: radius });
  const crack = svg("path", { class: "crack", d: `M${x - 6} ${y - radius + 2}L${x + 8} ${y - 14}L${x - 10} ${y + 4}L${x + 6} ${y + radius - 2}` });
  let bright = null;
  return {
    glow,
    node: pressable(svg("g", { class: "lamp", role: "button" }, glass, crack, svg("circle", { class: "hit", cx: x, cy: y, r: radius + 16 })), press),
    show(whole, much, seconds) {
      bright = follow(bright ?? much, much, seconds * 12);
      glow.style.opacity = bright;
      glass.style.fill = whole ? lit(bright) : "var(--thing)";
      crack.style.opacity = whole ? 0 : 1;
    },
  };
}
