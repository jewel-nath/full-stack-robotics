// Electricity as water, which everybody knows: the same loop with a pump and a tank in the place of the battery, a narrow stretch of pipe in the
// place of the resistor, and a tap in the place of the switch. The tank stands on a house with one floor for each cell, so it is as high as the
// battery is tall. Height has the same colour in both pictures: water that stands high is orange, and what is back at the pump is blue.

import { parcel } from "./arm.js";
import { Fade, Flow, follow, pressable, svg, text, tint } from "./draw.js";
import { Fork } from "./fork.js";
import { table, tag } from "./notes.js";

const [LEFT, RIGHT, GROUND, BOTTOM] = [132, 604, 604, 648]; // the loop, at the places of the electric one
const [FLOOR, MOST] = [122, 4]; // how high one floor is, and how many there may be
const [TAP, RING] = [316, 448]; // x in the upper pipe
const NECK = [520, 598]; // y of the narrow stretch, low enough for a house with one floor
const [WALL, WATER, SLOPE] = [19, 13, 22]; // half as wide as a pipe is outside and inside, and how long it takes to get narrow
const OUTLET = 25; // how far the tank's outlet is above the roof

/** The outline of the narrow stretch: `wide` and `slim` are half of what it measures across, x its middle, and it is narrow from the one y to the other. */
export function neck(wide, slim, x = RIGHT, [from, to] = NECK) {
  const side = (way) => [x + way * wide, x + way * slim];
  const [[left, inLeft], [right, inRight]] = [side(-1), side(1)];
  return `M${left} ${from - SLOPE}C${left} ${from - 8} ${inLeft} ${from - 14} ${inLeft} ${from}V${to}C${inLeft} ${to + 14} ${left} ${to + 8} ${left} ${to + SLOPE}`
    + `H${right}C${right} ${to + 8} ${inRight} ${to + 14} ${inRight} ${to}V${from}C${inRight} ${from - 14} ${right} ${from - 8} ${right} ${from - SLOPE}Z`;
}

/** Half of what is left for the water where it is narrow: less for more ohms, but never less than a bead. */
const slim = (ohms) => Math.max(4.5, Math.min(WATER, 9 - 4.5 * Math.log10(ohms / 100)));

export class Water {
  floors = 0; // of the house now, on its way to as many as there are cells
  gone = 0; // units that the water has moved

  /**
   * `words` names the parts: { tank, pump, narrow, tap, count: ["{n} beads", "each second"] }. The narrow pipe has two lines, its name and what it stands
   * for: ["Narrow pipe", "= resistor"]. `press()` hears the tap.
   */
  constructor(words, press) {
    this.words = words;
    const pipe = (name) => svg("path", { class: name });
    this.climb = new Fade([0, GROUND], [0, GROUND - MOST * FLOOR]);
    this.climb.set(0, 1);
    this.fall = new Fade([0, NECK[0] - SLOPE], [0, NECK[1] + SLOPE]);
    this.walls = Array.from({ length: 3 }, () => pipe("pipe-wall"));
    [this.riser, this.before, this.behind, this.back] = Array.from({ length: 4 }, () => pipe("pipe-water")); // up to the tank, before and behind the tap, and back to the pump
    this.riser.style.stroke = this.climb.paint;
    [this.neckWall, this.neckWater] = [svg("path", { class: "neck-wall" }), svg("path", { fill: this.fall.paint })];
    this.house = house();
    this.tank = tank();
    this.pump = pump();
    this.flow = new Flow();
    this.tap = tap(words.tap, press);
    this.tag = tag();
    this.name = { tank: text(LEFT + 78, 0, words.tank, { "text-anchor": "start" }), tap: text(TAP + 38, 0, words.tap, { "text-anchor": "start" }) };
    this.node = svg("svg", { class: "waterworks", viewBox: "0 0 800 700", role: "group" }, this.climb.node, this.fall.node,
      svg("path", { class: "ground-line", d: `M-900 ${GROUND}H1700` }), this.house.node, this.walls, this.neckWall, this.riser, this.before, this.behind, this.back, this.neckWater,
      this.tank.node, this.flow.node, this.pump.node, svg("g", { class: "with-tap" }, this.tap.node, this.name.tap), svg("g", { class: "with-count" }, this.tag.node),
      this.name.tank, text(LEFT + 54, BOTTOM + 46, words.pump, { "text-anchor": "start" }), words.narrow.map((one, n) => text(RIGHT + 30, 556 + 30 * n, one, { "text-anchor": "start" })));
  }

  /** The picture opens, with a tap or without, and with a box that counts the beads or without. The house stands there at once. */
  begin({ tap = false, count = false } = {}) {
    this.floors = 0;
    this.node.classList.toggle("no-tap", !tap);
    this.node.classList.toggle("no-count", !count);
  }

  lay() {
    const roof = GROUND - this.floors * FLOOR;
    const outlet = (this.outlet = roof - OUTLET);
    const [top, foot] = [NECK[0] - SLOPE, NECK[1] + SLOPE];
    const home = `M${RIGHT} ${foot}V${BOTTOM}H${LEFT}`;
    const set = (one, d) => one.setAttribute("d", d);
    [`M${LEFT} ${BOTTOM}V${roof}`, `M${LEFT + 50} ${outlet}H${RIGHT}V${top}`, home].forEach((d, n) => set(this.walls[n], d));
    set(this.riser, `M${LEFT} ${BOTTOM}V${outlet}`);
    set(this.before, `M${LEFT} ${outlet}H${TAP}`);
    set(this.behind, `M${TAP} ${outlet}H${RIGHT}V${top}`);
    set(this.back, home);
    this.house.grow(this.floors);
    this.tank.node.setAttribute("transform", `translate(${LEFT} ${roof})`);
    this.tap.node.setAttribute("transform", `translate(${TAP} ${outlet})`);
    this.name.tap.setAttribute("y", outlet - 42);
    this.name.tank.setAttribute("y", roof - 62);
    this.tag.put(RING, outlet, RING, outlet + 88, { tall: true, r: 27 });
    this.flow.along(`M${LEFT} ${GROUND}V${outlet}H${RIGHT}V${BOTTOM}H${LEFT}V${GROUND}`);
  }

  /** How many beads have passed the ring. */
  get passed() {
    return this.flow.passed(GROUND - this.outlet + RING - LEFT);
  }

  /**
   * `cells` and `ohms` are those of the electric circuit, and the beads go on by as many `units` as there. `open` says whether the tap is: a closed
   * switch is an open tap. `count` is what the box says.
   */
  update({ cells, ohms, open = true }, units, seconds, count = "") {
    if (this.floors !== cells) {
      this.floors = this.floors ? follow(this.floors, cells, seconds * 6) : cells;
      if (Math.abs(this.floors - cells) < 0.01) this.floors = cells;
      this.lay();
    }
    const full = this.floors / MOST;
    const left = open ? full : 0; // behind a closed tap nothing pushes any more
    this.before.style.stroke = tint(full);
    this.behind.style.stroke = tint(left);
    this.back.style.stroke = tint(0);
    this.fall.set(left, 0);
    this.width = follow(this.width ?? slim(ohms), slim(ohms), seconds * 6);
    this.neckWall.setAttribute("d", neck(WALL, this.width + 6));
    this.neckWater.setAttribute("d", neck(WATER, this.width));
    this.gone += units;
    const tapAt = GROUND - this.outlet + TAP - LEFT;
    this.flow.hole = open ? null : [tapAt - 18, tapAt + 18];
    this.flow.move(units);
    this.pump.turn(this.gone * 1.6);
    this.tank.fill(tint(full), this.gone);
    this.tap.node.setAttribute("aria-checked", Boolean(open));
    this.tag.show(...this.words.count.map((one) => one.replace("{n}", count)));
    this.tag.blink(this.passed);
  }
}

// ---- the same water at work: on its way down it turns a wheel, and the wheel lifts a box ----

const FALL = 672; // x where the water comes down on the wheel
const WHEEL = { at: [612, 520], radius: 70, drum: 16 };
const PULLEY = { at: [500, 402], radius: 14, post: 372 }; // where the rope runs over it, and x of the post that carries it
const LIFT = [578, 456]; // y of the box on the ground, and where it begins anew
const SLOW_WATER = 70; // units a second, as long as it is not more
const SLOW_BOX = 26; // units a second, with the low tank and the little water
const LOW_HOUSE = 2; // floors

export class Mill {
  floors = 0; // of the house now
  gone = 0; // units that the water has moved
  wound = 0; // units of rope that the wheel has wound up

  /** `words` names the parts: { tank, pump, head, rows }. The rows are what the table compares: how high the tank is, how much water comes, how fast the box goes up. */
  constructor(words) {
    this.words = words;
    const pipe = (name) => svg("path", { class: name });
    const [x, y] = PULLEY.at;
    this.climb = new Fade([0, GROUND], [0, GROUND - MOST * FLOOR]);
    this.climb.set(0, 1);
    this.fall = new Fade([0, WHEEL.at[1] - WHEEL.radius], [0, GROUND]);
    this.walls = Array.from({ length: 3 }, () => pipe("pipe-wall"));
    [this.riser, this.high, this.stream, this.back] = Array.from({ length: 4 }, () => pipe("pipe-water")); // up to the tank, over to the wheel, down on it, and back to the pump
    this.riser.style.stroke = this.climb.paint;
    this.stream.style.stroke = this.fall.paint;
    [this.house, this.tank, this.pump, this.flow, this.wheel] = [house(), tank(), pump(), new Flow(), millWheel()];
    this.rope = svg("path", { class: "rope" });
    this.box = svg("g", {}, parcel());
    this.table = table({ x: 292, y: 118, wide: 330, columns: [[0, "start"], [330, "end"]], line: 46, most: 3, head: words.head });
    this.name = text(LEFT + 78, 0, words.tank, { "text-anchor": "start" });
    this.node = svg("svg", { class: "waterworks", viewBox: "0 0 800 700", role: "group" }, this.climb.node, this.fall.node, svg("path", { class: "ground-line", d: `M-900 ${GROUND}H1700` }), this.house.node,
      svg("rect", { class: "wood", x: PULLEY.post, y: y - 24, width: 12, height: GROUND - y + 24 }), svg("rect", { class: "wood", x: PULLEY.post, y: y - 28, width: x + 22 - PULLEY.post, height: 12, rx: 3 }),
      this.walls, this.riser, this.high, this.stream, this.back, this.tank.node, this.wheel.node, this.rope, svg("circle", { class: "pulley", cx: x, cy: y, r: PULLEY.radius }), this.box, this.flow.node, this.pump.node, this.table.node, this.name,
      text(LEFT + 54, BOTTOM + 40, words.pump, { "text-anchor": "start" }));
  }

  open() {
    this.floors = 0;
    this.wound = 0;
  }

  lay() {
    const roof = GROUND - this.floors * FLOOR;
    const outlet = roof - OUTLET;
    const mouth = WHEEL.at[1] - WHEEL.radius; // of the pipe: from here the water falls freely
    const set = (one, d) => one.setAttribute("d", d);
    [`M${LEFT} ${BOTTOM}V${roof}`, `M${LEFT + 50} ${outlet}H${FALL}V${mouth}`, `M${FALL} ${GROUND - 4}V${BOTTOM}H${LEFT}`].forEach((d, n) => set(this.walls[n], d));
    set(this.riser, `M${LEFT} ${BOTTOM}V${outlet}`);
    set(this.high, `M${LEFT} ${outlet}H${FALL}V${mouth}`);
    set(this.stream, `M${FALL} ${mouth}V${GROUND}`);
    set(this.back, `M${FALL} ${GROUND}V${BOTTOM}H${LEFT}`);
    this.house.grow(this.floors);
    this.tank.node.setAttribute("transform", `translate(${LEFT} ${roof})`);
    this.name.setAttribute("y", roof - 62);
    this.flow.along(`M${LEFT} ${GROUND}V${outlet}H${FALL}V${BOTTOM}H${LEFT}V${GROUND}`);
  }

  /** `high` and `more` say how many times as high the tank stands, and how many times as much water comes, as at first. Until it is `told`, the table does not say what both together do. */
  update({ high, more, told = true }, seconds) {
    const floors = LOW_HOUSE * high;
    if (this.floors !== floors) {
      this.floors = this.floors ? follow(this.floors, floors, seconds * 6) : floors;
      if (Math.abs(this.floors - floors) < 0.01) this.floors = floors;
      this.lay();
    }
    const full = this.floors / MOST;
    this.high.style.stroke = tint(full);
    this.back.style.stroke = tint(0);
    this.fall.set(full, 0);
    this.tank.fill(tint(full), this.gone);
    this.gone += SLOW_WATER * more * seconds;
    this.flow.move(SLOW_WATER * more * seconds);
    this.pump.turn(this.gone * 1.6);
    this.wound += SLOW_BOX * high * more * seconds; // the box is the same all the time, so its speed is the power
    this.wheel.turn((this.wound / WHEEL.drum) * (180 / Math.PI));
    const [ground, top] = LIFT;
    const y = ground - (this.wound % (ground - top + 30)); // a little longer than the way, so that it rests for a moment
    this.hang(Math.max(top, y));
    this.table.show([[this.words.rows[0], high], [this.words.rows[1], more], [this.words.rows[2], high * more < 4 ? String(high * more) : told ? `${high} × ${more} = ${high * more}` : "?"]]);
  }

  /** The box at this height, and the rope from it over the pulley to the drum of the wheel. */
  hang(y) {
    const [[x, top], [hub, low]] = [PULLEY.at, WHEEL.at];
    const { radius } = PULLEY;
    this.box.setAttribute("transform", `translate(${x - radius} ${y}) scale(1.5)`);
    this.rope.setAttribute("d", `M${x - radius} ${y - 24}V${top}A${radius} ${radius} 0 0 1 ${x + 10} ${top - 10}L${hub + WHEEL.drum} ${low}`);
  }
}

/** A wooden wheel with paddles, and the drum on which it winds the rope. `turn(degrees)` turns it. */
function millWheel() {
  const { at: [x, y], radius, drum } = WHEEL;
  const round = (count, one) => Array.from({ length: count }, (_, n) => svg("g", { transform: `rotate(${(n * 360) / count})` }, one()));
  const wheel = svg("g", {}, round(8, () => svg("rect", { class: "wood", x: -6, y: -radius, width: 12, height: 28 })), svg("circle", { class: "wood", r: radius - 22 }), svg("circle", { class: "mill-inside", r: radius - 34 }),
    round(4, () => svg("rect", { class: "wood", x: -4, y: 22 - radius, width: 8, height: radius - 22 })), svg("circle", { class: "drum", r: drum }), svg("circle", { class: "drum-mark", cy: 5 - drum, r: 3 }));
  return { node: svg("g", { transform: `translate(${x} ${y})` }, wheel), turn: (degrees) => wheel.setAttribute("transform", `rotate(${(degrees % 360).toFixed(1)})`) };
}

// ---- the same water in two narrow pipes: one after the other, or side by side ----

const TWO = [388, 598]; // x of the two pipes
const HIGH = GROUND - MOST * FLOOR - OUTLET; // y of the pipe that leaves the tank
const BETWEEN = GROUND - (MOST * FLOOR * 2) / 3; // y of the level pipe from the first to the second: a third of the way down
const NARROW = { series: [[150, 226], [360, 512]], parallel: [[300, 376], [262, 414]] }; // y of the narrow stretches. The second one is twice as long
const THIN = 6; // half of what is left for the water there
const [NAMED, LINE] = [426, 36]; // y of the second one's name, and how far each line of `narrow` stands below the one before

export class Pipes {
  /** `words` names the parts: { tank, pump, narrow, both }, as for Water. `both` are the names of the two narrow stretches. */
  constructor(words) {
    const pipe = (name) => svg("path", { class: name });
    const wet = () => ({ fade: new Fade([0, 0], [0, 1]), wall: svg("path", { class: "neck-wall" }), water: svg("path") });
    this.climb = new Fade([0, GROUND], [0, GROUND - MOST * FLOOR]);
    this.climb.set(0, 1);
    this.walls = pipe("pipe-wall");
    [this.riser, this.first, this.link, this.under, this.back] = Array.from({ length: 5 }, () => pipe("pipe-water")); // up to the tank, down to the first narrow stretch, on to the second, below the first where they stand side by side, and back to the pump
    this.riser.style.stroke = this.climb.paint;
    this.first.style.stroke = tint(1);
    this.under.style.stroke = this.back.style.stroke = tint(0);
    this.necks = [wet(), wet()];
    [this.house, this.tank, this.pump, this.flow] = [house(), tank(), pump(), new Fork()];
    this.names = words.both.map((one) => text(0, 0, one, { "text-anchor": "start" }));
    this.gone = 0;
    this.node = svg("svg", { class: "waterworks", viewBox: "0 0 800 700", role: "group" }, this.climb.node, this.necks.map((one) => one.fade.node),
      svg("path", { class: "ground-line", d: `M-900 ${GROUND}H1700` }), this.house.node, this.walls, this.necks.map((one) => one.wall), this.riser, this.first, this.link, this.under, this.back, this.necks.map((one) => one.water),
      svg("g", { transform: `translate(${LEFT} ${GROUND - MOST * FLOOR})` }, this.tank.node), this.flow.node, this.pump.node, this.names,
      text(LEFT + 78, GROUND - MOST * FLOOR - 62, words.tank, { "text-anchor": "start" }), text(LEFT + 54, BOTTOM + 46, words.pump, { "text-anchor": "start" }), words.narrow.map((one, n) => text(TWO[1] + 34, NAMED + LINE * (n + 1), one, { "text-anchor": "start" })));
  }

  /** How the two pipes are joined: "series" or "parallel". */
  open(joined) {
    const row = joined === "series";
    const [a, b] = TWO;
    const [one, two] = NARROW[joined];
    const between = row ? 2 / 3 : 1; // how high the water still stands before the second one: a third of the way down it came in the first
    const set = (path, d) => path.setAttribute("d", d);
    const ends = ([from, to]) => [from - SLOPE, to + SLOPE];
    const link = row ? `M${a} ${ends(one)[1]}V${BETWEEN}H${b}V${ends(two)[0]}` : `M${a} ${HIGH}H${b}V${ends(two)[0]}`;
    const under = row ? "" : `M${a} ${ends(one)[1]}V${BOTTOM}`;
    const back = `M${b} ${ends(two)[1]}V${BOTTOM}H${LEFT}`;
    set(this.riser, `M${LEFT} ${BOTTOM}V${HIGH}`);
    set(this.first, `M${LEFT} ${HIGH}H${a}V${ends(one)[0]}`);
    set(this.link, link);
    set(this.under, under);
    set(this.back, back);
    set(this.walls, `M${LEFT} ${BOTTOM}V${GROUND - MOST * FLOOR}M${LEFT + 50} ${HIGH}H${a}V${ends(one)[0]}${link}${under}${back}`);
    this.link.style.stroke = tint(between);
    this.necks[0].fade.set(1, row ? between : 0);
    this.necks[1].fade.set(between, 0);
    this.necks.forEach(({ fade, wall, water }, n) => {
      const [top, foot] = ends([one, two][n]);
      for (const [name, y] of [["y1", top], ["y2", foot]]) fade.node.setAttribute(name, y);
      set(wall, neck(WALL, THIN + 6, TWO[n], [one, two][n]));
      set(water, neck(WATER, THIN, TWO[n], [one, two][n]));
      water.setAttribute("fill", fade.paint);
      this.names[n].setAttribute("x", TWO[n] + 34);
      this.names[n].setAttribute("y", n ? NAMED : (one[0] + one[1]) / 2 + 10);
    });
    this.house.grow(MOST);
    this.trunk = [[row ? b : a, BOTTOM], [LEFT, BOTTOM], [LEFT, HIGH], [a, HIGH]];
    this.ways = row ? [[[a, HIGH], [a, BETWEEN], [b, BETWEEN], [b, BOTTOM]]] : [[[a, HIGH], [a, BOTTOM]], [[a, HIGH], [b, HIGH], [b, BOTTOM], [a, BOTTOM]]];
  }

  /** `parts` says how the beads divide, as for a Fork, and `count` how many pass the pump now. */
  update(parts, count) {
    this.gone += count * 36;
    this.flow.lay(this.trunk, this.ways, parts);
    this.flow.move(count);
    this.pump.turn(this.gone * 1.6);
    this.tank.fill(tint(1), this.gone);
  }
}

// ---- the pieces ----

/** A house with a window on both sides of the pipe that climbs up its wall. `grow(3)` gives it three floors. */
export function house() {
  const wide = 170;
  const wall = svg("rect", { class: "house-wall", x: LEFT - wide / 2, width: wide });
  const floors = Array.from({ length: MOST }, (_, n) => {
    const y = GROUND - (n + 1) * FLOOR;
    return svg("g", { class: "house-floor" }, svg("path", { class: "house-line", d: `M${LEFT - wide / 2} ${y}h${wide}` }),
      [-66, 28].map((x) => svg("rect", { class: "house-window", x: LEFT + x, y: y + 36, width: 38, height: 48, rx: 3 })));
  });
  const roof = svg("rect", { class: "house-roof", x: LEFT - 95, width: 190, height: 8, rx: 2 });
  return {
    node: svg("g", { class: "house" }, wall, floors, roof),
    grow(count) {
      const top = GROUND - count * FLOOR;
      wall.setAttribute("y", top);
      wall.setAttribute("height", count * FLOOR);
      roof.setAttribute("y", top - 4);
      floors.forEach((one, n) => one.classList.toggle("away", n > count - 0.8));
    },
  };
}

/** The tank on the roof, cut open so that one sees the water in it. It stands on y = 0. */
export function tank() {
  const [wide, high] = [62, 82];
  const water = svg("path", { class: "tank-water" });
  return {
    node: svg("g", { class: "tank" }, svg("rect", { class: "tank-wall", x: -20, y: -high - 13, width: 40, height: 18, rx: 4 }), svg("rect", { class: "tank-wall", x: -wide, y: -high - 4, width: 2 * wide, height: high, rx: 14 }),
      svg("rect", { class: "tank-air", x: 8 - wide, y: 4 - high, width: 2 * wide - 16, height: high - 16, rx: 8 }), water),
    /** Its colour, and how far the water has moved: the waves go with it. */
    fill(colour, gone) {
      const [left, right, top, foot] = [8 - wide, wide - 8, 22 - high, -12];
      const wave = Array.from({ length: 13 }, (_, n) => `L${left + ((right - left) * n) / 12} ${(top + 1.8 * Math.sin(n * 1.05 + gone * 0.045)).toFixed(2)}`).join("");
      water.setAttribute("d", `M${left} ${foot - 8}${wave}V${foot - 8}Q${right} ${foot} ${right - 8} ${foot}H${left + 8}Q${left} ${foot} ${left} ${foot - 8}Z`);
      water.style.fill = colour;
    },
  };
}

/** The pump at the foot of the house. `turn(degrees)` turns its wheel. */
export function pump() {
  const blade = (n) => svg("path", { class: "pump-blade", d: "M0 -7C9 -12 12 -20 8 -27", transform: `rotate(${n * 72})` });
  const wheel = svg("g", {}, Array.from({ length: 5 }, (_, n) => blade(n)), svg("circle", { class: "pump-case", r: 7 }));
  return {
    node: svg("g", { class: "pump", transform: `translate(${LEFT} ${BOTTOM - 4})` }, svg("circle", { class: "pump-case", r: 41 }), svg("circle", { class: "pump-room", r: 31 }), wheel),
    turn: (degrees) => wheel.setAttribute("transform", `rotate(${(degrees % 360).toFixed(1)})`),
  };
}

/** A tap in the upper pipe. Its plate comes down with the handle and stops the water. */
function tap(label, press) {
  const gate = svg("g", { class: "tap-gate" }, svg("rect", { class: "tap-plate", x: -5, y: -36, width: 10, height: 26, rx: 2 }), svg("path", { class: "tap-stem", d: "M0 -36V-62" }), svg("rect", { class: "tap-handle", x: -27, y: -74, width: 54, height: 13, rx: 6 }));
  return {
    node: pressable(svg("g", { class: "tap", role: "switch", "aria-label": label }, svg("rect", { class: "hit", x: -40, y: -84, width: 80, height: 112, rx: 14 }),
      svg("path", { class: "tap-body", d: "M-24 -24H24V-13H-24ZM-24 13H24V24H-24ZM-13 -44H13V-24H-13Z" }), gate), press),
  };
}
