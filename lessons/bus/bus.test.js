// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { HOLES, strip } from "../drawing/parts.js";
import { ASKED, BAUD, BYTES, CLOCKS, FRAME, HIGH, HIGHEST, INSIDE, LOAD, LOW, MOTION, NOBODY, OWN, RACE, SECOND, SECRET, SHARE, SPEED, STOPS, CLOCKED, TWICE, VOLTS, WRONG, bitsOf, called, clocked, codeOf, hex, i2c, judgeTime, judgeTrace, judgeTwice, lasts, least, letterOf, levelAt, placesOf, read, rise, show, spi, uart, uartEdges, uartTime, valueOf } from "./bus.js";
import { JOIN, LINES, THINGS, WIRES, table } from "./table.js";
import { WORDS } from "./words.js";

const TONGUES = ["bn", "en"];
const A = codeOf("A");

test("a letter by UART: ten bits, the lowest first", () => {
  assert.equal(uart(A).join(""), "0100000101");
  assert.equal(uart(75).join(""), "0110100101"); // goal a
  for (let byte = 0; byte < 256; byte++) {
    assert.equal(uart(byte).length, FRAME);
    assert.deepEqual(read(uartEdges(byte)), { ...read(uartEdges(byte)), byte, whole: true });
  }
  assert.deepEqual([A, 66, 67, 72, 77, 87, 83].map((one) => placesOf(one)), ["1 + 64", "2 + 64", "1 + 2 + 64", "8 + 64", "1 + 4 + 8 + 64", "1 + 2 + 4 + 16 + 64", "1 + 2 + 16 + 64"]);
});

test("a reader with another baud", () => {
  const with_ = (baud, byte = A) => read(uartEdges(byte), BAUD / baud);
  const wrong = with_(WRONG);
  assert.deepEqual([wrong.byte, wrong.whole, letterOf(wrong.byte)], [6, false, ""]);
  assert.equal(wrong.looks.slice(1, 9).map((one) => one.level).join(""), "01100000"); // the start once more, 1 1, then only 0
  for (const letter of ["A", "C", "H", "z"]) for (const off of [-0.05, -0.02, 0.02, 0.05]) assert.deepEqual([with_(BAUD * (1 + off), codeOf(letter)).byte, with_(BAUD * (1 + off), codeOf(letter)).whole], [codeOf(letter), true], `${letter} ${off}`);
  assert.equal(with_(BAUD * 0.94).byte, 193);
  assert.equal(show(0.5 / 9.5, 3), "0.053");
  assert.deepEqual([read(uartEdges(TWICE), 0.5).byte, letterOf(30)], [30, ""]);
});

test("how long it takes, as the text and the wiki say", () => {
  assert.deepEqual([9600, 19200, 115200].map((baud) => Object.values(lasts(baud))), [["104.2", "1042"], ["52.1", "521"], ["8.68", "86.8"]]);
  assert.equal(show(uartTime(BYTES, SPEED) * 1000), "8.33");
  assert.equal(show(uartTime(60, 38400) * 1000, 1), "15.6"); // goal c
  assert.equal(Math.floor(1 / uartTime(BYTES, SPEED)), 120);
  assert.deepEqual(RACE.map((one) => show(one.milli, one.milli < 1 ? 2 : 1)), ["8.7", "9.3", "2.3", "0.81", "0.04"]);
  // Robotics Wiki, "How fast a bus is": 1 Mbaud is 100,000 bytes a second, and the round of an SO-101 has 136 bytes, 1.36 ms on the wire of 5.36 ms
  assert.equal(show(1 / uartTime(1, 1e6), 0), "100000");
  const [joints, around, each, reads, writes] = [6, 8, 6, 8, 4];
  const bytes = around + joints + joints * (each + reads) + around + joints * (1 + writes);
  const round = uartTime(bytes, 1e6) * 1000 + joints * 0.5 + 1;
  assert.deepEqual([bytes, show(round), show((uartTime(bytes, 1e6) * 1e5) / round, 1)], [136, "5.36", "25.4"]);
  assert.equal(LOAD, 100);
});

test("I2C: the data changes only while the clock is low, but for start and stop", () => {
  for (const [byte, ack] of [[called(MOTION), 0], [called(NOBODY), 1], [255, 0], [0, 1]]) {
    const { sda, scl } = i2c(byte, ack);
    const broken = sda.filter(([time, level], n) => n && level !== sda[n - 1][1] && levelAt(scl, time) === 1).map(([time, level]) => [Math.floor(time), level]);
    assert.deepEqual(broken, [[0, 0], [10, 1]]); // it falls for the start, and rises for the stop
    const seen = Array.from({ length: 9 }, (_, n) => levelAt(sda, n + 1 + (CLOCKED + STOPS) / 2));
    assert.deepEqual(seen, [...bitsOf(byte, HIGHEST), ack]);
  }
  assert.deepEqual([MOTION, SECOND, 0x42].map((one) => [hex(one), one]), [["0x68", 104], ["0x69", 105], ["0x42", 66]]);
  assert.equal(placesOf(SECOND, HIGHEST), "64 + 32 + 8 + 1");
  assert.equal(bitsOf(called(MOTION), HIGHEST).join(" "), "1 1 0 1 0 0 0 0");
  assert.equal(valueOf([1, 1, 0, 1, 0, 1, 1], HIGHEST.slice(1)), 107); // goal e
});

test("SPI: both bytes are read where the clock rises", () => {
  const { cs, sck, mosi, miso } = spi(A, 82);
  const rises = sck.filter(([time, level]) => level === 1 && time > 0).map(([time]) => time);
  assert.equal(rises.length, 8);
  assert.deepEqual([mosi, miso].map((one) => valueOf(rises.map((time) => levelAt(one, time)), HIGHEST)), [A, 82]);
  assert.ok(rises.every((time) => levelAt(cs, time) === 0));
});

test("pull-ups, against the formula of NXP and the example of Texas Instruments", () => {
  assert.equal(Math.log((1 - LOW) / (1 - HIGH)).toFixed(4), "0.8473");
  assert.ok(Math.abs(SHARE - 0.8473) < 0.003);
  assert.equal(show(300 / (0.8473 * 200), 2), "1.77"); // kΩ at most for 200 pF at 400 kbit/s
  assert.equal(show(least, 0), "967");
  assert.deepEqual([rise(4.7), rise(2.2), rise(INSIDE)].map((one) => show(one, 0)), ["400", "187", "3825"]);
  assert.ok(rise(4.7) < CLOCKS.slow.rise && rise(4.7) > CLOCKS.fast.rise && rise(2.2) < CLOCKS.fast.rise && rise(INSIDE) > CLOCKS.slow.rise);
  assert.deepEqual([show(rise(20, 50), 0), rise(20, 50) < 1000, rise(20, 50) < 300], ["850", true, false]); // goal f
  const top = (kilo, { rate }) => Math.max(...Array.from({ length: 4000 }, (_, n) => clocked(((1 + (n * 3) / 4000) * 1e9) / rate, kilo, rate))); // without the first period, which begins full
  assert.ok(top(2.2, CLOCKS.fast) > 0.99 * VOLTS && top(47, CLOCKS.fast) < HIGH * VOLTS);
});

test("what is asked in Practice and Build", () => {
  assert.deepEqual([ASKED, 202, 166, 172, 50].map(judgeTrace(ASKED)), ["right", "turned", "shifted", "swapped", "wrong"]);
  assert.deepEqual([8.33, 8.3, 6.67, 0.00833, 0.83, 8333, 5].map(judgeTime), ["right", "right", "eight", "seconds", "bytes", "micro", "wrong"]);
  assert.deepEqual([30, 67, 15, 6].map(judgeTwice), ["right", "same", "start", "wrong"]);
  assert.equal(new Set(OWN.map((one) => uart(codeOf(one)).filter((level) => !level).length)).size, OWN.length);
  assert.equal(ASKED - A, 18);
  for (const letter of SECRET) {
    const kinds = [codeOf(letter), valueOf(bitsOf(codeOf(letter)), HIGHEST), valueOf(uart(codeOf(letter)).slice(0, 8)), 255 - codeOf(letter)];
    assert.equal(new Set(kinds).size, 4, letter);
    assert.ok(!OWN.includes(letter));
  }
});

test("the circuit of Build: the one of Logic level, nothing in one hole twice, no short, and the text names the same holes", () => {
  const all = new Set(LINES.keys());
  const { lies, whole } = table(all);
  const holes = [...lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one));
  assert.equal(new Set(holes).size, holes.length);
  assert.ok(whole && !table(new Set([0, 1, 2, 3, 4, 5])).whole);
  const spot = (name) => (HOLES.includes(name) ? strip(name) : name);
  const pairs = [...lies].filter((name) => WIRES[name] || THINGS[name].kind !== "ohms").map((name) => (WIRES[name] ?? (THINGS[name].kind === "key" ? THINGS[name].legs.slice(0, 2) : THINGS[name].legs.slice(-2))).map(spot));
  const near = new Set(["battery +"]);
  for (let turn = 0; turn < 12; turn++) for (const [a, b] of pairs) if (near.has(a) || near.has(b)) near.add(a).add(b);
  assert.ok(!near.has("battery −"));
  for (const tongue of TONGUES) WORDS[tongue].build[JOIN].ticks.forEach((words, n) => {
    const meant = (LINES[n].add ?? []).flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one));
    const named = words.match(/\b[A-J]\d+\b/g) ?? [];
    assert.deepEqual(named.toSorted(), meant.filter((one) => /^[A-J]/.test(one)).toSorted(), `${tongue}, line ${n + 1}`);
    for (const [rail, name] of [["P", /\+ rail/], ["N", /− rail/]]) if (meant.some((one) => one[0] === rail)) assert.match(words, name, `${tongue}, line ${n + 1}`);
  });
});

test("the numbers in the text are those of this file", () => {
  for (const tongue of TONGUES) {
    const said = JSON.stringify(WORDS[tongue]);
    for (const one of ["1 + 2 + 64 = 67", "6 × 16 + 8 = 104", "2 + 4 = 6", "0.5 ÷ 9.5 = 0.053", "0.85 × 45 × 100 = 3825 ns", "(3.3 − 0.4) ÷ 0.003 = 967 Ω", "1 + 2 + 16 + 64 = 83", "480 ÷ 57600 = 0.00833 s = 8.33 ms", "64 + 32 + 8 + 1 = 105 = 0x69", "2 + 4 + 8 + 16 = 30", "72 = 64 + 8", "1 ÷ 0.000104 s = 9600 baud"]) assert.ok(said.includes(one), `${tongue}: ${one}`);
    for (const one of ["38,400", "38400", "GPS", "20 kΩ", "107"]) assert.ok(!said.includes(one), `${tongue} gives a goal away: ${one}`);
  }
  assert.equal(Math.round(1 / 0.000104 / 100) * 100, BAUD);
});
