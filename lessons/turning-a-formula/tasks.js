// The pictures of the questions: what somebody answers is put back into the formula, and the picture shows what comes of it.

import { SHOULDER, arm, parcel } from "../drawing/arm.js";
import { sign } from "../drawing/balance.js";
import { follow, say, svg, text } from "../drawing/draw.js";
import { distance } from "../drawing/force.js";
import { clock } from "../drawing/lane.js";
import { BELT, PLATE, SENSOR, sends, short } from "./formula.js";

const picture = (name, ...inside) => svg("svg", { class: name, viewBox: "0 0 800 700", role: "group" }, inside);

/** What the formula says when the answer is put in, and whether that is what it should be: "20 × 30 = 600". */
class Check {
  constructor(y) {
    [this.left, this.right] = [text(396, y, "", { class: "check-side", "text-anchor": "end" }), text(492, y, "", { class: "check-side", "text-anchor": "start" })];
    this.sign = sign(444, y - 15);
    this.node = svg("g", { class: "check" }, this.left, this.right, this.sign.node);
  }

  show(left, right, fits) {
    this.node.style.opacity = left ? 1 : 0;
    say(this.left, left);
    say(this.right, right);
    this.sign.show(fits);
  }
}

/** The wooden plate from above. It is as long as the answer says, and beside it stands the area that comes of it. */
export class Plate {
  static AT = { x: 70, y: 110, cm: 13.4 };
  static MOST = 48; // cm that have room: what is longer runs out of the picture
  now = { long: 0 };

  constructor(words, state) {
    Object.assign(this, { words, state });
    const { x, y, cm } = Plate.AT;
    this.wood = svg("rect", { class: "plate", x, y, height: PLATE.wide * cm });
    this.cells = svg("path", { class: "plate-cells" });
    this.asked = svg("path", { class: "plate-asked", d: `M${x} ${y}h330M${x} ${y + PLATE.wide * cm}h330M${x} ${y}v${PLATE.wide * cm}` });
    this.wide = svg("path", { class: "plate-wide", d: `M${x - 26} ${y}h18M${x - 26} ${y + PLATE.wide * cm}h18M${x - 17} ${y}v${PLATE.wide * cm}` });
    this.name = text(0, 0, words.plate.wide, { class: "plate-word", transform: `translate(${x - 34} ${y + (PLATE.wide * cm) / 2}) rotate(-90)` });
    this.long = distance();
    this.check = new Check(560);
    this.load = Plate.load(words.plate);
    this.node = picture("plate-picture", this.asked, this.wood, this.cells, this.load, this.wide, this.name, this.long.node, this.check.node);
  }

  /** What the plate is for, seen when it is long enough: a battery, a board, and two motors with their wheels. */
  static load({ battery, board, motor, wheel }) {
    const { x, y, cm } = Plate.AT;
    const box = (name, left, top, wide, high, rx = 5) => svg("rect", { class: name, x: x + left * cm, y: y + top * cm, width: wide * cm, height: high * cm, rx });
    const named = (left, top, words, name = "plate-name") => text(x + left * cm, y + top * cm + 8, words, { class: name });
    return svg("g", { class: "plate-load" }, box("plate-battery", 1.6, 5.5, 8.6, 9, 8), named(5.9, 10, battery), box("plate-board", 12, 5.5, 7.6, 9), named(15.8, 10, board), named(25.4, 10, motor, "plate-name dark"),
      [0.6, 13.4].map((top) => [box("steel", 21.5, top + 1.2, 5, 3.6), box("gearbox", 23.8, top === 0.6 ? 0.6 : 15, 4, 4.4), box("plate-wheel", 22.8, top === 0.6 ? -3 : 20.4, 6, 2.6, 8), named(25.8, top === 0.6 ? -1.7 : 21.7, wheel)]));
  }

  open() {
    this.now.long = this.state.typed ?? 0;
  }

  update(seconds) {
    const { state: { typed }, now, words } = this;
    const { x, y, cm } = Plate.AT;
    const seen = typed === null ? 0 : Math.max(0, Math.min(Plate.MOST + 20, typed));
    now.long = follow(now.long, seen, seconds * 5);
    const [wide, high] = [now.long * cm, PLATE.wide * cm];
    this.wood.setAttribute("width", wide.toFixed(1));
    this.wood.style.opacity = this.cells.style.opacity = wide > 3 ? 1 : 0;
    const across = Array.from({ length: Math.floor(now.long + 0.01) }, (_, n) => `M${(x + (n + 1) * cm).toFixed(1)} ${y}v${high}`);
    this.cells.setAttribute("d", [...across, ...Array.from({ length: PLATE.wide - 1 }, (_, n) => `M${x} ${(y + (n + 1) * cm).toFixed(1)}h${wide.toFixed(1)}`)].join(""));
    this.asked.style.opacity = typed === null ? 1 : 0;
    const shown = Math.min(now.long, Plate.MOST);
    this.long.set(x, x + (typed === null ? 330 : shown * cm), y + high + 88, `${words.plate.long}: ${typed === null ? "?" : short(typed)} cm${typed > Plate.MOST ? " →" : ""}`);
    this.load.style.opacity = Math.abs(now.long - PLATE.room / PLATE.wide) < 0.5 ? 1 : 0;
    this.check.show(typed === null ? "" : `${PLATE.wide} × ${short(typed)}`, `${PLATE.room} cm²`, Math.abs(PLATE.wide * (typed ?? 0) - PLATE.room) < 0.01);
  }
}

/** A belt brings a box to the hand of an arm. Beside the real one runs a pale one, at the speed that somebody answered. */
export class Belt {
  static AT = { x: 110, metre: 215, y: 330, floor: 518 }; // where the box begins, on top of the belt, and the floor that all stands on
  static REST = 1.6; // s
  time = 0;

  constructor(words, state) {
    Object.assign(this, { words, state });
    const { x, metre, y, floor } = Belt.AT;
    const end = x + BELT.distance * metre;
    this.arm = arm([13, 11, 9.5]);
    this.boxes = [svg("g", { class: "belt-pale" }, svg("rect", { class: "belt-ghost", x: -27, y: -54, width: 54, height: 54, rx: 5 })), svg("g", {}, svg("g", { transform: "translate(0 -27) scale(1.6)" }, parcel()))];
    const named = (y, box, name) => svg("g", { transform: `translate(330 ${y})` }, box, text(44, 9, name, { class: "belt-name", "text-anchor": "start" }));
    this.names = [named(132, svg("rect", { class: "belt-ghost", x: -21, y: -21, width: 42, height: 42, rx: 5 }), words.belt.yours), named(74, svg("g", { transform: "scale(1.2)" }, parcel()), words.belt.real)];
    this.dots = svg("path", { class: "belt-dots" });
    this.long = distance();
    this.clock = clock({ x: 176, y: 96 });
    this.check = new Check(640);
    this.node = picture("belt-picture", svg("path", { class: "floor", d: `M-900 ${floor}H1700` }), svg("path", { class: "belt-legs", d: `M${x} ${y + 30}V${floor}M${end} ${y + 30}V${floor}` }), svg("g", { transform: `translate(${end + 146} ${floor - SHOULDER})` }, this.arm.node),
      svg("rect", { class: "belt", x: x - 60, y, width: end - x + 120, height: 38, rx: 19 }), this.dots, [x - 41, end + 41].map((at) => svg("circle", { class: "belt-wheel", cx: at, cy: y + 19, r: 11 })),
      this.boxes, this.names, this.long.node, this.clock.node, this.check.node);
    this.arm.pose([104, 172, 268]);
    this.arm.holds(false);
    this.long.set(x, end, y + 86, `d = ${BELT.distance} m`);
  }

  open() {
    this.time = 0;
  }

  update(seconds) {
    const { typed } = this.state;
    const { x, metre, y } = Belt.AT;
    if (typed !== this.was) this.time = 0;
    this.was = typed;
    this.time += seconds;
    if (this.time > BELT.time + Belt.REST) this.time = 0;
    const time = Math.min(BELT.time, this.time);
    const real = (BELT.distance / BELT.time) * time;
    const yours = typed === null ? null : Math.min(BELT.distance + 0.9, Math.max(0, typed) * time);
    this.boxes[1].setAttribute("transform", `translate(${(x + real * metre).toFixed(1)} ${y})`);
    this.boxes[0].setAttribute("transform", `translate(${(x + (yours ?? 0) * metre).toFixed(1)} ${y})`);
    this.boxes[0].style.opacity = yours === null ? 0 : Math.max(0, Math.min(1, (BELT.distance + 0.9 - yours) * 4));
    this.names[0].style.opacity = yours === null ? 0 : 1;
    this.dots.setAttribute("d", Array.from({ length: 14 }, (_, n) => x - 40 + (((n * 40 + real * metre) % 510) + 510) % 510).map((at) => `M${at.toFixed(1)} ${y + 8}h.1`).join(""));
    this.clock.show(time);
    this.check.show(typed === null ? "" : `${BELT.distance} ÷ ${short(typed)}`, `${BELT.time} s`, typed > 0 && Math.abs(BELT.distance / typed - BELT.time) < 0.1);
  }
}

/** The sensor and what the robot reads from it, and a thermometer that stands where the answer says. */
export class Sensor {
  static GLASS = { x: 610, foot: 440, tall: 300, low: -40, high: 140 }; // °C: a little more than the sensor is made for
  now = { celsius: 0 };

  constructor(words, state) {
    Object.assign(this, { words, state });
    const { x, foot, tall } = Sensor.GLASS;
    const top = foot - 34 - tall;
    this.column = svg("rect", { class: "warmth", x: x - 8, width: 16 });
    this.value = text(x, top - 34, "", { class: "sensor-value" });
    const marks = [0, 50, 100].map((celsius) => [svg("path", { class: "sensor-mark", d: `M${x + 22} ${this.at(celsius)}h16` }), text(x + 48, this.at(celsius) + 9, `${celsius}`, { class: "sensor-degree", "text-anchor": "start" })]);
    this.check = new Check(590);
    this.node = picture("sensor-picture",
      svg("path", { class: "sensor-wire", d: "M176 330V390H330M216 330V352H330M256 330V318H330" }),
      svg("g", { transform: "translate(216 150)" }, [-40, 0, 40].map((at) => svg("rect", { class: "steel", x: at - 5, y: 76, width: 10, height: 108 })), svg("path", { class: "sensor-body", d: "M-66 84V-8Q-66 -34 -40 -34H40Q66 -34 66 -8V84Z" }), text(0, 36, words.sensor.name, { class: "sensor-name" })),
      svg("rect", { class: "sensor-case", x: 330, y: 286, width: 190, height: 124, rx: 14 }), svg("rect", { class: "sensor-screen", x: 350, y: 306, width: 150, height: 64, rx: 7 }),
      text(425, 351, `${SENSOR.read}`, { class: "sensor-reading" }), text(425, 446, words.sensor.reads), words.sensor.legs.map((leg, n) => text(216, 494 + n * 38, leg, { class: "sensor-leg" })),
      svg("rect", { class: "glass-tube", x: x - 17, y: top - 14, width: 34, height: foot - top + 14, rx: 17 }), this.column, svg("circle", { class: "glass-tube", cx: x, cy: foot, r: 34 }), svg("circle", { class: "warmth", cx: x, cy: foot, r: 24 }), marks, this.value, this.check.node);
  }

  at(celsius) {
    const { foot, tall, low, high } = Sensor.GLASS;
    return foot - 34 - ((Math.max(low, Math.min(high, celsius)) - low) / (high - low)) * tall;
  }

  open() {
    this.now.celsius = this.state.typed ?? Sensor.GLASS.low;
  }

  update(seconds) {
    const { state: { typed }, now } = this;
    now.celsius = follow(now.celsius, typed ?? Sensor.GLASS.low, seconds * 4);
    const y = this.at(now.celsius);
    this.column.setAttribute("y", y);
    this.column.setAttribute("height", Sensor.GLASS.foot - y);
    say(this.value, typed === null ? "? °C" : `${Number(typed.toPrecision(4))} °C`);
    const number = typed === null ? 0 : sends(typed);
    this.check.show(typed === null ? "" : `${SENSOR.start} + ${SENSOR.each} × ${Number(typed.toPrecision(4))}`, `${SENSOR.read}`, Math.abs(number - SENSOR.read) < 0.001);
  }
}
