// Build: a hump of water that runs to and fro in a tray. One side is measured and gives its speed, the other is found from the time alone. Then the triangle of thumb and eyes.

import { lined, put, svg, text } from "../drawing/draw.js";
import { distance, height } from "../drawing/force.js";
import { clock } from "../drawing/lane.js";
import { ruler } from "../drawing/parts.js";
import { ROUNDS, TRAY, across, found, hump, show } from "./echo.js";
import { line, said, seen, small } from "./parts.js";

const CM = 9; // units for a cm of the tray's length
const PAUSE = 1.6; // s, before the hump begins again

/** A tray from the side with its left wall at (400 − half its length, foot). `run(way)` puts the hump so many cm on its way. */
function tray(foot, deep) {
  const [water, rim] = [svg("path", { class: "tray-water" }), line("tray-rim")];
  return {
    node: svg("g", {}, water, rim),
    set(long, way, tall, filled = true) {
      const [wide, left] = [long * CM, 400 - (long * CM) / 2];
      const bell = (x) => Math.exp(-((x / 46) ** 2));
      const place = way === null ? null : (way * CM) % (2 * wide);
      const crest = place === null ? null : place > wide ? 2 * wide - place : place;
      const high = (x) => (crest === null ? 0 : tall * (bell(x - crest) + bell(x + crest) + bell(2 * wide - x - crest)));
      const top = Array.from({ length: 101 }, (_, n) => `${(left + (n / 100) * wide).toFixed(1)} ${(foot - deep - high((n / 100) * wide)).toFixed(1)}`).join("L");
      water.setAttribute("d", filled ? `M${left} ${foot}L${top}L${left + wide} ${foot}Z` : "");
      rim.setAttribute("d", `M${left - 5} ${foot - deep - 74}V${foot + 5}H${left + wide + 5}V${foot - deep - 74}`);
      return left;
    },
  };
}

/** A fist with its thumb up, its back to us. */
const thumbUp = () => svg("g", { class: "person" }, lined("hand", svg("rect", { x: -32, y: -54, width: 24, height: 70, rx: 12 }), svg("rect", { x: -34, y: -10, width: 72, height: 52, rx: 16 })), line("hand-line", "M-4 -8V38M10 -8V38M24 -6V36M-25 -44Q-20 -50 -15 -44"));

/** What runs: how many rounds, the seconds on the watch, and how far the hump is, in cm. */
function lap(clocked, long, seconds) {
  const time = Math.min(seconds, clocked % (seconds + PAUSE));
  return { time, rounds: Math.floor((time / seconds) * ROUNDS + 1e-6), way: (time / seconds) * 2 * ROUNDS * long };
}

export class Bench {
  time = 0;

  constructor({ names, kit }, state) {
    Object.assign(this, { names, state });
    this.pictures = [this.things(kit), this.water(), null, this.thumb(), this.two()];
    this.pictures[2] = this.pictures[1];
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, [...new Set(this.pictures)].map((one) => one.node));
  }

  open(index) {
    Object.assign(this, { index, time: 0 });
    for (const one of this.pictures) one.node.style.display = "none";
    this.pictures[index].node.style.display = "";
  }

  update(seconds) {
    this.time += seconds;
    this.pictures[this.index].update?.(this.time);
  }

  things(kit) {
    const own = tray(40, 24);
    own.set(16, null, 0);
    const drawings = {
      tray: svg("g", { transform: "translate(-400 0)" }, own.node), water: svg("g", {}, svg("path", { class: "jug", d: "M-34 -44H34L28 40H-28ZM34 -30Q62 -26 56 4Q52 20 31 20" }), svg("path", { class: "tray-water", d: "M-31 -8H31L27 37H-27Z" })),
      rule: svg("g", { transform: "translate(-105 24)" }, ruler(21, 10)), clock: svg("g", { transform: "scale(1.2)" }, clock({ x: 0, y: 0 }).node.firstChild),
      towel: svg("g", {}, svg("rect", { class: "towel", x: -80, y: -34, width: 160, height: 70, rx: 10 }), line("towel-lines", "M-80 -18H80M-80 20H80")), thumb: thumbUp(),
    };
    return { node: svg("g", {}, Object.entries(kit).map(([name, [what, job]], n) => svg("g", { transform: `translate(${n % 2 ? 590 : 210} ${95 + Math.floor(n / 2) * 225})` }, drawings[name], text(0, 90, what, { class: "kit-name" }), text(0, 122, job, { class: "kit-job" })))) };
  }

  /** The tray, for its long side and then for the other one. */
  water() {
    const { names, state } = this;
    const [FOOT, DEEP] = [430, 66];
    const [own, long, watch, lift, count, start] = [tray(FOOT, DEEP), distance(), clock({ x: 560, y: 110 }), height(), said("", "start", "sum-word on-stage"), said("", "start")];
    const towel = svg("rect", { class: "towel", x: 30, y: FOOT + 6, width: 740, height: 22, rx: 8 });
    const push = svg("g", {}, line("lift", "M0 0V-54M-13 -38L0 -56L13 -38"), text(0, 34, "1 cm", { class: "beside-word" }));
    return {
      node: svg("g", {}, line("floor", `M20 ${FOOT + 30}H780`), towel, own.node, long.node, watch.node, count, start, push, small(names.deep, 620)),
      update: (time) => {
        const first = this.index === 1;
        const done = first ? state.ticks : 9;
        const seconds = first ? state.five : state.other;
        const side = first ? state.long : across(found(state.long, state.five), state.other);
        const runs = done >= 3;
        const { time: now, rounds, way } = lap(time, side, seconds);
        const left = own.set(Math.min(82, side), runs ? way : null, 22, done >= 1);
        const right = 800 - left;
        long.set(left, right, 530, done < 2 ? "? cm" : first || state.told ? `${show(side, first ? 0 : 1)} cm` : "? cm");
        seen(push, done === 2);
        push.setAttribute("transform", `translate(${left < 60 ? left + 40 : left - 26} ${FOOT - 20})`);
        watch.show(runs ? now : 0);
        put(count, 150, 125, names.round.replace("{n}", runs ? rounds : 0), "start");
        put(start, Math.max(24, left - 40), 268, names.yours, "start");
      },
    };
  }

  /** From above: a thumb in front of two eyes, and where each eye sees it on a door. Drawn far too wide. */
  thumb() {
    const { names, state } = this;
    const [EYES, THUMB, WALL, MIDDLE, HALF] = [90, 270, 650, 330, 32];
    const jump = (HALF * (WALL - THUMB)) / (THUMB - EYES);
    const eye = (y) => svg("g", { transform: `translate(${EYES} ${y})` }, svg("circle", { class: "robot-eye own-eye", r: 17 }), svg("circle", { class: "robot-pupil", cx: 8, r: 7 }));
    const see = (side) => line("sight", `M${EYES + 17} ${MIDDLE + side * HALF}L${WALL} ${MIDDLE - side * jump}`);
    const [right, left] = [see(1), see(-1)];
    const small1 = svg("path", { class: "triangle", d: `M${EYES} ${MIDDLE - HALF}V${MIDDLE + HALF}L${THUMB} ${MIDDLE}Z` });
    const large = svg("path", { class: "triangle", d: `M${WALL} ${MIDDLE - jump}V${MIDDLE + jump}L${THUMB} ${MIDDLE}Z` });
    const [gap, far, arm, eyes] = [height(), distance(), distance(), height()];
    gap.set(MIDDLE - jump, MIDDLE + jump, WALL - 30, "");
    far.set(THUMB, WALL, 570, names.tenTimes);
    arm.set(EYES, THUMB, 570, names.arm);
    eyes.set(MIDDLE - HALF, MIDDLE + HALF, EYES - 34, "");
    const words = [text(EYES + 6, MIDDLE - HALF - 30, names.leftEye, { class: "beside-word" }), text(EYES + 6, MIDDLE + HALF + 46, names.rightEye, { class: "beside-word" })];
    const jumps = text(WALL - 44, MIDDLE + 9, names.jump, { class: "beside-word", "text-anchor": "end" });
    const door = svg("g", {}, svg("rect", { class: "house-wall", x: WALL, y: 40, width: 22, height: 560 }), svg("rect", { class: "wood", x: WALL - 4, y: MIDDLE - jump, width: 30, height: jump * 3.6 }), text(WALL + 40, MIDDLE - jump - 12, names.door, { class: "beside-word" }));
    return {
      node: svg("g", {}, small1, large, door, right, left, eye(MIDDLE - HALF), eye(MIDDLE + HALF), svg("circle", { class: "thumb-top", cx: THUMB, cy: MIDDLE, r: 15 }), text(THUMB, MIDDLE + 56, names.thumb, { class: "beside-word" }), words, gap.node, jumps, far.node, arm.node, small(names.above)),
      update() {
        const done = state.ticks;
        right.classList.toggle("shut", done < 1);
        left.classList.toggle("shut", done < 2);
        for (const one of [gap.node, jumps]) seen(one, done >= 3);
        for (const one of [small1, large, far.node, arm.node]) seen(one, done >= 4);
      },
    };
  }

  /** The same tray with 2 cm and with 1 cm of water: another speed, as with sound in colder air. */
  two() {
    const { names } = this;
    const rows = [[250, 2], [520, 1]].map(([foot, deep]) => ({ foot, deep, own: tray(foot, deep * 33), count: said("", "middle", "sum-word on-stage") }));
    return {
      node: svg("g", {}, rows.map(({ foot, deep, own, count }) => [line("floor", `M20 ${foot + 7}H780`), own.node, count, text(400, foot + 48, names.depth.replace("{n}", deep).replace("{v}", show(hump(deep), 0)), { class: "beside-word" })]), small(names.deep)),
      update(time) {
        const now = time % 11;
        for (const { deep, own, foot, count } of rows) {
          const way = now * hump(deep);
          own.set(TRAY.long, way, 18);
          put(count, 400, foot - deep * 33 - 74, names.round.replace("{n}", Math.floor(way / (2 * TRAY.long))));
        }
      },
    };
  }
}
