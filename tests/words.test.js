// Run with: npm test
// The two languages of a lesson say the same: the same screens with the same parts, and in each sentence the same framed words, numbers of the
// picture and links. Whether the sentences mean the same, only a person can see.

import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { test } from "node:test";

const HOME = new URL("../lessons/", import.meta.url);
const all = readdirSync(HOME).filter((one) => existsSync(new URL(`${one}/words.js`, HOME)) && one !== "player");
const lessons = all.filter((one) => one !== "site"); // that is the first page, the list of lessons and the guide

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

for (const lesson of all) test(`${lesson}: Bangla and English have the same parts`, async () => {
  const { WORDS } = await import(new URL(`${lesson}/words.js`, HOME));
  compare(WORDS.bn, WORDS.en, lesson);
});

/** The names of the numbers that stand in braces in these words. */
const names = (words) => [...JSON.stringify(words).matchAll(/\{(\w+)\}/g)].map(([, name]) => name);

for (const lesson of lessons) test(`${lesson}: a reply is only words`, async () => { // the page shows it as it stands, and fills in numbers, framed words and links only elsewhere
  const { WORDS } = await import(new URL(`${lesson}/words.js`, HOME));
  for (const { learn, practice, build } of Object.values(WORDS)) {
    const screens = [...learn, ...practice, ...build];
    const filled = new Set(names(screens.map(({ replies, ...rest }) => rest)));
    for (const { title, replies = {} } of screens) for (const reply of Object.values(replies)) {
      assert.doesNotMatch(reply, /[[\]<>]/, title);
      assert.deepEqual(names(reply).filter((name) => filled.has(name)), [], title);
    }
  }
});
