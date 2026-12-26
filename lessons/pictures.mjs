// Pictures of a lesson's screens, for whoever reviews it and for the test reader (reader.md):
//
//   node lessons/pictures.mjs <folder> <lesson> [bn|en] [1366x768] ["moment" ...]
//
// Without moments it takes every screen as it opens, once more after its framed words were pressed one after the other, once more after all its steps
// were ticked off, once more with its folded question open, and a question after a wrong and after the right answer. "learn", "practice" or "build" is
// all that of one part.
// A moment is a screen and what is done there, such as "learn-1|press('four')|2": a number lets so many seconds of the lesson pass, at once. What
// can be done there: see HANDS. Where a text is longer than the screen, a second picture named "rest" shows its end.
// Writes 01-learn-1.jpg and so on, and sheet.png with all of them.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { open, pause } from "./browser.mjs";

const HANDS = `(() => {
  const due = [];
  let now = 1000;
  window.requestAnimationFrame = (one) => due.push(one);
  performance.now = () => now;
  const find = (what, name) => document.querySelector(\`[data-\${what}="\${name}"]\`);
  Object.assign(window, {
    async goOn(seconds) { // the lesson's clock is moved by this alone
      for (let n = 0; n < seconds * 20; n++) {
        now += 50;
        for (const one of due.splice(0)) one(now);
        if (n % 10 === 0) await 0;
      }
    },
    press: (name) => find("do", name).click(), // a framed word
    pick: (n) => find("answer", n).click(), // an option, from 0
    tick: (n) => find("tick", n).click(), // a step of the building
    unfold: () => (document.querySelector(".fold").open = true), // the first folded question
    tap: (where) => document.querySelector(".layer.shown " + where).dispatchEvent(new MouseEvent("click", { bubbles: true })), // something in the picture, by its selector
    slide: (name, value) => Object.assign(find("set", name), { value }).dispatchEvent(new Event("input", { bubbles: true })),
    type(value) { // a number into the field
      document.querySelector(".field input").value = value;
      document.querySelector(".field button").click();
    },
  });
})()`;
const STILL = "*, ::before, ::after { transition: none !important; animation: none !important; }"; // styles that change slowly are at their end at once
const SETTLE = 80; // ms, until the browser has drawn it
const SHEET = { width: 2100, wide: 3, tall: 6 }; // of the sheet: its width, and how many pictures stand in a row

const [, , folder, lesson, tongue = "bn", size = "1366x768", ...asked] = process.argv;
if (!lesson) throw new Error("Which folder, and which lesson? node lessons/pictures.mjs <folder> <lesson>");
const [width, height] = size.split("x").map(Number);
const { WORDS } = await import(`./${lesson}/words.js`);

/** Every screen of these parts, and what a learner sees on it after doing what it asks for. */
function all(...parts) {
  return parts.flatMap((part) => WORDS[tongue][part].flatMap((own, n) => {
    const key = `${part}-${n}`;
    const framed = [...JSON.stringify(own).matchAll(/\[(\w+):[^\]]+\]/g)].map(([, name]) => `press('${name}')|2`);
    const ticks = (own.ticks ?? []).map((_, line) => `tick(${line})|2`);
    const wrong = own.right === 0 ? 1 : 0;
    return [key, ...[framed, ticks].filter((one) => one.length).map((one) => [key, ...one].join("|")), ...(own.aside ? [`${key}|unfold()`] : []), ...(own.options ? [wrong, own.right].filter((one) => one !== undefined).map((one) => `${key}|pick(${one})|5`) : [])]; // without `right` the lesson itself judges
  }));
}

/** "learn-1|press('four')|2" as a name for a file: learn-2-press-four. Screens are counted from 1 there, as on the page. */
function named(moment, n) {
  const [key, ...then] = moment.split("|");
  const [part, index] = key.split("-");
  const done = then.filter((one) => !/^[\d.]+$/.test(one)).slice(-1).join("").replace(/\W+/g, "-").replace(/-$/, "");
  return `${String(n + 1).padStart(2, "0")}-${part}-${Number(index) + 1}${done ? `-${done}` : ""}.jpg`;
}

const page = await open();
const { ask, run } = page;
const shoot = async (more) => (await ask("Page.captureScreenshot", more)).data;
const screen = (wide, high) => ask("Emulation.setDeviceMetricsOverride", { width: wide, height: high, deviceScaleFactor: 1, mobile: false });
const { identifier } = await ask("Page.addScriptToEvaluateOnNewDocument", { source: HANDS });
await ask("Emulation.setFocusEmulationEnabled", { enabled: true });
await screen(width, height);
await page.go(`${lesson}/index.html?${tongue}`);
while (!(await run("Boolean(document.querySelector('.next')?.textContent)"))) await pause(50); // until the first screen is open
await run(`document.head.append(Object.assign(document.createElement("style"), { textContent: ${JSON.stringify(STILL)} }))`);
await run("Promise.all([400, 500, 600, 700].map((one) => document.fonts.load(`${one} 20px 'Hind Siliguri'`, 'কa'))).then(() => 1)");

await mkdir(folder, { recursive: true });
const shots = [];
const PARTS = ["learn", "practice", "build"];
const moments = asked.length ? asked.flatMap((one) => (PARTS.includes(one) ? all(one) : one)) : all(...PARTS);
const take = async (name) => {
  await pause(SETTLE);
  const data = await shoot({ format: "jpeg", quality: 88 });
  await writeFile(join(folder, name), Buffer.from(data, "base64"));
  shots.push({ name, data });
};
const rest = "(() => { const pane = document.querySelector('.words'); const more = pane.scrollHeight - pane.clientHeight - pane.scrollTop; pane.scrollTop += more; return more; })()"; // px of the text that were out of sight
/** Waits for a picture: 3D is loaded when it is needed, and then it opens for a while. */
const shown = async () => {
  if (await run("Boolean(document.querySelector('.layer.shown:not(:has(canvas))'))")) return;
  for (let tries = 0; tries < 80 && !(await run("Boolean(document.querySelector('.layer.shown'))")); tries++) await pause(50);
  await run("goOn(4)");
};
for (const [n, moment] of moments.entries()) {
  const [key, ...then] = moment.split("|");
  for (const one of [key === "learn-0" ? "learn-1" : "learn-0", key]) await run(`document.querySelector('.parts span [data-go="${one}"]').click()`); // so that it opens anew
  await shown();
  await run("goOn(1.5)");
  for (const one of then) {
    await run(/^[\d.]+$/.test(one) ? `goOn(${one})` : one);
    await shown();
  }
  await take(named(moment, n));
  if ((await run(rest)) > 8) await take(named(moment, n).replace(".jpg", "-rest.jpg"));
}

// The sheet is a page of its own, with all pictures on it.
await ask("Page.removeScriptToEvaluateOnNewDocument", { identifier });
await ask("Page.navigate", { url: "about:blank" });
await screen(SHEET.width, 800);
await run("document.documentElement.style.overflow = 'hidden'"); // no scrollbar on it
await run(`document.body.style = "display: grid; grid-template-columns: repeat(${width > height ? SHEET.wide : SHEET.tall}, 1fr); gap: 8px; margin: 0; background: gray"`);
for (const { data } of shots) await run(`new Promise((done) => document.body.append(Object.assign(new Image(), { onload: () => done(1), src: "data:image/jpeg;base64,${data}", style: "width: 100%" })))`);
await screen(SHEET.width, await run("document.body.scrollHeight"));
await writeFile(join(folder, "sheet.png"), Buffer.from(await shoot({ format: "png" }), "base64"));

console.log(`${shots.length} pictures and sheet.png in ${folder}`);
if (page.errors.length) console.log(`ERRORS IN THE PAGE\n${[...new Set(page.errors)].join("\n")}`);
process.exitCode = page.errors.length ? 1 : 0;
await page.close();
