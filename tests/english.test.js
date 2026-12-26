// Run with: npm test
// English everywhere but in the Bangla half of the course, and there the terms stay English too: docs/words.md, "Two languages".

import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { COMMON } from "../lessons/player/words.js";

const HOME = new URL("../", import.meta.url);
const BANGLA = /[\u0980-\u09ff]/;
const COURSE = "docs/course.bn.md";
const files = readdirSync(HOME, { recursive: true }).map((one) => one.replaceAll("\\", "/")).filter((one) => !/^\.git\/|\/vendor\//.test(one));
const read = (file) => readFileSync(new URL(file, HOME), "utf8");

test("pages, styles and settings are in English", () => {
  assert.deepEqual(files.filter((one) => /\.(md|yml|json|css)$/.test(one) && one !== COURSE && BANGLA.test(read(one))), []);
});

test("comments are in English", () => {
  const COMMENT = /^\s*(?:\/\/|\/?\*).*|[;,{}()[\]]\s+\/\/ .*$/gm;
  const comments = files.filter((one) => one.endsWith(".js")).flatMap((one) => (read(one).match(COMMENT) ?? []).map((comment) => `${one}: ${comment.trim()}`));
  assert.ok(comments.length > 1000);
  assert.deepEqual(comments.filter((one) => BANGLA.test(one)), []);
});

/** What a term is called in Bangla. It may stand once beside the term, in a sentence that says so: "in Bangla", "at school", "in the book". */
const TERMS = {
  unit: "একক", formula: "সূত্র", energy: "শক্তি", heat: "তাপ", temperature: "তাপমাত্রা", distance: "দূরত্ব", load: "ভার", "centre of mass": "ভারকেন্দ্র", angle: "কোণ", magnet: "চুম্বক", ratio: "অনুপাত", probability: "সম্ভাবনা",
  acceleration: "ত্বরণ", friction: "ঘর্ষণ", resistance: "রোধ", circuit: "বর্তনী", signal: "সংকেত", area: "ক্ষেত্রফল", mathematics: "গণিত", balance: "ভারসাম্য", minute: "মিনিট", second: "সেকেন্ড", metre: "মিটার",
};
const SAID = /বাংলা|স্কুল|বই/;
const strings = (one) => (typeof one === "string" ? [one] : one && typeof one === "object" ? Object.values(one).flatMap(strings) : []);
const lessons = readdirSync(new URL("lessons/", HOME)).filter((one) => one !== "player" && existsSync(new URL(`lessons/${one}/words.js`, HOME)));
const [, first] = /\n {2}bn: \{([\s\S]*?)\n {2}en: \{/.exec(read("lessons/index.js")); // the sentences of the first page
const parts = { course: [read(COURSE)], "first page": [first], page: strings(COMMON.bn) };
for (const one of lessons) parts[one] = strings((await import(new URL(`lessons/${one}/words.js`, HOME))).WORDS.bn);

for (const [part, words] of Object.entries(parts)) test(`${part}: terms stay English in Bangla`, () => {
  const sentences = words.flatMap((one) => one.split(/(?<=[।?!|])\s+|\n/)).filter((one) => !SAID.test(one));
  for (const [term, bangla] of Object.entries(TERMS)) {
    const found = new RegExp(`(?<!${BANGLA.source})${bangla}(?:গুলো|টা|ের|র|ে|তে|কে|ও|ই)*(?!${BANGLA.source})`, "u");
    assert.deepEqual(sentences.filter((one) => found.test(one)), [], `say "${term}"`);
  }
});
