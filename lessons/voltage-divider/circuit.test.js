// Run with: npm test
// Checks the numbers that the lesson shows, what its text calculates, and the circuits that it asks people to build, tick by tick.

import assert from "node:assert/strict";
import { test } from "node:test";
import { settled } from "../drawing/middle.js";
import { HOLES, strip } from "../drawing/parts.js";
import { BEARS, BENCH, BOARD, CELLS, FIXED, FULL, KNOB, LIGHTS, LIMITS, MOTOR, OWN, PAIR, SPINS, TINY, TOGETHER, TURN, WIFI, beside, flows, middle, short, withLight } from "./circuit.js";
import { BATTERY, LOAD, MAKE, MIDDLE, STEPS, THINGS, TWIST, WIRES, table } from "./table.js";
import { WORDS } from "./words.js";

const near = (value, goal, off = 0.005) => assert.ok(Math.abs(value - goal) <= Math.abs(goal) * off, `${value} is not near ${goal}`);

/** The middle wire once more, by another way: it settles where as much comes in as goes out. */
function byCurrents(volts, upper, lower, load = Infinity) {
  let [low, high] = [0, volts];
  for (let n = 0; n < 80; n++) {
    const half = (low + high) / 2;
    const { comes, below, aside } = flows(volts, upper, lower, load, half);
    if (comes > below + aside) low = half;
    else high = half;
  }
  return (low + high) / 2;
}

test("worked examples of others", () => { // Spinning Numbers, voltage divider and its design; Adafruit's table for a light sensor above 10 kΩ on 5 V
  for (const [args, volts] of [[[12, 1000, 3000], 9], [[6, 50000, 10000], 1], [[5, 30000, 20000], 2], [[1, 10000, 10000, 100000], 0.476], [[1, 1111, 10000, 100000], 0.891], [[1, 90000, 10000, 100000], 0.0917], [[5, 1500, 10000], 4.35], [[5, 70000, 10000], 0.625]]) near(middle(...args), volts);
});

test("by shares, by currents and in the picture it is the same", () => {
  for (const volts of [3.3, 5, 9, 12.6]) for (const upper of [1, 330, 1000, 30000]) for (const lower of [2, 1000, 2200]) for (const load of [Infinity, 4, 2000, 200000]) {
    const goal = middle(volts, upper, lower, load);
    near(byCurrents(volts, upper, lower, load), goal, 1e-6);
    near(settled(volts, { upper, lower, load: load === Infinity ? null : load }), goal, 1e-9);
  }
});

test("Learn: what the picture and the text say", () => {
  const says = (value, words) => assert.equal(short(value), words);
  says(middle(FULL, ...PAIR), "3.33");
  for (let upper = 1; upper <= 5; upper++) says(middle(FULL, upper, 2 * upper), "3.33"); // any pair with twice as much below
  for (let upper = 1; upper <= 10; upper++) for (let lower = 1; lower <= 10; lower++) if (lower !== 2 * upper) assert.notEqual(short(middle(FULL, upper, lower)), "3.33", "another ratio may not look like the right one");
  says(middle(FULL, 1000, 2200), "3.44");
  says(middle(FULL, 2200, 3300), "3");
  says(middle(FULL, 2000, 1000), "1.67");
  assert.equal(short(withLight(FULL, ...PAIR), 1), "2.4");
  says(middle(FULL, ...PAIR, MOTOR), "0.02");
  says(middle(FULL, ...PAIR, 2000), "2.5");
  says(middle(FULL, ...PAIR, 20000), "3.23");
  assert.equal(Math.round((1 - middle(FULL, ...PAIR, 20000) / middle(FULL, ...PAIR)) * 100), 3);
  assert.ok(middle(FULL, ...PAIR) - middle(FULL, ...PAIR, FULL / 50e-9) < 0.0001, "a pin takes 50 nA at most: that may not be seen");
  assert.ok(0.00005 / 12 < 1 / 200000, "less than a two hundred thousandth of the LED's 12 mA");
});

test("Learn 5: whatever two are taken, each line of the calculation is right, and the picture says the same", () => {
  for (let upper = 1; upper <= 10; upper++) for (let lower = 1; lower <= 10; lower++) {
    const both = upper + lower;
    const said = short(middle(FULL, upper * 1000, lower * 1000));
    assert.equal(said, short((FULL * lower) / both), `${upper} and ${lower} kΩ on paper`);
    assert.equal(said, short(settled(FULL, { upper: upper * 1000, lower: lower * 1000, load: null })), `${upper} and ${lower} kΩ in the picture`);
    assert.ok(Math.abs(Number(said) + Number(short((FULL * upper) / both)) - FULL) < 1e-9, `the two parts of ${upper} and ${lower} kΩ make 5 V`);
    near(Number(short(FULL / both)), FULL / both, 0.02);
  }
});

test("the rule: a load with ten times the ohms takes a tenth of the current, and lowers the wire by 3%", () => {
  const high = middle(FULL, ...PAIR, 20000);
  const { below, aside } = flows(FULL, ...PAIR, 20000, high);
  near(aside, below / 10, 1e-9);
  assert.equal(((middle(FULL, ...PAIR) / PAIR[1]) * 1000).toFixed(2), "1.67");
  assert.equal(((middle(FULL, ...PAIR) / PAIR[1]) * 100).toFixed(2), "0.17");
});

test("the wire begins to sink because twice as much leaves it as comes, and stops where both are equal", () => {
  const high = middle(FULL, ...PAIR);
  const first = flows(FULL, ...PAIR, 2000, high);
  near(first.below + first.aside, 2 * first.comes, 1e-9);
  for (let volts = high - 0.05; volts > 2.5; volts -= 0.05) { // on its way down more comes with every bit, less goes, and still more goes than comes
    const [before, now] = [volts + 0.05, volts].map((one) => flows(FULL, ...PAIR, 2000, one));
    assert.ok(now.comes > before.comes && now.below + now.aside < before.below + before.aside);
    assert.ok(now.below + now.aside > now.comes);
  }
  const last = flows(FULL, ...PAIR, 2000, 2.5);
  near(last.comes, 0.0025);
  near(last.below + last.aside, 0.0025);
  assert.equal(beside(2000, 2000), 1000);
});

test("the motor: the wire stops near 0, and gets it far less than it needs; from tiny resistors it would turn", () => {
  const high = middle(FULL, ...PAIR, MOTOR);
  const { comes } = flows(FULL, ...PAIR, MOTOR, high);
  assert.ok(comes < FULL / PAIR[0] && comes > 0.99 * (FULL / PAIR[0]));
  assert.ok(comes < SPINS / 25);
  assert.ok(middle(FULL, ...TINY, 3 / SPINS) > 3);
  assert.ok(FULL / (PAIR[0] + PAIR[1]) < 0.012 / 7, "the divider itself takes a seventh of an LED's current");
});

test("ten times the lower one never costs more than a tenth", () => {
  for (let upper = 0.01; upper < 1000; upper *= 1.3) assert.ok(middle(1, upper, 1, 10) / middle(1, upper, 1) > 0.9);
});

test("the pin lives where the text says so, also with resistors that are 5% off", () => {
  const range = (volts, upper, lower) => [middle(volts, upper * 1.05, lower * 0.95), middle(volts, upper * 0.95, lower * 1.05)];
  for (const pair of [PAIR, [1000, 2200], [2200, 3300]]) for (const volts of range(FULL, ...pair)) assert.ok(volts > LIMITS.least && volts < LIMITS.most, `${pair}: ${volts} V`);
  assert.ok(range(5.25, 2200, 3300)[1] < 3.3, "the pair that is called better stays far below, on 5.25 V too");
  assert.ok(middle(FULL, 2000, 1000) < LIMITS.least);
  near(LIMITS.most, OWN + 0.3, 1e-9);
  near(LIMITS.least, OWN * 0.75, 0.011);
});

test("two tiny resistors burn", () => {
  const amps = FULL / (TINY[0] + TINY[1]);
  assert.ok(FULL * amps > 8);
  for (const ohms of TINY) assert.ok(amps ** 2 * ohms > 10 * BEARS);
});

test("knob and light", () => {
  assert.equal(short(middle(OWN, (KNOB * 200) / TURN, (KNOB * 100) / TURN)), "1.1");
  assert.deepEqual(Object.values(LIGHTS).map((ohms) => middle(OWN, ohms, FIXED).toFixed(2)), ["2.87", "1.65", "0.41"]);
  assert.deepEqual([LIGHTS.bright, LIGHTS.dark].map((ohms) => middle(OWN, FIXED, ohms).toFixed(1)), ["0.4", "2.9"]);
  const swing = (fixed) => middle(OWN, LIGHTS.bright, fixed) - middle(OWN, LIGHTS.dark, fixed);
  for (const other of [1000, 3300, 33000, 100000]) assert.ok(swing(FIXED) > swing(other), "10 kΩ lets the wire move furthest");
  assert.ok(middle(OWN, LIGHTS.dark, FIXED) < 1 && middle(OWN, LIGHTS.dim, FIXED) > 1, "below 1 V only in the dark");
});

test("Practice: 9 V, three pairs for a battery, and a board that does not start", () => {
  near(middle(9, 2000, 1000), 3);
  assert.deepEqual([[10, 50], [20, 10], [50, 10]].map((pair) => short(middle(12.6, ...pair))), ["10.5", "4.2", "2.1"]);
  near(middle(FULL, ...PAIR, BOARD.asleep), WIFI.sinks);
  assert.ok(middle(FULL, 10000, 20000, BOARD.asleep) < WIFI.sinks / 2, "larger ones make it worse");
  assert.ok(middle(FULL, ...TINY, BOARD.awake) > 3, "from tiny ones the board does start");
  assert.ok(FULL / PAIR[0] < WIFI.sends / 40 && FULL / 10000 < FULL / PAIR[0]);
});

test("on the table nothing gets too much, with old cells and with new ones", () => {
  for (const volts of [4.8, CELLS, 6.4]) {
    assert.ok(volts ** 2 / BENCH.front < BEARS / 2, "the front resistor with the motor behind it");
    assert.ok(volts / BENCH.front < 0.15 / 7, "far less than the 150 mA that the motor needs to turn");
  }
  assert.equal(Math.round(beside(BENCH.lower, BENCH.other)), TOGETHER);
  assert.equal(Math.round(10 / Number((10 / BENCH.other + 10 / BENCH.lower).toFixed(4))), TOGETHER, "and so by hand, from the rounded A");
  for (let volts = 4.5; volts < 6.8; volts += 0.01) assert.ok(Math.abs(middle(volts, BENCH.front, TOGETHER) - middle(volts, BENCH.front, BENCH.lower, BENCH.other)) < 0.002, "with the rounded number it comes out the same");
  assert.deepEqual([middle(CELLS, BENCH.front, BENCH.lower).toFixed(1), middle(CELLS, BENCH.lower, BENCH.front).toFixed(1), middle(CELLS, BENCH.front, BENCH.lower, BENCH.other).toFixed(1), middle(CELLS, BENCH.front, BENCH.lower, MOTOR).toFixed(2)], ["4.5", "1.5", "2.6", "0.07"]);
});

test("every calculation in the text is right", () => {
  const number = "\\d+(?:\\.\\d+)?";
  const unit = "(?: ?(?:mA|V|A|k?Ω))?";
  const line = new RegExp(`(${number}${unit}(?: [+−×÷] ${number}${unit})+) = (${number})`, "g");
  let found = 0;
  for (const tongue of ["bn", "en"]) for (const [, left, right] of JSON.stringify(WORDS[tongue]).matchAll(line)) {
    const parts = left.replace(/ ?(mA|V|A|k?Ω)(?= |$)/g, "").split(" ");
    const terms = [[1, Number(parts[0])]]; // each with its sign: × and ÷ come before + and −
    for (let n = 1; n < parts.length; n += 2) {
      const value = Number(parts[n + 1]);
      if (parts[n] === "+" || parts[n] === "−") terms.push([parts[n] === "+" ? 1 : -1, value]);
      else terms.at(-1)[1] *= parts[n] === "×" ? value : 1 / value;
    }
    const result = terms.reduce((all, [sign, value]) => all + sign * value, 0);
    const digits = right.split(".")[1]?.length ?? 0;
    assert.ok(Math.abs(Number(result.toFixed(digits)) - Number(right)) < 1e-9, `${left} = ${right}, but it is ${result}`); // as somebody with a calculator would round it
    found += 1;
  }
  assert.ok(found >= 30, `only ${found} calculations were found`);
});

// ---- the table ----

const STEP = [MAKE, BATTERY, MIDDLE, LOAD, TWIST];
const done = (count) => new Set(Array.from({ length: count }, (_, n) => n));
const OHMS = { front: BENCH.front, lower: BENCH.lower, other: BENCH.other, motor: MOTOR };

/** What is joined with what: gives back a function that names the strip or the lead which a hole is joined to in the end. */
function joints(lies) {
  const home = new Map();
  const find = (one) => (home.has(one) && home.get(one) !== one ? find(home.get(one)) : one);
  const metal = (spot) => (HOLES.includes(spot) ? strip(spot) : spot);
  for (const name of lies) if (WIRES[name]) home.set(...WIRES[name].ends.map((one) => find(metal(one))));
  return (spot) => find(metal(spot));
}

/** What the meter shows on the table, from the holes alone. */
function reads(lies, volts) {
  const at = joints(lies);
  const [high, low] = [at("battery +"), at("battery −")];
  const links = [...lies].filter((name) => THINGS[name]).flatMap((name) => {
    const legs = THINGS[name].legs.map(at);
    return name === "knob" ? [[legs[0], legs[1], KNOB / 2], [legs[1], legs[2], KNOB / 2]] : [[...legs, OHMS[name]]];
  });
  links.push([at("pin red"), at("pin black"), 1e6]); // the meter itself
  const now = new Map([[high, volts], [low, 0]]);
  const free = [...new Set(links.flatMap(([a, b]) => [a, b]))].filter((one) => !now.has(one));
  for (const one of free) now.set(one, 0);
  for (let round = 0; round < 4000; round++) for (const one of free) {
    const own = links.filter(([a, b]) => a === one || b === one);
    now.set(one, own.reduce((all, [a, b, ohms]) => all + now.get(a === one ? b : a) / ohms, 0) / own.reduce((all, [, , ohms]) => all + 1 / ohms, 0));
  }
  return now.get(at("pin red")) - now.get(at("pin black"));
}

test("each step begins with what the one before has left, no two things are in one hole, and nothing is ever shorted", () => {
  STEP.forEach((step, n) => {
    const { lines } = STEPS[step];
    for (let count = 0; count <= lines.length; count++) {
      const { lies } = table(step, done(count));
      const holes = [...lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name].ends);
      assert.equal(new Set(holes).size, holes.length, `step ${step}, line ${count}: two things in one hole`);
      for (const one of holes) assert.ok(HOLES.includes(one) || /^(battery|pin) /.test(one), `there is no ${one}`);
      const at = joints(lies);
      if (lies.has("plus")) assert.notEqual(at("battery +"), at("battery −"), `step ${step}, line ${count}: shorted`);
      assert.ok([...lies].filter((name) => WIRES[name] && !["plus", "minus"].includes(name)).length <= 4, "the learner has four wires for this");
    }
    const next = STEPS[STEP[n + 1]];
    if (next) assert.deepEqual([...table(step, done(lines.length)).lies].sort(), [...next.begins].sort(), `after step ${step}`);
  });
});

test("the meter shows what the text says", () => {
  const shows = (step, count) => reads(table(step, done(count)).lies, CELLS).toFixed(2);
  assert.deepEqual([shows(BATTERY, 4), shows(MIDDLE, 1), shows(LOAD, 1), shows(LOAD, 2), shows(LOAD, 3)], ["6.00", "4.51", "2.57", "4.51", "0.07"]);
  assert.ok(Math.abs(shows(TWIST, 5) - CELLS / 2) < 0.02);
});

test("the battery is out while two wires change places, and the knob's middle leg never meets a rail", () => {
  for (let count = 1; count < 5; count++) assert.equal(table(TWIST, done(count)).cells, 3);
  const at = joints(table(TWIST, done(5)).lies);
  for (const pole of ["battery +", "battery −"]) assert.notEqual(at("F12"), at(pole));
});

test("the text names the same holes as the picture", () => {
  for (const tongue of ["bn", "en"]) for (const step of STEP) WORDS[tongue].build[step].ticks.forEach((words, n) => {
    const { add = [] } = STEPS[step].lines[n];
    const meant = add.flatMap((name) => THINGS[name]?.legs ?? WIRES[name].ends).filter((one) => /^[A-J]/.test(one));
    const said = words.match(/\b[A-J]\d+\b/g) ?? [];
    for (const one of meant) assert.ok(said.includes(one), `${tongue}, step ${step}, line ${n + 1} does not name ${one}`);
    const from = step === TWIST ? ["J5", "J10", "J20"] : []; // where a wire is taken from
    for (const one of said) assert.ok([...meant, ...from].includes(one), `${tongue}, step ${step}, line ${n + 1} names ${one}`);
  });
});
