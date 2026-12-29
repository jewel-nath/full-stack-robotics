// Run with: npm test
// Checks the numbers that the lesson shows, what its text calculates, the example of the Robotics Wiki, and the circuit that it asks people to build, tick by tick.
import assert from "node:assert/strict";
import { test } from "node:test";
import { HOLES, strip } from "../drawing/parts.js";
import { BOX, CELL, CHARGED, CLIMB, EXPECT, FOUR, GUARD, HOUR, KINDS, LABEL, LAMPS, LOAD, PACK, PULLED, STARTS, TWO, energyOf, gets, hoursOf, inner, judgeFull, judgeHours, judgeInner, judgeLasts, judgeUnder, loadOhms, loaded, pack, show, under, voltsAt, warms } from "./cell.js";
import { LASTS, LOADED, OPEN, STEPS, THINGS, WIRES, table } from "./table.js";
import { WORDS } from "./words.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);
const done = (count) => new Set(Array.from({ length: count }, (_, n) => n));
const both = (one) => ["bn", "en"].forEach((tongue) => one(WORDS[tongue], tongue));

test("the worked example of the Robotics Wiki: 24 Ah, 25.6 V, 165 W, 1300 W at 22.4 V", () => {
  const watts = energyOf(24000, 25.6);
  close(watts, 614, 0.5);
  close((watts * 0.85) / 165, 3.17);
  close(hoursOf(24000, 0.85, (165 / 25.6) * 1000), 3.17);
  close(1300 / 22.4, 58, 0.05);
  close(1300 / 22.4 / 24, 2.42);
});

test("mAh and Wh", () => {
  close(hoursOf(PACK.label, PACK.share, 200), 8.5);
  close(hoursOf(PACK.label, PACK.share, 1000), 1.7);
  assert.deepEqual(TWO.map(({ mah, volts }) => Math.round(energyOf(mah, volts))), [36, 72]);
  assert.deepEqual(TWO.map(({ mah, volts }) => Math.round((mah / 1000 / BOX.hours) * (volts / BOX.volts))), [10, 20]);
});

test("the lines only ever sink, and say what the text says of them", () => {
  for (const line of [...Object.values(KINDS), PULLED.hard.line]) line.slice(1).forEach(([used, volts], n) => assert.ok(used > line[n][0] && volts <= line[n][1]));
  close(voltsAt(KINDS.lfp, 20) - voltsAt(KINDS.lfp, 70), 0.08);
  close(voltsAt(KINDS.liion, 20) - voltsAt(KINDS.liion, 70), 0.42);
  close(voltsAt(KINDS.liion, 45), 3.705);
  close(voltsAt(KINDS.lfp, 0), 3.45);
  close(voltsAt(KINDS.lfp, 100), 2);
});

test("the mAh of an AA, added up from its line, agree with the bars of its maker", () => {
  const mean = (line) => Array.from({ length: 200 }, (_, n) => voltsAt(line, (n + 0.5) / 2)).reduce((sum, one) => sum + one, 0) / 200;
  const hours = (mah, ohms, volts) => mah / 1000 / (volts / ohms);
  close(hours(PULLED.soft.mah, 10, mean(KINDS.alkaline)), 20, 0.4); // the graph ends at 20 h
  close(hours(PULLED.hard.mah, 3.9, mean(PULLED.hard.line)), 7.6, 0.3); // and here at 7.6 h
  assert.ok(Math.abs(PULLED.soft.mah - 2480) < 50, "the bar for 100 mA");
  assert.ok(HOUR.mah < PULLED.soft.mah && HOUR.mah > PULLED.hard.mah);
});

test("the resistor inside", () => {
  close(under(FOUR.fresh, 1), 5);
  close(under(FOUR.old, STARTS.amps), 3.5);
  assert.ok(under(FOUR.old, STARTS.amps) < STARTS.least && under(FOUR.fresh, STARTS.amps) > STARTS.least);
  close(warms(2, 1), 4);
  close(warms(2, FOUR.old.ohms), 9.6);
  assert.ok(FOUR.fresh.ohms / 4 >= 0.15 && FOUR.fresh.ohms / 4 <= 0.3, "within Energizer's 150 to 300 mΩ");
});

test("C, and cells in a row and side by side", () => {
  close(CELL.amps / CELL.hours, 12.5);
  const { volts, full, empty, hours, watts, ohms } = pack(3, 2);
  assert.deepEqual([volts, full, empty, hours, watts, ohms * 1000].map((one) => show(one, 1)), ["10.8", "12.6", "7.5", "5.6", "60.5", "30"]);
  close(pack(2, 1).volts, 7.2);
  close(pack(LABEL.rows, LABEL.aside).watts, 40.3, 0.05);
});

test("charging: 91% are in when the 4.2 V are reached, and the line adds up to the cell", () => {
  close((CHARGED.amps * CHARGED.holds) / 60 / CELL.hours, 0.9, 0.02);
  const all = CHARGED.current.slice(1).reduce((sum, [t, a], n) => sum + ((t - CHARGED.current[n][0]) * (a + CHARGED.current[n][1])) / 2, 0) / 60;
  close(all, CELL.hours, 0.1);
  assert.ok(GUARD.low > CELL.empty && GUARD.high > CELL.full);
});

test("Practice", () => {
  close(hoursOf(LAMPS.label, PACK.share, LAMPS.mean), 3.4);
  assert.deepEqual([3.4, 4, 0.25, 9].map(judgeHours), ["right", "all", "turned", "wrong"]);
  assert.deepEqual([8.4, 7.2, 16.8, 14.4, 4.2, 5].map(judgeFull), ["right", "usual", "four", "four", "one", "wrong"]);
  close(under(FOUR.fresh, CLIMB.amps), 4.5);
  assert.deepEqual([4.5, 1.5, 5.6, 3].map(judgeUnder), ["right", "lost", "one", "wrong"]);
});

test("Build: what the text foretells", () => {
  close(loadOhms, 7.33);
  const [fresh, used] = [loaded(EXPECT.fresh, loadOhms), loaded(EXPECT.used, loadOhms)];
  close(fresh / loadOhms, 0.21);
  close((EXPECT.fresh.open - fresh) * 1000, 42, 1);
  close((EXPECT.used.open - used) * 1000, 102, 1);
  close(inner((EXPECT.fresh.open - fresh) * 1000, fresh), EXPECT.fresh.ohms);
  assert.ok((1.6 * 1.6) / LOAD.each < LOAD.watts / 2, "each resistor bears twice as much");
  close((1.6 * 1.6) / LOAD.each, 0.12);
  close((fresh * fresh) / loadOhms, 0.33, 0.015);
  close(gets((fresh * fresh) / LOAD.each), 60, 2.5);
  close(HOUR.volts / loadOhms, HOUR.amps);
  close(HOUR.amps * 1000 / HOUR.mah, 0.07);
  close(voltsAt(KINDS.alkaline, 7), HOUR.sinks[60], 0.05);
  close(HOUR.mah / 1000 / HOUR.amps, 14.4, 0.05);
  assert.deepEqual([[0.21, 45, 1.55], [213, 45, 1.55], [4.7, 45, 1.55], [2, 45, 1.55], [0.6, 100, 1.22]].map((one) => judgeInner(...one)), ["right", "milli", "turned", "wrong", "right"]);
  assert.equal(judgeInner(0.211, 150, 1.55), "amps");
  assert.deepEqual([14, 14400, 0.07, 40].map(judgeLasts), ["right", "milli", "turned", "wrong"]);
});

const joins = (name) => (THINGS[name]?.legs ?? WIRES[name]).map((one) => (HOLES.includes(one) ? strip(one) : one));

test("on the table: no two things in one hole, the cell is never shorted, and the poles are joined by three resistors only", () => {
  for (const [step, { lines }] of Object.entries(STEPS)) for (let count = 0; count <= lines.length; count++) {
    const { lies, cell } = table(step, done(count));
    const holes = [...lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((hole) => !/^(one|free)/.test(hole));
    assert.equal(new Set(holes).size, holes.length, `step ${step}, line ${count}`);
    for (const hole of holes) assert.ok(HOLES.includes(hole), `there is no ${hole}`);
    if (lies.has("plus") && cell) assert.equal(["one", "two", "three"].filter((name) => lies.has(name)).length, LOAD.count);
    for (const name of ["one", "two", "three"]) assert.deepEqual(joins(name).sort(), ["+", "-"]);
  }
  const names = [OPEN, LOADED, LASTS];
  names.slice(1).forEach((step, n) => {
    const end = table(names[n], done(STEPS[names[n]].lines.length));
    const next = table(step, done(0));
    assert.deepEqual([...end.lies].sort(), [...next.lies].sort(), `after step ${names[n]}`);
    assert.equal(end.cell, null, "the cell is out between the steps");
  });
});

test("the text does the same sums", () => both((words) => {
  const all = JSON.stringify(words);
  for (const one of ["10.8 V", "12.6 V", "5.6 Ah", "2300 mAh", "7.33 Ω", "0.42 V", "0.08 V"]) assert.ok(all.includes(one), one);
}));
