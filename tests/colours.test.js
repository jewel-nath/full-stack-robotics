// Run with: npm test
// Every colour of the lessons has its number in one place, :root of player/page.css. Everywhere else it is called by its name, so that a thing
// has the same colour in all lessons. What each colour means is written in docs/look.md.

import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";

const PLACE = "player/page.css";
const MOST = 20; // numbers in that place: with more of them it is no small palette any more
const ALLOWED = [ // what may stand in another file, and why
  { file: "drawing/opened.js", number: "0x000000", why: "no colour: the 3D picture is wiped until one sees the stage behind it" },
];

const NUMBER = /#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{3,4})\b|\b0x[\da-f]{6}\b|\b(?:rgb|hsl)a?\(\s*[\d.$]|\b(?:hwb|(?:ok)?lab|(?:ok)?lch)\(\s*[\d.$]|(?<!new )\bcolor\(/gi; // new Color( … ) of three.js is none: its number would be found by itself
const NAMED = "white|black|gr[ae]y|silver|red|maroon|orange|gold|yellow|olive|lime|green|teal|aqua|cyan|blue|navy|purple|violet|magenta|fuchsia|pink|brown|beige|tan|crimson|tomato|coral";
const IN_CSS = new RegExp(`[{;]\\s*[-\\w]+\\s*:[^;{}]*?(?<![-\\w])(${NAMED})(?![-\\w])`, "gi"); // fill: white
const IN_JS = new RegExp(`(?:fill|stroke|color|background)["']?\\s*[:=,]\\s*["'\`](${NAMED})["'\`]`, "gi"); // { fill: "white" }

const HOME = new URL("../lessons/", import.meta.url);
const files = readdirSync(HOME, { recursive: true }).map((one) => one.replaceAll("\\", "/"))
  .filter((one) => /\.(css|js)$/.test(one) && !one.startsWith("vendor/") && !one.endsWith(".test.js"));
const blank = (text) => text.replace(/[^\n]/g, " "); // lines keep their number
const read = (file) => readFileSync(new URL(file, HOME), "utf8").replace(/\/\*[\s\S]*?\*\/|(?<=^|\s)\/\/.*$/gm, blank); // without the comments
const [root] = /:root \{[\s\S]*?\n\}/.exec(read(PLACE));

/** Every colour in a file that has no name of ours, with its line. */
function strangers(file) {
  const text = file === PLACE ? read(file).replace(root, blank) : read(file);
  const found = [...text.matchAll(NUMBER), ...text.matchAll(file.endsWith(".css") ? IN_CSS : IN_JS)];
  return found.map((one) => ({ number: one[1] ?? one[0], line: text.slice(0, one.index + one[0].length).split("\n").length }))
    .filter(({ number }) => !ALLOWED.some((one) => one.file === file && one.number === number));
}

test("no colour has a number outside of :root in player/page.css", () => {
  const found = files.flatMap((file) => strangers(file).map(({ number, line }) => `${file}:${line} has ${number}`));
  assert.deepEqual(found, [], "take a name from :root in player/page.css, and color-mix for a paler or darker one");
});

test("the palette is small, and no two of its colours are the same", () => {
  const numbers = root.match(NUMBER);
  assert.equal(new Set(numbers).size, numbers.length);
  assert.ok(numbers.length <= MOST, `${numbers.length} colours have a number of their own`);
});

test("every name that is called exists, and every colour is used", () => {
  const all = files.map(read).join("\n");
  const given = new Set([...all.matchAll(/(--[a-z][\w-]*)["'`]?\s*[:,]/g)].map(([, name]) => name)); // --own: … in CSS, and setProperty("--own", …)
  for (const [, name] of all.matchAll(/var\((--[a-z][\w-]*)/g)) assert.ok(given.has(name), `${name} is called, but nobody has given it`);
  for (const [, name] of root.matchAll(/(--[\w-]+):/g)) assert.ok(all.split(new RegExp(`${name}(?![\\w-])`)).length > 2, `nobody uses ${name}`);
});

test("what is allowed elsewhere is still there", () => {
  for (const { file, number } of ALLOWED) assert.ok(read(file).includes(number), `${file} has no ${number} any more: take it off the list`);
});
