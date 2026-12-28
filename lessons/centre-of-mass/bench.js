// Build: a robot cut out of cardboard hangs from a pin, first by one hole and then by the other. Where the two lines cross is its centre of mass, and a coin moves it.

import { force } from "../drawing/cut.js";
import { svg, text } from "../drawing/draw.js";
import { centre } from "../drawing/force.js";
import { finger } from "../drawing/hand.js";
import { plumb } from "./tower.js";
import { COIN, HOLES, SHAPE } from "./card.js";
import { middleOf } from "./mass.js";

const [PIN_X, PIN_Y] = [400, 150];
const SIZE = 1.35;
const OLD = middleOf(SHAPE);
const NEW = OLD.map((one, n) => one + (COIN.at[n] - one) * COIN.share);
const LINE = 330; // units that a pencil line is long
const outline = `M${SHAPE.map((one) => one.join(" ")).join("L")}Z`;

/** The card with all that may be drawn on it. */
function card() {
  const lines = [0, 1, 2, 3].map(() => svg("path", { class: "pencil-line" }));
  const coin = svg("g", { transform: `translate(${COIN.at.join(" ")})` }, svg("circle", { class: "coin", r: 15 }), svg("rect", { class: "strap", x: -22, y: -6, width: 44, height: 12 }));
  const marks = [OLD, NEW].map(([x, y]) => svg("g", { transform: `translate(${x} ${y})` }, centre()));
  const clip = `card-${(card.made = (card.made ?? 0) + 1)}`;
  const node = svg("g", {}, svg("clipPath", { id: clip }, svg("path", { d: outline })), svg("path", { class: "card-body", d: outline }), HOLES.map(([cx, cy]) => svg("circle", { class: "card-hole", cx, cy, r: 5 })), svg("g", { "clip-path": `url(#${clip})` }, lines), coin, marks);
  const through = (line, hole, to) => {
    const [dx, dy] = [to[0] - hole[0], to[1] - hole[1]];
    const long = Math.hypot(dx, dy);
    line.setAttribute("d", `M${hole.join(" ")}l${(dx / long) * LINE} ${(dy / long) * LINE}`);
  };
  lines.forEach((line, n) => through(line, HOLES[n % 2], n < 2 ? OLD : NEW));
  return {
    node,
    show({ drawn = 0, again = 0, coined = false, old = false, fresh = false }) {
      lines.forEach((line, n) => (line.style.opacity = n < 2 ? (n < drawn ? (coined ? 0.35 : 1) : 0) : n - 2 < again ? 1 : 0));
      coin.style.opacity = coined ? 1 : 0;
      marks[0].style.opacity = old ? (fresh ? 0.35 : 1) : 0;
      marks[1].style.opacity = fresh ? 1 : 0;
    },
  };
}

/** How far the card has to turn so that `middle` hangs right under this hole. */
const hangs = (hole, middle) => (Math.atan2(middle[0] - hole[0], middle[1] - hole[1]) * 180) / Math.PI;

export class Bench {
  now = {};

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    this.kit = this.things(words.kit);
    this.card = card();
    this.string = plumb();
    this.finger = finger();
    this.pin = svg("g", {}, svg("rect", { class: "wood", x: PIN_X - 190, y: PIN_Y - 96, width: 380, height: 78, rx: 6 }), svg("circle", { class: "pin-head", cx: PIN_X, cy: PIN_Y, r: 9 }));
    this.arrow = force("load");
    this.scene = svg("g", {}, this.finger, (this.own = svg("g", {}, this.card.node)), this.string.node, this.pin, this.arrow.node);
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.kit, this.scene);
  }

  things(names) {
    const small = card();
    small.show({});
    const string = plumb();
    string.set(0, -52, 44);
    const drawings = {
      card: svg("g", { transform: "scale(0.5)" }, small.node), string: string.node,
      pin: svg("g", {}, svg("path", { class: "needle", d: "M-52 26L38 -20" }), svg("circle", { class: "pin-head", cx: 44, cy: -23, r: 11 })),
      box: svg("g", {}, svg("rect", { class: "wood", x: -76, y: -38, width: 152, height: 84, rx: 4 }), svg("path", { class: "wood-lines", d: "M-76 -8H76" })),
      ruler: svg("g", { transform: "rotate(-8)" }, svg("rect", { class: "ruler-body", x: -88, y: -14, width: 176, height: 34, rx: 3 }), svg("path", { class: "ruler-marks", d: Array.from({ length: 16 }, (_, n) => `M${-78 + n * 10.4} -14v${n % 5 ? 9 : 16}`).join("") })),
      coin: svg("g", {}, svg("circle", { class: "coin", cx: -30, r: 27 }), svg("path", { class: "strap", d: "M18 -16H76L70 -8L76 0L70 8L76 16H18Z" })),
    };
    return svg("g", {}, Object.entries(names).map(([name, [what, job]], n) => svg("g", { transform: `translate(${n % 2 ? 590 : 210} ${100 + Math.floor(n / 2) * 222})` }, drawings[name], text(0, 92, what, { class: "kit-name" }), text(0, 124, job, { class: "kit-job" }))));
  }

  open(index) {
    this.index = index;
    this.kit.style.display = index ? "none" : "";
    this.scene.style.display = index ? "" : "none";
    this.arrow.none();
    Object.assign(this.now, { turn: hangs(HOLES[0], OLD) + 40, speed: 0, hole: 0, away: 0 });
  }

  update(ticks, seconds) {
    if (!this.index) return;
    if (this.index === 1) this.hang(seconds, { hangs: ticks.has(0), second: ticks.has(2), drawn: ticks.has(2) ? (ticks.has(3) ? 2 : 1) : ticks.has(1) ? 1 : 0, rests: ticks.has(3) });
    else if (this.index === 2) this.hang(seconds, { hangs: true, drawn: 2, old: true, coined: true, fresh: this.state.tried, moves: this.state.tried });
    else this.hang(seconds, { hangs: true, drawn: 2, old: true, coined: ticks.has(0), moves: ticks.has(0), second: ticks.has(1), again: ticks.has(1) ? 2 : 0, fresh: ticks.has(1) });
  }

  /** The card swings until its centre of mass is below the pin. Or it lies on a finger. */
  hang(seconds, { hangs: on, second = false, drawn = 0, again = 0, coined = false, old = false, fresh = false, moves = false, rests = false }) {
    const { now } = this;
    const hole = HOLES[second ? 1 : 0];
    const goal = hangs(hole, moves ? NEW : OLD);
    if (now.hole !== second) Object.assign(now, { hole: second, turn: goal + 36, speed: 0 });
    now.speed += ((goal - now.turn) * 26 - now.speed * 2.4) * seconds;
    now.turn += now.speed * seconds;
    this.card.show({ drawn, again, coined, old: old || rests, fresh });
    this.finger.style.opacity = rests ? 1 : 0;
    this.pin.style.opacity = this.string.node.style.opacity = rests || !on ? 0 : 1;
    if (!on) this.own.setAttribute("transform", `translate(${PIN_X} 360) scale(${SIZE})`);
    else if (rests) { // seen from above it would hide the finger, so it lies a little to the front
      this.own.setAttribute("transform", `translate(${PIN_X - OLD[0] * SIZE} ${340 - OLD[1] * SIZE}) scale(${SIZE})`);
      this.finger.setAttribute("transform", `translate(${PIN_X} 340)`);
    } else {
      this.own.setAttribute("transform", `translate(${PIN_X} ${PIN_Y}) rotate(${now.turn.toFixed(2)}) scale(${SIZE}) translate(${-hole[0]} ${-hole[1]})`);
      this.string.set(PIN_X, PIN_Y, 620);
    }
  }
}
