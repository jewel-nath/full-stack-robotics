// Run with: npm test
// What the page does with a phone: it listens only when it may, it measures from level, and it keeps nothing.
import assert from "node:assert/strict";
import { test } from "node:test";
import { feels } from "./chip.js";
import { Phone, between } from "./phone.js";

const close = (a, b, off = 0.05) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);

/** A window with a phone's sensor, that asks its owner first when `answers` says something. */
function host(answers) {
  const heard = new Set();
  return { heard, DeviceMotionEvent: { ...(answers && { requestPermission: async () => answers }) }, addEventListener: (_, one) => heard.add(one), removeEventListener: (_, one) => heard.delete(one), feel: (x, y, z) => heard.forEach((one) => one({ accelerationIncludingGravity: { x, y, z }, interval: 1000 })) };
}

test("the phone: it listens after a press alone, measures from level, and stops", async () => {
  for (const sign of [1, -1]) { // some browsers count the other way round
    const own = host("granted");
    const phone = new Phone(() => {}, own);
    assert.equal(own.heard.size, 0);
    phone.act("level");
    assert.equal(phone.status, "early");
    await phone.start();
    assert.equal(own.heard.size, 1);
    own.feel(0, 0, 9.8 * sign);
    phone.act("level");
    const { along, up } = feels(12);
    own.feel(0, along * sign, up * sign);
    close(phone.angle, 12, 1e-6);
    assert.equal(phone.status, "measures");
    phone.stop();
    assert.deepEqual([own.heard.size, phone.feels, phone.angle, phone.status], [0, null, null, "idle"]);
  }
  close(between([0, 0, 1], [1, 0, 0]), 90, 1e-9);
});

test("the phone: a no, no sensor, and an empty reading of a computer", async () => {
  const no = host("denied");
  const phone = new Phone(() => {}, no);
  await phone.start();
  assert.deepEqual([phone.status, no.heard.size], ["refused", 0]);
  const computer = host("granted");
  const other = new Phone(() => {}, computer);
  await other.start();
  computer.feel(null, null, null);
  assert.equal(other.status, "asks");
  other.move(3);
  assert.deepEqual([other.status, computer.heard.size], ["none", 0]);
  const early = host("granted");
  const left = new Phone(() => {}, early);
  const asked = left.start();
  left.stop(); // the learner left while the phone was still asking
  await asked;
  assert.deepEqual([left.status, early.heard.size], ["idle", 0]);
});

test("the phone sends nothing and stores nothing", async () => {
  const { readFile } = await import("node:fs/promises");
  assert.doesNotMatch(await readFile(new URL("phone.js", import.meta.url), "utf8"), /fetch\(|XMLHttp|sendBeacon|Storage|cookie|indexedDB|WebSocket/);
});
