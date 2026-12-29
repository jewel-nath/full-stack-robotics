import assert from "node:assert/strict";
import { test } from "node:test";

import { HOLES, strip } from "../drawing/parts.js";
import { BUILD, SHOWN } from "./programs.js";
import { EDGE, KEY, LEDS, LINES, PINS, RESISTORS, STRAPPING, WIRES, endsOf, lies } from "./table.js";
import { BUTTON, COUNT, DAYS, EXTRA, FULL, HOLD, LAP, LAST, LETTERS, MINUTE, QUICK, ROUND, STATES, amps, answered, beat, behind, believed, blind, counting, horn, judgeButton, judgeLate, judgeLongest, judgeMended, judgeSlow, letter, looks, overTheEnd, printing, round, show, stops, turns, wallAfter, wrapped } from "./time.js";
import { WORDS } from "./words.js";

const near = (value, goal, off = 0.001) => assert.ok(Math.abs(value - goal) <= off, `${value} is not ${goal}`);
const said = (part, n) => JSON.stringify(WORDS.en[part][n]);

test("with a delay of 1000 ms the robot looks at 1.4 m and at 0.4 m, and hits after 0.8 s more", () => {
  assert.deepEqual(looks(2000, 2800).map(wallAfter), [1400, 400]);
  assert.equal(stops(2000), null);
  assert.equal(blind(1000), 1000);
  assert.equal(wallAfter(2800), 0);
});

test("of the delays that the slider has, 600 ms stops by luck", () => {
  const good = Array.from({ length: 10 }, (_, n) => (n + 1) * 100).filter((delay) => stops(2 * delay) !== null);
  assert.deepEqual(good, [100, 200, 300, 400, 600]);
  assert.equal(show(wallAfter(stops(ROUND)) / 1000, 1), "0.3");
});

test("the clock begins at 0 again after 49.7 days, and a subtraction does not mind", () => {
  near(DAYS, 49.7, 0.02);
  assert.equal(show(LAST), "4,294,967,200");
  assert.equal(wrapped(404 - LAST), 500);
  assert.equal(404 - LAST + FULL, 500);
  assert.equal(new Uint32Array([404 - LAST])[0], wrapped(404 - LAST)); // as real 32 bits do it
  const { byNext, bySince } = overTheEnd(600);
  assert.deepEqual(byNext.slice(0, 13), Array.from({ length: 13 }, (_, n) => (n + 1) * ROUND)); // in every round, up to the end
  assert.ok(byNext[13] > 500);
  assert.deepEqual(bySince, [504]);
});

test("a beat of last = now ends with a round, and falls behind", () => {
  assert.equal(beat(7), 504);
  assert.equal(beat(20), 500);
  assert.equal(behind(MINUTE, 7)[0], 480);
  near(behind(60 * MINUTE, 7)[0] / 1000, 28.8);
  for (let each = 1; each <= 20; each += 1) for (let n = 1; n <= MINUTE; n += 1) assert.ok(behind(n, each)[1] < each);
  assert.deepEqual(turns(500, 7, 1600), [504, 1008, 1512]);
  assert.deepEqual(turns(500, 7, 1600, false), [504, 1001, 1505]);
});

test("a round is as long as its jobs, and a print in every round fills the store", () => {
  assert.equal(round({ echo: true }).all, 24);
  assert.equal(round({ print: true }).all, 50);
  assert.deepEqual(round({ echo: true, print: true }).jobs.map(({ ms }) => ms), [1, 23, 26]);
  assert.equal(LETTERS * letter(9600), 50);
  assert.equal(printing(1, 1)[0], 1); // the first line fits in
  for (const echo of [false, true]) near(printing(12, echo ? 24 : 1).at(-1), round({ echo, print: true }).all);
  near(printing(12, 24, QUICK).at(-1), round({ echo: true, print: true, baud: QUICK }).all);
});

test("who divides by 10 ms believes 3 m/s in a round of 60", () => {
  assert.equal(believed(10), 0.5);
  assert.equal(believed(60), 3);
  assert.equal(believed(60, true), 0.5);
});

test("with states the stop button waits for one round in every state, with delays until the last is over", () => {
  assert.equal(LAP, 2600);
  for (let at = 0; at < 2 * LAP; at += 13) {
    assert.ok(answered(at, true) - at <= ROUND);
    if (at % LAP >= STATES[0][1]) assert.equal(answered(at, false) % LAP, 0);
  }
  assert.equal(answered(1000, false) - 1000, 1600);
});

test("a count is right only when one has written before the other reads", () => {
  const orders = (a, b) => (a + b ? [...(a ? orders(a - 1, b).map((one) => `A${one}`) : []), ...(b ? orders(a, b - 1).map((one) => `B${one}`) : [])] : [""]);
  const all = orders(3, 3);
  assert.equal(all.length, 20);
  assert.deepEqual(all.filter((one) => counting(one).count === COUNT + 2), ["AAABBB", "BBBAAA"]);
  assert.ok(all.every((one) => counting(one).over && counting(one).count > COUNT));
});

test("Practice: the horn makes the gap, and the numbers are judged", () => {
  const { seen, sounds } = horn(5000);
  const gaps = seen.slice(1).map((one, n) => [seen[n], one - seen[n]]).filter(([, long]) => long > ROUND);
  assert.deepEqual(gaps.map(([from]) => from), sounds);
  assert.deepEqual([2000, 20, 1020, 2, 30, 5].map(judgeLate), ["right", "once", "beat", "seconds", "round", "wrong"]);
  assert.deepEqual([45, 22.5, 25, 20].map(judgeButton), ["right", "mean", "largest", "wrong"]);
  assert.equal(BUTTON.reduce((a, b) => a + b), 45);
});

test("Build: what the programs print is judged as it was measured", () => {
  for (const one of [1199, 1200, 1201, 1203]) assert.equal(judgeLongest(one), "right");
  assert.equal(judgeLongest(600), "once");
  for (const one of [0, 1, 4]) assert.equal(judgeMended(one), "right");
  assert.equal(judgeMended(1200), "old");
  for (const one of [30, 31, 34]) assert.equal(judgeSlow(one), "right");
  assert.equal(judgeSlow(1), "before");
  near(amps(3.3), 3.9, 0.05);
  near(amps(5), 9.1, 0.05);
  for (const [name, loop] of Object.entries(BUILD.loops)) assert.ok(BUILD.board[name].includes(loop));
  assert.ok(BUILD.loops.waits.split(`delay(${HOLD})`).length === 3 && BUILD.loops.slow.includes(`delay(${EXTRA})`));
});

test("Build: each pin leads through its resistor and its LED to the − rail, and none of them has a job when the chip starts", () => {
  for (const pin of Object.values(PINS)) assert.ok(EDGE.includes(pin) && !STRAPPING.includes(pin) && Number(pin) < 34, pin);
  for (const [name, pin] of Object.entries(PINS)) if (name !== "button") assert.match(BUILD.board.waits, new RegExp(`\\b${name} = ${pin}\\b`));
  assert.match(BUILD.board.waits, new RegExp(`BUTTON = ${PINS.button}\\b`));
  const holes = [...Object.values(RESISTORS), ...Object.values(LEDS), KEY, ...Object.values(WIRES)].flat().filter((one) => !EDGE.includes(one));
  assert.deepEqual(holes.filter((one) => !HOLES.includes(one)), []);
  assert.equal(new Set(holes).size, holes.length); // one thing in each hole
  for (const one of "ABC") {
    const [[pin, first], [a, b], [long, short], [minus, rail]] = [WIRES[`pin${one}`], RESISTORS[`saver${one}`], LEDS[`led${one}`], WIRES[`minus${one}`]];
    assert.equal(pin, PINS[one]);
    assert.equal(strip(first), strip(a));
    assert.equal(strip(b), strip(long));
    assert.equal(strip(short), strip(minus));
    assert.notEqual(strip(long), strip(short));
    assert.equal(strip(rail), "-");
  }
  assert.equal(strip(WIRES.pinKey[1]), strip("F26"));
  assert.equal(strip(WIRES.minusKey[0]), strip("F28"));
  assert.equal(strip(WIRES.ground[1]), "-");
});

test("Build: the list names every hole that is used", () => {
  const { ticks } = WORDS.en.build[1];
  assert.equal(ticks.length, LINES.length);
  LINES.forEach((names, n) => names.flatMap(endsOf).filter((one) => HOLES.includes(one) && one[0] !== "-").forEach((one) => assert.ok(ticks[n].includes(one), `${one} in line ${n + 1}`)));
  assert.equal(lies(new Set(LINES.keys())).size, LINES.flat().length);
  assert.equal(Object.keys(WIRES).length, 9);
});

test("what the text works out is right", () => {
  assert.equal(34 * 30, 1020);
  assert.equal(17 * 30, 510);
  assert.equal(beat(EXTRA), 510);
  assert.equal((510 * 60) / 1000, 30.6);
  assert.ok(said("learn", 6).includes("÷ 9600 = 0.05 s"));
  assert.equal((48 * 10) / 9600, 0.05);
const shown = [SHOWN.waits(1000), SHOWN.clock, SHOWN.both(1000, 1000), SHOWN.end, SHOWN.drift, SHOWN.round({ echo: true, print: true }), SHOWN.speed(true), SHOWN.pieces, SHOWN.whole, SHOWN.gap, SHOWN.late, SHOWN.ever, SHOWN.jobs(BUTTON), ...Object.values(BUILD.loops)];
  for (const line of shown.flatMap((one) => one.split("\n"))) assert.ok(line.length <= 42, line); // or it is too small on a phone
});
