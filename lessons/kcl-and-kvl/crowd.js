// A junction from very close by. The wires are packed with charge like tubes full of marbles: when one comes in, one has to go out. When a way is closed,
// more comes than goes for a moment. Then a crowd builds up at the junction and pushes back, until less comes in.

import { arrow } from "../drawing/force.js";
import { order } from "../drawing/fork.js";
import { svg, text, tint } from "../drawing/draw.js";
import { BRANCHES, short } from "./circuit.js";

const [X, Y] = [404, 236]; // the middle of the junction
const [WIDE, BEAD, APART] = [88, 24, 54]; // how thick a wire is, the radius of a bead, and from one to the next
const ENDS = { left: -330, right: 1130, foot: 760 }; // the wires go on beyond the stage
const CUT = [600, 716]; // x where the two ends of the way on the right are when it is cut
const MOST = 2; // so many beads more stand in the crowd when it has built up
const TAKES = 3; // s, until two thirds of them are there. In a real wire less than a ten-millionth of one
const LONG = 5 * APART; // how far back the crowd reaches
const TURNS = order([2, 1]); // of three beads two go down and one goes on to the right: 30 and 15 mA
const EACH = 0.0225; // A: one bead a second

/** How many beads stand between the junction and a place so far from it, when so many more than usual have crowded there. */
const within = (far, crowd) => far / APART + crowd * (far < LONG ? 1 - (1 - far / LONG) ** 2 : 1);
/** The other way round: how far from the junction the bead stands that has so many before it. */
function farOf(before, crowd) {
  let [low, high] = [0, before * APART + 1];
  for (let n = 0; n < 24; n++) {
    const middle = (low + high) / 2;
    if (within(middle, crowd) < before) low = middle;
    else high = middle;
  }
  return low;
}

export class Crowd {
  shut = false;
  passed = 60; // beads that have passed the junction
  crowd = 0;
  went = Array.from({ length: 60 }, (_, n) => TURNS[n % 3]); // which way each of them took: 0 down, 1 to the right

  constructor(words) {
    const tube = (d, volts) => svg("path", { class: "tube", d, style: `stroke:${tint(volts)}` });
    this.side = tube("", 1);
    this.loose = tube(`M${CUT[1]} ${Y}H${ENDS.right}`, 0); // behind the cut nothing lifts it
    this.beads = svg("g", { class: "marbles" });
    this.push = arrow("own");
    this.cut = svg("g", { class: "cut-words" }, words.cut.map((one, n) => text((CUT[0] + CUT[1]) / 2 + 12, Y + 90 + n * 40, one)));
    this.rings = [[130, Y, 0, -78, "middle"], [X, 560, 66, 12, "start"], [548, Y, 0, -78, "middle"]].map(([x, y, dx, dy, anchor]) => {
      const words = text(x + dx, y + dy, "", { class: "amps", "text-anchor": anchor });
      return { words, node: svg("g", { class: "tag" }, svg("circle", { class: "tag-ring", cx: x, cy: y, r: WIDE / 2 + 12 }), words) };
    });
    this.node = svg("svg", { class: "crowd", viewBox: "0 0 800 700", role: "group" }, tube(`M${ENDS.left} ${Y}H${X}V${ENDS.foot}`, 1), this.side, this.loose, this.beads, this.cut, this.rings.map((one) => one.node), this.push.node, (this.pushes = text(X - 58, Y + 134, words.push, { class: "push-words", "text-anchor": "end" })), whole());
    this.circles = [];
  }

  open() {
    Object.assign(this, { shut: false, crowd: 0, passed: 60, went: Array.from({ length: 60 }, (_, n) => TURNS[n % 3]) });
  }

  /** What flows now, in A: in, down, and to the right. */
  get amps() {
    const [down, right] = [BRANCHES[0], this.shut ? 0 : BRANCHES[1]];
    return [down + right + this.grows * EACH, down, right];
  }
  /** How many beads a second come to the crowd, or leave it. */
  get grows() {
    return ((this.shut ? MOST : 0) - this.crowd) / TAKES;
  }

  update(seconds) {
    const [, down, right] = this.amps;
    this.crowd += this.grows * seconds;
    this.passed += ((down + right) / EACH) * seconds;
    while (this.went.length < Math.ceil(this.passed)) this.went.push(this.shut ? 0 : TURNS[this.went.length % 3]);

    const spots = [];
    for (let n = Math.ceil(this.passed); ; n++) { // those that are still to come
      const far = farOf(n - this.passed, this.crowd);
      if (X - far < ENDS.left) break;
      const room = 1 / (1 / APART + (far < LONG ? (this.crowd * 2 * (1 - far / LONG)) / LONG : 0)); // to the next one. Where it is too little they step aside
      spots.push([X - far, Y + ((n % 2 ? 1 : -1) * Math.sqrt(Math.max(0, (2 * BEAD + 2) ** 2 - room ** 2))) / 2]);
    }
    for (const way of [0, 1]) { // in each way all move on when one comes in, and only then
      let far = 0;
      for (let n = Math.ceil(this.passed) - 1; n >= 0 && far < 720; n--) if (this.went[n] === way) {
        far += APART * Math.min(1, this.passed - n);
        spots.push(way ? [X + far, Y] : [X, Y + far]);
      }
    }
    const seen = spots.filter(([x, y]) => y < ENDS.foot && !(this.shut && y === Y && x > CUT[0] + 8 && x < CUT[1] - 8));
    while (this.circles.length < seen.length) this.circles.push(this.beads.appendChild(svg("circle", { r: BEAD })));
    this.circles.forEach((circle, n) => {
      circle.style.display = n < seen.length ? "" : "none";
      if (n < seen.length) circle.setAttribute("transform", `translate(${seen[n][0].toFixed(1)} ${seen[n][1].toFixed(1)})`);
    });
    this.side.setAttribute("d", `M${X} ${Y}H${this.shut ? CUT[0] : ENDS.right}`);
    for (const one of [this.loose, this.cut]) one.classList.toggle("away", !this.shut);
    const pressed = this.shut ? Math.max(0, this.grows / (MOST / TAKES)) * Math.min(1, this.crowd / 0.3) : 0; // it is seen while the crowd builds up
    this.push.set(X - 60, Y + 84, -164 * Math.min(1, pressed * 1.6), 0);
    this.pushes.style.opacity = pressed < 0.1 ? 0 : 1;
    this.amps.forEach((one, n) => (this.rings[n].words.textContent = `${short(Math.round(one * 1000))} mA`));
  }
}

/** Where this is: the whole circuit of the last lesson, small, with a ring round its junction. */
function whole() {
  const wire = (d, volts) => svg("path", { class: "wire", d, style: `stroke:${tint(volts)}` });
  const body = (x) => svg("rect", { class: "stretched-body", x: x - 30, y: 116, width: 60, height: 488, rx: 14 });
  const cell = (n) => svg("rect", { x: 102, y: 126 + n * 122, width: 60, height: 112, rx: 9, fill: tint((3.5 - n) / 4) });
  return svg("g", { class: "whole", transform: "translate(18 396) scale(0.42)" }, svg("rect", { class: "whole-stage", x: 40, y: 0, width: 700, height: 700, rx: 40 }), wire("M132 130V62H612V120M392 62V120", 1), wire("M612 600V648H132V600M392 600V648", 0), [0, 1, 2, 3].map(cell), body(392), body(612), svg("circle", { class: "whole-ring", cx: 392, cy: 62, r: 46 }));
}
