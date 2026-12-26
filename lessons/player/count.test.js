// Run with: npm test

import assert from "node:assert/strict";
import { beforeEach, mock, test } from "node:test";

let sent;
const at = (host, pathname = "/torque/") => (globalThis.location = { host, origin: `https://${host}`, pathname });
globalThis.self = globalThis.top = globalThis;
globalThis.document = { referrer: "" };
globalThis.screen = { width: 390, height: 844 };
globalThis.devicePixelRatio = 3;
Object.defineProperty(globalThis, "navigator", { configurable: true, value: { webdriver: false, sendBeacon: (address) => sent.push(new URL(address)) } });
mock.timers.enable({ apis: ["setTimeout"] });
const { looked, visited } = await import("./count.js");

const KEYS = ["learn-0", "learn-1", "practice-0", "build-0"];
const names = () => sent.map((one) => one.searchParams.get("p"));

beforeEach(() => {
  sent = [];
  at("robotics.jewelnath.dev");
  document.referrer = "";
});

test("a page and its language are counted, and where somebody came from", () => {
  document.referrer = "https://www.facebook.com/";
  visited("bn", "Torque");
  assert.deepEqual(names(), ["/torque/", "language/bn"]);
  assert.deepEqual(sent.map((one) => one.searchParams.get("t")), ["Torque", "Bangla"]);
  assert.equal(sent[0].origin + sent[0].pathname, "https://full-stack-robotics.goatcounter.com/count");
  assert.equal(sent[0].searchParams.get("r"), "https://www.facebook.com/");
  assert.equal(sent[0].searchParams.get("s"), "390,844,3");
  assert.equal(sent[0].searchParams.get("e"), null); // a page, and no event
  assert.equal(sent[1].searchParams.get("e"), "true");
});

test("both addresses of a page are one, and from page to page nobody came from outside", () => {
  at("robotics.jewelnath.dev", "/torque/index.html");
  document.referrer = "https://robotics.jewelnath.dev/";
  visited("en");
  assert.equal(names()[0], "/torque/");
  assert.equal(sent[0].searchParams.get("r"), "");
});

test("a screen counts when it was open for a while, and leafing through does not", () => {
  looked("torque", "learn-0", KEYS);
  mock.timers.tick(500);
  looked("torque", "learn-1", KEYS, "Push near the hinge");
  mock.timers.tick(5000);
  assert.deepEqual(names(), ["torque/learn-02"]);
  assert.equal(sent[0].searchParams.get("t"), "Push near the hinge");
  assert.ok(names().every((name) => !name.startsWith("/"))); // GoatCounter's rule for events
});

test("the last screen means that the lesson is finished", () => {
  looked("torque", "build-0", KEYS);
  mock.timers.tick(5000);
  assert.deepEqual(names(), ["torque/build-01", "torque/finished"]);
});

test("nothing is counted on somebody's computer, in a fork, in the frames of the check, or for a program", () => {
  const all = () => {
    visited("bn");
    looked("torque", "build-0", KEYS);
    mock.timers.tick(5000);
  };
  for (const host of ["localhost:8771", "127.0.0.1:8771", "somebody.github.io", "jewel-nath.github.io"]) {
    at(host);
    all();
  }
  at("robotics.jewelnath.dev");
  globalThis.top = {};
  all();
  globalThis.top = globalThis;
  navigator.webdriver = true;
  all();
  navigator.webdriver = false;
  assert.deepEqual(names(), []);
});
