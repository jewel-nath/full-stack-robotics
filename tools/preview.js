// Takes the two pictures that show the course to others: npm run preview
//   lessons/preview.jpg   what a chat shows beside a link to the lessons: the top of the first page, with larger words, when the robot has arrived
//   docs/lesson.jpg       one screen of the first lesson, for the README

import { writeFile } from "node:fs/promises";
import { open, pause } from "./browser.js";

const DRIVEN = 9000; // ms, until the robot has arrived
const LARGE = `
  html { scrollbar-width: none; }
  .home header { padding: 34px 60px 26px; }
  .home header h1 { font-size: 46px; }
  :is(.path, .other, .lead, .goal p, .places span, .twelve) { display: none !important; }
  .open { grid-template: 1fr auto auto / 1fr; box-sizing: border-box; height: 516px; padding: 50px 60px 40px; }
  .goal h2 { margin: 0; font-size: 68px; line-height: 1.25; }
  .places b { font-size: 21px; }
`;

const page = await open();
async function take(file, [width, height], address, before, wait) {
  await page.ask("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
  await page.go(address);
  await pause(1500);
  await page.run(before);
  await pause(wait);
  const { data } = await page.ask("Page.captureScreenshot", { format: "jpeg", quality: 85 });
  await writeFile(new URL(`../${file}`, import.meta.url), Buffer.from(data, "base64"));
}
await take("lessons/preview.jpg", [1200, 630], "?en", `document.head.append(Object.assign(document.createElement("style"), { textContent: ${JSON.stringify(LARGE)} }))`, DRIVEN); // the size that Facebook and WhatsApp ask for
await take("docs/lesson.jpg", [1366, 768], "voltage-current-resistance/?en#learn-13", `document.querySelector(".text .do").click()`, 3000);
await page.close();
