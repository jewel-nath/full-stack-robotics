import assert from "node:assert/strict";
import { test } from "node:test";

import { PINS } from "../two-jobs/table.js";
import { BUILD, DOG, EACH, LIMIT, PARTS, SHORT, SHOWN } from "./programs.js";
import { COMBINATIONS, EVENTS, FAR, FINDS, FLAGS, LONGEST, OPEN, ROLLING, ROOM, SPEED, STATES, TABLE, after, filled, hung, judgeBite, judgeDog, judgeFar, judgeShort, judgeStop, sensible, way } from "./states.js";
import { WORDS } from "./words.js";

const near = (value, goal, off = 1e-9) => assert.ok(Math.abs(value - goal) <= off, `${value} is not ${goal}`);
const said = (part, n) => JSON.stringify(WORDS.en[part][n]);

test("three of the eight combinations make sense, and driving off already leads to one that does not", () => {
  assert.equal(COMBINATIONS.length, 8);
  assert.equal(new Set(COMBINATIONS.map((one) => JSON.stringify(one))).size, 8);
  assert.equal(COMBINATIONS.filter(sensible).length, 3);
  const stands = { moving: false, stopped: true, error: false };
  assert.ok(sensible(stands));
  assert.ok(!sensible({ ...stands, ...FLAGS.drive }));
});

test("each box of the table names a state, and only a go leads out of LOCKED", () => {
  assert.equal(STATES.length * EVENTS.length, 12);
  for (const state of STATES) for (const event of EVENTS) assert.ok(STATES.includes(TABLE[state][event]));
  for (const event of EVENTS) assert.equal(TABLE.LOCKED[event] === "LOCKED", event !== "go");
  for (const state of STATES) assert.equal(TABLE[state].fault, "LOCKED");
  assert.deepEqual([null, "READY", "DRIVE", "LOCKED"].map((one) => filled("silence", one)), ["empty", "right", "DRIVE", "LOCKED"]);
  assert.deepEqual([null, "READY", "DRIVE", "LOCKED"].map((one) => filled("forward", one)), ["empty", "READY", "DRIVE", "right"]);
  for (const words of Object.values(WORDS)) for (const event of Object.keys(OPEN)) for (const next of [null, ...STATES]) assert.ok(words.names.judged[event][filled(event, next)]);
});

test("without a command: speed × limit, then the way of braking", () => {
  const own = way(SPEED, LIMIT / 1000);
  near(own.knows, 0.25);
  near(own.slows, 0.125);
  near(own.all, 0.375);
  near(own.stands, 1);
  near(way(0.35, 0.1, 0.2 * 9.81).all, 0.066, 0.001); // the Robotics Wiki, "Keep a small driving robot safe": 0.35 m/s, 0.1 s and 0.2 g are 66 mm
  for (const [speed, limit] of [[0.5, 0.5], [1, 0.3], [0.2, 1]]) near(after(9, speed, limit).way, way(speed, limit).all);
  near(after(0.5, 0.5, 0.5).speed, 0.5);
  near(after(0.75, 0.5, 0.5).speed, 0.25);
});

test("the watchdog waits longer than a round, and lets the robot stand in its room", () => {
  near(ROLLING, 0.25);
  near(hung(200).all, 0.35);
  near(hung(500).all, ROOM);
  assert.deepEqual([20, 40, 60, 120, 140, 500, 520, 800].map(judgeDog), ["early", "early", "close", "close", "good", "good", "late", "late"]);
  assert.equal(LONGEST, 6 + 14 + 25);
  assert.deepEqual(Object.entries(FINDS).filter(([, { hang, skip }]) => hang && skip).map(([name]) => name), ["end"]);
});

test("Practice: 32 cm, and what the wrong numbers are", () => {
  near(way(FAR.speed, FAR.limit, FAR.brakes).all, 0.32);
  assert.deepEqual([32, 0.32, 24, 8, 40, 50].map(judgeFar), ["right", "metres", "knows", "slows", "full", "wrong"]);
  assert.ok(said("practice", 1).includes("0.4 × 0.6 = 0.24 m") && said("practice", 1).includes("0.08 m. Together 32 cm"));
});

test("Build: what Wokwi printed is judged as right", () => {
  for (const one of [401, 450, 497, 500]) assert.equal(judgeStop(one, LIMIT, EACH), "right");
  assert.equal(judgeStop(700, LIMIT, EACH), "more");
  assert.equal(judgeStop(100, LIMIT, EACH), "wrong");
  for (const one of [301, 398]) assert.equal(judgeShort(one, LIMIT, SHORT, EACH), "right");
  assert.equal(judgeShort(470, LIMIT, SHORT, EACH), "old");
  assert.deepEqual([2, 2.8, 2000, 0.5, 10].map(judgeBite), ["right", "right", "millis", "early", "late"]);
});

test("Build: the programs use the pins of the breadboard, and their parts are those of the pictures", () => {
  for (const program of Object.values(BUILD)) {
    assert.ok(program.includes(`RED = ${PINS.A}, YELLOW = ${PINS.B}, GREEN = ${PINS.C}, BUTTON = ${PINS.button};`));
    assert.equal(program.split("{").length, program.split("}").length);
    for (const [name, part] of Object.entries(PARTS)) for (const line of part.split("\n")) if (name !== "short") assert.ok(program.includes(line.trim()), line);
  }
  assert.ok(BUILD.watched.includes(`.timeout_ms = ${DOG}`) && !BUILD.plain.includes("wdt"));
  assert.ok(BUILD.watched.trimEnd().endsWith("esp_task_wdt_reset();  // all is done, so feed the watchdog\n}")); // fed in one place, at the end
  assert.equal(BUILD.watched.split("esp_task_wdt_reset()").length, 2);
});

test("the lines on the stage are short enough for a phone", () => {
  const shown = [SHOWN.flags, SHOWN.go, SHOWN.hangs, SHOWN.useless, ...["none", "first", "timer", "end"].map(SHOWN.feeds), ...Object.values(PARTS)];
  for (const line of shown.flatMap((one) => one.split("\n"))) assert.ok(line.length <= 42, line);
});
