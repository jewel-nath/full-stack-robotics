// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { CLEAR, EXACT, FRAME, GAP, LEVEL, LIDAR, ONE_OFF, PAIR, PARTS, PER_DEGREE, PER_G, PITCH, POWER, RANGE, READ, STEPS, STILL, SUM, TURNING, TWO_OFF, WRITES, bitsIn, both, decode, field, halves, hex, judgeClear, judgeFingers, judgeHex, judgePair, judgePitch, lidar, placesOf, say, signed, signed16, sumOf, swapped, written } from "./bits.js";
import { ANSWERS, PROGRAM } from "./programs.js";
import { WORDS } from "./words.js";

const TONGUES = ["bn", "en"];
const told = (tongue) => JSON.stringify(WORDS[tongue]);

test("a byte as places, as hex and with a sign", () => {
  assert.deepEqual([placesOf(100), placesOf(0x4b), hex(0x4b)], ["64 + 32 + 4", "64 + 8 + 2 + 1", "0x4B"]);
  assert.equal(bitsIn(0b10110101).join(""), "10110101");
  assert.deepEqual([0b10110101, hex(0b10110101), 0x3c, bitsIn(0x3c).join("")], [181, "0xB5", 60, "00111100"]); // goals a and b
  for (let byte = 0; byte < 256; byte++) {
    assert.equal(parseInt(hex(byte)), byte);
    assert.equal(signed(byte), new Int8Array([byte])[0]);
  }
  assert.deepEqual([signed(127), signed(128), signed(255), signed(0x9c)], [127, -128, -1, -100]); // the last one is goal c
});

test("two bytes, as a computer keeps them", () => {
  const view = new DataView(new ArrayBuffer(2));
  for (const value of [0, 1, 255, 256, 1000, 0x4000, 0x7fff, 0x8000, 0xffff]) {
    const [high, low] = halves(value);
    assert.equal(both(high, low), value);
    view.setUint8(0, high);
    view.setUint8(1, low);
    assert.deepEqual([view.getInt16(0), view.getUint16(0, true)], [signed16(value), swapped(value)]);
  }
  assert.deepEqual([halves(1000), say(both(...LEVEL) / PER_G), say(swapped(both(...LEVEL)) / PER_G, 3)], [[3, 232], "1", "0.004"]);
  assert.deepEqual([both(...STILL), signed16(both(...STILL)), say(both(...STILL) / PER_DEGREE), say(-1 / PER_DEGREE, 3)], [65535, -1, "500", "−0.008"]);
  const gyro = both(0xfe, 0x0c); // goal d
  assert.deepEqual([say(signed16(gyro) / PER_DEGREE, 1), say(swapped(gyro) / PER_DEGREE, 1)], ["−3.8", "25.4"]);
  assert.equal(65536 - 3, 65533); // goal e
  assert.equal((PER_DEGREE * RANGE.degrees[0]) / RANGE.degrees[1], 65.5); // as the maker says it for ±500 °/s
});

test("masks on the registers of the MPU-6050", () => {
  const now = POWER.first | POWER.clock;
  assert.deepEqual([WRITES.plain(now), WRITES.wake(now), WRITES.sleep(WRITES.wake(now)), ~POWER.sleep & 0xff].map((one) => hex(one)), ["0x00", "0x01", "0x41", "0xBF"]);
  assert.deepEqual([0, 1, 2, 3].map((n) => hex(field(n).whole)), ["0x20", "0x28", "0x30", "0x38"]);
  assert.deepEqual([hex(~RANGE.field & 0xff), hex(field(2).cleared), hex(field(2).shifted), (RANGE.first | (2 << 3)) === RANGE.first], ["0xE7", "0x20", "0x10", true]);
  assert.deepEqual([(0x69 >> 5) & 1, hex(0x69 & ~(1 << 3)), hex((0x69 & ~0x18) | (2 << 3))], [1, "0x61", "0x71"]); // goal f
});

test("the frame of the BNO085, against what its maker makes of it", () => {
  assert.equal(PARTS.reduce((sum, [, bytes]) => sum + bytes, 0), FRAME.length);
  assert.deepEqual(decode(FRAME), { heading: 0.01, pitch: -1.1, roll: 20.85, push: [-371, -20, 977], sum: 0xe7, sent: 0xe7 });
  assert.deepEqual([hex(sumOf(ONE_OFF)), decode(ONE_OFF).pitch, hex(sumOf(TWO_OFF)), decode(TWO_OFF).pitch, decode(TWO_OFF).roll], ["0xE8", -1.09, "0xE7", -1.09, 20.84]);
  assert.deepEqual([both(PITCH[1], PITCH[0]), both(PITCH[1], PITCH[0]) - 65536], [65426, -110]);
  assert.deepEqual(lidar(LIDAR), { cm: 169, sum: 0x11 });
  for (const tongue of TONGUES) for (const frame of [FRAME, LIDAR]) assert.ok(told(tongue).includes(written(frame)), tongue);
});

test("the program reads this very frame, and what stands beside its lines is what the frame says", () => {
  const lines = PROGRAM.split("\n");
  assert.equal([...PROGRAM.matchAll(/"([\dA-F ]+)"/g)].map(([, bytes]) => bytes).join(""), written(FRAME));
  const { heading, pitch, roll, push, sum, sent } = decode(FRAME);
  const says = { heading, pitch, roll, up: push[2], sum: hex(sum).toLowerCase(), sent: hex(sent).toLowerCase() };
  assert.deepEqual(Object.entries(ANSWERS).map(([n, answer]) => [/print\("(\w+)"/.exec(lines[n])[1], answer]), Object.entries(says).map(([name, value]) => [name, String(value)]));
});

test("0.1 + 0.2", () => {
  assert.deepEqual([String(SUM), SUM === 0.3, SUM - 0.3 === GAP, Math.fround(0.1) + Math.fround(0.2) === Math.fround(0.3)], ["0.30000000000000004", false, true, false]);
  assert.equal(Math.fround(Math.fround(0.1) + Math.fround(0.2)), Math.fround(0.3)); // in float it comes out right
  const true3 = (3n * 2n ** 54n * 100n) / 10n - BigInt(0.3 * 2 ** 54) * 100n; // hundredths of a gap
  assert.equal(Number(true3) / 100, EXACT);
  assert.deepEqual([STEPS[10], STEPS[10] === 1, STEPS[11] > 1], [0.9999999999999999, false, true]);
});

test("Practice and Build judge what people write", () => {
  assert.deepEqual([47, 35, 17, 9].map(judgeHex), ["right", "ten", "added", "wrong"]);
  assert.deepEqual([both(...PAIR), 11265, 45, 144, 7].map(judgePair), ["right", "swapped", "added", "side", "wrong"]);
  assert.deepEqual([CLEAR.byte & ~16, READ], [0x48, 47]);
  assert.deepEqual([48, 72, 10, 58, 0, 99].map(judgeClear), ["right", "decimal", "only", "same", "prefix", "wrong"]);
  assert.deepEqual([31, 32, 5].map(judgeFingers), ["right", "next", "count"]);
  assert.deepEqual([-1.1, 1.1, 654.26, -110, 376.31, -279.05, 65426, 2].map(judgePitch), ["right", "right", "sign", "hundredth", "swapped", "swapped", "raw", "wrong"]);
  assert.deepEqual(TURNING.map((one) => swapped(one) / 100), [0, 2.56, 5.12, 7.68]);
});
