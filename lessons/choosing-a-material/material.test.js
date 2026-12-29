// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { ACROSS, ARM, BARS, DAMP, HIGH, MATERIALS, NAMES, OTHER, PARTS, PLATE, RULERS, WEEK, WOVEN, asks, costs, evened, grams, height, judgePlate, judgeStiff, left, plain, show, sinks } from "./material.js";
import { WORDS } from "./words.js";

const { steel, alu, carbon, pla, nylon } = MATERIALS;
const all = (of) => NAMES.map(of);

test("the same arm in five materials", () => {
  assert.deepEqual(NAMES, ["steel", "alu", "carbon", "pla", "nylon"]);
  assert.deepEqual(all((name) => plain(sinks(MATERIALS[name].stiff))), ["0.08", "0.23", "0.11", "7", "5.9"]);
  assert.deepEqual(all((name) => show(grams(name), 0)), ["314", "108", "63", "50", "45"]);
  assert.equal(show(steel.stiff / pla.stiff, 0), "87");
});

test("equally stiff: light ones win, but PLA and nylon do not", () => {
  assert.deepEqual(HIGH, { steel: 7, alu: 10, carbon: 8, pla: 31, nylon: 29.5 });
  assert.deepEqual(all((name) => show(grams(name, HIGH[name]), 0)), ["220", "108", "51", "154", "132"]);
  for (const name of NAMES) assert.ok(Math.abs(sinks(MATERIALS[name].stiff, HIGH[name]) - sinks(alu.stiff)) < 0.012, name);
  assert.equal(show(10 / HIGH.steel, 2), "1.43");
  assert.equal(show(1.43 ** 3), "2.9");
  assert.equal(show(steel.stiff / alu.stiff), "2.9");
  assert.equal(show(steel.dense / alu.dense), "2.9");
  const rod = (one) => one.dense / one.stiff; // g for the same stiffness in a plain pull
  assert.equal(show(rod(steel) / rod(alu)), "1");
  assert.equal(show(rod(pla) / rod(alu), 0), "14");
});

test("both questions of the lesson before", () => {
  assert.deepEqual(all((name) => show(asks(name).worst, 0)), ["157", "97", "134", "34", "35"]);
  assert.deepEqual(all((name) => show(asks(name).daily)), ["9.4", "9.4", "9.4", "11.5", "11.5"]);
  for (const name of NAMES) assert.ok(asks(name).worst < MATERIALS[name].once);
  assert.ok(asks("steel").daily < steel.often && asks("alu").daily < alu.often && asks("pla").daily > pla.often);
  const grown = asks("pla", HIGH.pla);
  assert.equal(show(grown.daily), "1.6");
  assert.ok(grown.worst < pla.once && grown.daily < pla.often);
  assert.equal(show(asks("pla").daily / grown.daily, 0), "7");
  assert.deepEqual([carbon.often, nylon.often], [null, null]);
});

test("carbon has a direction, nylon drinks, PLA gives way", () => {
  assert.deepEqual([ACROSS, WOVEN, DAMP, pla.stiff * WEEK].map((stiff) => plain(sinks(stiff))), ["1.6", "0.24", "22", "12"]);
  assert.equal(show(carbon.stiff / ACROSS, 0), "14");
  assert.equal(show(nylon.stiff / DAMP, 0), "4");
  assert.ok(height(DAMP) > 45);
});

test("prices: what was paid ÷ what it weighs", () => {
  for (const name of Object.keys(BARS)) {
    const kilo = BARS[name].usd / ((BARS[name].cm3 * MATERIALS[name].dense) / 1000);
    assert.ok(Math.abs(kilo - MATERIALS[name].price) / kilo < 0.03, `${name}: ${kilo}`);
  }
  assert.deepEqual(all((name) => show(costs(name))), ["3.1", "3.6", "19", "1", "1.9"]);
  assert.deepEqual(all((name) => show(costs(name, HIGH[name]))), ["2.2", "3.6", "15.2", "3.1", "5.7"]);
  assert.equal(show(costs("carbon") / costs("alu"), 0), "5");
});

test("each of the four parts leaves one material", () => {
  assert.deepEqual(Object.keys(PARTS).map(left), [["alu"], ["pla"], ["nylon"], ["carbon"]]);
});

test("Practice", () => {
  assert.equal(((PLATE.long * PLATE.wide * PLATE.high) / 1000) * alu.dense, 54);
  assert.equal(OTHER.grams * Math.cbrt(1 / OTHER.stiff) * OTHER.dense, 40);
  assert.deepEqual([54, 20, 54000, 7.4, 60].map(judgePlate), ["right", "volume", "small", "upside", "wrong"]);
  assert.deepEqual([40, 20, 160, 80].map(judgeStiff), ["right", "low", "eight", "wrong"]);
});

/** How far a strip really sinks as a share of its length, when the simple rule says `rule`: added up along it, for the weight pulls straight down however far it bends. */
function truly(rule) {
  const load = 3 * rule; // F × L² ÷ (E × I)
  let [low, high] = [0, Math.PI / 2];
  let sunk = 0;
  for (let n = 0; n < 50; n++) { // the slope at the tip, by halving
    const tip = (low + high) / 2;
    let [long, sank] = [0, 0];
    const steps = 4000;
    for (let i = 0; i < steps; i++) { // sin(slope) = sin(tip) × (1 − u²) takes away the peak at the tip
      const u = (i + 0.5) / steps;
      const slope = Math.asin(Math.sin(tip) * (1 - u * u));
      const piece = (2 * Math.sin(tip) * u) / steps / Math.cos(slope) / Math.sqrt(2 * load * Math.sin(tip) * u * u);
      long += piece;
      sank += piece * Math.sin(slope);
    }
    if (long > 1) high = tip; // steeper than it is
    else low = tip;
    sunk = sank / long;
  }
  return sunk;
}

test("Build: the rule still holds for the ruler that sinks most", () => {
  assert.deepEqual(Object.values(RULERS).map(({ gram, sag }) => show(evened(gram, sag, RULERS.plastic.sag), 0)), ["38", "26", "9"]);
  assert.equal(show(evened(20, 8, 1), 0), "40");
  assert.ok(Math.abs(truly(0.02) - 0.02) < 0.0002);
  assert.ok(truly(0.3) > 0.3 * 0.9, `${truly(0.3)}`); // 6 cm at 20 cm: less than a tenth too little, so 3% in the weight
});

test("the sums in the text are right", () => {
  for (const language of ["bn", "en"]) {
    const text = JSON.stringify(WORDS[language]).replace(/(\d),(\d{3})/g, "$1$2");
    const sums = [...text.matchAll(/(\d+(?:\.\d+)?(?: [×÷] \d+(?:\.\d+)?)+)(?: (?:g|cm³|mm³))? = (?:প্রায় |about )?(\d+(?:\.\d+)?)/g)];
    assert.ok(sums.length > 6, `${sums.length} in ${language}`);
    for (const [whole, before, right] of sums) {
      const value = before.split(" ").reduce((sum, part, n, parts) => (n % 2 ? sum : n === 0 ? Number(part) : parts[n - 1] === "×" ? sum * Number(part) : sum / Number(part)), 0);
      const digits = right.split(".")[1]?.length ?? 0;
      assert.equal(value.toFixed(digits), Number(right).toFixed(digits), whole);
    }
  }
});
