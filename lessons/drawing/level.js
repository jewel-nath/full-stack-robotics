// The middle wire as water: from a tank on a house a pipe comes down through a narrow stretch, and beside it stands a glass tube, open above. The water in the
// tube shows how high it stands there: as high as in the tank as long as nothing flows, and lower when it runs off below, through a second narrow stretch or a tap.

import { Fade, follow, svg, text, tint } from "./draw.js";
import { Stream } from "./middle.js";
import { house, neck, pump, tank } from "./water.js";

const [LEFT, GROUND, BOTTOM] = [132, 604, 648]; // the house and the pump, as in the other pictures of water
const [FLOORS, FLOOR, OUTLET] = [4, 122, 25];
const ROOF = GROUND - FLOORS * FLOOR;
const PIPE = ROOF - OUTLET; // y of the pipe that leaves the tank
const FULL = ROOF - 62; // y of the water in the tank
const [DOWN, TUBE, TAP] = [372, 520, 664]; // x of the pipe that comes down, of the glass tube, and of the tap beside it
const JOINT = 432; // y where they meet
const NECKS = [[190, 318], [496, 584]]; // y of the two narrow stretches
const SLOPE = 22; // of a narrow stretch, above and below it, as in water.js
const [WALL, WATER] = [19, 13];
const THIN = 6;
const VALVE = 536; // y of the tap
const EMPTY = (GROUND - JOINT + 4) / (GROUND - FULL); // the lowest that the water in the tube can stand

export class Level {
  now = null; // the part of the full height that the water in the tube has, on its way

  /** `words` names the parts: { tank, pump, narrow: ["the upper one", "the lower one"], tube: ["without a tap", "with one"], tap }. All but the first two may have several lines, such as "Tap\n= load". */
  constructor(words) {
    const pipe = (name) => svg("path", { class: name });
    this.climb = new Fade([0, GROUND], [0, ROOF]);
    this.climb.set(0, 1);
    this.necks = NECKS.map(([from, to]) => ({ fade: new Fade([0, from - SLOPE], [0, to + SLOPE]), wall: svg("path", { class: "neck-wall", d: neck(WALL, THIN + 6, DOWN, [from, to]) }), water: svg("path", { d: neck(WATER, THIN, DOWN, [from, to]) }) }));
    for (const { fade, water } of this.necks) water.setAttribute("fill", fade.paint);
    Object.assign(this, { walls: pipe("pipe-wall"), riser: pipe("pipe-water"), first: pipe("pipe-water"), joint: pipe("pipe-water"), below: pipe("pipe-water"), aside: pipe("pipe-water"), home: pipe("pipe-water") });
    this.house = house();
    this.house.grow(FLOORS);
    [this.tank, this.pump] = [tank(), pump()];
    this.glass = svg("path", { class: "glass-pipe", d: `M${TUBE - 21} 26V${JOINT}M${TUBE + 21} 26V${JOINT}` });
    this.stands = svg("rect", { class: "tube-water", x: TUBE - 17, width: 34 });
    this.mark = svg("path", { class: "plumb" });
    this.tap = svg("g", { class: "tap", transform: `translate(${TAP} ${VALVE}) rotate(90)` }, svg("path", { class: "tap-body", d: "M-24 -24H24V-13H-24ZM-24 13H24V24H-24ZM-13 -44H13V-24H-13Z" }), svg("g", { class: "tap-gate" }, svg("rect", { class: "tap-plate", x: -5, y: -36, width: 10, height: 26, rx: 2 }), svg("path", { class: "tap-stem", d: "M0 -36V-62" }), svg("rect", { class: "tap-handle", x: -27, y: -74, width: 54, height: 13, rx: 6 })));
    this.beads = { high: new Stream(), lower: new Stream(), tap: new Stream(), low: new Stream() };
    const say = (x, y, words, anchor = "start") => text(x, y, words, { "text-anchor": anchor });
    const lines = (x, y, words) => words.split("\n").map((one, n, all) => say(x, y + 10 + (n - (all.length - 1) / 2) * 34, one, "end")); // to the left of something, round y
    const [upper, lower] = NECKS.map(([from, to], n) => lines(DOWN - 34, (from + to) / 2, words.narrow[n]));
    this.names = { tap: lines(TAP - 32, VALVE, words.tap), lower, tube: words.tube.map((one) => one.split("\n").map((line, n) => say(TUBE + 36, 60 + n * 34, line))) };
    this.node = svg("svg", { class: "waterworks levels", viewBox: "0 0 800 700", role: "group" }, this.climb.node, this.necks.map((one) => one.fade.node), svg("path", { class: "ground-line", d: `M-900 ${GROUND}H1700` }), this.house.node, this.walls, this.necks.map((one) => one.wall),
      this.riser, this.first, this.joint, this.below, this.aside, this.home, this.necks.map((one) => one.water), svg("g", { transform: `translate(${LEFT} ${ROOF})` }, this.tank.node), this.mark, this.stands, this.glass, this.tap, Object.values(this.beads).map((one) => one.node), this.pump.node,
      say(LEFT + 78, ROOF - 62, words.tank), say(LEFT + 54, BOTTOM + 46, words.pump), upper, Object.values(this.names));
    this.gone = 0;
  }

  /** Begins anew, at rest. `part`: the water in the tube begins at this part of the full height, and rises from there. */
  open(part = null) {
    this.now = part === null ? null : Math.max(part, EMPTY);
  }

  /** `height` is the part of the full height where the water comes to rest, `lower` whether it can run off through the second narrow stretch, `tap` whether there is one beside it, and `runs` whether it is open. */
  update({ height, lower = true, tap = false, runs = false }, seconds) {
    this.now = this.now === null ? height : follow(this.now, height, seconds * 1.4);
    const { now, necks: [one, two], beads } = this;
    const set = (path, d, part) => {
      path.setAttribute("d", d);
      if (part !== undefined) path.style.stroke = tint(part);
    };
    const [upper, under] = NECKS.map(([from, to]) => [from - SLOPE, to + SLOPE]);
    set(this.walls, `M${LEFT} ${BOTTOM}V${ROOF}M${LEFT + 50} ${PIPE}H${DOWN}V${upper[0]}M${DOWN} ${upper[1]}V${lower ? under[0] : JOINT}M${DOWN} ${JOINT}H${tap ? `${TAP}V${BOTTOM}H${DOWN}` : TUBE}${lower ? `M${DOWN} ${under[1]}V${BOTTOM}H${LEFT}` : `M${LEFT + 90} ${BOTTOM}H${LEFT}`}`);
    this.riser.setAttribute("d", `M${LEFT} ${BOTTOM}V${PIPE}`);
    this.riser.style.stroke = this.climb.paint;
    set(this.first, `M${LEFT} ${PIPE}H${DOWN}V${upper[0]}`, 1);
    set(this.joint, `M${DOWN} ${upper[1]}V${lower ? under[0] : JOINT}M${DOWN} ${JOINT}H${tap ? `${TAP}V${VALVE - 6}` : TUBE}`, now);
    set(this.below, lower ? `M${DOWN} ${under[1]}V${BOTTOM}` : "", 0);
    set(this.aside, tap ? `M${TAP} ${VALVE + 6}V${BOTTOM}H${DOWN}` : "", 0);
    set(this.home, `M${lower ? DOWN : LEFT + 90} ${BOTTOM}H${LEFT}`, 0);
    one.fade.set(1, now);
    two.fade.set(now, 0);
    for (const part of [two.wall, two.water, ...this.names.lower]) part.classList.toggle("away", !lower);
    for (const part of [this.tap, ...this.names.tap]) part.classList.toggle("away", !tap);
    this.names.tube.forEach((all, n) => all.forEach((one) => one.classList.toggle("away", n !== Number(tap))));
    this.tap.setAttribute("aria-checked", runs);
    const y = GROUND - now * (GROUND - FULL);
    this.stands.setAttribute("y", y);
    this.stands.setAttribute("height", JOINT + 13 - y);
    this.stands.style.fill = tint(now);
    this.mark.setAttribute("d", `M${now > 0.98 ? LEFT + 156 : DOWN + 34} ${y}H${TUBE - 28}`); // from the tank when it is as high as there, and else clear of the words beside the narrow stretch
    this.flow(lower, tap && runs, height, seconds);
    this.tank.fill(tint(1), this.gone);
    this.pump.turn(this.gone * 1.6);
  }

  /** How much runs: through the upper stretch as much as below it. Where it cannot run off it only fills the tube, up to `height`. */
  flow(lower, runs, height, seconds) {
    const { now, beads } = this;
    const comes = lower ? Math.max(0, 1 - now) * 3.4 : height - now > 0.01 ? (height - now) * 5 : 0; // beads a second
    const down = lower ? now * 1.7 : 0;
    const aside = !lower ? comes : runs ? Math.max(0, comes - down) : 0;
    this.gone += comes * 36 * seconds;
    const run = (name, corners, much) => beads[name].run(corners, much * 36 * seconds);
    run("high", [[LEFT, BOTTOM], [LEFT, PIPE], [DOWN, PIPE], [DOWN, JOINT]], comes);
    run("lower", lower ? [[DOWN, JOINT + 18], [DOWN, BOTTOM]] : [[0, 0], [0, 0]], down);
    run("tap", [[DOWN + 18, JOINT], [runs ? TAP : TUBE, JOINT], ...(runs ? [[TAP, BOTTOM], [DOWN, BOTTOM]] : [])], aside);
    run("low", lower ? [[DOWN - 18, BOTTOM], [LEFT, BOTTOM]] : [[LEFT + 90, BOTTOM], [LEFT + 40, BOTTOM]], comes);
    beads.lower.node.classList.toggle("away", !lower);
  }
}
