// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { box, pieces } from "../drawing/rays.js";
import { HOLES, strip } from "../drawing/parts.js";
import { LASER_PROGRAM, SONAR_PROGRAM } from "./programs.js";
import { CAN, CURVE, EACH, GAP, HALL, HALT, IN_HALL, LASER, LIDAR, PRICES, SHARP, SONAR, STEP, UNKNOWN, believed, blindFor, covered, judgeGap, judgeHalt, judgeX, laser, light, middle, scan, sharp, sonar, stops, twice, volts, wide } from "./sensors.js";
import { LINES, PINS, RESISTORS, SENSOR, WIRES, divided } from "./table.js";
import { WORDS } from "./words.js";

const TONGUES = ["bn", "en"];
const near = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);
const wall = (what = "wall", slant = 0) => { // 1 m ahead of [0, 0], turned by so many degrees
  const [x, y] = [Math.sin((slant * Math.PI) / 180) * 3, Math.cos((slant * Math.PI) / 180) * 3];
  return pieces([[1 - x, y], [1 + x, -y]], what);
};
const HERE = [[0, 0], 0];

test("how wide a cone is, and how far two dots lie apart", () => {
  near(360 / 6.28, 57.3, 0.05);
  near(wide(3, SONAR.cone), 0.79);
  near(wide(1.5, 20), 0.53); // goal b
  assert.ok(wide(1.5, 20) > 0.4);
  assert.deepEqual([EACH, STEP], [500, 0.72]);
  near(wide(400, STEP), 5.05);
  near(wide(500, 360 / (8000 / 8)), 3.16); // goal c
  near(wide(400, 9), 63.2, 0.05);
  for (const far of [0.5, 2, 4]) near(wide(far, 15), 2 * far * Math.tan((7.5 * Math.PI) / 180), 0.01 * far); // the round way and the straight one hardly differ
});

test("a wall straight on, aslant, and a curtain", () => {
  near(sonar(wall(), ...HERE), 1);
  near(laser(wall(), ...HERE), 1, 0.02);
  assert.equal(sonar(wall("wall", 45), ...HERE), null);
  assert.ok(sonar(wall("wall", 5), ...HERE) > 0.98);
  near(laser(wall("wall", 45), ...HERE), 1, 0.06);
  assert.equal(sonar(wall("cloth"), ...HERE), null);
  near(laser(wall("cloth"), ...HERE), 1, 0.02);
});

test("a door of 80 cm: the ultrasonic sensor loses it from about 3 m on", () => {
  const door = (far) => [...pieces([[far, 0.4], [far, 6]]), ...pieces([[far, -0.4], [far, -6]]), ...pieces([[far + 1.4, -6], [far + 1.4, 6]])];
  near(sonar(door(2.5), ...HERE), 3.9);
  assert.equal(sonar(door(3), ...HERE), null); // the wall behind is 4.4 m away, more than it hears
  near(sonar(door(3.5), ...HERE), 3.52);
});

test("glass and mirrors", () => {
  const room = (what) => [...wall(what), ...pieces([[2.5, -5], [2.5, 5]])];
  near(light(room("glass"), [0, 0], 10).far, 2.5 / Math.cos((10 * Math.PI) / 180));
  near(light(room("glass"), [0, 0], 0).far, 1);
  near(sonar(room("glass"), ...HERE), 1);
  const dots = scan(room("glass"), ...HERE).filter((one) => one && Math.abs(one.at[0] - 1) < 0.001);
  assert.equal(dots.length, 3); // as the text says
  const behind = [...pieces([[1, -3], [1, 3]], "mirror"), ...pieces([[-2, -9], [-2, 9]])];
  near(light(behind, [0, 0], 0).far, 4); // 1 m there, 3 m to the wall behind the robot
});

test("the Sharp sensor lies when a thing is too near", () => {
  const seen = [80, 40, 20, 10].map((cm) => believed(cm));
  [80, 40, 20, 10].forEach((cm, n) => near(seen[n], cm, 0.1));
  assert.equal(Math.round(believed(2)), 23);
  assert.equal(Math.round(believed(5)), 6);
  near(volts(2), 1.17, 0.02);
  near(volts(10) - volts(80), 1.9, 0.05); // the maker's table: 1.9 V typical between 10 and 80 cm
  near(volts(80), 0.4, 0.01);
  assert.ok(CURVE.every(([cm], n) => !n || cm > CURVE[n - 1][0]));
  near(sharp(box([0.02, -1], 1, 2), ...HERE), 0.23, 0.005);
  assert.equal(sharp(wall(), ...HERE), null);
});

test("a scan bends when the robot moves", () => {
  const slip = (moved) => {
    const [[x1, y1], [x2, y2]] = twice(scan(IN_HALL, HALL.place, 0, moved));
    return Math.hypot(x2 - x1, y2 - y1);
  };
  near(slip({}), 0.05, 0.002); // only the gap to the next dot
  near(slip({ drives: 1 }), Math.hypot(0.1, 0.05), 0.01);
  for (const turns of [30, 60, 90]) near(slip({ turns }), wide(3.85, turns / 10), 0.04); // the post stands there twice
});

test("the middle one of three", () => {
  assert.equal(middle([82, 14, 79]), 79); // goal f
  assert.deepEqual([middle([100, 12, 99]), middle([100, UNKNOWN, 99]), middle([UNKNOWN, 12, 98]), middle([95, UNKNOWN, 93]), middle([UNKNOWN, 95, UNKNOWN])], [99, 99, 12, 93, UNKNOWN]);
});

test("the way to a stop", () => {
  near(blindFor(), 0.13, 1e-9);
  const { knows, brakes, all } = stops(0.5);
  near(knows, 0.065, 1e-9);
  near(brakes, 0.125, 1e-9);
  near(all, 0.19, 1e-9);
  near(stops(0.4, { blind: 0.1, brake: 0.8 }).all, 0.14, 1e-9); // goal g
  near(stops(0.4).brakes * 4, stops(0.8).brakes, 1e-9);
  near(stops(HALT.speed, HALT).all, 0.18, 1e-9);
});

test("only sound and a lidar together cover all six", () => {
  const names = Object.keys(CAN);
  const good = names.flatMap((a, n) => names.slice(n + 1).map((b) => [a, b])).filter((pair) => covered(pair).every(Boolean));
  assert.deepEqual(good, [["sonar", "lidar"]]);
  near(PRICES.sonar + PRICES.laser, 23.9, 1e-9);
});

test("what is asked in Practice and Build", () => {
  near(GAP, 10.53);
  assert.deepEqual([10.5, 10.53, 0.105, 1, 40].map(judgeGap), ["right", "right", "metres", "degrees", "wrong"]);
  assert.deepEqual([18, 0.18, 12, 6, 30, 50].map(judgeHalt), ["right", "metres", "brakes", "knows", "full", "wrong"]);
  assert.deepEqual([-1.7, 1.7, 0.4].map((x) => judgeX(x, 2.4, 135)), ["right", "sign", "wrong"]);
});

test("the divider of Build: every wire where the text says, nothing twice in a hole, and at most 3.4 V at the pin", () => {
  near(divided(), 3.33);
  const all = LINES.flat().filter((one) => one !== "usb");
  const legs = (name) => (name === "sensor-board" ? Object.values(SENSOR) : RESISTORS[name] ?? WIRES[name]);
  const hole = (one) => (one[0] === "-" ? `N${one.slice(1)}` : one);
  const used = all.flatMap(legs).filter((one) => !Object.values(PINS).includes(one)).map(hole);
  assert.equal(new Set(used).size, used.length);
  for (const one of used) assert.ok(HOLES.includes(one), `there is no ${one}`);
  const spot = (one) => (Object.values(PINS).includes(one) ? one : strip(hole(one)));
  const joined = (from) => { // what wires alone join with it
    const found = new Set([spot(from)]);
    for (let turn = 0; turn < 9; turn++) for (const ends of Object.values(WIRES).map((one) => one.map(spot))) if (ends.some((one) => found.has(one))) ends.forEach((one) => found.add(one));
    return found;
  };
  assert.ok(joined("5V").has(spot(SENSOR.VCC)) && joined("GND").has(spot(SENSOR.GND)) && joined("18").has(spot(SENSOR.Trig)));
  assert.ok(!joined("4").has(spot(SENSOR.Echo)) && !joined("5V").has("GND"));
  assert.deepEqual(RESISTORS.above.map(spot), [spot(SENSOR.Echo), [...joined("4")].find((one) => one !== "4")]);
  assert.ok(joined("4").has(spot(RESISTORS.below[0])) && spot(RESISTORS.below[1]) === spot(RESISTORS.under[0]) && joined("GND").has(spot(RESISTORS.under[1])));
  for (const tongue of TONGUES) WORDS[tongue].build[1].ticks.forEach((words, n) => {
    const meant = LINES[n].flatMap((name) => (name === "usb" ? [] : legs(name)));
    assert.deepEqual((words.match(/\b[A-J]\d+\b/g) ?? []).toSorted(), meant.filter((one) => /^[A-J]\d/.test(one)).toSorted(), `${tongue}, line ${n + 1}`);
    if (meant.some((one) => one[0] === "-")) assert.match(words, /− rail/);
    for (const pin of meant.filter((one) => Object.values(PINS).includes(one))) assert.ok(words.includes(pin), `${tongue}, line ${n + 1}: ${pin}`);
  });
});

test("the programs use the pins of the table, and none that an ESP32 looks at when it starts", () => {
  const pins = [...`${SONAR_PROGRAM}${LASER_PROGRAM}`.matchAll(/_PIN = (\d+)/g)].map(([, pin]) => Number(pin));
  assert.deepEqual(pins, [18, 4, 21, 22]);
  assert.deepEqual([PINS.trig, PINS.echo], ["18", "4"]);
  for (const pin of pins) assert.ok(![0, 2, 5, 12, 15].includes(pin));
});

test("the numbers in the text are those of this file", () => {
  assert.deepEqual([SONAR.cone, SONAR.wait, LASER.cone, LASER.most, LASER.dark, LASER.day, LIDAR.dots, LIDAR.most, LIDAR.dark, SHARP.near, SHARP.most], [15, 60, 25, 1.2, 0.7, 0.6, 5000, 12, 6, 10, 80]);
  for (const tongue of TONGUES) {
    const said = JSON.stringify(WORDS[tongue]);
    for (const one of ["360 ÷ 6.28 = 57", "360 ÷ 500 = 0.72°", "3600 ÷ 10 = 360", "600 cm × 1 ÷ 57 = 10.5 cm", "0.6 × 0.1 = 0.06 m", "0.6 ÷ 1.5 = 0.4 s", "0.3 × 0.4 = 0.12 m", "50 × 12 ÷ 57 = 10.5 cm", "2 × 45 ÷ 57 = 1.6 m", "5 V × 2 ÷ 3 = 3.3 V", "$23.90"]) assert.ok(said.includes(one), `${tongue}: ${one}`);
    for (const one of ["8,000", "20°", "120°", "0.4 m/s", "50 ms", "82", "−1.25"]) assert.ok(!said.includes(one), `${tongue} gives a goal away: ${one}`);
  }
});
