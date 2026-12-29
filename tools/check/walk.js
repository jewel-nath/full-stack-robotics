// Walks through every finished lesson the way learners do, faster than real time, and lists what is wrong: words that are cut off, stand on
// each other or are too small, a page that is wider than the screen, a text that is longer than a computer's screen, a button to go on that is
// out of sight, buttons without an effect, errors in a script. On the first page it looks for a step, a lesson or a project that is missing and
// for links that lead nowhere.
// Without a window: npm run check. With npm start it is at http://localhost:8771/check/, where ?lesson=h-bridge, ?lesson=first-page or ?size=390x844
// takes a part of it. Keep its tab in front, because a browser stops the clock of a hidden one.

import { PROJECTS, STEPS, WAY } from "/list.js"; // the server has the lessons at / and this page at /check/

const asked = new URLSearchParams(location.search);
const SIZES = asked.has("size") ? [asked.get("size").split("x").map(Number)] : [[360, 640], [390, 844], [820, 1180], [1024, 700], [1366, 650], [1366, 768], [1360, 820], [1920, 1000]];
const PLANNED = STEPS.flatMap((step) => step.groups.flatMap((group) => group.lessons));
const wanted = (name) => name === (asked.get("lesson") ?? name);
const LESSONS = PLANNED.map((one) => one.folder).filter((one) => one && wanted(one));
const SIDE_BY_SIDE = 5; // frames at a time
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const frame = () => new Promise((done) => requestAnimationFrame(done));

/** Opens a page in a frame whose clock only the check moves: that of a lesson, or the first one, whose folder is "." */
async function open(lesson, tongue, [width, height]) {
  let frame;
  for (let n = 0; n < 4 && !frame?.contentDocument?.querySelector("main"); n++) { // a small server may turn one of many requests away
    frame?.remove();
    frame = Object.assign(document.createElement("iframe"), { width, height, src: `/${lesson}/?${tongue}` });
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
  const words = [...text.querySelectorAll("code")].reduce((all, one) => all.replace(one.innerText, ""), text.innerText); // a program may have brackets
  if (/undefined(?! behaviour)|NaN|[{}[\]]/.test(words)) faults.push("broken words");
  const [pane, next] = [doc.querySelector(".words"), doc.querySelector(".next").getBoundingClientRect()];
  if (next.top < 0 || next.bottom > height + 1) faults.push("the button to go on is out of sight");
  const teaches = doc.querySelector(".parts .open").dataset.part === "learn"; // its text has to fit on a laptop too, the others may go on below its edge
  if (width > 940 && height >= (teaches ? 760 : 800) && pane.scrollHeight > pane.clientHeight + 1) faults.push(`the text is ${pane.scrollHeight - pane.clientHeight} px too long`);
  if (pane.scrollWidth > pane.clientWidth + 1) faults.push(`the words are ${pane.scrollWidth - pane.clientWidth} px wider than their column`);
  for (const one of doc.querySelectorAll("header *, .words h2, .words p, .words button, .words label, .words li")) {
    const { left, right, width: wide } = one.getBoundingClientRect();
    if (wide && seen(one) && (left < -1 || right > width + 1)) faults.push(`"${one.textContent.trim().slice(0, 24)}" sticks out`);
  }
  for (const one of doc.querySelectorAll(".steps button")) if (seen(one) && one.scrollWidth > one.clientWidth + 1) faults.push(`"${one.textContent}" does not fit into its button`);
  const row = doc.querySelector(".steps");
  if (row.scrollWidth > row.clientWidth + 1) faults.push(`the row of buttons is ${row.scrollWidth - row.clientWidth} px too wide`);
  if (/\[object/.test(doc.querySelector(".picture").textContent)) faults.push("a part of the picture is missing");
  const stage = doc.querySelector(".picture").getBoundingClientRect();
  const written = [...doc.querySelectorAll(".layer.shown text")].filter((one) => one.textContent && seen(one) && !one.closest("[aria-hidden]:not(.names)"))
    .map((one) => ({ one, name: `"${one.textContent}"`, box: one.getBoundingClientRect() })).filter(({ box }) => box.width);
  written.forEach(({ one, name, box }, n) => {
    if (box.left < stage.left - 1 || box.right > stage.right + 1 || box.top < stage.top - 8 || box.bottom > stage.bottom + 8) faults.push(`${name} leaves the picture`);
    const size = parseFloat(win.getComputedStyle(one).fontSize) * (one.getScreenCTM()?.a || 1);
    if (Math.abs(size) < (height < 700 ? 8 : 11)) faults.push(`${name} is only ${Math.abs(size).toFixed(1)} px high`);
    for (const { one: other, name: its, box: next } of written.slice(n + 1)) {
      const across = Math.min(box.right, next.right) - Math.max(box.left, next.left);
      const down = Math.min(box.bottom, next.bottom) - Math.max(box.top, next.top) - Math.min(box.height, next.height) * 0.3;
      const printed = [one, other].every((word) => word.matches(".rail-sign, .hole-name")); // on a breadboard they stand as close as on a real one
      if (across > 2 && down > 2 && !printed) faults.push(`${name} stands on ${its}`);
    }
  });
  return faults;
}

/** The box where somebody says what is not clear: it opens inside the window, and closes. */
function told({ doc, width, height }) {
  const [button, box] = [doc.querySelector(".stuck"), doc.querySelector(".tell")];
  button.click();
  const { left, right, top, bottom } = box.getBoundingClientRect();
  const faults = [];
  if (!seen(box)) faults.push("the box for feedback does not open");
  else if (left < -1 || right > width + 1 || top < 0 || bottom > height) faults.push("the box for feedback leaves the window");
  box.querySelector("[type=button]").click();
  if (seen(box)) faults.push("the box for feedback does not close");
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
    await frame().then(frame); // until the page has seen how long its text is
    run(0.1); // and shows the button "more below" or not
    const faults = look(page);
    if (thorough) faults.push(...(await work(page)), ...look(page));
    for (const fault of new Set(faults)) report.push(`${lesson} ${tongue} ${page.size} ${go}: ${fault}`);
  }
  const [last, home] = [doc.querySelector(".steps .next"), doc.querySelector(".place")].map((one) => one?.lastChild.textContent); // a picture with a class of the player's, such as next, takes the button's words away
  if (last !== home) report.push(`${lesson} ${tongue} ${page.size}: the last button says "${last}" and not "${home}"`);
  for (const fault of told(page)) report.push(`${lesson} ${tongue} ${page.size}: ${fault}`);
  for (const error of new Set(errors)) report.push(`${lesson} ${tongue} ${page.size}: ${error}`);
  page.frame.remove();
}

/** The first page holds the whole course. */
async function visitFirst(tongue, size) {
  const page = await open(".", tongue, size);
  const { doc, errors } = page;
  const all = (what) => [...doc.querySelectorAll(what)];
  const faults = [];
  page.run(9); // until the robot has driven its way
  if (doc.documentElement.scrollWidth > page.width) faults.push(`the page is ${doc.documentElement.scrollWidth} px wide`);
  if (/undefined|NaN|[{}[\]]|\*\*/.test(doc.body.innerText)) faults.push("broken words");
  for (const [what, count] of [[".way li", STEPS.length], [".index details", STEPS.length], [".shelf img", PLANNED.filter((one) => one.folder).length], [".index li", PLANNED.length], [".index li a", PLANNED.filter((one) => one.folder).length], [".index dt", STEPS.flatMap((step) => step.topics).length], [".family svg", PROJECTS.length], [".places .reached", WAY.length]]) {
    if (all(what).length !== count) faults.push(`${all(what).length} of ${what} instead of ${count}`);
  }
  for (const one of all(".index details")) one.open = true; // what is folded has to fit too
  for (const one of all("header *, h2, h3, h4, p, li, dt, dd, .stop")) {
    const { left, right, width } = one.getBoundingClientRect();
    if (width && (left < -1 || right > page.width + 1)) faults.push(`"${one.textContent.trim().slice(0, 24)}" sticks out`);
  }
  for (const one of all(".stand")) {
    const [box, floor] = [one.querySelector("svg").getBBox(), one.getBoundingClientRect()];
    if (box.width < 150 || box.width > 236 || box.y < -172 || Math.abs(box.y + box.height) > 2.5 || floor.height < 60) faults.push(`the picture of ${one.nextSibling.textContent} does not stand on its floor`);
  }
  for (const one of all('a[href^="#"]')) if (!doc.querySelector(one.getAttribute("href"))) faults.push(`${one.getAttribute("href")} leads nowhere`);
  if (size === SIZES.at(-1)) for (const one of all(".go, .index li a, .shelf img")) if (!(await fetch(one.href ?? one.src)).ok) faults.push(`${one.getAttribute("href") ?? one.getAttribute("src")} leads nowhere`);
  doc.defaultView.scrollTo(0, doc.documentElement.scrollHeight);
  faults.push(...told(page));
  screens += 1;
  for (const fault of new Set([...faults, ...errors])) report.push(`first page ${tongue} ${page.size}: ${fault}`);
  page.frame.remove();
}

const visits = LESSONS.flatMap((lesson) => ["bn", "en"].flatMap((tongue) => SIZES.map((size) => () => visit(lesson, tongue, size))));
if (wanted("first-page")) visits.push(...["bn", "en"].flatMap((tongue) => SIZES.map((size) => () => visitFirst(tongue, size))));
const from = performance.now();
await Promise.all(Array.from({ length: SIDE_BY_SIDE }, async () => {
  while (visits.length) await visits.shift()().catch((error) => report.push(`the check itself failed: ${error.stack}`));
}));
document.querySelector("#state").textContent = `${screens} screens in ${Math.round((performance.now() - from) / 1000)} s, ${report.length || "no"} fault${report.length === 1 ? "" : "s"}`;
document.querySelector("#report").textContent = report.join("\n");
document.documentElement.dataset.done = "yes";
