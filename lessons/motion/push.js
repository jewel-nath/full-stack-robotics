// Something is pushed or kicked, and below it a pencil draws its speed: the slope of that line is the acceleration.

import { force } from "../drawing/cut.js";
import { put, svg, text } from "../drawing/draw.js";
import { pushing } from "../drawing/hand.js";
import { sheet } from "../drawing/sheet.js";
import { carrier, cart } from "./cart.js";
import { ASKED, CART, DRIVE, HOLDS, KICK, PUSH, START, TYRES, gains, grips, needs, show } from "./motion.js";

const [X, FLOOR] = [350, 262];
const REST = 1.3; // s that it stands still at the end, before it begins again
const [CRATE_WIDE, CRATE_HIGH] = [130, 92];
const FLOORS = { wood: "wood", ice: "ice", concrete: "stone", wet: "stone", slick: "ice" };

/** What each screen shows: its thing, the scales of its paper, and what happens there. `speed(t)` is in m/s, a force is [kind, N, units for 1 N, words]. */
const SCENES = {
  "learn-1": { body: "crate", to: 5, up: [0, 1, 2, 3], now({ ground }, words) {
    const slows = HOLDS[ground];
    return { ground, kick: true, speed: (t) => Math.max(0, KICK - slows * t), front: (t) => (slows && KICK > slows * t ? ["push", slows, 26, words.friction] : null), says: slows ? "" : words.nothing };
  } },
  "learn-2": { body: "cart", to: 2, up: [0, 1, 2, 3, 4], now: ({ push }) => ({ blocks: CART - 1, hand: true, speed: (t) => gains(push, CART) * t, back: () => ["own", push, 22, `${push} N`] }) },
  "learn-3": { body: "cart", to: 2, up: [0, 2, 4, 6, 8], now: ({ mass }) => ({ blocks: mass - 1, hand: true, speed: (t) => gains(PUSH, mass) * t, back: () => ["own", PUSH, 22, `${PUSH} N`] }) },
  "learn-5": { body: "robot", to: 1, up: [0, 1, 2, 3], now: ({ motor }, words) => ({
    speed: (t) => Math.max(0, DRIVE.speed + gains(motor - DRIVE.holds, DRIVE.mass) * t), back: () => ["push", motor, 26, `${show(motor)} N`], front: () => ["push", DRIVE.holds, 26, `${DRIVE.holds} N`], sum: motor - DRIVE.holds, says: motor === DRIVE.holds ? words.none : "",
  }) },
  "learn-9": { body: "robot", to: 1, up: [0, 2, 4, 6, 8, 10], now: ({ tyres, heavy }) => ({ ground: tyres === "ice" ? "slick" : tyres, blocks: heavy - 2, speed: (t) => grips(TYRES[tyres]) * t, back: () => ["push", grips(TYRES[tyres]) * heavy, 4.4, `${show(grips(TYRES[tyres]) * heavy, 1)} N`] }) },
  "learn-10": { body: "robot", to: 2.5, up: [0, 0.5, 1, 1.5], now({ secs }) {
    const { gain, push } = needs(secs);
    return { speed: (t) => Math.min(START.speed, gain * t), back: (t) => (t < secs ? ["push", push, 20, `${show(push)} N`] : ["push", START.holds, 20, `${START.holds} N`]), front: () => ["push", START.holds, 20, `${START.holds} N`] };
  } },
  "practice-0": { body: "robot", to: 1.5, up: [0, 1, 2, 3], now: ({ told }) => ({ still: !told, blocks: 0, speed: (t) => gains(ASKED.push - ASKED.holds, ASKED.mass) * t, back: () => ["push", ASKED.push, 20, `${ASKED.push} N`], front: () => ["push", ASKED.holds, 20, `${ASKED.holds} N`] }) },
  "practice-3": { body: "robot", to: 1, up: [0, 2, 4, 6, 8], now: ({ tried }) => ({ blocks: tried ? 2 : 0, speed: (t) => grips(TYRES.wet) * t, back: () => ["push", grips(TYRES.wet) * (tried ? 4 : 2), 5.5, `${show(grips(TYRES.wet) * (tried ? 4 : 2), 0)} N`] }) },
};

export class Push {
  now = { time: 0, gone: 0 };

  constructor(words, state) {
    const { names } = words;
    Object.assign(this, { words: names, state });
    this.slab = svg("rect", { x: -900, y: 0, width: 2600, height: 26 });
    this.seams = svg("path");
    this.floor = svg("g", { transform: `translate(0 ${FLOOR})` }, this.slab, this.seams);
    this.stars = svg("g", {}, Array.from({ length: 26 }, (_, n) => svg("circle", { class: "star", cy: 24 + ((n * 0.618) % 1) * 270, r: 2 + (n % 3) })));
    const crate = svg("g", {}, svg("rect", { class: "crate-body", x: -CRATE_WIDE / 2, y: -CRATE_HIGH, width: CRATE_WIDE, height: CRATE_HIGH, rx: 6 }), svg("path", { class: "crate-boards", d: `M${-CRATE_WIDE / 2} -61h${CRATE_WIDE}m0 30h${-CRATE_WIDE}` }));
    this.bodies = { crate: { node: crate, half: CRATE_WIDE / 2, set() {}, top: () => CRATE_HIGH, roll() {} }, cart: cart(), robot: carrier() };
    for (const one of Object.values(this.bodies)) one.node.setAttribute("transform", `translate(${X} ${FLOOR})`);
    this.hand = pushing();
    this.arrows = { ownBack: force("own"), back: force("push"), front: force("push"), sum: force("total") };
    this.papers = Object.fromEntries(Object.entries(SCENES).map(([key, { to, up }]) => {
      const marks = Array.from({ length: Math.round(to / (to > 2 ? 1 : 0.5)) + 1 }, (_, n) => n * (to > 2 ? 1 : 0.5)).filter((one) => one <= to);
      return [key, sheet({ left: 130, right: 740, top: 384, foot: 592, across: { to, marks, name: names.time }, up: { to: up.at(-1), marks: up, at: 40, name: names.speed } })];
    }));
    this.line = svg("path", { class: "drawn" });
    this.dot = svg("circle", { class: "chart-dot", r: 10 });
    this.speed = text(600, 128, "", { class: "speed-words" });
    this.says = text(X, 60, "", { class: "pull-name" });
    this.node = svg("svg", { class: "push-picture", viewBox: "0 0 800 700", role: "group" }, this.stars, this.floor, this.hand, Object.values(this.bodies).map((one) => one.node), Object.values(this.arrows).map((one) => one.node), Object.values(this.papers).map((one) => one.node), this.line, this.dot, this.speed, this.says);
  }

  open(key) {
    this.key = key;
    this.scene = SCENES[key];
    for (const [name, one] of Object.entries(this.papers)) one.node.style.display = name === key ? "" : "none";
    for (const [name, one] of Object.entries(this.bodies)) one.node.style.display = name === this.scene.body ? "" : "none";
    this.setting = null;
    Object.assign(this.now, { time: 0, gone: 0 });
  }

  update(seconds) {
    const { now, state, scene, words, arrows, key } = this;
    const setting = JSON.stringify(state);
    if (setting !== this.setting) Object.assign(this, { setting, act: scene.now(state, words) }), (now.time = scene.body === "crate" ? -0.7 : -0.25);
    const { act } = this;
    now.time += act.still ? 0 : seconds;
    if (now.time > scene.to + REST) now.time = scene.body === "crate" ? -0.7 : -0.25;
    const t = act.still ? 0 : Math.max(0, Math.min(scene.to, now.time));
    const speed = now.time < 0 && act.kick ? 0 : act.speed(t);
    const runs = now.time > 0 && now.time < scene.to;
    now.gone += runs ? (speed / scene.up.at(-1)) * 420 * seconds : 0;
    const body = this.bodies[scene.body];
    body.set(act.blocks ?? 0);
    body.roll(now.gone);
    this.ground(act.ground ?? "wood");
    const hands = act.hand || (act.kick && now.time < 0.12);
    this.hand.style.opacity = hands ? 1 : 0;
    const touch = act.kick ? X - body.half - Math.max(0, -now.time) * 50 : X - body.half;
    this.hand.setAttribute("transform", `translate(${touch} ${FLOOR - (act.hand ? 54 : 48)}) rotate(90)`);
    this.show("ownBack", act.back?.(t), "own", (long) => [X - body.half - 112 - long, long]);
    this.show("back", act.back?.(t), "push", (long) => [X - body.half - 14 - long, long]);
    this.show("front", act.kick && now.time < 0 ? null : act.front?.(t), "push", (long) => [X + body.half + 14 + long, -long]);
    const high = body.top(act.blocks ?? 0);
    if (act.sum) arrows.sum.set(X - 10, FLOOR - high - 34, act.sum * 26, 0, `${show(act.sum)} N ${words.left}`, [X, FLOOR - high - 62]);
    else arrows.sum.none();
    const { x, y, line } = this.papers[key];
    const points = Array.from({ length: Math.floor(t * 40) + 1 }, (_, n) => n / 40).concat(t).map((one) => [one, act.speed(one)]);
    this.line.setAttribute("d", act.still || t === 0 ? "" : line(points));
    this.dot.setAttribute("transform", `translate(${x(t)} ${y(act.speed(t))})`);
    this.dot.style.opacity = act.still ? 0 : 1;
    put(this.speed, 640, 128, act.still ? "" : `${show(speed, 1)} m/s`);
    put(this.says, X, FLOOR - high - 48, act.says ?? "");
  }

  /** One arrow, when it is of this kind: [kind, N, units for 1 N, words]. */
  show(name, all, kind, where) {
    const own = this.arrows[name];
    if (!all || all[0] !== kind || all[1] <= 0) return own.none();
    const [x, long] = where(all[1] * all[2]);
    const y = FLOOR - (kind === "own" ? 54 : 15);
    const aside = Math.sign(long) * Math.max(0, 46 - Math.abs(long) / 2); // a short arrow has its name a little further out
    own.set(x, y, long, 0, all[3], [x + long / 2 - aside, y - 30]);
  }

  ground(name) {
    this.floor.style.display = name === "space" ? "none" : "";
    this.stars.style.display = name === "space" ? "" : "none";
    this.slab.setAttribute("class", FLOORS[name] ?? "wood");
    this.seams.setAttribute("class", `${FLOORS[name] ?? "wood"}-lines`);
    const gone = this.now.gone % 200;
    this.seams.setAttribute("d", Array.from({ length: 14 }, (_, n) => `M${(-900 - gone + n * 200).toFixed(1)} 0v26`).join(""));
    [...this.stars.children].forEach((one, n) => one.setAttribute("cx", (((n * n * 137 - this.now.gone) % 1000) + 1000) % 1000 - 100));
  }
}
