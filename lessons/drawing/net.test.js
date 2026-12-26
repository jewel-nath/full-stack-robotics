// Run with: npm test
// Beads in a network: at every junction each of them goes on, none jumps, and each way gets its share, also after the currents have changed.

import assert from "node:assert/strict";
import { test } from "node:test";
import { Traffic } from "./net.js";

const LOOP = { // a battery with three things side by side
  supply: { from: "b", to: "a", way: [[0, 300], [0, 0], [200, 0]] }, first: { from: "a", to: "b", way: [[200, 0], [200, 300], [0, 300]] },
  on: { from: "a", to: "c", way: [[200, 0], [400, 0]] }, second: { from: "c", to: "b", way: [[400, 0], [400, 300], [0, 300]] }, third: { from: "c", to: "b", way: [[400, 0], [600, 0], [600, 300], [0, 300]] },
};
const place = ({ wire, at }) => wire.way.at(at);

test("in a loop no bead gets lost and none jumps, whatever flows", () => {
  const traffic = new Traffic(LOOP, 4);
  const many = traffic.all.size;
  for (const [first, second, third] of [[0.1, 0.1, 0.5], [0.5, 0, 0.3], [0, 0, 1], [0.2, 0.4, 0.4]]) {
    traffic.set({ first, second, third, on: second + third, supply: first + second + third });
    for (let n = 0; n < 400; n++) {
      const before = new Map([...traffic.all].map((one) => [one, place(one)]));
      traffic.move(0.05);
      assert.equal(traffic.all.size, many);
      for (const one of traffic.all) {
        const [[x1, y1], [x2, y2]] = [before.get(one), place(one)];
        assert.ok(Math.hypot(x2 - x1, y2 - y1) <= 4 * 36 * 0.05 + 6, "a bead has jumped");
      }
    }
  }
});

test("a wire that is pulled aside keeps its beads, and none of them leaves it", () => {
  const traffic = new Traffic(LOOP, 4);
  traffic.set({ supply: 1, first: 0.2, on: 0.8, second: 0.3, third: 0.5 });
  for (let n = 0; n < 50; n++) traffic.move(0.05);
  const [many, share] = [traffic.all.size, ({ wire, at }) => at / wire.way.long];
  for (const corners of [[[400, 0], [420, 150], [0, 300]], LOOP.third.way]) { // almost straight, and back again
    const before = new Map([...traffic.all].map((one) => [one, [one.wire, share(one)]]));
    traffic.bend("third", corners);
    for (const one of traffic.all) {
      const [wire, was] = before.get(one);
      assert.equal(one.wire, wire);
      assert.ok(Math.abs(share(one) - was) < 1e-9 && share(one) >= 0 && share(one) <= 1);
    }
    for (let n = 0; n < 200; n++) {
      const was = new Map([...traffic.all].map((one) => [one, place(one)]));
      traffic.move(0.05);
      assert.equal(traffic.all.size, many);
      for (const one of traffic.all) assert.ok(Math.hypot(...place(one).map((to, axis) => to - was.get(one)[axis])) <= 4 * 36 * 0.05 + 6, "a bead has jumped");
    }
  }
});

test("each way gets its share of them", () => {
  const traffic = new Traffic(LOOP, 4);
  traffic.set({ supply: 1, first: 0.2, on: 0.8, second: 0.3, third: 0.5 });
  const taken = { first: 0, second: 0, third: 0 };
  for (let n = 0; n < 4000; n++) {
    const before = new Map([...traffic.all].map((one) => [one, one.wire.name]));
    traffic.move(0.05);
    for (const one of traffic.all) if (one.wire.name !== before.get(one) && one.wire.name in taken) taken[one.wire.name] += 1;
  }
  const all = Object.values(taken).reduce((a, b) => a + b);
  for (const [name, share] of [["first", 0.2], ["second", 0.3], ["third", 0.5]]) assert.ok(Math.abs(taken[name] / all - share) < 0.01, `${name} got ${taken[name]} of ${all}`);
});

test("from a box they come evenly, and a wire that turns round leads them back into it", () => {
  const star = { charger: { from: "box", to: "middle", way: [[0, 0], [200, 0]] }, motor: { from: "middle", to: "wheel", way: [[200, 0], [400, 0]] }, battery: { from: "middle", to: "cell", way: [[200, 0], [200, 200]] } };
  const traffic = new Traffic(star, 2);
  for (const motor of [0.5, 2, 3, 1]) {
    traffic.set({ charger: 2, motor, battery: 2 - motor });
    for (let n = 0; n < 600; n++) traffic.move(0.05);
    for (const wire of traffic.wires.filter((one) => one.amps)) {
      const spread = [...traffic.all].filter((one) => one.wire === wire).length;
      assert.ok(Math.abs(spread - wire.way.long / 36) <= 2, `${wire.name} has ${spread} beads while the motor takes ${motor}`);
    }
  }
});
