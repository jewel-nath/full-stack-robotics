// Takes the picture that each lesson has on the list of lessons, lessons/<name>/card.webp, from the lesson itself: npm run cards [lesson ...]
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
  inductor: "learn-0|pick(2)|2.4",
  filter: "learn-0|pick(1)|4",
  oscilloscope: "learn-6|press('single')|3",
  "diode-and-led": "learn-4|3",
  mosfet: "learn-4|pick(1)|3",
  "flyback-diode": "learn-0|press('guard')|2.6",
  "op-amp": "learn-4|press('three')|4",
  "logic-level": "learn-8|press('up')|2",
  pwm: "learn-3|pick(2)|1.25",
  adc: "learn-2|press('lower')|press('higher')|press('lower')|1",
  bus: "learn-0|2.8",
  can: "learn-1|slide('noise', 2.4)|1",
  "h-bridge": "learn-4|2",
  "dc-motor": "learn-2|2",
  "stepper-servo-bldc": "learn-8|2",
  "ldo-and-buck": "learn-5|press('both')|1.1",
  battery: "learn-4|3",
  "fuse-and-wire": "learn-3|pick(2)|2.6",
  "noise-and-decoupling": "learn-0|press('without')|1.4",
  datasheet: "learn-3|pick(2)|slide('volts', 11.3)|2",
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
  "stress-concentration-fatigue": "learn-0|pick(0)|4.6",
  "safety-factor": "learn-0|pick(0)|3",
  "choosing-a-material": "learn-5|3",
  "shaft-and-bearing": "learn-1|press('own')|2",
  "screws-and-inserts": "learn-4|2",
  "linkage-and-gripper": "learn-10|slide('open', 20)|2",
  cad: "learn-2|press('level')|press('upright')|2.4",
  "fits-and-tolerances": "learn-2|slide('shift', 2)|2",
  "design-for-printing": "learn-1|pick(0)|2.1",
  "ways-of-making": "learn-10|1",
  fea: "learn-5|pick(2)|press('same')|1",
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
  "magnet-and-current": "learn-2|1",
  "echo-distance": "learn-5|2.6",
  "mean-and-spread": "learn-5|2",
  probability: "learn-3|pick(1)|2.2",
  "one-line": "learn-3|3",
  "memory-and-pointers": "learn-6|press('step')|1|press('step')|1|press('step')|1|press('step')|1",
  "bits-and-hex": "learn-4|2.2",
  "two-jobs": "learn-3|2.4",
  "inside-a-microcontroller": "learn-3|press('bit')|2",
  "timer-to-pwm": "learn-3|slide('compareMany', 450)|2",
  interrupt: "learn-4|press('print')|2.5",
  imu: "learn-7|slide('share', 0.98)|2",
  "distance-sensors": "learn-0|pick(3)|press('lidar')|2",
  "sensor-calibration": "learn-7|slide('turn', 180)|2",
  "state-machine": "learn-2|pick(2)|2.6",
  "inside-a-board": "learn-1|slide('off', 4)|3",
  "symbol-to-track": "learn-0|press('netGate')|1",
  placement: "learn-4|1",
  "return-path": "learn-1|slide('quick', 6)|2",
  "trace-width": "learn-3|slide('wide', 0.15)|3",
  "thermal-vias": "learn-2|pick(2)|4",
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
