// Run with: npm test
// Checks the numbers that the lesson shows, what its text calculates, the example of the Robotics Wiki, and the circuits that it asks people to build, tick by tick.
import assert from "node:assert/strict";
import { test } from "node:test";
import { HOLES, strip } from "../drawing/parts.js";
import { JOIN, MEASURE, OPEN, SOFTLY, STEPS, THINGS, TOUCHES, WIRES, table } from "./table.js";
import { ARM, BARE, BLADE, CABLE, CELL, COAT, COPPER, FULL_OF, FUSED, FUSES, HUGE, LIGHTLY, LINE, LOAD, LOADED, LOOSE, PACK, PLAIN, ROOM, RUBBED, SIZES, SOFT, WHEEL, areaOf, bears, built, cableOhms, fuseFor, heated, judgeCable, judgeForetold, judgeFuse, judgeLost, loadOhms, lost, ohmsOf, opens, reaches, shorted, surge, wireFor } from "./wire.js";
import { WORDS } from "./words.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);
const done = (count) => new Set(Array.from({ length: count }, (_, n) => n));
const size = (mm2) => SIZES.find((one) => one.size === mm2);

test("the worked example of the Robotics Wiki: 12 A over 1 m from 22.4 V, a 15 A fuse and 14 AWG", () => {
  const warm = 1 + 0.00393 * 50; // its copper has 70 °C
  const volts = lost(12, 1, areaOf(14)) * warm * (0.017241 / COPPER);
  close(volts, 0.238, 0.0006);
  close(volts * 12, 2.86, 0.01);
  close((volts / 22.4) * 100, 1.06, 0.01);
  assert.equal(FUSES.find((one) => one >= 1.25 * 12), 15);
  assert.ok(size(1.5).closed < 15 && size(2.5).closed > 15);
});

test("copper by the American wire gauge", () => {
  for (const [awg, mm2] of [[14, 2.08], [18, 0.823], [20, 0.518], [24, 0.205]]) close(areaOf(awg), mm2, 0.002);
  close(areaOf(17) / areaOf(20), 2, 0.01); // three less is twice the copper
  for (const [awg, ohms] of [[22, 0.53], [24, 0.84], [26, 1.34], [28, 2.12]]) close((10 * COPPER) / areaOf(awg), ohms);
});

test("volts lost on the way to the arm and to the wheel", () => {
  close(ohmsOf(ARM.long, ARM.size), 0.069, 0.0005);
  close(lost(ARM.amps, ARM.long, ARM.size), 0.24);
  close(0.24 / PACK.volts, 0.02, 0.001);
  close(0.24 / 5, 0.05);
  close(0.24 * ARM.amps, 0.84);
  close(lost(WHEEL.amps, WHEEL.long, WHEEL.size), 0.55);
  close(PACK.volts - 0.55, 12.05);
  assert.deepEqual([0.55, 0.275, 0.069, 12.05, 3].map(judgeLost), ["right", "one", "ohms", "left", "wrong"]);
});

test("what a wire bears: more when it is thicker, less closed in, and half in a bundle of four pairs", () => {
  for (const place of ["free", "closed", "bundle"]) SIZES.slice(1).forEach((one, n) => assert.ok(bears(one, place) > bears(SIZES[n], place)));
  for (const one of SIZES) {
    assert.ok(one.free > one.closed);
    close(bears(one, "bundle"), one.closed / 2);
  }
});

test("our copper warms as the k of IEC 60364 says: 115 A in 1 mm² lead from 70 to 160 °C in a second", () => {
  close(heated({ size: 1, from: 70, amps: () => 115 }).warm, 160, 0.5);
});

test("the short: 126 A, 160 °C after half a second, about 290 after one", () => {
  const more = 1 + 0.00393 * (ROOM - 20);
  close(shorted()(ohmsOf(ARM.long, ARM.size) * more), 126, 0.5);
  close(PACK.volts / 0.1, 126);
  close(reaches(BARE, COAT.gives), 0.5, 0.04);
  close(BARE.warm, 290, 2);
  close(BARE.warm - ROOM, 265, 2);
  const grams = 2 * 100 * (ARM.size / 100) * 8.96; // 2 m of 0.5 mm²
  close(grams, 9, 0.05);
  close(126 * 126 * 0.07, 1100, 15);
  close(1100 / 3.45, 320, 2);
  assert.ok(COAT.always < COAT.gives);
});

test("with a 5 A fuse it is over after 0.002 s, and the wire is hardly warmer", () => {
  close(FUSED.ended, 0.002, 0.0004);
  assert.ok(FUSED.warm - ROOM < 1);
  close(shorted(BLADE.ohms[5])(ohmsOf(ARM.long, ARM.size)), 108, 0.5);
  close(BLADE.melts[5] / 108 ** 2, 0.002, 0.0003);
});

test("a fuse of 40 A stays whole at 30 A, while the wire gets too hot in 6 s", () => {
  assert.ok(LOOSE < HUGE);
  close(reaches(LIGHTLY, COAT.gives), 6, 0.1);
});

test("how long a 5 A fuse lasts agrees with the table of its maker", () => {
  LINE.slice(1).forEach(([amps, seconds], n) => assert.ok(amps > LINE[n][0] && seconds < LINE[n][1]));
  assert.equal(opens(5), Infinity);
  assert.equal(opens(5.5), Infinity);
  const between = (amps, least, most) => assert.ok(opens(amps) >= least && opens(amps) <= most, `${amps} A: ${opens(amps)} s`);
  between(6.75, 0.75, 600);
  between(8, 0.25, 50);
  between(10, 0.15, 5);
  between(17.5, 0.08, 0.5);
  between(30, 0, 0.1);
  close(opens(50), 0.01, 0.001);
  close(BLADE.melts[5] / 50 ** 2, opens(50), 0.0002);
});

test("fuse and wire for a current", () => {
  assert.deepEqual([3.5, 6, 11, 15].map(fuseFor), [5, 10, 15, 20]);
  assert.deepEqual([5, 10, 15, 20].map((one) => wireFor(one).size), [0.5, 1, 2.5, 4]);
  for (let takes = 0.5; takes <= 15; takes += 0.5) {
    const fuse = fuseFor(takes);
    assert.ok(takes <= fuse * LOADED + 1e-9 && wireFor(fuse).closed >= fuse, `${takes} A`);
  }
  assert.equal(PLAIN.bears, size(1).closed);
  assert.deepEqual([10, 8, 15, 7.5, 5, 9].map(judgeFuse), ["right", "between", "large", "tight", "small", "none"]);
  close(PLAIN.amps / 7.5, 0.8);
});

test("the numbers of the goals, which the lesson does not name", () => {
  close(lost(6, 5, 1.5), 0.69);
  assert.equal(fuseFor(17), 25);
  assert.equal(wireFor(25).size, 6);
  assert.ok(bears(size(6), "bundle") < 25);
  close(BLADE.melts[15] / 150 ** 2, 0.015, 0.0005);
  close(5 * 100 * 0.0022, 1.1);
});

test("empty capacitors: 126 A for less than a millisecond, or 0.126 A for half a second", () => {
  close(PACK.volts / FULL_OF.ohms, 126);
  close(PACK.volts / FULL_OF.through, 0.126);
  assert.ok(5 * FULL_OF.ohms * FULL_OF.farads < 0.001);
  close(5 * FULL_OF.through * FULL_OF.farads, 0.5);
  close(surge(FULL_OF), 0.8, 0.01);
  assert.ok(surge(FULL_OF) < BLADE.melts[5] && surge(FULL_OF) > BLADE.melts[1]);
  assert.ok(RUBBED > 5 && RUBBED < 70);
});

test("Build: what the text foretells", () => {
  const { cable, amps, lost: gone, held } = built();
  close(cable, 0.84);
  close(CELL.ohms + loadOhms + cable, 8.4, 0.03);
  close(amps, 0.19);
  close(gone, 0.16);
  close(held, 1.38);
  assert.ok(gone > 0.13 && built(CABLE.copper).lost < 0.2 && built(CABLE.aluminium).lost > 0.2);
  close(CABLE.aluminium / CABLE.copper, 1.5, 0.03);
  close(cableOhms(gone * 1000, held), cable);
  close(ROOM + ((held * held) / LOAD.each / 0.25) * (155 - 70), 55, 1); // °C of a resistor, from the limits of its maker, as in ../battery/cell.js
  assert.ok(5 * SOFT.ohms * SOFT.farads < SOFT.waits);
  close(5 * SOFT.ohms * SOFT.farads, 1.65);
  assert.deepEqual([0.16, 0.1596, 1.38, 0.23, 4.4, 1].map(judgeForetold), ["right", "right", "all", "turned", "turned", "wrong"]);
  assert.deepEqual([0.85, 0.085, 850, 1.18, 3].map((one) => judgeCable(one, 160, 1.38)), ["right", "metre", "milli", "turned", "wrong"]);
});

test("on the table: no two things in one hole, every hole is there, and + never comes to − without a resistor", () => {
  const FREE = /^(one|cable|spot)/;
  const legs = (name) => THINGS[name]?.legs ?? WIRES[name] ?? [];
  for (const [step, { lines }] of Object.entries(STEPS)) for (let count = 0; count <= lines.length; count++) {
    const { lies, cell } = table(step, done(count));
    const holes = [...lies].flatMap(legs).filter((one) => !FREE.test(one));
    assert.equal(new Set(holes).size, holes.length, `step ${step}, line ${count}`);
    for (const hole of holes) assert.ok(HOLES.includes(hole), `there is no ${hole}`);
    if (!cell) continue;
    const metal = [...lies].filter((name) => WIRES[name]).map(legs).concat(lies.has("twist") ? [["cable one", "cable two"]] : []); // what is only wire joins its two ends, and the cable is wire as well
    const node = (one) => (HOLES.includes(one) ? strip(one) : one);
    const reached = new Set(["one +"]);
    for (let n = 0; n < metal.length; n++) for (const [a, b] of metal.map((ends) => ends.map(node))) if (reached.has(a) || reached.has(b)) reached.add(a).add(b);
    assert.ok(!reached.has("one −"), `a short in step ${step}, line ${count}`);
  }
  const same = (from, to) => assert.deepEqual([...table(from, done(STEPS[from].lines.length)).lies].sort(), [...table(to, done(0)).lies].sort());
  same(JOIN, MEASURE);
  same(OPEN, SOFTLY);
  for (const step of [MEASURE, SOFTLY]) assert.equal(table(step, done(STEPS[step].lines.length)).cell, false, "the cell is out at the end");
  assert.deepEqual(TOUCHES.gap.map(strip), ["F10", "F5"]);
  assert.deepEqual(TOUCHES.load.map(strip), ["+", "-"]);
});

test("the text says these numbers in both languages", () => {
  for (const words of [WORDS.bn, WORDS.en]) {
    const all = JSON.stringify(words);
    for (const one of ["126 A", "290", "160 °C", "0.002 s", "108 A", "0.55 V", "0.84 Ω", "0.16 V", "7.33 Ω", "1.65 s", "0.126 A"]) assert.ok(all.includes(one), one);
  }
});
