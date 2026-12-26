// The experiment on a table: a ruler on a pencil as the balance, coins, and two paper packets that nobody has opened yet.

import { Line, sign } from "../drawing/balance.js";
import { follow, put, say, svg, text } from "../drawing/draw.js";
import { LOOSE, packed } from "./formula.js";

const [LEFT, CM, TABLE] = [70, 22, 372]; // x of the ruler's 0, units for 1 cm on it, and y of the table
const [PENCIL, THICK] = [26, 16]; // how high the pencil is and how thick the ruler. Both are drawn larger than they are
const [A, MIDDLE, B] = [2, 15, 28].map((mark) => LEFT + mark * CM); // where the piles stand, and the pencil
const TOP = TABLE - PENCIL - THICK; // y of the ruler's upper side
const LEAN = 4.5; // degrees until an end lies on the table
const COIN = { wide: 53, high: 9 }; // also thicker than it is, so that one can count
const PACKET = { wide: 66, high: 34 }; // always the same: it does not tell how many are inside
const SHEET = 6; // a folded piece of paper
const RATE = 5; // coins a second

const rect = (name, x, y, width, height, rx = 0) => svg("rect", { class: name, x, y, width, height, rx });
const hexagon = (x, y, r) => svg("path", { class: "coin-pencil", d: `M${[0, 1, 2, 3, 4, 5].map((n) => [x + r * Math.cos((n * Math.PI) / 3), y + r * Math.sin((n * Math.PI) / 3)].map((one) => one.toFixed(1)).join(" ")).join("L")}Z` });

function ruler() {
  const marks = Array.from({ length: 31 }, (_, n) => `M${LEFT + n * CM} ${TOP}v${n % 5 ? 6 : 10}`).join("");
  return svg("g", {}, rect("coin-ruler", LEFT - 14, TOP, 30 * CM + 28, THICK, 3), svg("path", { class: "coin-ruler-marks", d: marks }));
}

const DRAW = {
  coin: (y) => rect("coin", -COIN.wide / 2, y - COIN.high, COIN.wide, COIN.high, 4),
  sheet: (y) => rect("coin-paper", -PACKET.wide / 2, y - SHEET, PACKET.wide, SHEET, 2),
  packet: (y, name) => svg("g", {}, rect("coin-paper", -PACKET.wide / 2, y - PACKET.high, PACKET.wide, PACKET.high, 7), svg("path", { class: "coin-fold", d: `M${-PACKET.wide / 2} ${y - PACKET.high / 2}h${PACKET.wide}` }), text(0, y - PACKET.high / 2 + 10, name, { class: "coin-packet-word" })),
};
const HIGH = { coin: COIN.high, sheet: SHEET, packet: PACKET.high };

/** A pile at x: things on each other, the lowest first. `set({ sheet: 2, coin: 5 })`. `name` stands on a packet. */
function pile(x) {
  const node = svg("g", { transform: `translate(${x} 0)` });
  let was = "";
  return {
    node,
    set(all, foot = TOP, name = "n") {
      const asked = JSON.stringify([all, foot, name]);
      if (asked === was) return;
      was = asked;
      let y = foot;
      node.replaceChildren(...Object.entries(all).flatMap(([kind, count]) => Array.from({ length: count }, () => {
        const one = DRAW[kind](y, name);
        y -= HIGH[kind];
        return one;
      })));
    },
  };
}

export class Coins {
  now = { lean: 0, left: 0 };

  /** `mine` is what the learner has counted: { all }, and `told` when they have said what is in a packet. */
  constructor(words, mine) {
    Object.assign(this, { words, mine });
    this.piles = [pile(A), pile(B)];
    this.count = text(0, 0, "", { class: "coin-count" });
    this.turning = svg("g", {}, ruler(), this.piles.map((one) => one.node), this.count);
    this.pencil = svg("g", {}, hexagon(MIDDLE, TABLE - PENCIL / 2, PENCIL / Math.sqrt(3)), [-1, 1].map((side) => rect("coin-tape", MIDDLE + side * 32 - 17, TABLE - 5, 34, 5, 2)));
    this.spots = [svg("circle", { class: "coin-spot", r: 30 }), svg("circle", { class: "coin-spot", r: 30 })];
    this.lines = [new Line(), new Line(), new Line()];
    this.opened = pile(MIDDLE);
    this.scene = svg("g", { class: "in-scene" }, svg("path", { class: "floor", d: `M-900 ${TABLE}H1700` }), this.pencil, this.turning, [[A, 2], [MIDDLE, 15], [B, 28]].map(([x, mark]) => text(x, TABLE + 42, `${mark} cm`, { class: "coin-mark" })), this.spots, this.lines.map((one) => one.node));
    this.table = svg("g", { class: "in-open" }, svg("path", { class: "floor", d: `M-900 ${TABLE}H1700` }), this.opened.node, (this.found = text(348, 552, "", { class: "check-side", "text-anchor": "end" })), (this.whole = text(452, 552, "", { class: "check-side", "text-anchor": "start" })), (this.sign = sign(400, 536)).node, text(MIDDLE, TABLE + 42, words.opened, { class: "coin-mark" }), svg("path", { class: "coin-paper", d: `M${MIDDLE - 128} ${TABLE - 4}l20 -14h216l20 14z` }));
    this.node = svg("svg", { class: "coins-picture", viewBox: "0 0 800 700", role: "group" }, this.kit(), this.scene, this.table);
  }

  kit() {
    const { kit } = this.words;
    const name = (x, y, [what, job]) => [text(x, y, what, { class: "coin-kit-name" }), text(x, y + 36, job, { class: "coin-kit-job" })];
    const coins = Array.from({ length: 7 }, (_, n) => svg("g", { transform: `translate(${180 + (n % 2 ? 40 : -24)} ${512 - Math.floor(n / 2) * 9})` }, DRAW.coin(0)));
    const lying = svg("g", { transform: "translate(92 268)" }, rect("coin-pencil", 0, -13, 170, 26), svg("path", { class: "coin-pencil-wood", d: "M170 -13L206 0L170 13Z" }), svg("path", { class: "coin-lead", d: "M195 -4L206 0L195 4Z" }), svg("path", { class: "coin-fold", d: "M0 -5H170M0 5H170" }));
    const roll = svg("g", { transform: "translate(600 262)" }, svg("circle", { class: "coin-tape", r: 40 }), svg("circle", { class: "coin-hole", r: 22 }), rect("coin-tape", 0, 28, 78, 12));
    const paper = [0, 1, 2, 3].map((n) => svg("rect", { class: "coin-paper", x: 540 + n * 16, y: 438 + n * 10, width: 76, height: 54, rx: 2 }));
    return svg("g", { class: "in-kit" }, svg("g", { transform: `translate(0 ${70 - TOP})` }, ruler()), name(400, 132, kit.ruler), lying, name(194, 346, kit.pencil), roll, name(610, 346, kit.tape), coins, name(190, 566, kit.coins), paper, name(610, 566, kit.paper));
  }

  open(step) {
    this.step = step;
    this.node.dataset.step = step;
    Object.assign(this.now, { lean: 0, left: 0 });
    this.first = true;
  }

  /** What lies on both sides: the coins that one lays on the left, the packets on the right, as in the formula. `worth` is how many coins each is, and `next` the places of the next step. */
  look(ticks) {
    const { mine: { all, told }, step } = this;
    const done = (n) => ticks.has(n);
    const each = packed(this.mine);
    if (step === 1) {
      const [left, right] = done(3) ? [2, 1] : done(2) ? [1, 1] : [0, 0];
      return { pencil: done(0), ruler: done(1), left: { coin: left }, right: { coin: right }, worth: [left, right], next: !done(0) || !done(1) ? [MIDDLE] : !done(2) ? [A, B] : !done(3) ? [A] : [] };
    }
    if (step === 2) {
      const lies = done(1) ? { packet: 2, coin: LOOSE } : {};
      return { left: { sheet: done(2) ? 2 : 0, coin: done(3) ? all : 0 }, right: lies, name: "?", worth: [done(3) ? all : 0, done(1) ? all : 0], grows: true, next: !done(0) ? [] : !done(1) ? [B] : !done(3) ? [A] : [], count: done(3) };
    }
    const [bare, half] = [done(0), done(0) && done(1)];
    return {
      left: { sheet: half ? 1 : 2, coin: half ? each : bare ? all - LOOSE : all }, right: { packet: half ? 1 : 2, coin: bare ? 0 : LOOSE }, worth: [0, 0], next: [], count: !half,
      lines: [{ left: `${all}`, right: `${LOOSE} + 2 × n` }, ...(bare ? [{ left: `${all - LOOSE}`, right: "2 × n" }] : []), ...(half ? [{ left: told ? `${each}` : "?", right: "n" }] : [])],
    };
  }

  update(ticks, seconds) {
    const { step, now, mine } = this;
    if (step === 0) return;
    if (step === 4) {
      this.opened.set({ coin: packed(mine) }, TABLE - 18);
      say(this.found, `${LOOSE} + 2 × ${packed(mine)}`);
      say(this.whole, `${mine.all}`);
      return void this.sign.show(true);
    }
    const { pencil = true, ruler = true, left, right, name, worth, grows, next, count, lines = [] } = this.look(ticks);
    this.pencil.style.opacity = pencil ? 1 : 0;
    this.turning.style.opacity = ruler ? 1 : 0;
    now.left = !grows || this.first ? left.coin : Math.min(left.coin, now.left + seconds * RATE); // one coin after the other
    const lying = Math.floor(now.left + 1e-6);
    const more = worth[1] - (grows ? lying : worth[0]);
    now.lean = follow(now.lean, Math.sign(Math.abs(more) < 0.6 ? 0 : more) * LEAN, this.first ? 1 : seconds * 6);
    this.first = false;
    this.turning.setAttribute("transform", `rotate(${now.lean.toFixed(3)} ${MIDDLE} ${TOP + THICK})`);
    this.piles[0].set({ ...left, coin: lying });
    this.piles[1].set(right, TOP, name);
    const high = (all) => Object.entries(all).reduce((sum, [kind, n]) => sum + n * HIGH[kind], 0);
    put(this.count, A, TOP - high({ ...left, coin: lying }) - 18, count && lying ? String(lying) : "");
    this.spots.forEach((one, n) => {
      one.style.opacity = n in next ? 1 : 0;
      if (n in next) for (const [name, value] of Object.entries({ cx: next[n], cy: next[n] === MIDDLE ? TABLE - 24 : TOP - 34 })) one.setAttribute(name, value);
    });
    this.lines.forEach((line, n) => {
      line.write(528 + n * 60, lines[n], n === lines.length - 1);
      line.update();
    });
  }
}
