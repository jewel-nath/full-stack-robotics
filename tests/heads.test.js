// Run with: npm test
// The head of every page is what a chat, a search engine and the browser's tab show of it.

import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { STEPS } from "../lessons/list.js";
import { WORDS } from "../lessons/site/words.js";

const SITE = "https://robotics.jewelnath.dev/";
const HOME = new URL("../lessons/", import.meta.url);
const read = (file) => readFileSync(new URL(file, HOME), "utf8");
const OWN = { "index.html": "Full Stack Robotics", "syllabus/index.html": `${WORDS.bn.syllabus.title} | Full Stack Robotics`, "guide/index.html": `${WORDS.bn.guide.title} | Full Stack Robotics` }; // the pages that are no lessons
const lessons = STEPS.flatMap((step) => step.groups.flatMap((group) => group.lessons)).map((one) => one.folder).filter(Boolean);

for (const page of [...Object.keys(OWN), ...lessons.map((folder) => `${folder}/index.html`)]) {
  test(`${page} says what it is`, async () => {
    const html = read(page);
    const title = OWN[page] ?? (await import(new URL(page.replace("index.html", "words.js"), HOME))).WORDS.bn.title;
    assert.ok(html.includes(`<title>${title}</title>`), `its title is not "${title}"`);
    const [, words] = /<meta name="description" property="og:description" content="([^"]+)">/.exec(html) ?? assert.fail("it has no description");
    if (!OWN[page]) assert.equal(words, WORDS.bn.what[page.split("/")[0]], "its description is not the sentence that the list of lessons has for it: `what` in site/words.js");
    assert.ok(html.includes(`<meta property="og:image" content="${SITE}preview.jpg">`), "it names no picture");
    const [, icon] = /<link rel="icon" href="([^"]+)"/.exec(html) ?? assert.fail("it has no icon");
    assert.ok(existsSync(new URL(icon, new URL(page, HOME))), `there is no ${icon}`);
  });
}

test("every lesson has its sentence in both languages, and there is none too many", () => {
  for (const { what } of Object.values(WORDS)) assert.deepEqual(Object.keys(what).sort(), [...lessons].sort());
});

test("README.md of the lessons has them all", () => assert.deepEqual(lessons.filter((folder) => !read("README.md").includes(`](${folder}/)`)), []));

test("every lesson has its picture for the list of lessons: npm run cards", () => assert.deepEqual(lessons.filter((folder) => !existsSync(new URL(`${folder}/card.webp`, HOME))), []));

test("the picture for chats is there", () => assert.ok(existsSync(new URL("preview.jpg", HOME))));
