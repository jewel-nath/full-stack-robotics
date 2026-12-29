// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { keeps } from "../diode-and-led/diode.js";
import { HOLES, strip } from "../drawing/parts.js";
import { bench } from "../inductor/jump.js";
import { GUARD } from "../mosfet/mosfet.js";
import { AMPS, ASKED, BREAKS, COIL, FLASHER, FULL, LEADS, LETS_GO, LIT, MOSFET, MOTOR_HENRY, MOTOR_OHMS, RELAY, SHORT, STEP, TEST as OHMS, TURNS, caught, dies, drain, judgeDirection, judgeDrain, left, show, shorted, spike, times } from "./spike.js";
import { FLASH, LOOK, OWN, QUIET, RUN, STEPS, TEST, THINGS, WIRES, table, volts } from "./table.js";
import { WORDS } from "./words.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);
const TONGUES = ["bn", "en"];

test("the diode keeps what the maker's graph says", () => {
  close(keeps("rect", AMPS * 1000), STEP, 0.05);
  assert.deepEqual([show(drain(), 1), show(drain(12), 1)], ["6.9", "18.9"]);
});

test("a relay that its maker has measured lets go when our sum says so", () => {
  for (const [against, ms] of [RELAY.plain, RELAY.zener]) close((dies(against, RELAY, RELAY.amps, RELAY.until) * 1000) / ms, 1, 0.08);
  assert.deepEqual([RELAY.plain, RELAY.zener].map(([against]) => show(dies(against, RELAY, RELAY.amps, RELAY.until) * 1000, 1)), ["9.6", "1.8"]);
});

test("the current ends after 20 ms with the diode, and after 1.2 without it", () => {
  assert.deepEqual([show(dies(STEP) * 1000, 0), show(dies(BREAKS) * 1000, 1), show(dies(STEP + 12) * 1000, 1)], ["20", "1.2", "3.8"]);
  for (const against of [STEP, BREAKS]) {
    close(left(0, against), AMPS);
    close(left(dies(against), against), 0, 1e-9);
    assert.ok(dies(against, COIL, AMPS, AMPS * LETS_GO) < dies(against));
  }
  let [amps, seconds] = [AMPS, 0]; // the same in small steps, along the maker's curve
  for (; amps > 0.01 * AMPS; seconds += 1e-6) amps -= ((keeps("rect", amps * 1000) + amps * COIL.ohms) / COIL.henry) * 1e-6;
  close(seconds / dies(STEP), 1, 0.1);
});

test("without a diode all energy of the field and some of the battery's becomes heat in the MOSFET", () => {
  const field = (COIL.henry * AMPS ** 2) / 2;
  assert.ok(spike() > field && spike() < (field * MOSFET.bears) / BREAKS);
  assert.equal(show(spike() * 1000, 0), "19");
  assert.ok(spike() < MOSFET.once);
  const goal = 0.008 * 50; // goal g)
  assert.deepEqual([show(goal), show(goal * MOSFET.warms, 1)], ["0.4", "24.8"]);
});

test("the spike of a motor is over in less than a millisecond, as Build says", () => {
  const coil = { henry: MOTOR_HENRY, ohms: MOTOR_OHMS };
  for (const amps of Object.values(TURNS)) assert.ok(dies(STEP, coil, amps) < 0.001);
});

test("a stuck motor, a diode in backwards, and long wires", () => {
  assert.deepEqual([show(TURNS.held / TURNS.free, 1), show(times(TURNS.held, TURNS.free), 0)], ["9.4", "88"]);
  close(FULL / MOTOR_OHMS, TURNS.held);
  assert.equal(show(shorted, 0), "8");
  assert.equal(show(SHORT.cells + SHORT.mosfet, 3), "0.625");
  close((TURNS.held * LEADS.henry) / LEADS.seconds, 15);
  assert.ok(STEP > GUARD.step);
});

test("goal b): 12 V with a diode, and with a zener as well", () => {
  assert.deepEqual([show(drain(0, 0.9, 12), 1), show(drain(15, 0.9, 12), 1)], ["12.9", "27.9"]);
});

test("what the replies say", () => {
  assert.equal(show(drain(0, ASKED.step, ASKED.battery), 1), "9.8");
  assert.deepEqual([9.8, 0.8, 9, 8.2, 55, 3].map(judgeDrain), ["right", "diode", "battery", "minus", "breaks", "wrong"]);
  assert.deepEqual([6, -5.2, 6.4, 0.65, 0, 2].map(judgeDirection), ["right", "right", "right", "backwards", "none", "wrong"]);
});

test("Build: the diode takes the flash away, and a diode in backwards gives it back", () => {
  for (const coil of [12, 24.5, 39]) {
    assert.ok(caught(coil) < LIT / 3);
    assert.equal(show(caught(coil), 1), "0.7");
    const { amps } = bench(coil);
    let [low, high] = [0, 0.9]; // V on both, coil and diode in backwards, while the wire touches
    for (let n = 0; n < 40; n++) {
      const middle = (low + high) / 2;
      let through = middle / coil;
      for (let milli = 0.01; milli < 60 && keeps("rect", milli) < middle; milli += 0.02) through = middle / coil + milli / 1000;
      if (through < (FLASHER.volts - middle) / (FLASHER.ohms + FLASHER.inside)) low = middle;
      else high = middle;
    }
    assert.ok(low / coil > 0.6 * amps, `${coil} Ω`); // so much of the current is left for the flash
  }
  close(((FULL - 0.65) / OHMS) * 1000, 16, 0.3);
});

const done = (count) => new Set(Array.from({ length: count }, (_, n) => n));
const ROWS = [[FLASH, QUIET], [TEST, RUN, LOOK]];
const isHole = (name) => HOLES.includes(name);
const spot = (name) => (isHole(name) ? strip(name) : name);
const ends = (name) => (WIRES[name] ?? THINGS[name].legs).map(spot);

test("each step begins with what the one before has left, and no two things are in one hole", () => {
  for (const row of ROWS) row.forEach((one, n) => {
    const { lines } = STEPS[one];
    for (let count = 0; count <= lines.length; count++) {
      const holes = [...table(one, done(count)).lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((name) => !/^(one|battery)/.test(name));
      assert.equal(new Set(holes).size, holes.length, `step ${one}, line ${count}: two things in one hole`);
      for (const hole of holes) assert.ok(isHole(hole) || /^(free|leg|motor)/.test(hole), `there is no ${hole}`);
    }
    const [now, after] = [table(one, done(lines.length)), STEPS[row[n + 1]]];
    const same = (all) => [...all].filter((name) => name !== "loose" && name !== "brush").sort();
    if (after) assert.deepEqual([same(now.lies), now.cells], [same(after.begins), after.cells], `after step ${one}`);
  });
});

test("the small coil never has a current without both LEDs, and the diode lies across it", () => {
  for (const one of ROWS[0]) for (let count = 0; count <= STEPS[one].lines.length; count++) {
    const { lies, cells } = table(one, done(count));
    if (cells && lies.has("coil")) assert.ok(lies.has("with") && lies.has("against"));
    assert.ok(cells <= 1);
  }
  assert.deepEqual(ends("coil"), ["+", "-"]);
  assert.deepEqual(ends("catches"), ["-", "+"]); // the current that leaves the coil at the − rail goes in at the plain end
  assert.deepEqual(ends("backwards"), ["+", "-"]);
  assert.deepEqual(ends("against"), ["-", "+"]);
});

test("the motor never runs without its diode, which was tested behind 330 Ω, and its stripe is at the +", () => {
  for (const one of ROWS[1]) for (let count = 0; count <= STEPS[one].lines.length; count++) {
    const now = table(one, done(count));
    if (now.lies.has("motorLow")) assert.ok(now.lies.has("guard"));
    if (now.cells === 4 && now.lies.has("plus")) assert.ok(one !== TEST);
    if (volts(now).on && one === TEST) assert.ok(now.lies.has("trial"));
  }
  assert.deepEqual(ends("guard"), [strip("E7"), strip("A12")]);
  assert.deepEqual([ends("motorLow")[0], ends("motorHigh")[0]], ends("guard"));
  assert.deepEqual([ends("tried")[1], ends("trial")], [strip("B3"), [strip("B3"), "P"]]);
});

test("what the meter shows is what the text foretells", () => {
  const reads = (step, count, own) => {
    const now = table(step, done(count));
    const { high } = volts(now, own);
    return high[now.probes[0]] - high[now.probes[1]];
  };
  assert.equal(judgeDirection(reads(TEST, 6)), "right");
  assert.equal(reads(LOOK, 2), FULL);
  close(reads(LOOK, 3, OWN), 5.36);
  assert.equal(reads(LOOK, 3, 0), 0);
  assert.deepEqual([4, 5, 6, 7].map((count) => volts(table(RUN, done(count))).turns), [false, false, true, false]);
});

test("the text names the same holes and rails as the picture", () => {
  const rails = { [FLASH]: "+-", [QUIET]: "+-", [TEST]: "PN", [RUN]: "PN", [LOOK]: "PN" };
  for (const tongue of TONGUES) for (const one of ROWS.flat()) WORDS[tongue].build[one].ticks.forEach((words, n) => {
    const line = STEPS[one].lines[n];
    const meant = [...(line.add ?? []).filter((name) => name !== "loose").flatMap((name) => THINGS[name]?.legs ?? WIRES[name]), ...(line.probes ?? [])].map((hole) => (hole === "leg" ? "J3" : hole)).filter(isHole);
    const named = words.match(/\b[A-J]\d+\b/g) ?? [];
    const leaves = (line.take ?? []).flatMap((name) => THINGS[name]?.legs ?? WIRES[name]);
    for (const hole of named) assert.ok(meant.includes(hole) || leaves.includes(hole), `${tongue}, step ${one}, line ${n + 1}: ${hole}`);
    for (const hole of meant.filter((name) => /^[A-J]/.test(name) && !leaves.includes(name))) assert.ok(named.includes(hole), `${tongue}, step ${one}, line ${n + 1} does not name ${hole}`);
    for (const [rail, sign] of [[rails[one][0], /\+/], [rails[one][1], /−/]]) if (meant.some((hole) => hole[0] === rail)) assert.match(words, sign, `${tongue}, step ${one}, line ${n + 1}`);
  });
});

test("the numbers in the text are those of this file", () => {
  for (const tongue of TONGUES) {
    const all = JSON.stringify(WORDS[tongue]).replaceAll("&nbsp;", " ");
    for (const one of ["6 + 0.9 = 6.9 V", "4.9 V ÷ 0.625 Ω", "9.4 × 9.4 = 88", "19 mJ", "0.019 J", "210 mJ", "62 °C", "49 V", "20 ms", "1.2", "18.9 V", "12.9 V", "3.8 ms", "9.8 V", "15 V", "16 mA", "9.8", "1.9 ms", "0.7 V"]) assert.ok(all.includes(one), `${tongue}: ${one}`);
  }
});
