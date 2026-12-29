// Takes the two pictures that show the course to others: npm run preview
//   lessons/preview.jpg   what a chat shows beside a link to the lessons: the top of the first page, with larger words, when the robot has opened
//   docs/lesson.jpg       one screen of the first lesson, for the README

import { writeFile } from "node:fs/promises";
import { open, pause } from "./browser.js";

const OPENED = 4500; // ms, until the robot has opened
const LARGE = `
  html { scrollbar-width: none; }
  body { --edge: 56px; }
  .bar { height: 96px; border: 0; }
  .brand { font-size: 38px; }
  .brand img { width: 44px; height: 44px; }
  :is(.bar nav, .tongue, .lede, .acts, .part-card, .opener) { display: none !important; }
  .hero { grid-template-columns: 1fr 1fr; box-sizing: border-box; height: 534px; padding-block: 0 20px; }
  .hero h1 { font-size: 66px; }
  .hero .picture svg { max-height: 510px; }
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
await take("lessons/preview.jpg", [1200, 630], "?en", `document.head.append(Object.assign(document.createElement("style"), { textContent: ${JSON.stringify(LARGE)} }))`, OPENED); // the size that Facebook and WhatsApp ask for
await take("docs/lesson.jpg", [1366, 768], "voltage-current-resistance/?en#learn-13", `document.querySelector(".text .do").click()`, 3000);
await page.close();
