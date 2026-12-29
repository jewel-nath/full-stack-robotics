// The first page: a robot that opens, one real lesson, the road of sixteen steps, and what one can build.

import { PROJECTS } from "./list.js";
import { tongue } from "./player/language.js";
import { COMMON } from "./player/words.js";
import { picture } from "./projects.js";
import { arrive, begun, fill, frame, next, ready, to, words } from "./site/frame.js";
import { road } from "./site/road.js";
import { openRobot } from "./site/robot.js";

const STEP = /^#step-(\d+)$/.exec(location.hash); // the steps stood here before they had a page of their own
if (STEP) location.replace(to.syllabus(STEP[1]));

const own = words.home;
const main = document.querySelector("main");
const add = (name, html) => {
  const one = Object.assign(document.createElement("section"), { className: name, innerHTML: html });
  main.append(one);
  return one;
};

// ---- the robot ----

const hero = add("hero", `<div class="head"><h1>${own.title.map((one) => `<span>${one}</span>`).join(" ")}</h1><p class="lede">${own.under}</p>
  <p class="acts"><a class="press go" href="${to.lesson(next)}">${begun ? fill(own.again, { name: next[tongue] }) : own.first}</a><a class="quiet" href="${to.syllabus()}">${own.syllabus}</a></p><div class="part-card" aria-live="polite"></div></div><div class="show"></div>`);
openRobot(hero.querySelector(".show"), hero.querySelector(".part-card"));

// ---- one real lesson, in its three parts ----

const SAMPLE = ready.find((one) => one.folder === "centre-of-mass");
const SCREENS = { learn: "learn-4", practice: "practice-0", build: "build-1" };
const WIDE = 1180; // px: the lesson is drawn at this width and made smaller, so that it looks as on a laptop
const NARROW = 640; // px: a window that is narrower shows it as a phone does
// The lesson is a guest here: its links open the whole page. Where a button lies over it that opens it whole, it is only looked at, and has no buttons of its own
const GUEST = '<base target="_top"><style>.place, .tongue, .looked-at :is(.steps, .rest) { display: none !important; } .looked-at .words { overflow: hidden; }</style>';

const { parts } = COMMON[tongue];
const lesson = (part) => `${to.file(SAMPLE.folder)}/?${tongue}#${SCREENS[part]}`;
const sample = add("sample", `<h2>${own.three}</h2><p class="under">${own.real}</p><div class="sample-row"><div class="tabs" role="tablist">${Object.entries(own.ways).map(([part, [short, says]]) => `<button type="button" role="tab" id="tab-${part}" aria-controls="lesson-window" data-part="${part}"><b>${parts[part]}</b><i>${short}</i><span>${says}</span></button>`).join("")}</div>
  <div class="window" id="lesson-window" role="tabpanel"><a class="whole-lesson"><span class="press">${own.whole}</span></a></div></div>`);
const pane = sample.querySelector(".window");
const tabs = [...sample.querySelectorAll("[role=tab]")];
let inside = null; // the frame that holds the lesson

function size() {
  if (!inside) return;
  const { clientWidth: wide, clientHeight: high } = pane;
  const scale = wide < NARROW ? 1 : Math.min(1, wide / WIDE);
  inside.contentDocument?.documentElement.classList.toggle("looked-at", getComputedStyle(sample.querySelector(".whole-lesson")).display !== "none");
  Object.assign(inside.style, { width: `${wide / scale}px`, height: `${high / scale}px`, transform: `scale(${scale})` });
}
/** Marks a part, and with `load` opens its screen in the window. */
function choose(part, load = true) {
  for (const one of tabs) {
    one.setAttribute("aria-selected", one.dataset.part === part);
    one.tabIndex = one.dataset.part === part ? 0 : -1;
  }
  pane.setAttribute("aria-labelledby", `tab-${part}`);
  sample.querySelector(".whole-lesson").href = lesson(part); // on a phone a page that scrolls inside a page would catch the finger, so there a press opens the lesson itself
  if (!load) return;
  inside?.remove();
  inside = Object.assign(document.createElement("iframe"), { src: lesson(part), title: fill(own.sample, { name: SAMPLE[tongue] }) });
  inside.addEventListener("load", ({ target }) => target.contentDocument?.head.insertAdjacentHTML("beforeend", GUEST));
  inside.addEventListener("load", size);
  pane.append(inside);
  size();
}
choose("learn", false);
new ResizeObserver(size).observe(pane);
sample.addEventListener("click", ({ target }) => target.closest("[role=tab]") && choose(target.closest("[role=tab]").dataset.part));
sample.querySelector(".tabs").addEventListener("keydown", (event) => {
  const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
  if (!by) return;
  event.preventDefault();
  const one = tabs[(tabs.indexOf(document.activeElement) + by + tabs.length) % tabs.length];
  one.focus();
  choose(one.dataset.part);
});
new IntersectionObserver((seen, watch) => { // it is loaded when it is nearly in sight
  if (!seen.some((one) => one.isIntersecting)) return;
  watch.disconnect();
  if (!inside) choose("learn");
}, { rootMargin: "500px" }).observe(sample);

// ---- the road, the projects, and where to begin ----

add("steps16", `<h2>${own.steps}</h2><p class="under">${fill(own.way, { ready: ready.length })}</p>`).append(road());

const IDEAS = ["EduBot Drone", "EduBot Dog"]; // docs/course.en.md: they are only thought of yet, and the others are being designed
const sentence = (what) => (tongue === "bn" ? `${what}।` : `${what[0].toUpperCase()}${what.slice(1)}.`);
const builds = add("builds", `<h2 id="projects">${own.projects}</h2><p class="under">${own.order}</p><ul class="family">${PROJECTS.map(({ name, after, [tongue]: what }) => `<li><div class="stand"></div><h3>${name}</h3><p>${sentence(what)}</p><p class="after"><a href="${to.syllabus(after)}">${fill(own.after, { n: after })}</a><span>${IDEAS.includes(name) ? own.idea : own.designed}</span></p></li>`).join("")}</ul>`);
builds.querySelectorAll(".stand").forEach((one, n) => one.append(picture(PROJECTS[n].name)));

add("last", `<h2>${own.where}</h2><p>${own.tell}</p><p class="acts"><a class="press" href="${to.guide}">${own.mine}</a></p>`);
frame("home", "First page");
arrive();
