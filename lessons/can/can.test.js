// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { LINES as AGAIN, THINGS as BUTTONS, WIRES as CABLES } from "../bus/table.js";
import { HOLES, strip } from "../drawing/parts.js";
import { APART, ASKED, BEARS, CABLE, CARD, CARDS, CELL, EIGHT, HALF, LIFTED, LINES, LOOSE, MEASURED, MESSAGES, MOST, NAMES, OFF, ONE, PLACES, RATES, ROUNDS, SENT, SLOW, THREE, TWO, WITHOUT, ZERO, alone, bitLasts, bitsOf, crc, echo, ends, fields, heard, heardAlone, judgeApart, judgeLifted, judgeLoad, judgeThree, load, mostBits, pair, plainBits, race, roundTrip, shape, show, together, waits } from "./can.js";
import { BETWEEN, FULL, JOIN, PAIR, SIXTY, STEPS, THINGS, WIRES, reads, table } from "./table.js";
import { WORDS } from "./words.js";

const TONGUES = ["bn", "en"];
const times = Array.from({ length: 2000 }, (_, n) => n / 250);

test("noise spoils one wire, and leaves the difference of a twisted pair alone", () => {
  assert.ok(times.every((at) => Math.abs(shape(at * 9)) <= 1));
  assert.deepEqual([LINES.low, LINES.high].map((one) => show(one)), ["0.83", "2.48"]);
  assert.equal(MOST, 3.5);
  const wrong = (noise, read) => SENT.filter((bit, n) => times.some((clock) => read(n + 0.5, noise, clock * 5) !== bit)).length;
  assert.equal(wrong(0.8, (...own) => heardAlone(alone(...own))), 0);
  assert.equal(wrong(2.5, (...own) => heardAlone(alone(...own))), SENT.length);
  const between = (twisted) => (at, noise, clock) => {
    const [h, l] = pair(at, noise, clock, twisted);
    return heard(h - l);
  };
  assert.equal(wrong(MOST, between(true)), 0);
  assert.equal(wrong(0.8, between(false)), 0);
  assert.equal(wrong(MOST, between(false)), SENT.length);
  for (const at of times) for (const one of pair(at, MOST)) assert.ok(one >= BEARS[0] - 1e-9 && one <= BEARS[1] + 1e-9);
  assert.deepEqual([ZERO[0] - ZERO[1], ONE[0] - ONE[1], heard(APART.zero), heard(APART.one), heard(0.7)], [2, 0, 0, 1, null]);
  assert.deepEqual([heard(5.2 - 3.2), show(5.2 - ZERO[0]), show(3.2 - ZERO[1])], [0, "1.7", "1.7"]); // goal a
  assert.equal(LOOSE, 0.4);
  for (const tongue of TONGUES) assert.ok(JSON.stringify(WORDS[tongue]).includes(`${LOOSE * 100}%`));
});

test("the end of the cable", () => {
  assert.deepEqual([echo(Infinity), echo(CABLE), echo(0)], [1, 0, -1]);
  for (const ohms of [20, 110, 130, 600]) assert.ok(Math.abs(Math.round(echo(ohms) * 100)) > 1); // only 120 says "nothing"
  assert.deepEqual([1, 2, 3, 4].map(ends), [120, 60, 40, 30]); // 30: goal c
  assert.equal(show(1 / CABLE, 4), "0.0083");
  assert.equal(show(together(WITHOUT.ohms) / 1000, 0), "5");
  assert.ok(together(ends(2)) < 10);
});

test("the smallest ID goes first, and its message stays whole", () => {
  assert.equal(NAMES, 2048);
  for (let n = 0; n < 500; n++) {
    const ids = [(n * 641 + 3) % 2032, (n * 1289 + 77) % 2032, (n * 283 + 1500) % 2032];
    if (new Set(ids).size < 3) continue;
    const { all, wire, wins, stops } = race(ids);
    assert.equal(ids[wins], Math.min(...ids));
    assert.deepEqual(wire, all[wins]);
    stops.forEach((stop, who) => stop !== null && assert.deepEqual([all[who][stop], wire[stop]], [1, 0]));
  }
  const goal = race([0b01011000100, 0b01010101001, 0b01010110000]);
  assert.deepEqual([goal.wins, goal.stops], [1, [4, null, 6]]); // goal d
  assert.deepEqual([race(TWO).wins, race(TWO).stops], [0, [null, 1]]); // “at the second bit”
  assert.deepEqual([race(THREE).wins, race(THREE).stops], [1, [7, null, 3]]); // the eighth and the fourth
  assert.deepEqual(ROUNDS.map((ids) => race(ids).wins === 1), [false, true, false]); // the learner loses, wins and loses
  assert.deepEqual(race([0b10110, 0b10011], CARD), { all: [[1, 0, 1, 1, 0], [1, 0, 0, 1, 1]], wire: [1, 0, 0, 1, 1], stops: [2, null], wins: 1 }); // goal h
  assert.deepEqual(CARDS.map((two) => race(two, CARD).wins), [1, 0, 1]);
  for (const id of [...Object.values(MESSAGES), ...ROUNDS.flat(), ...THREE]) assert.ok(id < 2 ** PLACES && id >> 4 !== 127); // Bosch: the seven highest bits are never all 1
  for (const tongue of TONGUES) THREE.forEach((id) => assert.ok(WORDS[tongue].practice[1].how.includes(bitsOf(id).join(""))));
});

test("the bits of a message, against Davis and others", () => {
  assert.deepEqual([plainBits(EIGHT), mostBits(EIGHT), plainBits(0), mostBits(0)], [111, 135, 47, 55]);
  for (let bytes = 0; bytes <= EIGHT; bytes++) assert.equal(mostBits(bytes), 8 * bytes + 47 + Math.floor((34 + 8 * bytes - 1) / 4)); // their equation 1
  assert.equal(fields(EIGHT).length, 9);
  const bits = Array.from({ length: 83 }, (_, n) => (n * n) % 3 & 1);
  let long = BigInt(`0b${bits.join("")}`) << 15n; // the same division, done as at school
  for (let n = 97n; n >= 15n; n--) if ((long >> n) & 1n) long ^= 0xc599n << (n - 15n);
  assert.equal(crc(bits), Number(long));
  for (let n = 0; n < bits.length; n++) assert.notEqual(crc(bits.map((bit, k) => (k === n ? 1 - bit : bit))), crc(bits));
});

test("how full a bus is, against the Robotics Wiki", () => {
  // "How fast a bus is": seven joints, 8 bytes each way at 1 Mbit/s, need 1.89 ms; at 200 rounds that is 37.8% of the time, at 500 it is 94.5%
  assert.equal(show((2 * 7 * mostBits(EIGHT)) / 1000), "1.89");
  assert.deepEqual([load(7, 200), load(7, 500)].map((one) => show(one, 1)), ["37.8", "94.5"]);
  assert.equal(show(load(9, 150), 1), "36.5"); // goal g
  assert.equal(show(load(ASKED.motors, ASKED.rate, ASKED.kilo * 1000), 1), "64.8");
  assert.deepEqual([waits(), waits(250000)], [135, 540]); // goal e
  assert.equal(OFF.at / OFF.step, 32);
  assert.equal(HALF, 50);
});

test("how long it may be: there and back within half of a bit", () => {
  assert.deepEqual(Object.values(RATES).map(({ kilo, metres }) => roundTrip(metres) / bitLasts(kilo)), [0.4, 0.5, 0.5]);
  assert.equal(2 * SLOW, 10);
});

test("the numbers that are typed", () => {
  assert.deepEqual([2, 3.8, 1.9, 5].map(judgeApart), ["right", "sum", "middle", "wrong"]);
  assert.equal(show(MEASURED[0] - MEASURED[1]), "2");
  assert.deepEqual([show(ZERO[0] - MEASURED[0]), show(ZERO[1] - MEASURED[1])], ["0.6", "0.6"]);
  const [bits, speed] = [2 * ASKED.motors * ASKED.rate, ASKED.kilo * 1000];
  assert.deepEqual([64.8, 65, (bits * 135 * 50) / speed, (bits * 111 * 100) / speed, (bits * 64 * 100) / speed, 0.648, 7].map(judgeLoad), ["right", "right", "half", "plain", "data", "share", "wrong"]);
  assert.deepEqual([40, 60, 120, 360, 0.3, 80].map(judgeThree), ["right", "two", "one", "added", "none", "wrong"]);
  assert.deepEqual([3.5, 3.3, 1.5, 2, 0.5, 5].map(judgeLifted), ["right", "right", "cell", "same", "minus", "wrong"]);
});

const known = (name) => THINGS[name]?.legs ?? WIRES[name];
const spot = (name) => (HOLES.includes(name) ? strip(name) : name);
/** Whether metal alone joins two places, with the slider of the knob at one of its ends. */
function shorted(lies, from, to, end) {
  const pairs = [...lies].flatMap((name) => (WIRES[name] ? [WIRES[name]] : THINGS[name].kind === "knob" ? [[THINGS[name].legs[1], THINGS[name].legs[end]]] : [])).map((two) => two.map(spot));
  const near = new Set([from]);
  for (let turn = 0; turn < 12; turn++) for (const [a, b] of pairs) if (near.has(a) || near.has(b)) near.add(a).add(b);
  return near.has(to);
}

test("on the table: nothing in one hole twice, and no step in any order makes a short", () => {
  for (const [step, { lines }] of Object.entries(STEPS)) for (let some = 0; some < 2 ** lines.length; some++) {
    const ticked = new Set(lines.map((_, n) => n).filter((n) => (some >> n) & 1));
    const { lies } = table(step, ticked);
    for (const end of [0, 2]) for (const [plus, minus] of [["battery +", "battery −"], ["cell +", "cell −"]]) assert.ok(!shorted(lies, plus, minus, end), `step ${step}, lines ${[...ticked]}`);
    const inOrder = [...ticked].every((n, k) => n === k);
    const holes = [...lies].flatMap(known).filter((one) => HOLES.includes(one));
    if (inOrder) assert.equal(new Set(holes).size, holes.length, `step ${step}, line ${ticked.size}`);
  }
  const upper = Object.values(STEPS).flatMap(({ begins, lines }) => [...begins, ...lines.flatMap((line) => line.add ?? [])]).flatMap(known).filter((one) => /^[A-J]/.test(one));
  assert.ok(upper.every((one) => one[0] >= "F")); // the two buttons stay below
  const buttons = AGAIN.flatMap((line) => line.add ?? []).flatMap((name) => BUTTONS[name]?.legs ?? CABLES[name]);
  assert.deepEqual(upper.filter((one) => buttons.map(spot).includes(spot(one))), []);
});

test("what the meter shows, line by line", () => {
  const shows = (step) => STEPS[step].lines.map((_, n) => {
    const { shows: value } = reads(table(step, new Set(Array.from({ length: n + 1 }, (__, k) => k))));
    return value === null ? null : Math.round(value * 100) / 100;
  });
  assert.deepEqual(shows(SIXTY), [0, 120, 60, 40]);
  assert.deepEqual(shows(PAIR), [0, 0, 0, 0, 0, FULL / 2, LIFTED, LIFTED + CELL]);
  assert.deepEqual(shows(BETWEEN), [CELL, CELL, CELL]);
  for (const turned of [0, 2, 6]) assert.equal(reads({ ...table(BETWEEN, new Set([0])), turned }).shows, CELL);
});

test("the text names the holes of the table, and the lines of the two buttons are those of the lesson before", () => {
  for (const tongue of TONGUES) {
    for (const step of [SIXTY, PAIR, BETWEEN]) WORDS[tongue].build[step].ticks.forEach((words, n) => {
      const { add = [], take = [], touch = [] } = STEPS[step].lines[n];
      const mine = [...add, ...(take[0] === "redLow" ? take : [])].flatMap(known).concat(touch).filter((one) => HOLES.includes(one));
      assert.deepEqual((words.match(/\b[A-J]\d+\b/g) ?? []).toSorted(), [...new Set(mine)].filter((one) => /^[A-J]/.test(one)).toSorted(), `${tongue}, step ${step}, line ${n + 1}`);
      for (const [rail, name] of [["P", /\+ rail/], ["N", /− rail/]]) if (mine.some((one) => one[0] === rail)) assert.match(words, name);
    });
    WORDS[tongue].build[JOIN].ticks.forEach((words, n) => {
      const mine = (AGAIN[n].add ?? []).flatMap((name) => BUTTONS[name]?.legs ?? CABLES[name]).filter((one) => /^[A-J]\d/.test(one));
      assert.deepEqual((words.match(/\b[A-J]\d+\b/g) ?? []).toSorted(), mine.toSorted());
    });
  }
});

test("the numbers in the text are those of this file, and it gives no goal away", () => {
  for (const tongue of TONGUES) {
    const said = JSON.stringify(WORDS[tongue]);
    for (const one of ["3.5 + 3.5 = 7", "1 V ÷ 0.0083 A = 120 Ω", "2.9 − 0.9 = 2 V", "2 × 12 × 135 = 3240", "324000 ÷ 500000 = 64.8%", "256 ÷ 8 = 32", "120 ÷ 3 = 40"]) assert.ok(said.includes(one), `${tongue}: ${one}`);
    for (const one of ["01011000100", "01010101001", "01010110000", "10110", "10011", "5.2 V", "30 Ω", "540", "150", "36.5"]) assert.doesNotMatch(said, new RegExp(`(?<!\\d)${one.replace(".", "\\.")}(?!\\d)`), `${tongue} gives a goal away`);
  }
  assert.equal(Math.round(1 / 0.0083), 120);
});
