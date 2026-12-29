// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { DOUBLE, EARTH, FERRITE, FIRST, HAND, NEAR, NEODYMIUM, WIRES, above, aside, coil, foil, foilTimes, grams, judgePush, moved, plain, push, swing, turned } from "./magnet.js";
import { VOLTS_PER_RPM } from "../h-bridge/circuit.js";
import { WORDS } from "./words.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);
const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x];

test("the clock rule is the cross product I × B", () => {
  for (const goes of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const [pole, toUs] of [["N", 1], ["S", -1]]) {
    const [x, y] = cross([goes[0], -goes[1], 0], [0, 0, toUs]); // x to the right, y up, z towards us. In the picture down is plus
    assert.deepEqual(aside(goes, pole), [x || 0, -y || 0]);
  }
  assert.deepEqual(aside([1, 0], "N"), [0, 1]); // right, N faces us: down
  assert.deepEqual(aside([-1, 0], "S"), aside([1, 0], "N")); // both turned: as before
  assert.deepEqual(aside([0, 1], "N"), [-1, 0]); // Practice 2, and a wire that a hand pulls down
});

test("the push", () => {
  close(push(1, 1, 1), 1); // so the tesla is defined
  close(push(NEAR, 2, 0.1), 0.02);
  assert.equal(plain(grams(0.02)), "2");
  close(push(...Object.values(FIRST)), 0.03, 1e-9);
  assert.deepEqual([0.03, 3, 0.6, 0.3].map(judgePush), ["right", "cm", "short", "wrong"]);
  close(NEAR / EARTH, 2000, 0.001);
});

test("the voltage of a moved wire", () => {
  close(moved(HAND.tesla, HAND.metres, 2), 0.02, 1e-9);
  close(WIRES * moved(HAND.tesla, HAND.metres, 2), 2, 1e-9);
  const [slow, fast] = [DOUBLE.slow, DOUBLE.fast].map(({ tesla, metres, speed }) => moved(tesla, metres, speed));
  close(slow, 0.02, 1e-9);
  close(slow, fast, 1e-9);
  close(push(0.1, 2, 0.1) * 3, moved(0.1, 0.1, 3) * 2, 1e-9); // what the hand gives, force × speed, is what comes out, volts × amperes
});

test("the field above a magnet agrees with adding up its rings of current", () => {
  for (const magnet of [NEODYMIUM, FERRITE]) {
    const [radius, slices] = [magnet.across / 2, 4000];
    let sum = 0;
    for (let n = 0; n < slices; n++) {
      const z = 5 + ((n + 0.5) / slices) * magnet.high;
      sum += ((magnet.remanence * radius ** 2) / (2 * Math.hypot(radius, z) ** 3)) * (magnet.high / slices);
    }
    close(above(magnet, 5), sum, 1e-6);
  }
  close(above(NEODYMIUM, 5), 0.11);
  close(above(FERRITE, 5), 0.05);
});

test("Build: how much current, and how warm. The text says the same", () => {
  assert.deepEqual([foil.amps, foil.warms, coil.amps, coil.warms].map(Math.round), [6, 4, 4, 6]);
  assert.equal(plain(60 * VOLTS_PER_RPM), "1.3"); // the gear motor, once round in a second
  assert.ok(foilTimes(NEODYMIUM) > 5 && foilTimes(FERRITE) > 2.5);
  for (const tongue of ["bn", "en"]) {
    const words = JSON.stringify(WORDS[tongue].build);
    for (const said of ["6 A", "4 °C", "4 A", "6 °C", "1.3 V"]) assert.ok(words.includes(said), `${tongue}: ${said}`);
  }
});

test("without a commutator the loop comes to rest upright, with one it goes on", () => {
  let [stuck, free] = [{ angle: 0.2, speed: 0 }, { angle: 0.2, speed: 0 }];
  for (let n = 0; n < 400; n++) {
    stuck = swing(stuck, 1, 0.02);
    free = swing(free, turned(free.angle), 0.02);
  }
  close(stuck.angle, Math.PI / 2, 0.02);
  assert.ok(free.angle > 4 * Math.PI && free.speed > 3);
});
