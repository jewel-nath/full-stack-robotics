// Takes the picture that each lesson has on the first page, lessons/<name>/card.webp, from the lesson itself: npm run cards [lesson ...]
// Run it again when the picture of that screen has changed. Its words are English in both languages, as in every picture that is a file.

import { writeFile } from "node:fs/promises";
import { open, pause } from "./browser.js";
import { HANDS, STILL } from "./hands.js";

/** The screen that shows best what a lesson is about, and what is done there, as in pictures.js. */
const MOMENTS = {
  "voltage-current-resistance": "learn-13|press('save')|3",
  multimeter: "learn-10|press('fix')|3",
  "power-and-heat": "learn-5|2",
  "series-and-parallel": "learn-0|pick(2)|4",
  "kcl-and-kvl": "learn-6|3",
  "voltage-divider": "learn-3|press('second')|4",
  ground: "learn-9|press('start')|2",
  capacitor: "learn-1|1.1",
  "h-bridge": "learn-4|2",
  "dc-motor": "learn-2|2",
  torque: "learn-1|press('stretch')|4",
  "free-body-diagram": "learn-1|press('cut')|3",
  "centre-of-mass": "learn-0|pick(1)|3.6",
  friction: "learn-10|2",
  motion: "learn-0|pick(1)|3",
  "moment-of-inertia": "learn-0|pick(1)|3.4",
  "energy-and-power": "learn-0|pick(2)|5.8",
  "heat-and-heat-sink": "learn-3|1.3",
  "springs-and-vibration": "learn-5|slide('pushes', 1)|slide('pushes', 2)|slide('pushes', 4)|slide('pushes', 3)|3",
  "stress-and-strain": "learn-1|slide('newtons', 240)|slide('wide', 12)|2",
  bending: "learn-1|slide('bends', 8)|2",
  "torsion-shear-buckling": "learn-3|slide('torque', 3)|2",
  units: "learn-1|press('smm')|3",
  proportion: "learn-7|press('x3')|3",
  "turning-a-formula": "learn-1|3",
  "reading-a-graph": "learn-5|pick(1)|5",
  "force-and-vectors": "learn-3|3.5",
  "angle-sine-cosine": "learn-2|slide('angle', 40)|2",
  "places-and-frames": "learn-7|slide('bend', 40)|3",
  matrix: "learn-4|press('lean')|3",
  "rate-of-change": "learn-3|slide('step', 1.2)|3",
  "adding-up": "learn-1|slide('count', 12)|3",
  "comes-to-rest": "learn-2|4.8",
  "waves-and-frequency": "learn-4|3.4",
};
const [WIDE, HIGH, SCALE] = [1000, 700, 0.64]; // px: as wide as a computer's window, so that words have the size that they have there
const ALONE = "header, .words, .rest { display: none !important; } main { grid-template: 1fr / 1fr !important; }"; // only the stage is left

const asked = process.argv.slice(2);
const page = await open();
const { ask, run } = page;
await ask("Page.addScriptToEvaluateOnNewDocument", { source: HANDS });
await ask("Emulation.setFocusEmulationEnabled", { enabled: true });
await ask("Emulation.setDeviceMetricsOverride", { width: WIDE, height: HIGH, deviceScaleFactor: 1, mobile: false });
for (const [lesson, moment] of Object.entries(MOMENTS).filter(([one]) => !asked.length || asked.includes(one))) {
  await page.go(`${lesson}/?en`);
  while (!(await run(`location.pathname.includes("/${lesson}/") && Boolean(document.querySelector(".next")?.textContent)`))) await pause(50);
  await run(`document.head.append(Object.assign(document.createElement("style"), { textContent: ${JSON.stringify(STILL + ALONE)} }))`);
  await run("Promise.all([500, 600, 700].map((one) => document.fonts.load(`${one} 20px 'Hind Siliguri'`))).then(() => 1)");
  const [key, ...then] = moment.split("|");
  await run(`document.querySelector('.parts span [data-go="${key}"]').click()`);
  for (const one of then) await run(/^[\d.]+$/.test(one) ? `goOn(${one})` : one);
  await pause(80); // until the browser has drawn it
  const { data } = await ask("Page.captureScreenshot", { format: "webp", quality: 82, clip: { x: 0, y: 0, width: WIDE, height: HIGH, scale: SCALE } });
  await writeFile(new URL(`../lessons/${lesson}/card.webp`, import.meta.url), Buffer.from(data, "base64"));
  console.log(`${lesson}: ${Math.round((data.length * 0.75) / 1024)} KB`);
}
if (page.errors.length) console.log(`ERRORS IN THE PAGE\n${[...new Set(page.errors)].join("\n")}`);
process.exitCode = page.errors.length ? 1 : 0;
await page.close();
