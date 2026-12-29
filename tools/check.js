// Looks for faults on every screen of the lessons, in both languages and at nine sizes: npm run check
// For some of them only: npm run check torque first-page. It needs Chrome or Edge, see browser.js.
// With npm start, http://localhost:8771/check/ does the same where one can watch it.

import { STEPS } from "../lessons/list.js";
import { open, pause } from "./browser.js";

const SIDE_BY_SIDE = 3; // browsers at a time
const PATIENCE = 180; // s, for each lesson
const DONE = "document.documentElement.dataset.done === 'yes'";

const all = ["first-page", "syllabus", "guide", ...STEPS.flatMap((step) => step.groups).flatMap((group) => group.lessons).map((one) => one.folder).filter(Boolean)];
const asked = process.argv.slice(2);
const strange = asked.filter((one) => !all.includes(one));
if (strange.length) throw new Error(`There is no ${strange.join(", ")}. There are: ${all.join(", ")}`);

const left = asked.length ? asked : all;
async function look() {
  const page = await open();
  while (left.length) {
    const one = left.shift();
    await page.run("delete document.documentElement.dataset.done"); // of the lesson before
    await page.go(`check/?lesson=${one}`);
    const end = Date.now() + PATIENCE * 1000;
    while (Date.now() < end && !(await page.run(DONE))) await pause(300);
    const [done, state, faults] = await page.run(`[${DONE}, ...["#state", "#report"].map((what) => document.querySelector(what).textContent)]`);
    console.log(`${one}: ${done ? state : `not finished after ${PATIENCE} s`}${faults && `\n${faults}`}`);
    if (!done || faults) process.exitCode = 1;
  }
  await page.close();
}
await Promise.all(Array.from({ length: Math.min(SIDE_BY_SIDE, left.length) }, look));
