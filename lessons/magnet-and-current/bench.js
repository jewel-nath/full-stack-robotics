// Build: the foil between two glasses, then a coil on two safety pins over a magnet, and in the end a gear motor that is turned by hand.

import { svg, text } from "../drawing/draw.js";
import { turning as arc } from "../drawing/force.js";
import { gearMotor, meter } from "../drawing/parts.js";
import { cell, foilTable, peg, taps } from "./above.js";
import { swing } from "./magnet.js";

const line = (kind, d = "") => svg("path", { class: kind, d });
const at = (x, y, node, size = 1, turn = 0) => svg("g", { transform: `translate(${x} ${y}) scale(${size}) rotate(${turn})` }, node);
/** Enamelled wire: ink at its edge, the coat inside. */
const wire = (d = "") => [line("copper-edge", d), line("copper-line", d)];
const magnetSide = (x, y, wide = 96) => svg("rect", { class: "magnet", x: x - wide / 2, y, width: wide, height: 20, rx: 3 });
const pin = (x, y, foot) => line("pin-wire", `M${x} ${foot}V${y + 11}A11 11 0 1 1 ${x + 1} ${y + 11}M${x + 9} ${y + 7}V${foot}`);

const TURNS = 15;
const [AXLE, CUP] = [{ x: 330, y: 210 }, 330]; // the middle of the coil that turns, and the top of the cup
const [SIDE, EYES] = [62, [205, 455]]; // the radius of the coil, and x of the two pins

export class Bench {
  turning = { angle: 0.4, speed: 0 };
  time = 0;

  constructor(words, state) {
    const { names, kit } = words;
    Object.assign(this, { state, names });
    this.table = foilTable(null);
    this.strip = text(400, 180, names.strip, { class: "beside-word" });
    this.pages = [this.things(kit), svg("g", {}, this.strip), this.table.node, this.making(names), this.motor(names), this.backwards()];
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" });
  }

  things(names) {
    const drawings = {
      foil: [svg("rect", { class: "steel", x: -78, y: -34, width: 156, height: 44, rx: 20 }), svg("path", { class: "steel", d: "M-70 0H70V58H-70Z" })],
      cell: cell(-1), magnet: [svg("path", { class: "magnet", d: "M-56 4A56 24 0 0 1 56 4V24A56 24 0 0 1 -56 24Z" }), svg("ellipse", { class: "magnet-top", cy: 4, rx: 56, ry: 24 })],
      glasses: [-46, 46].map((x) => svg("path", { class: "cup-side", d: `M${x - 34} -50H${x + 34}L${x + 26} 54H${x - 26}Z` })),
      peg: at(-34, 0, peg(), 1.1, -90), wire: [0, 9, 18].map((off) => svg("ellipse", { class: "copper-line", cx: off - 9, cy: 0, rx: 40, ry: 46 })),
      grit: [svg("rect", { class: "paper-grit", x: -62, y: -42, width: 124, height: 84, rx: 3 }), line("grit-dots", "M-46 -24H50M-52 -6H46M-46 12H50M-52 28H46")],
      pins: [-24, 24].map((y) => at(-8, y, line("pin-wire", "M-58 -8H52A9 9 0 1 1 52 8H-52"))), cup: svg("path", { class: "cup-side", d: "M-46 -54H46L32 54H-32Z" }),
    };
    return svg("g", {}, Object.entries(names).map(([name, what], n) => at(140 + (n % 3) * 260, 105 + Math.floor(n / 3) * 225, [drawings[name], text(0, 104, what, { class: "note-word" })])));
  }

  /** The coil on its cell, then free with its two ends, and the ends cut through. */
  making(names) {
    this.wound = svg("g", {}, at(400, 160, cell(-1), 1.9), Array.from({ length: TURNS }, (_, n) => wire(`M${322 + n * 11} 112Q${316 + n * 11} 160 ${322 + n * 11} 208`)), wire("M316 208Q290 250 210 252"), wire("M482 112Q506 74 590 70"), text(400, 300, names.turns, { class: "beside-word" }));
    const ring = (y) => [0, 5, 10].map((off) => svg("ellipse", { class: "copper-edge", cx: 400 + off, cy: y, rx: 92, ry: 98 })).concat([0, 5, 10].map((off) => svg("ellipse", { class: "copper-line", cx: 400 + off, cy: y, rx: 92, ry: 98 })));
    this.bared = [line("copper-bare", "M150 170H270"), line("copper-bare", "M545 167H660")];
    this.board = svg("g", {}, svg("rect", { class: "wood", x: 556, y: 178, width: 220, height: 96, rx: 4 }), text(666, 236, names.edge, { class: "note-word" })); // the other end lies on it
    this.paper = svg("rect", { class: "paper-grit", x: 584, y: 132, width: 66, height: 30, rx: 3 });
    this.tied = text(400, 320, names.tied, { class: "beside-word" });
    this.freed = svg("g", {}, this.board, this.paper, ring(170), wire("M308 170H150"), wire("M502 170H660"), [162, 178].map((y) => [wire(`M294 ${y}H330`), wire(`M488 ${y}H526`)]), this.tied, this.bared);
    const cut = (x) => [svg("circle", { class: "section-copper", cx: x, cy: 480, r: 62 }), text(x, 488, names.copper, { class: "note-word" })];
    this.cuts = [
      svg("g", {}, cut(200), text(200, 604, names.bare, { class: "beside-word" })),
      svg("g", {}, cut(600), line("section-skin", "M538 480A62 62 0 0 0 662 480"), text(680, 530, names.coat, { class: "note-word", "text-anchor": "start" }), text(600, 604, names.half, { class: "beside-word" })),
    ];
    this.cutWord = text(400, 378, names.end, { class: "note-word" });
    return svg("g", {}, this.wound, this.freed, this.cuts, this.cutWord);
  }

  /** Two pins on a cup, a magnet between them, and the coil that turns in their eyes. */
  motor() {
    const { x, y } = AXLE;
    this.cup = svg("path", { class: "cup-side", d: `M${EYES[0] - 25} ${CUP}H${EYES[1] + 25}L${EYES[1] + 60} 560H${EYES[0] - 60}Z` });
    this.pins = svg("g", {}, EYES.map((one) => [pin(one, y, CUP + 100), svg("rect", { class: "tape-piece", x: one - 24, y: CUP + 38, width: 56, height: 46, rx: 3 })]));
    this.disc = magnetSide(x, CUP - 20, 120);
    this.loops = [0, 1, 2].map(() => wire());
    this.axle = [wire(`M${EYES[0] - 40} ${y}H${x - 92}`), wire(`M${x + 92} ${y}H${EYES[1] + 40}`)];
    this.coil = svg("g", {}, this.axle, this.loops);
    const strip = (d) => [line("foil-edge", d), line("foil-lead", d)];
    this.lever = strip("");
    this.held = peg();
    this.leads = svg("g", {}, strip(`M${EYES[0]} ${CUP + 62}H70V640H470`), strip(`M${EYES[1] + 8} ${CUP + 62}H740V600`), this.lever, at(552, 640, cell(-1)), this.held);
    return svg("g", {}, this.cup, this.leads, this.pins, this.disc, this.coil);
  }

  /** The gear motor on a meter, with a hand's arrow round its wheel. */
  backwards() {
    this.gear = gearMotor();
    this.screen = meter("VΩmA");
    this.hint = arc("own", 134);
    this.screen.dial("OFF");
    const [first, second] = this.gear.ends;
    const place = [330, 330];
    const [com, red] = [this.screen.sockets.COM, this.screen.sockets["VΩmA"]].map(([x, y]) => [60 + x, 80 + y]);
    this.cables = [["red", red, first, 470], ["black", com, second, 540]].map(([colour, from, end, low]) => {
      const node = svg("g", { class: `loose ${colour}` }, line("", `M${from[0]} ${from[1]}V${low - 24}Q${from[0]} ${low} ${from[0] + 24} ${low}H${place[0] - 60}Q${place[0] - 30} ${low} ${place[0] - 30} ${low - 30}V${place[1] + end[1] + 24}Q${place[0] - 30} ${place[1] + end[1]} ${place[0] + end[0]} ${place[1] + end[1]}`));
      return node;
    });
    this.wheelAt = [place[0] + 298, place[1] + 106];
    return svg("g", {}, at(60, 80, this.screen.node), at(...place, this.gear.node), this.cables, at(...this.wheelAt, this.hint.node));
  }

  open(index) {
    this.index = index;
    this.time = 0;
    if (index === 1) this.pages[1].prepend(this.table.node); // the same table as on the next screen
    this.node.replaceChildren(this.pages[index]);
    Object.assign(this, { turning: { angle: 0.4, speed: 0 }, wheel: 0 });
  }

  update(seconds) {
    this.time += seconds;
    [() => {}, () => this.jumps(seconds), () => this.tells(seconds), () => this.makes(), () => this.runs(seconds), () => this.turns(seconds)][this.index]();
  }

  jumps(seconds) {
    const { ticks } = this.state;
    this.table.set({ way: 1, pole: null, joined: ticks > 4 && taps(this.time), steps: ticks + 1 }, seconds);
    this.strip.style.opacity = ticks < 1 ? 1 : 0;
  }

  /** What the learner has seen tells which end of the magnet it is. */
  tells(seconds) {
    const { picked } = this.state;
    if (picked !== this.told) Object.assign(this, { told: picked, time: 0 });
    const pole = picked === 0 ? "N" : picked === 1 ? "S" : null;
    this.table.set({ way: 1, pole, joined: Boolean(pole) && taps(this.time) }, seconds);
  }

  makes() {
    const { ticks } = this.state; // from the second step on the picture shows what is to be done next
    this.wound.style.display = ticks < 1 ? "" : "none";
    this.freed.style.display = ticks < 1 ? "none" : "";
    this.tied.style.opacity = ticks > 2 ? 0 : 1;
    this.bared.forEach((one, n) => (one.style.opacity = ticks > 2 + n ? 1 : 0));
    this.cuts.forEach((one, n) => (one.style.opacity = ticks > 2 + n ? 1 : 0));
    this.cutWord.style.opacity = ticks > 2 ? 1 : 0;
    this.board.style.opacity = this.paper.style.opacity = ticks > 2 ? 1 : 0;
    for (const one of [this.wound, this.freed]) one.setAttribute("transform", `translate(0 ${ticks > 2 ? 0 : 150})`); // in the middle, as long as nothing stands below
  }

  runs(seconds) {
    const { ticks } = this.state;
    const on = ticks > 4;
    for (const [node, from] of [[this.pins, 0], [this.disc, 1], [this.coil, 2], [this.leads, 3]]) node.style.opacity = ticks >= from ? 1 : 0; // the next thing is shown already
    if (on) {
      const { angle } = this.turning;
      const live = Math.cos(angle) > 0; // the bare half touches the pin only for half a turn
      this.turning = swing(this.turning, live ? 1 : 0, seconds);
    }
    const { x, y } = AXLE;
    const lean = Math.cos(this.turning.angle); // 1 while it is upright
    this.loops.forEach((pair, n) => {
      const high = Math.max(2, Math.abs(lean) * SIDE) + (n - 1) * 3;
      const d = `M${x - 92} ${y}A92 ${high} 0 1 1 ${x + 92} ${y}A92 ${high} 0 1 1 ${x - 92} ${y}Z`;
      pair.forEach((one) => one.setAttribute("d", d));
    });
    const lift = on ? 0 : 1;
    this.lever.forEach((one) => one.setAttribute("d", `M740 596L${650 + lift * 30} ${640 - lift * 48}`));
    this.held.setAttribute("transform", `translate(${676 + lift * 22} ${626 - lift * 40}) rotate(180)`);
  }

  turns(seconds) {
    const { ticks, picked } = this.state;
    this.screen.dial(ticks > 0 ? "V" : "OFF");
    this.cables.forEach((one) => (one.style.opacity = ticks > 1 ? 1 : 0));
    const turning = ticks > 2 && this.time % 5 < 3.6;
    const way = picked === null ? 1 : -1;
    if (turning) this.wheel += way * 5 * seconds;
    this.gear.turn(this.wheel);
    this.hint.set(way > 0 ? 130 : 50, turning ? (way > 0 ? 50 : 130) : way > 0 ? 130 : 50);
    this.screen.show(ticks > 2 ? (turning ? `${way < 0 ? "−" : ""}1.3` : "0") : "", "V");
  }
}
