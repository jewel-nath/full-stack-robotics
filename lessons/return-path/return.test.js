// Run with: npm test

import assert from "node:assert/strict";
import { test } from "node:test";
import { DIVE, GAP, SHAPES, VIA } from "../drawing/motor-switch.js";
import { HERTZ, NEIGHBOUR, PLACES, SLOT, curved, foil, lifted, slotted } from "./cases.js";
import { Plane } from "./plane.js";
import { ACROSS, ASKED, BRIDGED, CURVED, EDGE, FOILS, LIFTED, OUNCE, SLOTTED, TABLE, WAYS, amps, cheaper, costs, fallen, foretold, judgeFallen, judgeStrip, jump, lift, more, square } from "./return.js";
import { WORDS } from "./words.js";

const close = (value, goal, off = 0.01) => assert.ok(Math.abs(value - goal) <= off, `${value} is not ${goal}`);
/** Both languages say these numbers on this screen. */
function says(part, n, ...all) {
  for (const { [part]: screens } of Object.values(WORDS)) for (const one of all) assert.ok(JSON.stringify(screens[n]).includes(one), `${part} ${n} does not say ${one}`);
}

test("as much comes back as goes out, at every place of the sheet", () => {
  const plane = new Plane({ nx: 12, ny: 10, cell: 0.005, ohms: 5e-4, up: 0.0016, wide: 0.001, cut: (x, y) => x === 6 && y < 6 });
  const { now, late } = plane.back([[2, 3], [10, 3]], 1e4);
  for (const [flow, out] of [[now, 1], [late, 0]]) for (let y = 0; y <= 10; y++) for (let x = 0; x <= 12; x++) {
    const at = (all, n, there) => (there ? all[n] : 0);
    const net = at(flow.x, y * 12 + x, x < 12) - at(flow.x, y * 12 + x - 1, x > 0) + at(flow.y, y * 13 + x, y < 10) - at(flow.y, (y - 1) * 13 + x, y > 0);
    close(net, y === 3 && x === 10 ? out : y === 3 && x === 2 ? -out : 0, 1e-9);
  }
  close(now.x[2 * 12 + 6], 0, 1e-12); // nothing crosses the slot
});

test("a long strip has as many Ω as it has squares", () => {
  const plane = new Plane({ nx: 60, ny: 4, cell: 0.005, ohms: 1, up: 0.003, wide: 0.001 });
  const found = plane.back([[2, 2], [58, 2]], 0);
  close(plane.between(found, [50, 2], [10, 2]), 10, 0.001); // 40 cells long, 4 wide
});

test("two traces over a sheet share the L that the formula with a mirror image gives", () => {
  const plane = new Plane({ nx: 40, ny: 32, cell: 0.0025, ohms: 4.9e-4, up: 0.0016, wide: 0.001 });
  const found = plane.back([[4, 12], [36, 12]], 1e6);
  close(plane.shared(found, NEIGHBOUR.map((one) => one.map((mm) => mm / 2.5))) * 1e9, 1e-7 * 0.08 * Math.log(1 + (4 * 1.6 ** 2) / 10 ** 2) * 1e9, 0.05);
});

test("Archambeault's U of 9 × 4 inches: right in shape, too high at the end", () => { // cells of 8.5 mm. With 3.2 mm, which takes half a minute, it is 768 and 296 nH
  const inch = 0.0254;
  const plane = new Plane({ nx: 33, ny: 18, cell: inch / 3, ohms: 0.0172e-6 / 25.4e-6, up: inch / 100, wide: inch / 100 });
  const nano = (hertz) => plane.back([[3, 3], [30, 3], [30, 15], [3, 15]], hertz).henry * 1e9;
  const [slow, begins, middle, fast] = [100, 1e3, 1e4, 1e6].map(nano);
  close(slow, 768, 1); // he has 845
  assert.ok(slow - begins < 0.03 * slow && middle < 0.8 * slow, "the fall begins near 1 kHz");
  assert.ok(fast > 220 && fast < slow / 2, "he has 220");
  says("learn", 9, "845", "220", "768", "296");
});

test("returns.js is what cases.js works out", () => {
  const same = (kept, made) => {
    for (const name of Object.keys(kept).filter((one) => typeof kept[one] === "number")) close(made[name], kept[name], 0.002 + Math.abs(kept[name]) * 1e-3);
    kept.lines.forEach((line, n) => line.forEach((at, i) => close(made.lines[n][i], at, 3)));
  };
  assert.deepEqual(CURVED.map((one) => one.hertz), HERTZ);
  for (const n of [0, 4, 7]) same(CURVED[n], curved(HERTZ[n]));
  for (const n of [0, 12]) same(SLOTTED[n], slotted(n * SLOT.step));
  same(BRIDGED, slotted(60, [25, 35]));
  assert.deepEqual(LIFTED, lifted(EDGE.amps));
  for (const one of Object.keys(FOILS)) assert.deepEqual(FOILS[one], foil(one));
});

test("Learn 2 and 3: how much returns below the trace, and why", () => {
  assert.deepEqual(CURVED.map((one) => Math.round(one.under * 100)), [17, 17, 18, 31, 78, 93, 96, 96]);
  says("learn", 1, "93%", "1 kHz", "100 kHz");
  close(WAYS.straight.milli, 1.1, 0.05);
  close(WAYS.under.milli, 11, 0.05);
  close(WAYS.straight.nano, 209, 0.5);
  close(WAYS.under.nano, 119, 0.5);
  says("learn", 2, "209 nH", "119 nH", "11 mΩ", "13 mV");
  close(costs(WAYS.straight, 10).byL, 13, 0.2);
  assert.deepEqual([0, 5, 8, 9, 20].map(cheaper), ["straight", "straight", "straight", "under", "under"]);
});

test("Learn 4 and 5: a slot, and what it costs", () => {
  close(SLOTTED[0].nano, 43.3, 0.05);
  assert.ok(more(25) < 0.1 && more(40) > 3, "nothing happens before the slot reaches the trace");
  close(more(60), 11.5, 0.05);
  close(ACROSS, 0.345, 1e-6);
  close(BRIDGED.nano - SLOTTED[0].nano, 0.02, 0.005);
  close(jump(SLOTTED[12].shared), 0.27, 0.005);
  close(jump(SLOTTED[0].shared), 0.02, 0.005);
  says("learn", 3, "43.3 nH", "0.02 nH");
  says("learn", 4, "11.5 nH", "0.345 V", "0.27 V", "0.02 V");
  close(costs(WAYS.straight, 10).byL / 1000, 0.000000209 * 62800, 1e-4);
});

test("Learn 6: the holes round vias, and SIGNAL's dive on the motor switch", () => {
  const hole = VIA.wide + 2 * GAP;
  close(hole, 1.3);
  assert.ok(hole > 1 && hole < 2.5);
  close(DIVE.to - DIVE.from + hole, 6.8);
  assert.ok(SHAPES.some((one) => one.net === "SIGNAL" && one.side === "bottom"));
  const added = [false, true].map((dives) => new Plane({ nx: 40, ny: 30, cell: 0.001, ohms: 4.9e-4, up: 0.0016, wide: 0.002, cut: (x, y) => dives && x === 20 && y >= 10 && y < 17 }).back([[5, 13], [35, 13]], 1e6).henry * 1e9);
  close(added[1] - added[0], 0.3, 0.05);
  says("learn", 5, "0.3 nH", "1.3 mm", "0.7 mm", "0.3 mm", "7 mm");
});

test("Learn 8: volts in the ground between a motor and its battery", () => {
  close(OUNCE, 0.49, 0.005);
  close(fallen(1.5, 1), 0.74, 0.005);
  close(fallen(1.5, 100), 74, 0.5);
  close(lift([90, 70]), 0.7, 0.05);
  assert.ok(Math.abs(lift([40, 70])) < 0.2 && Math.abs(lift(PLACES.brain)) < 0.01);
  says("learn", 7, "0.74 mV", "0.49 mΩ", "7%", "74 mV");
});

test("Practice: what is said to each number of mV", () => {
  close(fallen(ASKED.amps, ASKED.squares), 7.37, 0.01);
  assert.deepEqual([7.35, 7.4, 0.00735, 2.45, 1.47, 20].map(judgeFallen), ["right", "right", "volts", "ohms", "one", "wrong"]);
});

test("the foil can be measured with steps of 0.1 mV, and nothing gets hot", () => {
  close(amps, 0.55, 0.01);
  close((amps / TABLE.resistors) ** 2 * TABLE.each * 1000, 66, 1); // mW in each resistor
  close(square, 1.44, 0.01);
  close(square / amps, 2.6, 0.05); // mΩ
  assert.deepEqual(["left", "middle", "right"].map((one) => foretold("whole", one).toFixed(1)), ["0.7", "0.2", "0.1"]);
  close(foretold("bridge", "left"), 1.5, 0.05);
  close(FOILS.through.squares.left / FOILS.whole.squares.left, 9, 0.2);
  assert.deepEqual([FOILS.whole.squares.left, FOILS.whole.squares.middle, FOILS.whole.squares.right, FOILS.bridge.squares.left].map((one) => one.toFixed(2)), ["0.46", "0.14", "0.06", "1.04"]);
  says("build", 3, "0.46", "0.14", "0.06");
  says("build", 4, "0.46", "1.04");
});

test("Build: what is said to the mV of the strip", () => {
  assert.deepEqual([14.4, 0.0144, 1, -14.4, 90, 900].map(judgeStrip), ["right", "volts", "low", "turned", "high", "wrong"]);
});
