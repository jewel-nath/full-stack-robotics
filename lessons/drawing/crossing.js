// Wires that meet at one junction, each with the thing at its other end, a ring that says how much flows there, and an arrow that says which way. The wire
// that nobody has measured gets what the others leave: as much flows out of a junction as flows in.

import { follow, put, svg, text, tint } from "./draw.js";
import { arrow } from "./force.js";
import { Net } from "./net.js";
import { place } from "./parts.js";
import { wheel } from "./robot.js";

const [X, Y] = [400, 350]; // the junction
const SIDES = { // of it: which way a wire leads, how long it is, and where its thing, its ring, its arrow and its words are, measured from the junction
  left: { way: [-1, 0], long: 230, ring: [-122, 0], words: [-122, -42, "middle"], arrow: [-122, 46] },
  up: { way: [0, -1], long: 190, ring: [0, -112], words: [34, -100, "start"], arrow: [-46, -112] },
  right: { way: [1, 0], long: 230, ring: [130, 0], words: [134, -42, "middle"], arrow: [130, 46] },
  down: { way: [0, 1], long: 180, ring: [0, 106], words: [34, 118, "start"], arrow: [-46, 106] },
};
const LONG = 28; // units of an arrow for 1 A, on top of the shortest that one can see
const box = (x, y, width, height, rx, name) => svg("rect", { class: name, x, y, width, height, rx });

/** The things, each drawn round the end of its wire, which comes from the junction. `run(amps, seconds)` lets them work. More than 0 A flow into the thing. */
const THINGS = {
  charger: () => ({ node: svg("g", {}, box(-128, -56, 128, 112, 14, "crossing-box"), svg("path", { class: "crossing-line", d: "M-74 -30L-90 6H-70L-80 32L-48 -8H-68L-56 -30Z" }), svg("path", { class: "crossing-cable", d: "M-128 0H-190" })) }),
  panel() {
    const cells = svg("path", { class: "panel-lines", d: "M-128 -28H0M-128 0H0M-128 28H0M-96 -56V56M-64 -56V56M-32 -56V56" });
    const rays = Array.from({ length: 8 }, (_, n) => `M${34 * Math.cos((n * Math.PI) / 4)} ${34 * Math.sin((n * Math.PI) / 4)}L${46 * Math.cos((n * Math.PI) / 4)} ${46 * Math.sin((n * Math.PI) / 4)}`).join("");
    return { node: svg("g", {}, svg("g", { class: "sun", transform: "translate(-96 -122)" }, svg("circle", { r: 24 }), svg("path", { d: rays })), box(-128, -56, 128, 112, 6, "crossing-box"), cells) };
  },
  computer: () => ({ node: svg("g", {}, box(-66, -104, 132, 104, 12, "crossing-box"), box(-28, -80, 56, 56, 6, "crossing-chip"), svg("path", { class: "chip-legs", d: "M-16 -80v-10M0 -80v-10M16 -80v-10M-16 -24v10M0 -24v10M16 -24v10M-28 -68h-10M-28 -52h-10M-28 -36h-10M28 -68h10M28 -52h10M28 -36h10" })) }),
  motor() {
    const one = wheel(62);
    let angle = 0;
    return { node: place(one.node, 62, 0), run: (amps, seconds) => one.turn((angle += amps * seconds * 2.2)) };
  },
  /** Its level rises while current flows in and sinks while it flows out, though much faster than a real one. */
  battery() {
    const level = box(-40, 0, 80, 0, 5, "battery-level");
    let full = 0.5;
    return {
      node: svg("g", {}, box(-17, 0, 34, 14, 4, "crossing-box"), box(-52, 10, 104, 128, 14, "battery-case"), level),
      run(amps, seconds) {
        full = Math.max(0.12, Math.min(0.9, full + amps * seconds * 0.03));
        for (const [name, value] of Object.entries({ y: 22 + 104 * (1 - full), height: 104 * full })) level.setAttribute(name, value);
      },
    };
  },
};

/**
 * `all` is { left: { thing: "charger", name: "Charger" }, … } for left, up, right and down. `asked` names the side that nobody has measured.
 * `show({ left: 2, … })` says how much each brings to the junction, in A, less than 0 for what it takes away. `known` is whether the asked one may be read too.
 */
export class Crossing {
  now = {};

  constructor(all, asked, volts = 1) {
    Object.assign(this, { all, asked });
    this.net = new Net(Object.fromEntries(Object.keys(all).map((side) => {
      const { way: [dx, dy], long } = SIDES[side];
      return [side, { from: side, to: "junction", way: [[X + dx * long, Y + dy * long], [X, Y]] }];
    })), { beads: 2 });
    this.sides = Object.entries(all).map(([side, { thing, name }]) => {
      const { way: [dx, dy], long, ring: [rx, ry], words: [wx, wy, anchor] } = SIDES[side];
      const one = THINGS[thing]();
      const [amps, points] = [text(X + wx, Y + wy, "", { class: "amps", "text-anchor": anchor }), arrow("own")];
      return {
        side, one, amps, points, wire: svg("path", { class: "wire", d: `M${X} ${Y}l${dx * long} ${dy * long}`, style: `stroke:${tint(volts)}` }), ring: svg("circle", { class: "tag-ring", cx: X + rx, cy: Y + ry, r: 18 }),
        body: place(one.node, X + dx * long, Y + dy * long), name: nameOf(side, thing, name),
      };
    });
    this.node = svg("svg", { class: "crossing", viewBox: "0 0 800 700", role: "group" }, this.sides.map((one) => one.wire), svg("circle", { class: "junction-dot", cx: X, cy: Y, r: 15 }), this.sides.map((one) => one.body), this.net.node, this.sides.map(({ ring, amps, points, name }) => [ring, points.node, amps, name]));
  }

  show(brings, known = true) {
    Object.assign(this, { brings, known });
  }

  update(seconds) {
    const { brings, known, net, asked } = this;
    net.set(brings);
    net.hide(known ? [] : [asked]);
    net.move(seconds);
    for (const { side, one, amps, points } of this.sides) {
      const [much, seen] = [brings[side], known || side !== asked];
      this.now[side] = follow(this.now[side] ?? much, much, seconds * 7);
      const { way: [dx, dy], arrow: [ax, ay] } = SIDES[side];
      const long = seen ? -Math.sign(this.now[side]) * (Math.abs(this.now[side]) > 0.04 ? 34 + LONG * Math.abs(this.now[side]) : 0) : 0; // away from the junction is more than 0
      points.set(X + ax - (dx * long) / 2, Y + ay - (dy * long) / 2, dx * long, dy * long);
      put(amps, Number(amps.getAttribute("x")), Number(amps.getAttribute("y")), seen ? `${Math.round(Math.abs(much) * 10) / 10} A` : "? A", amps.getAttribute("text-anchor"));
      one.run?.(-much, known || side !== asked ? seconds : 0);
    }
  }
}

/** The name of a thing, where it has room beside it. */
function nameOf(side, thing, name) {
  const [x, y, anchor] = { left: [X - 294, Y + 94, "middle"], right: [X + 292, Y + 106, "middle"], up: [X + 82, Y - 232, "start"], down: [X + 68, Y + 262, "start"] }[side];
  return text(x, y, name, { "text-anchor": anchor, class: `name-of-${thing}` });
}
