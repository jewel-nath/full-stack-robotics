// Build: a rubber eraser on a board that is lifted at one end until it slides. How high the end is and how far along the table give µ.

import { follow, put, svg, text } from "../drawing/draw.js";
import { distance, height } from "../drawing/force.js";
import { pushing } from "../drawing/hand.js";
import { measured } from "./friction.js";

const [FX, TABLE, LONG] = [90, 590, 560]; // the foot of the board, y of the table, units of the board

/** An eraser that lies on (0, 0), with or without two coins on it. */
function eraser() {
  const coins = svg("g", {}, svg("rect", { class: "coin", x: -28, y: -52, width: 46, height: 8, rx: 3 }), svg("rect", { class: "coin", x: -22, y: -60, width: 46, height: 8, rx: 3 }), svg("rect", { class: "strap", x: -8, y: -62, width: 16, height: 20 }));
  return { node: svg("g", {}, svg("rect", { class: "eraser", x: -44, y: -44, width: 88, height: 44, rx: 8 }), svg("rect", { class: "eraser-sleeve", x: -44, y: -44, width: 50, height: 44, rx: 6 }), coins), coins: (on) => (coins.style.opacity = on ? 1 : 0) };
}

export class Bench {
  now = { lean: 0, along: 400 };

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    this.kit = this.things(words.kit);
    this.eraser = eraser();
    this.board = svg("rect", { class: "wood", x: 0, y: 0, width: LONG, height: 16, rx: 3 });
    this.leaning = svg("g", {}, this.board, this.eraser.node);
    this.hand = pushing();
    this.high = height();
    this.base = distance();
    this.says = [0, 1].map(() => text(0, 0, "", { class: "pull-name" }));
    this.scene = svg("g", {}, svg("rect", { class: "ground-floor", x: -900, y: TABLE + 16, width: 2600, height: 20 }), this.hand, this.leaning, this.high.node, this.base.node, this.says);
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.kit, this.scene);
  }

  things(names) {
    const plain = eraser();
    plain.coins(false);
    const drawings = {
      board: svg("rect", { class: "wood", x: -110, y: -8, width: 220, height: 22, rx: 3 }), eraser: svg("g", { transform: "translate(0 28) scale(1.25)" }, plain.node),
      ruler: svg("g", { transform: "rotate(-8)" }, svg("rect", { class: "ruler-body", x: -98, y: -14, width: 196, height: 36, rx: 3 }), svg("path", { class: "ruler-marks", d: Array.from({ length: 18 }, (_, n) => `M${-88 + n * 10.4} -14v${n % 5 ? 9 : 16}`).join("") })),
      coins: svg("g", {}, svg("circle", { class: "coin", cx: -28, r: 27 }), svg("circle", { class: "coin", cx: 28, cy: 6, r: 27 })), tape: svg("path", { class: "strap", d: "M-46 -16H46L38 -8L46 0L38 8L46 16H-46Z" }), cloth: svg("path", { class: "cloth", d: "M-70 -34Q-20 -50 20 -36T74 -34L66 44Q20 30 -16 42T-66 38Z" }),
    };
    return svg("g", {}, Object.entries(names).map(([name, [what, job]], n) => svg("g", { transform: `translate(${n % 2 ? 590 : 210} ${100 + Math.floor(n / 2) * 222})` }, drawings[name], text(0, 92, what, { class: "kit-name" }), text(0, 124, job, { class: "kit-job" }))));
  }

  open(index) {
    this.index = index;
    this.kit.style.display = index ? "none" : "";
    this.scene.style.display = index ? "" : "none";
    Object.assign(this.now, { lean: 0, along: 400, speed: 0, time: 0 });
  }

  update(ticks, seconds) {
    if (!this.index) return;
    const { now, state } = this;
    now.time += seconds;
    const again = this.index === 3;
    const [lies, lifts, reads] = this.index === 2 ? [true, state.tried, false] : again ? [ticks.has(0), ticks.has(1), ticks.has(1)] : [ticks.has(0), ticks.has(1), ticks.has(2)];
    const limit = Math.atan(measured(state.high, state.base)); // where it slides
    const goal = lifts ? limit : 0;
    now.lean = Math.abs(goal - now.lean) < 0.35 * seconds ? goal : now.lean + Math.sign(goal - now.lean) * 0.35 * seconds;
    if (lifts && now.lean === limit && !reads) {
      now.speed += 260 * seconds;
      now.along = Math.max(56, now.along - now.speed * seconds);
      if (now.along === 56) now.rest = (now.rest ?? 0) + seconds;
      if (now.rest > 1.5) Object.assign(now, { along: 400, speed: 0, rest: 0 });
    } else now.along = follow(now.along, reads ? 330 : 400, seconds * 6);
    this.leaning.setAttribute("transform", `translate(${FX} ${TABLE}) rotate(${((-now.lean * 180) / Math.PI).toFixed(2)})`);
    this.eraser.node.setAttribute("transform", `translate(${now.along.toFixed(1)} 0)`);
    this.eraser.node.style.opacity = lies ? 1 : 0;
    this.eraser.coins(again || this.index === 2);
    const [ex, ey] = [FX + LONG * Math.cos(now.lean), TABLE - LONG * Math.sin(now.lean)];
    this.hand.setAttribute("transform", `translate(${ex - 14} ${ey + 18})`);
    this.hand.style.opacity = lifts ? 1 : 0;
    const level = lifts && now.lean === limit && reads;
    this.high.set(level ? ey : 0, level ? TABLE + 16 : 0, ex + 46, "");
    this.base.set(level ? FX : 0, level ? ex : 0, TABLE + 62, "");
    put(this.says[0], ex + 62, (ey + TABLE) / 2 + 10, level && !again ? `${state.high} cm` : "", "start");
    put(this.says[1], (FX + ex) / 2, TABLE + 96, level && !again ? `${state.base} cm` : "");
  }
}
