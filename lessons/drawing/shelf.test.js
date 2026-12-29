// Run with: npm test
// Every real part has its shape and its picture, names whose words exist in both languages, and the size that it is said to have.

import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { test } from "node:test";
import { gunzipSync } from "node:zlib";
import { COMMON } from "../player/words.js";
import { SHELF } from "./shelf.js";

const HOME = new URL("../vendor/parts3d/", import.meta.url);
const TERMS = /^[\dA-Z×± %V+−]+( rail)?$|^Trig$|^Echo$/; // printed on a part, or a term: the same in both languages

/** The box round a shape in mm: [from, to] for x, y and z. */
function box(name) {
  const bytes = gunzipSync(readFileSync(new URL(`${name}.part`, HOME)));
  let at = 4 + bytes.readUInt32LE(0);
  const { groups } = JSON.parse(bytes.toString("utf8", 4, at));
  const all = [[], [], []];
  for (const { points, corners } of groups) {
    for (let n = 0; n < points; n++) all[n % 3].push(bytes.readInt16LE(at + 2 * n) / 100);
    at += 2 * (points + (points % 2));
    for (let n = 0; n < corners; n++) assert.ok(bytes.readUInt32LE(at + 4 * n) < points / 3, `${name}: a corner without a point`);
    at += 4 * corners;
  }
  assert.equal(at, bytes.length);
  return all.map((one) => one.reduce(([low, high], mm) => [Math.min(low, mm), Math.max(high, mm)], [Infinity, -Infinity]));
}

for (const [name, own] of Object.entries(SHELF)) test(`the real part ${name}`, () => {
  assert.ok(statSync(new URL(`${name}.webp`, HOME)).size > 1000);
  for (const key of Object.keys(own.names)) for (const tongue of ["bn", "en"]) assert.ok(TERMS.test(key) || COMMON[tongue].real[key], `${key} has no word in ${tongue}`);
  if (own.ohms) return assert.ok(!existsSync(new URL(`${name}.part`, HOME)));
  const room = box(name);
  const [long, wide] = own.size.split(" × ").map(Number);
  const sides = room.map(([low, high]) => high - low).sort((a, b) => b - a);
  assert.ok(Math.abs(sides[0] - long) < 1.5 && sides[1] > wide - 1.5, `${name} is ${sides.map((one) => one.toFixed(1)).join(" × ")} mm`);
  for (const [key, [at]] of Object.entries(own.names)) at.forEach((mm, n) => assert.ok(mm > room[n][0] - 1 && mm < room[n][1] + 1, `${key} points beside ${name}`));
});
