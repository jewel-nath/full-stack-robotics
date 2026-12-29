// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { HOLES, strip } from "../drawing/parts.js";
import { JOBS } from "./driven.js";
import { BESIDE, BOARDS, PROGRAMS, plan } from "./programs.js";
import { ANGLE, ARM, LIGHT, POWER, STEPS, THINGS, VOLTS, WIRES, table } from "./table.js";
import { ASKED, BITS, CHANGE, CHIP, CLOCK, CRYSTAL, DRIVER, FINE, LOST, UNO, beatsFor, changed, driven, duty, isOn, judgeAngle, judgeBits, judgePulse, judgeRounds, judgeVolts, jump, longer, mostBits, numberFor, output, pulse, rounds, show, steps, turnsTo } from "./timer.js";
import { WORDS } from "./words.js";

/** Each of these stands on that screen, in both languages. */
const says = (part, n, ...all) => ["bn", "en"].forEach((tongue) => all.forEach((one) => assert.ok(JSON.stringify(WORDS[tongue][part][n]).includes(one), `${tongue} ${part} ${n + 1} does not say ${one}`)));

test("three numbers make a frequency and a duty", () => {
  assert.equal(rounds(CLOCK, 80, 999), 1000);
  assert.equal(duty(250, 999), 0.25);
  assert.equal(rounds(CLOCK, 160, 999), 500); // twice the prescaler, half the frequency
  assert.equal(Array.from({ length: 10 }, (_, n) => isOn(n, 3)).filter(Boolean).length / 10, duty(3, 9)); // counted beat by beat, it is the same
  assert.deepEqual([duty(0, 9), duty(10, 9), duty(12, 9)], [0, 1, 1]);
});

test("the Uno's two frequencies come out of its counters", () => {
  const beats = UNO.clock / UNO.prescaler;
  assert.equal(show(beats), "250,000");
  assert.deepEqual([beats / UNO.once, beats / UNO.there].map((one) => show(one, 0)), ["977", "490"]);
  says("learn", 5, "250,000", "977 Hz", "490 Hz");
});

test("bits against frequency, as in the table of Espressif's manual", () => {
  assert.deepEqual([1000, 5000, 10000].map((hertz) => mostBits(hertz)), [16, 13, 12]); // TRM, table 28.2-1
  assert.equal(beatsFor(20000), 4000);
  assert.deepEqual([mostBits(20000), mostBits(20000, CRYSTAL)], [11, 10]);
  assert.equal(CLOCK / 20000 / 2 ** 11, 1.953125);
  for (const { hertz, bits } of Object.values(JOBS)) assert.ok(bits <= mostBits(hertz));
  assert.ok(12 > mostBits(20000)); // the faulty line of Practice
  says("learn", 4, "4000", "2048", "4096");
});

test("a servo lives on a twentieth of the steps", () => {
  assert.deepEqual([show(steps(8), 1), show(jump(8)), show(steps(16), 0), pulse(1.5, 16)], ["12.8", "7.03", "3277", 4915]);
  for (const bits of [8, 12, 16]) for (const angle of [-45, -20, 0, 31, 45]) assert.ok(Math.abs(turnsTo(angle, bits) - angle) <= jump(bits) / 2 + 1e-9);
  assert.equal(JOBS.servo.number, 4915);
  for (const tongue of ["bn", "en"]) assert.ok(["4915", "65,536"].every((one) => WORDS[tongue].names.whys.servo.includes(one)));
});

test("an L298 loses 1.2 µs of each pulse, and at 100 kHz and 10 % it is never all on", () => {
  assert.equal(show(LOST), "1.2");
  assert.deepEqual([driven(20), driven(100)].map(({ round, order, full }) => [round, order, show(full)]), [[50, 5, "3.8"], [10, 1, "0"]]);
  const most = (order) => Math.max(...Array.from({ length: 1000 }, (_, n) => output(n / 100, order)));
  assert.equal(most(5), 1);
  assert.ok(most(1) > 0.5 && most(1) < 1);
  const samples = Array.from({ length: 100000 }, (_, n) => output(n / 1e4, 5) >= 1 - 1e-9).filter(Boolean).length / 1e4;
  assert.ok(Math.abs(samples - driven(20).full) < 0.01); // the curve is all on for as long as the sum says
  assert.ok(driven(DRIVER.most).full > 0);
  says("learn", 7, "2.7 µs", "1.5", "1.2 µs", "40 kHz");
});

test("a new value in mid-round is missed, and with a second box it waits", () => {
  const long = (second) => [0, 1].map((n) => changed(second).slice(n * 10, (n + 1) * 10).filter((one) => one.on).length);
  assert.deepEqual([long(false), long(true)], [[10, CHANGE.to], [CHANGE.from, CHANGE.to]]);
});

test("Practice: each answer, and the usual mistakes", () => {
  assert.equal(rounds(ASKED.clock, ASKED.prescaler, ASKED.top), 10000);
  assert.equal(duty(ASKED.compare, ASKED.top), 0.25);
  assert.deepEqual([10, 2000 / 199, 10000, 80, 25, 7].map(judgeRounds), ["right", "top", "hertz", "whole", "duty", "wrong"]);
  assert.deepEqual([beatsFor(FINE.hertz, FINE.clock), mostBits(FINE.hertz, FINE.clock)], [1600, 10]);
  assert.deepEqual([10, 11, 9, 1600, 1024, 14].map(judgeBits), ["right", "over", "under", "beats", "steps", "wrong"]);
  assert.equal(pulse(CHIP.ms, CHIP.bits), 256);
  assert.deepEqual([256, 5120, 0.0625, pulse(1, 12), 307, 100].map(judgePulse), ["right", "whole", "share", "one", "middle", "wrong"]);
});

test("Build: a number for 1 V and one for 30°", () => {
  assert.deepEqual([numberFor(3.3, 1024), numberFor(5, 255)].map((one) => Math.round(one)), [310, 51]);
  assert.deepEqual([310, 1024, 0.3, 3379, 700].map(judgeVolts(3.3, 1024)), ["right", "full", "share", "turned", "wrong"]);
  assert.deepEqual([51, 255, 0.2, 90].map(judgeVolts(5, 255)), ["right", "full", "share", "wrong"]);
  assert.deepEqual([show(longer, 3), pulse(longer, BITS), Math.round(longer * 1000)], ["1.833", 1502, 1833]);
  assert.deepEqual([1502, 1229, pulse(3 - longer, BITS), 1.833, 100].map(judgeAngle(false)), ["right", "middle", "back", "milli", "wrong"]);
  assert.deepEqual([1833, 1500, 1167, 1.833].map(judgeAngle(true)), ["right", "middle", "back", "milli"]);
  says("build", 6, "1.833", "1502", "1833", "16,384");
});

test("the programs follow the board", () => {
  for (const [name, board] of Object.entries(BOARDS)) {
    const all = Object.values(PROGRAMS).map((make) => make(board));
    assert.ok(all.every((one) => one.split("\n").every((line) => line.length <= 58)), name);
    assert.ok(name === "uno" ? all.every((one) => !one.includes("ledc")) : all.every((one) => !one.includes("analogWrite")), name);
    const { parts, connections } = JSON.parse(plan(name));
    const known = new Set(parts.map(({ id }) => id));
    for (const ends of connections) for (const end of ends.slice(0, 2)) assert.ok(known.has(end.split(":")[0]) || end.startsWith("$"), end);
    for (const pin of [board.lamp, board.servo]) assert.ok(connections.some((one) => one[0].endsWith(`:${pin}`)));
    const bits = name === "s3" ? CRYSTAL : CLOCK;
    if (name !== "uno") assert.ok(board.full === 2 ** 10 && 10 <= mostBits(board.hertz, bits) && BITS <= mostBits(50, bits));
  }
  assert.equal(BESIDE, BOARDS.uno.servo + 1);
});

/** Which holes and pins are joined by wires and by the strips under them. */
function joinedAt({ lies }) {
  const spot = (one) => (HOLES.includes(one) ? strip(one) : one);
  const groups = new Map();
  const find = (one) => (groups.has(one) && groups.get(one) !== one ? find(groups.get(one)) : one);
  for (const [name, ends] of Object.entries(WIRES)) {
    if (!lies.has(name)) continue;
    const [a, b] = ends.map(spot);
    for (const each of [a, b]) if (!groups.has(each)) groups.set(each, each);
    groups.set(find(a), find(b));
  }
  return (a, b) => find(spot(a)) === find(spot(b));
}

test("the circuit of Build does what its text says", () => {
  const all = (step) => table(step, new Set(STEPS[step].lines.keys()));
  for (const one of [...Object.values(THINGS).flatMap(({ legs }) => legs), ...Object.values(WIRES).flat()]) assert.ok(HOLES.includes(one) || /^(pin|servo|battery) /.test(one), one);
  const lamp = joinedAt(all(LIGHT));
  assert.ok(lamp("pin lamp", "B17") && strip("B12") === strip("D12") && lamp("D7", "pin GND") && !lamp("pin lamp", "pin GND"));
  const filter = joinedAt(all(VOLTS));
  assert.ok(!all(VOLTS).lies.has("led") && filter("pin lamp", "C17") && strip("C22") === strip("B22") && filter("N22", "pin GND"));
  const arm = all(ARM);
  const same = joinedAt(arm);
  assert.ok(!arm.lies.has("signal") && same("pin servo", "B17") && strip("B12") === strip("A12") && same("A12", "servo signal"));
  assert.ok(same("battery +", "servo +") && same("battery −", "servo −") && same("battery −", "pin GND"));
  for (const pin of ["pin servo", "pin GND", "servo signal"]) assert.ok(!same("battery +", pin), pin); // 6 V never get to the board
  assert.ok(same(THINGS.helper.legs[0], "battery +") && same(THINGS.helper.legs[1], "battery −")); // the long leg at +
  for (const step of [POWER, ANGLE]) assert.deepEqual(new Set(STEPS[step].begins), arm.lies);
  for (const step of Object.keys(STEPS)) { // no two legs in one hole
    const { lies } = all(step);
    const holes = [...lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one));
    assert.equal(new Set(holes).size, holes.length, `step ${step}`);
  }
  says("build", 1, "A17", "B17", "B12", "D12", "D7", "A7");
  says("build", 2, "C17", "C22", "B22");
  says("build", 4, "B17", "B12", "A17", "A12");
});
