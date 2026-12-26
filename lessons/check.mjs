// Runs check.html in a Chrome of its own, without a window: node lessons/check.mjs [lesson, such as h-bridge, or first-page]
// Prints what it finds, and ends with 1 if that is anything. What it needs: see browser.mjs.

import { open, pause } from "./browser.mjs";

const PATIENCE = 180; // s
const DONE = "document.documentElement.dataset.done === 'yes'";

const [, , lesson] = process.argv;
const page = await open();
await page.go(`check.html${lesson ? `?lesson=${lesson}` : ""}`);
const end = Date.now() + PATIENCE * 1000;
while (Date.now() < end && !(await page.run(DONE))) await pause(400);
console.log(await page.run("document.querySelector('#state').textContent"));
const faults = await page.run("document.querySelector('#report').textContent");
if (faults) console.log(faults);
process.exitCode = !faults && (await page.run(DONE)) ? 0 : 1;
await page.close();
