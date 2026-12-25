// Walks through every finished lesson the way learners do, faster than real time, and lists what is wrong: words that are cut off, stand on
// each other or are too small, a page that is wider than the screen, a text that is longer than a computer's screen, a button to go on that is
// out of sight, buttons without an effect, errors in a script.
// Open check.html. For a part of it add ?lesson=h-bridge or ?size=390x844.

import { COURSES } from "./list.js";

const asked = new URLSearchParams(location.search);
const SIZES = asked.has("size") ? [asked.get("size").split("x").map(Number)] : [[360, 640], [390, 844], [820, 1180], [1024, 700], [1366, 650], [1360, 820], [1920, 1000]];
const LESSONS = Object.values(COURSES).flatMap((course) => course.groups.flatMap((group) => group.lessons)).map((one) => one.folder).filter((one) => one && one === (asked.get("lesson") ?? one));
const SIDE_BY_SIDE = 5; // frames at a time
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

/** Opens a lesson in a frame whose clock only the check moves. */
async function open(lesson, tongue, [width, height]) {
  let frame;
  for (let n = 0; n < 4 && !frame?.contentDocument?.querySelector("main"); n++) { // a small server may turn one of many requests away
    frame?.remove();
    frame = Object.assign(document.createElement("iframe"), { width, height, src: `${lesson}/index.html?${tongue}` });
    await new Promise((done) => {
      frame.onload = done;
      document.body.append(frame);
    });
  }
  const [win, doc, errors, due] = [frame.contentWindow, frame.contentDocument, [], []];
  win.addEventListener("error", (event) => errors.push(event.message));
  win.addEventListener("unhandledrejection", (event) => errors.push(String(event.reason)));
  win.requestAnimationFrame = (next) => due.push(next);
  for (let i = 0; i < 200 && !due.length; i++) await wait(50);
  doc.head.append(Object.assign(doc.createElement("style"), { textContent: "*, ::before, ::after { transition: none !important; animation: none !important; }" }));
  await doc.fonts.ready;
  let now = win.performance.now();
  const run = (seconds) => {
    for (let t = 0; t < seconds; t += 0.1) {
      now += 100;
      for (const next of due.splice(0)) {
        try {
          next(now);
        } catch (error) {
          errors.push(error.message);
        }
      }
    }
  };
  return { frame, win, doc, errors, run, size: `${width}x${height}`, width, height };
}

const seen = (one) => one.checkVisibility({ opacityProperty: true, visibilityProperty: true });

/** What is wrong with the screen that is open. */
function look({ win, doc, width, height }) {
  const faults = [];
  const text = doc.querySelector(".text");
  if (doc.documentElement.scrollWidth > width) faults.push(`the page is ${doc.documentElement.scrollWidth} px wide`);
  if (/undefined|NaN|[{}[\]]/.test(text.innerText)) faults.push("broken words");
  const [pane, next] = [doc.querySelector(".words"), doc.querySelector(".next").getBoundingClientRect()];
  if (next.top < 0 || next.bottom > height + 1) faults.push("the button to go on is out of sight");
  if (width > 940 && height >= 800 && pane.scrollHeight > pane.clientHeight + 1) faults.push(`the text is ${pane.scrollHeight - pane.clientHeight} px too long`);
  for (const one of doc.querySelectorAll("header *, .words h2, .words p, .words button, .words label, .words li")) {
    const { left, right, width: wide } = one.getBoundingClientRect();
    if (wide && seen(one) && (left < -1 || right > width + 1)) faults.push(`"${one.textContent.trim().slice(0, 24)}" sticks out`);
  }
  if (/\[object/.test(doc.querySelector(".picture").textContent)) faults.push("a part of the picture is missing");
  const stage = doc.querySelector(".picture").getBoundingClientRect();
  const words = [...doc.querySelectorAll(".layer.shown text")].filter((one) => one.textContent && seen(one) && !one.closest("[aria-hidden]:not(.names)"))
    .map((one) => ({ one, name: `"${one.textContent}"`, box: one.getBoundingClientRect() })).filter(({ box }) => box.width);
  words.forEach(({ one, name, box }, n) => {
    if (box.left < stage.left - 1 || box.right > stage.right + 1 || box.top < stage.top - 8 || box.bottom > stage.bottom + 8) faults.push(`${name} leaves the picture`);
    const size = parseFloat(win.getComputedStyle(one).fontSize) * (one.getScreenCTM()?.a || 1);
    if (Math.abs(size) < (height < 700 ? 8 : 11)) faults.push(`${name} is only ${Math.abs(size).toFixed(1)} px high`);
    for (const { one: other, name: its, box: next } of words.slice(n + 1)) {
      const across = Math.min(box.right, next.right) - Math.max(box.left, next.left);
      const down = Math.min(box.bottom, next.bottom) - Math.max(box.top, next.top) - Math.min(box.height, next.height) * 0.3;
      if (across > 2 && down > 2 && !(one.matches(".rail-sign") && other.matches(".rail-sign"))) faults.push(`${name} stands on ${its}`);
    }
  });
  return faults;
}

/** Works everything that can be worked on the screen that is open. */
async function work({ win, doc, run }) {
  const faults = [];
  const all = (what) => [...doc.querySelectorAll(what)];
  const click = (one) => one.dispatchEvent(new win.MouseEvent("click", { bubbles: true, cancelable: true }));
  const state = () => [...all(".text .do").map((one) => one.ariaPressed), ...all(".text output").map((one) => one.textContent)].join(); // not the picture: it moves by itself
  for (const one of all(".text .do")) {
    const [before, on] = [state(), one.ariaPressed === "true"];
    click(one);
    run(2);
    if (state() === before && !on) faults.push(`"${one.textContent}" does nothing`); // one that was on already may leave things as they are
    click(one);
    run(1);
  }
  for (const one of all(".text [data-answer]")) {
    click(one);
    run(7);
    await wait(0);
    if (!doc.querySelector(".reply").textContent) faults.push(`"${one.textContent}" gets no reply`);
  }
  for (const field of all(".field")) for (const typed of ["", "x", "0", "১২", "3,5"]) {
    field.querySelector("input").value = typed;
    click(field.querySelector("button"));
    if (!doc.querySelector(".reply").textContent) faults.push(`the number "${typed}" gets no reply`);
  }
  for (const one of all(".text [data-tick]")) one.click();
  for (const slider of all(".text [data-set]")) for (const end of [slider.min, slider.max]) {
    slider.value = end;
    slider.dispatchEvent(new win.Event("input", { bubbles: true }));
    run(0.5);
  }
  for (const one of all(".layer.shown [tabindex]")) click(one);
  run(1);
  return faults;
}

const report = [];
let screens = 0;

async function visit(lesson, tongue, size) {
  const page = await open(lesson, tongue, size);
  const { doc, run, errors } = page;
  const thorough = size === SIZES.at(-1); // the buttons are worked at one size only
  const all = doc.querySelectorAll(".parts span button");
  if (!all.length) report.push(`${lesson} ${tongue} ${page.size}: did not open`);
  for (const { dataset: { go } } of all) {
    doc.querySelector(`.parts span [data-go="${go}"]`).click();
    for (let i = 0; i < 100 && !doc.querySelector(".layer.shown"); i++) await wait(50); // 3D is loaded when it is needed
    run(3);
    screens += 1;
    const faults = look(page);
    if (thorough) faults.push(...(await work(page)), ...look(page));
    for (const fault of new Set(faults)) report.push(`${lesson} ${tongue} ${page.size} ${go}: ${fault}`);
  }
  for (const error of new Set(errors)) report.push(`${lesson} ${tongue} ${page.size}: ${error}`);
  page.frame.remove();
}

const visits = LESSONS.flatMap((lesson) => ["bn", "en"].flatMap((tongue) => SIZES.map((size) => () => visit(lesson, tongue, size))));
const from = performance.now();
await Promise.all(Array.from({ length: SIDE_BY_SIDE }, async () => {
  while (visits.length) await visits.shift()().catch((error) => report.push(`the check itself failed: ${error.stack}`));
}));
document.querySelector("#state").textContent = `${LESSONS.length} lesson, ${screens} screens in ${Math.round((performance.now() - from) / 1000)} s, ${report.length || "no"} fault${report.length === 1 ? "" : "s"}.`;
document.querySelector("#report").textContent = report.join("\n");
document.documentElement.dataset.done = "yes";
