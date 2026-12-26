// What lies on the balance on each screen, and what is written below it.

import { Balance, heap, mass } from "../drawing/balance.js";
import { svg } from "../drawing/draw.js";
import { ANSWERS, DISTANCE, FARE, PRINTER, TIME, short } from "./formula.js";

const PARTING = 1.3; // s that the heaps are seen before all but one of them leave
const SPEED = ANSWERS.a;
const M = "1\u00a0m"; // on a weight that stands for a metre
const [WIDE, STEP] = [54, 58]; // of a weight, and from one to the next
const WHOLE = { kind: "weight", words: M, worth: 1, wide: WIDE, high: 46 };
const HALF = { ...WHOLE, words: "½", worth: 0.5, wide: WIDE / 2 };
const F = { force: 6, times: 3, each: 2 }; // what lies there for F = m × a: any numbers would do, and none of them is written

const named = (count) => heap("packet", count, "speed", SPEED, { across: 2, wide: 92, high: 58 }); // the packets of the first screens
const lettered = (count, words, worth) => heap("packet", count, words, worth, { across: count > 4 ? 4 : 2, wide: 62, high: 52 });
const metres = (count, words = M) => heap("weight", count, words, 1, { across: count > 6 ? 4 : 3 });

/** Any number of metres: whole weights, and a piece of one beside them. */
function pieces(number) {
  const [whole, rest] = [Math.floor(number + 1e-9), number % 1 > 1e-9 ? number % 1 : 0];
  if (!rest) return metres(whole);
  const row = Math.min(3, whole) * STEP; // the weights beside which the piece stands
  const at = whole > 3 ? 0 : (-rest * WIDE) / 2;
  return [...metres(whole).map((one) => ({ ...one, x: one.x + at })), ...heap("weight", 1, half(rest), 1, { only: rest, at: at + row / 2 + WIDE / 2, id: "piece" })];
}
const half = (rest) => (Math.abs(rest - 0.5) < 1e-9 ? "½" : "");

/** Six weights part into four heaps of one and a half: the two in the middle are cut, and each half goes to its side. */
function parted(words = M) {
  return [0, -64].flatMap((y, row) => [
    ...[-1, 1].map((side) => ({ ...WHOLE, words, id: `weight-${row * 3 + side + 1}`, x: side * 78, y })),
    ...[-1, 1].map((side) => ({ ...HALF, id: `half-${row}-${side}`, x: side * 36, y, from: [(side * WIDE) / 4, -row * (WHOLE.high + 4)] })),
  ]);
}
const one = (words = M) => [{ ...WHOLE, words, id: "weight-0", x: -15, y: 0 }, { ...HALF, id: "half-0--1", x: 27, y: 0 }];

/** Each scene gets what the learner has done, the words, and for how many seconds nothing has changed. Its test sees to it that = stands only where both pans are equal. */
export const SCENES = {
  "learn-1": ({ off }, { names }) => ({ things: [metres(off ? DISTANCE - 1 : DISTANCE), named(TIME)], lines: [{ left: names.way, right: names.product }, { left: `${off ? DISTANCE - 1 : DISTANCE}`, right: `${names.speed} × ${TIME}`, sign: off ? "≠" : "=" }] }),

  "learn-2": ({ left, right }) => ({ things: [left, right].map((count) => heap("weight", count, "1", 1, { across: count > 6 ? 4 : 3 })), lines: [{ left: `${left}`, right: `${right}`, sign: left === right ? "=" : "≠" }] }),

  "learn-3": ({ guess }, { names: { speed } }, time) => {
    const start = { left: `${DISTANCE}`, right: `${speed} × ${TIME}` };
    const then = (left, right, done, cut) => [start, { left: `${DISTANCE} ${done}`, right: `${speed} × ${TIME} ${done}`, cut }, { left, right }];
    if (guess === 0) return { things: [metres(3), named(2)], lines: then("3", `${speed} × 2`, "÷ 2") };
    if (guess === 1) return { things: time < PARTING ? [parted(), named(TIME)] : [one(), named(1)], lines: time < PARTING ? [start] : then(short(SPEED), speed, "÷ 4", { right: ["× 4 ÷ 4"] }) };
    if (guess === 2) return { things: [mass(DISTANCE * TIME, { words: `${DISTANCE * TIME}\u00a0m` }), heap("packet", 16, "", SPEED, { across: 8, wide: 31, high: 32 })], lines: then(`${DISTANCE * TIME}`, `${speed} × 16`, "× 4") };
    return { things: [metres(DISTANCE), named(TIME)], lines: [start] };
  },

  "learn-5": ({ d, t }) => ({ things: [metres(d), lettered(t, "v", d / t)], lines: [{ left: "d", right: "v × t" }, { left: `${d}`, right: `v × ${t}` }] }),

  "learn-6": ({ d, t, divide }, _, time) => {
    const start = { left: "d", right: "v × t" };
    if (!divide) return { things: [metres(d), lettered(t, "v", d / t)], lines: [start] };
    const parting = d === DISTANCE && t === TIME && time < PARTING;
    const things = parting ? [parted(), lettered(t, "v", d / t)] : [d === DISTANCE && t === TIME ? one() : pieces(d / t), lettered(1, "v", d / t)];
    return { things, lines: [start, { left: "d ÷ t", right: "v × t ÷ t", cut: { right: ["× t ÷ t"] } }, { left: "d ÷ t", right: "v" }] };
  },

  "learn-7": ({ times }) => {
    const start = { left: `${TIME}`, right: [`${DISTANCE}`, "v"] };
    if (times) return { things: [lettered(TIME, "v", SPEED), metres(DISTANCE, "1")], lines: [start, { left: `${TIME} × v`, right: `${DISTANCE} ÷ v × v`, cut: { right: ["÷ v × v"] } }, { left: `${TIME} × v`, right: `${DISTANCE}` }], how: "stay" };
    const four = heap("weight", TIME, "1", 1, { across: 2, wide: 62, high: 52 }); // each as large as a packet of v, which takes its place
    return { things: [four, heap("packet", 1, `${DISTANCE}\u00a0÷\u00a0v`, TIME, { wide: 100, high: 58 })], lines: [{ left: "t", right: ["d", "v"] }, start], how: "stay" };
  },

  "learn-8": ({ divide }, _, time) => {
    const start = { left: `${TIME} × v`, right: `${DISTANCE}` };
    if (!divide) return { things: [lettered(TIME, "v", SPEED), metres(DISTANCE, "1")], lines: [start] };
    const things = time < PARTING ? [lettered(TIME, "v", SPEED), parted("1")] : [lettered(1, "v", SPEED), one("1")];
    return { things, lines: [start, { left: `${TIME} × v ÷ ${TIME}`, right: `${DISTANCE} ÷ ${TIME}`, cut: { left: [`${TIME} ×`, `÷ ${TIME}`] } }, { left: "v", right: short(SPEED) }] };
  },

  "learn-9": ({ minus, divide }) => {
    const { start, each, money } = FARE;
    const [left, far] = [money - start, (money - start) / each];
    const kilometres = (count, at = 0) => heap("packet", count, "d", far, { across: 4, wide: 46, high: 42, at });
    const first = { left: `${money}`, right: `${start} + ${each} × d` };
    const taken = { left: `${left}`, right: `${each} × d` };
    if (minus && divide) return { things: [mass(far), kilometres(1)], lines: [taken, { left: `${left} ÷ ${each}`, right: `${each} × d ÷ ${each}`, cut: { right: [`${each} ×`, `÷ ${each}`] } }, { left: `${far}`, right: "d" }] };
    if (minus) return { things: [mass(left), kilometres(each)], lines: [first, { left: `${money} − ${start}`, right: `${start} + ${each} × d − ${start}`, cut: { right: [`${start} +`, `− ${start}`] } }, taken] };
    if (divide) return { things: [mass(money / each), [...mass(start / each, { at: -46 }), ...kilometres(1, 46)]], lines: [first, { left: `${money} ÷ ${each}`, right: `${start} ÷ ${each} + d` }, { left: short(money / each), right: `${short(start / each)} + d` }] };
    return { things: [mass(money), [...mass(start, { at: -98 }), ...kilometres(each, 44)]], lines: [first] };
  },

  "learn-10": ({ guess }) => {
    const { force, times, each } = F;
    const [first, steps] = [{ left: "F", right: "m × a" }, ["− m", "÷ m", "× m"]];
    const packets = (count, at = 0) => heap("packet", count, "a", each, { across: 3, wide: 62, high: 52, at });
    const wide = 104; // the same for each: nobody knows how much F is
    if (guess === null) return { things: [mass(force, { words: "F", wide }), packets(times)], lines: [first] };
    const left = `F ${steps[guess]}`;
    const things = [
      [mass(force - times, { words: left, wide }), [...packets(times, -46), ...heap("slip", 1, "− m", -times, { wide: 74, high: 48, at: 94 })]],
      [mass(force / times, { words: left, wide }), packets(1)],
      [mass(force * times, { words: left, wide }), packets(times * times)],
    ][guess];
    return { things, lines: [first, { left, right: guess === 1 ? "a" : `m × a ${steps[guess]}` }] };
  },

  "practice-2": ({ line, guess }) => {
    const { warm, each, all, found } = PRINTER;
    const parts = (count, words, worth, at = 0) => heap("packet", count, words, worth, { across: 3, wide: 62, high: 52, at });
    const [start, left] = [{ left: `${all}`, right: `${warm} + ${each} × n` }, all - warm];
    if (line === null && guess === 1) return { things: [mass(left), parts(each, "n", left / each)], lines: [start, { left: `${all} − ${warm}`, right: `${warm} + ${each} × n − ${warm}`, cut: { right: [`${warm} +`, `− ${warm}`] } }, { left: `${left}`, right: `${each} × n` }] }; // as it should have gone on
    if (line === null) return { things: [mass(all), [...mass(warm, { at: -100 }), ...parts(each, "n", left / each, 42)]], lines: [start] };
    return [
      { things: [mass(all), [...mass(warm, { at: -100 }), ...parts(each, `${found}`, found, 42)]], lines: [start, { left: `${all}`, right: `${warm} + ${each} × ${found}`, sign: "≠" }, { left: `${all}`, right: `${warm + each * found}`, sign: "≠" }] },
      { things: [mass(each * found), parts(each, `${found}`, found)], lines: [{ left: `${all + warm}`, right: `${each} × n` }, { left: `${all + warm}`, right: `${each} × ${found}` }, { left: `${all + warm}`, right: `${each * found}` }] },
      { things: [mass(found), parts(1, `${found}`, found)], lines: [{ left: `${found}`, right: "n" }, { left: `${found}`, right: `${found}` }] },
    ][line];
  },
};

export class Scales {
  /** `press(side)` hears a weight that was touched. Without it the weights only lie there. */
  constructor(words, state, press) {
    Object.assign(this, { words, state, balance: new Balance(press) });
    this.node = svg("svg", { class: "scales-picture", viewBox: "0 0 800 700", role: "group" }, this.balance.node);
  }

  open(key) {
    Object.assign(this, { key, was: null, shown: null, time: PARTING }); // whoever comes back sees the end
  }

  update(seconds) {
    const { state, balance, key, words } = this;
    const now = JSON.stringify(state);
    this.time = this.was !== null && now !== this.was ? 0 : this.time + seconds;
    this.was = now;
    const { things, lines, how } = SCENES[key](state, words, this.time);
    const asked = JSON.stringify([things, lines]);
    if (asked !== this.shown) balance.show(things, lines, this.shown === null ? "once" : how);
    this.shown = asked;
    balance.update(seconds);
  }
}
