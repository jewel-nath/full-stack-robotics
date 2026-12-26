// Run with: node --test "lessons/**/*.test.js"
// The two languages of a lesson say the same: the same screens with the same parts, and in each sentence the same framed words, numbers of the
// picture and links. Whether the sentences mean the same, only a person can see.

import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { test } from "node:test";

const HOME = new URL(".", import.meta.url);
const lessons = readdirSync(HOME).filter((one) => existsSync(new URL(`${one}/words.js`, HOME)) && one !== "player");

/** What has to be the same in both: the names of what can be pressed, of the numbers that the picture gives, and where links lead. */
const marks = (words) => [...words.matchAll(/\[(\w+):[^\]]+\]|\{(\w+)\}|href="([^"]+)"/g)].map(([, press, number, link]) => press ?? number ?? link.replace(/\?(bn|en)\b/, "")).sort();

function compare(bn, en, where) {
  assert.equal(typeof bn, typeof en, where);
  if (typeof bn === "string") assert.deepEqual(marks(bn), marks(en), where);
  else if (bn && typeof bn === "object") {
    assert.deepEqual(Object.keys(bn), Object.keys(en), where);
    for (const name of Object.keys(bn)) compare(bn[name], en[name], `${where}.${name}`);
  } else assert.equal(bn, en, where);
}

for (const lesson of lessons) test(`${lesson}: Bangla and English have the same parts`, async () => {
  const { WORDS } = await import(new URL(`${lesson}/words.js`, HOME));
  compare(WORDS.bn, WORDS.en, lesson);
});
