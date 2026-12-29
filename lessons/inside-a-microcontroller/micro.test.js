// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { HOLES, strip } from "../drawing/parts.js";
import { BAUD, BEATS, BUFFER, BYTES, CLEARS, COUNTED, DRIVER, ENABLE, GIVES, HOLD, IN, INSIDE, LAMP, LOADS, LONG, MASK, OTHER, OUT, SETS, STRAPS, beat, bitsIn, drives, faster, hex, judgeBit, judgeFaster, judgeMask, judgeShare, judgeSteady, judgeTime, lasting, lost, sending, share, show, tied, waiting } from "./micro.js";
import { BOARDS, PROGRAMS, off, on, plan } from "./programs.js";
import { STEPS, THINGS, WIRES, table } from "./table.js";
import { WORDS } from "./words.js";

const TONGUES = ["bn", "en"];
const screen = (tongue, name) => JSON.stringify(WORDS[tongue].learn.concat(WORDS[tongue].practice, WORDS[tongue].build).find((one) => one.name === WORDS[tongue][name[0]][name[1]].name));
/** Each of these stands on that screen, in both languages. */
const says = (part, n, ...all) => TONGUES.forEach((tongue) => all.forEach((one) => assert.ok(screen(tongue, [part, n]).includes(one), `${tongue} ${part} ${n + 1} does not say ${one}`)));

test("how long a beat is, and how far light gets in it", () => {
  assert.deepEqual([beat(BEATS.esp), beat(BEATS.uno)].map(({ ns, metres }) => [show(ns, 1), show(metres, 2)]), [["4.2", "1.25"], ["62.5", "18.74"]]);
  assert.equal(show(lasting(1000)), "4.17");
  says("learn", 2, "4.2 ns", "1.25", "62.5 ns", "18.7");
});

test("a register, its addresses, and what two make of it who read, change and write", () => {
  assert.deepEqual([OUT, SETS, CLEARS, ENABLE, IN].map((one) => hex(one)), ["0x3FF44004", "0x3FF44008", "0x3FF4400C", "0x3FF44020", "0x3FF4403C"]);
  assert.equal(lost(), 1 << OTHER);
  assert.deepEqual(bitsIn(1 << LAMP), [0, 0, 0, 1, 0, 0, 0, 0]);
  says("learn", 3, hex(OUT));
  says("learn", 4, hex(IN));
  says("learn", 6, hex(SETS), hex(CLEARS));
  assert.deepEqual([BOARDS.esp.set, BOARDS.esp.clear, BOARDS.esp.read], [SETS, CLEARS, IN].map((one) => hex(one)));
  const far = (one) => [one.set, one.clear, one.read].map((at) => Number(at) & 0xfff);
  assert.deepEqual(far(BOARDS.s3), far(BOARDS.esp)); // the same places behind another beginning
});

test("what hangs on a pin", () => {
  assert.deepEqual(Object.values(LOADS).map((one) => show(one, 1)), ["3.9", "39.4", "500"]);
  assert.ok(LOADS.lamp < GIVES.first && LOADS.lamps > GIVES.first && LOADS.motor > 10 * GIVES.most);
  says("learn", 5, "0.0039 A", "3.9 mA", "39 mA", "500 mA");
});

test("20 bytes leave by themselves", () => {
  assert.equal((BYTES * 10) / BAUD, sending.ms / 1000);
  assert.deepEqual([show(sending.ms, 1), show(Math.round(sending.beats / 1000) * 1000)], ["1.7", "417,000"]);
  says("learn", 8, "1.7 ms", "417,000", String(BUFFER));
});

test("the motor jumps before the first line, and 10 kΩ keep it still", () => {
  assert.deepEqual([waiting(), waiting({ held: true }), waiting({ pulled: false })].map((one) => show(one)), ["2.54", "0.57", "0"]);
  assert.deepEqual([waiting(), waiting({ held: true }), waiting({ pulled: false })].map(drives), [true, false, false]);
  assert.equal(show((DRIVER.down * HOLD) / (DRIVER.down + HOLD) / 1000, 1), "9.4");
  assert.equal(show((3.3 * 9.4) / (45 + 9.4)), "0.57"); // as the text does the sum
  assert.equal(INSIDE + DRIVER.down, 195000);
  says("learn", 11, "2.54 V", "195");
  says("learn", 12, "0.57 V", "9.4", "0.7 V");
  assert.deepEqual(Object.keys(STRAPS), ["0", "2", "5", "12", "15"]);
});

test("Practice: the mask, the time, and a sensor that holds pin 12 up", () => {
  assert.equal(hex(MASK), "0x2000");
  assert.deepEqual([2000, 8192, 4000, 1000, 13, 0, 7].map(judgeMask), ["right", "decimal", "above", "below", "number", "zeros", "wrong"]);
  assert.equal(show(lasting(LONG)), "250");
  assert.deepEqual([250, 0.25, show(lasting(LONG, BEATS.uno)).replace(",", ""), LONG / 15].map(Number).map(judgeTime), ["right", "milli", "uno", "turned"]);
  assert.equal(show(tied, 1), "2.7");
  assert.ok(tied > 0.75 * 3.3); // a sure 1
});

test("Build: a third of the time, and three of seven with one beat more", () => {
  assert.deepEqual([share(), share(1)].map((one) => show(5 * one)), ["1.67", "2.14"]);
  assert.equal(show(faster, 0), "10");
  assert.equal(show(COUNTED.wokwi[0] / COUNTED.wokwi[1], 0), "11");
  assert.deepEqual([1.67, 2.5, 5, 0, 3.4].map((one) => judgeShare(one, 5, true)), ["right", "half", "steady", "none", "other"]);
  assert.deepEqual([1.4, 3.3].map((one) => judgeShare(one, 3.3, false)), ["own", "steady"]);
  assert.deepEqual([4.8, 0, 2].map(judgeSteady(5)), ["right", "none", "part"]);
  assert.deepEqual([3.3, 1].map(judgeSteady(3.3)), ["right", "part"]);
  assert.deepEqual([0.1, 1, 11].map(judgeFaster), ["turned", "same", "right"]);
  assert.deepEqual([1, 0].map(judgeBit), ["right", "zero"]);
});

test("the programs follow the board", () => {
  assert.equal(on(BOARDS.esp), "*(volatile uint32_t*)0x3FF44008 = 1 << 4;");
  assert.equal(off(BOARDS.uno), "*(volatile uint8_t*)0x2B &= ~(1 << 4);");
  for (const [name, board] of Object.entries(BOARDS)) {
    for (const make of Object.values(PROGRAMS)) assert.ok(make(board).split("\n").every((line) => line.length <= 58), name);
    const { parts, connections } = JSON.parse(plan(name));
    const known = new Set(parts.map(({ id }) => id));
    for (const [from, to] of connections) for (const end of [from, to]) assert.ok(known.has(end.split(":")[0]) || end.startsWith("$"), end);
    assert.ok(connections.some((one) => one[0].endsWith(`:${board.button}`)));
  }
  assert.ok(!PROGRAMS.beats(BOARDS.esp).includes("noInterrupts")); // an ESP32 that is kept from them restarts
});

/** All holes that are joined on the table: the strips under them, what lies there, and which wires lead on. */
function joinedAt(now, { without = [] } = {}) {
  const spot = (one) => (HOLES.includes(one) ? strip(one) : one);
  const groups = new Map();
  const find = (one) => (groups.has(one) && groups.get(one) !== one ? find(groups.get(one)) : one);
  const join = (a, b) => {
    for (const each of [a, b]) if (!groups.has(each)) groups.set(each, each);
    groups.set(find(a), find(b));
  };
  for (const [name, [a, b]] of Object.entries(WIRES)) if (now.lies.has(name) && !without.includes(name)) join(spot(a), spot(b));
  return (a, b) => find(spot(a)) === find(spot(b));
}

test("the circuit of Build does what its text says", () => {
  for (const { legs } of Object.values(THINGS)) for (const leg of legs) assert.ok(HOLES.includes(leg), leg);
  for (const ends of Object.values(WIRES)) for (const end of ends) assert.ok(HOLES.includes(end) || end.startsWith("pin "), end);
  const all = (step) => table(step, new Set(STEPS[step].lines.keys()));
  const lamp = all(1);
  const same = joinedAt(lamp);
  assert.ok(same("pin 4", THINGS.ohms.legs[0]) && strip(THINGS.ohms.legs[1]) === strip(THINGS.led.legs[0]) && same(THINGS.led.legs[1], "pin GND"));
  assert.ok(!same("pin 4", "pin GND"));
  const button = joinedAt(all(3));
  assert.ok(button("pin key", THINGS.button.legs[1]) && button("pin GND", THINGS.button.legs[0]) && !button("pin key", "pin GND"));
  const filter = all(5);
  const kept = joinedAt(filter);
  assert.ok(!filter.lies.has("led") && kept("pin 4", THINGS.filter.legs[0]) && strip(THINGS.filter.legs[1]) === strip(THINGS.tank.legs[0]) && kept(THINGS.tank.legs[1], "pin GND"));
  for (const step of Object.keys(STEPS)) { // no two legs in one hole
    const { lies } = all(step);
    const holes = [...Object.entries(THINGS), ...Object.entries(WIRES).map(([name, legs]) => [name, { legs }])].filter(([name]) => lies.has(name)).flatMap(([, { legs }]) => legs).filter((one) => HOLES.includes(one));
    assert.equal(new Set(holes).size, holes.length, `step ${step}`);
  }
  says("build", 1, "A17", "B17", "B12", "D12", "D7", "A7");
  says("build", 3, "E2", "E4", "F2", "F4", "A4", "A2");
  says("build", 5, "C17", "C22", "B22");
});
