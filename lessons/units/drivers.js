// The first question: a motor, and two drivers with a number on each. After the guess both numbers stand on one scale, as bars beside the motor's line.

import { follow, svg, text } from "../drawing/draw.js";
import { waves } from "../drawing/heat.js";
import { gearMotor, place } from "../drawing/parts.js";
import { read } from "../drawing/thousands.js";
import { DRIVERS, MOTOR, enough } from "./units.js";

const [X, AMP] = [292, 372]; // x where the bars begin, and units for 1 A
const BOARDS = [{ y: 96, step: "m" }, { y: 262, step: "" }]; // and the unit that stands on each
const [WIDE, HIGH] = [214, 126];
const TIRES = 1.6; // s until the driver that is too weak gives up
const inAmps = (value) => value / 1e6;

const rect = (name, x, y, width, height, rx = 0) => svg("rect", { class: name, x, y, width, height, rx });

function board({ y, step }, n) {
  const heat = waves({ count: 3 });
  const node = svg("g", { class: "driver", transform: `translate(40 ${y})` },
    rect("driver-plate", 0, 0, WIDE, HIGH, 10), [[13, 13], [WIDE - 13, 13], [13, HIGH - 13], [WIDE - 13, HIGH - 13]].map(([cx, cy]) => svg("circle", { class: "driver-hole", cx, cy, r: 5 })),
    Array.from({ length: 4 }, (_, i) => rect("driver-pin", 129 + i * 14, 12, 6, 46)), rect("driver-chip", 123, 18, 60, 34, 3), text(WIDE / 2, 96, `${read(DRIVERS[n], step)} ${step}A`, { class: "driver-mark" }),
    svg("g", { transform: "translate(153 4)" }, heat.node));
  return { node, heat };
}

export class Drivers {
  now = { bars: 0, speed: 0, hot: 0 };
  angle = 0;

  constructor(words, state) {
    this.state = state;
    this.boards = BOARDS.map(board);
    this.bars = BOARDS.map(({ y }) => svg("path", { class: "amp-bar", d: "", "data-y": y + HIGH / 2 }));
    this.unknown = BOARDS.map(({ y }) => text(X + 190, y + HIGH / 2 + 22, "?", { class: "unknown" }));
    const line = X + inAmps(MOTOR) * AMP;
    this.line = svg("g", {}, svg("path", { class: "need", d: `M${line} 84V416` }), text(782, 450, `${words.motor} ${words.most}`, { class: "need-words", "text-anchor": "end" }));
    this.motor = gearMotor();
    this.wire = svg("path", { class: "driver-wire" });
    this.names = svg("g", {}, text(40, 508, words.motor, { "text-anchor": "start" }), text(40, 550, words.most, { class: "need-words", "text-anchor": "start" }));
    this.node = svg("svg", { class: "drivers-picture", viewBox: "0 0 800 700", role: "group" },
      this.wire, this.boards.map((one) => one.node), this.bars, this.line, this.unknown, place(svg("g", { transform: "scale(0.78)" }, this.motor.node), 330, 488), this.names,
      BOARDS.map(({ y }, n) => text(40, y - 12, [words.first, words.second][n], { class: "driver-name", "text-anchor": "start" })));
  }

  open() {
    this.now = { bars: 0, speed: 0, hot: 0 };
    this.since = 0;
    this.last = null;
  }

  update(seconds) {
    const { state: { pick }, now, bars } = this;
    if (pick !== this.last) Object.assign(this, { last: pick, since: 0 });
    this.since += seconds;
    const joined = pick === null ? null : pick === 1 ? 1 : 0; // of both, the one that is too weak
    const works = joined !== null && enough(DRIVERS[joined]);
    now.bars = follow(now.bars, pick === null ? 0 : 1, seconds * 5);
    now.speed = follow(now.speed, joined === null ? 0 : works || this.since < TIRES ? 5 : 0, seconds * 4); // rad/s, slowed down for the eye
    now.hot = follow(now.hot, joined !== null && !works ? 1 : 0, seconds * 1.5);
    this.angle += now.speed * seconds;
    this.motor.turn(this.angle);
    bars.forEach((one, n) => one.setAttribute("d", now.bars < 0.01 ? "" : `M${X} ${one.dataset.y}h${(inAmps(DRIVERS[n]) * AMP * now.bars).toFixed(1)}`));
    this.unknown.forEach((one) => (one.style.opacity = pick === null ? 1 : 0));
    this.line.style.opacity = now.bars;
    this.boards.forEach(({ node, heat }, n) => {
      const hot = n === joined ? now.hot : 0;
      node.classList.toggle("hot", hot > 0.4);
      node.style.setProperty("--heat", hot.toFixed(2));
      heat.move(hot * 3, seconds);
    });
    const y = joined === null ? 0 : BOARDS[joined].y + HIGH / 2;
    this.wire.setAttribute("d", joined === null ? "" : `M40 ${y}H20V578H332`);
  }
}
