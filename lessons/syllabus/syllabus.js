// All lessons: the steps on the left, the lessons of one step on the right, and a search through all of them.

import { PARTS, STEPS } from "../list.js";
import { NEEDS, called } from "../needs.js";
import { tongue } from "../player/language.js";
import { colour, done, fill, frame, lessons, next, of, ready, stop, to, words } from "../site/frame.js";

const own = words.syllabus;
const NARROW = matchMedia("(max-width: 899px)");
const needs = new Map(Object.entries(NEEDS).map(([name, before]) => [called(name, lessons), before.map((one) => called(one, lessons))]));
const id = (one) => `${one.step}-${one.n}`;
const what = (one) => words.what[one.folder] ?? "";
const main = document.querySelector("main");
const finished = ready.filter(done).length;

main.innerHTML = `<section class="page-top"><h1>${own.title}</h1><p class="under">${fill(finished ? own.finished : own.open, { ready: ready.length, done: finished })}</p>
    <div class="finder"><label><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 0 0 0-13M15.5 15.5L21 21"/></svg><input type="search" placeholder="${own.ask}" aria-label="${own.find}"></label>
    <div class="sieve" role="group" aria-label="${own.which}"><button type="button" data-only="all">${own.all}</button><button type="button" data-only="ready">${own.only}</button></div></div></section>
  <section class="plan"><nav class="steps-list" aria-label="${own.steps}">${PARTS.map(({ steps, [tongue]: name }) => `<h2>${name}</h2>${steps.map((n) => {
    const all = of(STEPS[n - 1]);
    const open = all.filter((one) => one.folder).length;
    return `<a href="#step-${n}" data-step="${n}" aria-label="${n}. ${STEPS[n - 1][tongue].name}" style="--own: ${colour(n)}"><b>${n}</b><span>${STEPS[n - 1][tongue].name}</span><i>${open ? `${open}/${all.length}` : own.coming}</i></a>`;
  }).join("")}`).join("")}</nav><div class="board-of"></div></section>`;

const [board, input] = [main.querySelector(".board-of"), main.querySelector("input")];
const start = lessons.find((one) => one.folder === next.folder);
let [only, step, opened] = ["all", start.step, id(start)]; // what is shown: all lessons or the ready ones, of which step, and which lesson is unfolded

const passes = (one) => only === "all" || one.folder;
const state = (one) => (done(one) ? `<i class="is-done">${own.done}</i>` : one.folder ? `<i class="is-ready">${own.ready}</i>` : `<i>${own.coming}</i>`);

/** What a lesson does, and what has to be known before it. */
function detail(one) {
  const before = needs.get(one).map((other) => `<button type="button" data-to="${id(other)}">${done(other) ? "✓ " : ""}${other[tongue]}</button>`).join("");
  return `<div class="more-of">${one.folder ? `<img src="${to.file(`${one.folder}/card.webp`)}" width="640" height="448" alt="">` : ""}<div><p>${one.folder ? what(one) : own.later}</p>
    <p class="needs"><b>${before ? own.before : own.nothing}</b> ${before}</p>${one.folder ? `<a class="press" href="${to.lesson(one)}">${own.enter}</a>` : ""}</div></div>`;
}
function row(one, numbered) {
  const open = id(one) === opened;
  return `<li id="lesson-${id(one)}" class="${open ? "unfolded" : ""} ${one.folder ? "" : "later"}"><button type="button" class="row" aria-expanded="${open}" data-id="${id(one)}"><span class="n">${numbered ? `${one.step}.${one.n}` : one.n}</span><b>${one[tongue]}</b>${state(one)}</button>${open ? detail(one) : ""}</li>`;
}

/** The lessons in which the words are found, those that are called so first. */
function found(asked) {
  const has = (one) => one.toLowerCase().includes(asked);
  const named = (one) => has(one.bn) || has(one.en);
  const all = lessons.filter((one) => passes(one) && (named(one) || has(what(one))));
  return [...all.filter(named), ...all.filter((one) => !named(one))];
}
function drawFound(asked) {
  const all = found(asked);
  board.innerHTML = all.length ? `<h2 class="found" role="status">${fill(own.found, { n: all.length })}</h2><ol class="rows">${all.map((one) => row(one, true)).join("")}</ol>` : `<h2 class="found" role="status">${own.none}</h2><p>${own.other}</p>`;
}
function drawStep() {
  const { groups, topics, [tongue]: { name, learn, build } } = STEPS[step - 1];
  const all = lessons.filter((one) => one.step === step);
  const beside = (n, sign) => (STEPS[n - 1] ? `<a class="${n > step ? "on" : ""}" href="#step-${n}">${sign(STEPS[n - 1][tongue].name)}</a>` : "");
  let n = 0;
  board.innerHTML = `<div class="step-top">${stop(step)}<div><h2>${name}</h2><p><b>${own.learn}</b> ${learn}</p><p><b>${own.build}</b> ${build}</p></div></div>
    ${groups.map((group) => {
      const some = all.slice(n, (n += group.lessons.length)).filter(passes);
      return some.length ? `${group[tongue] ? `<h3>${group[tongue]}</h3>` : ""}<ol class="rows">${some.map((one) => row(one)).join("")}</ol>` : "";
    }).join("")}
    ${all.some(passes) ? "" : `<p class="none">${own.empty} <button type="button" data-only="all">${own.names}</button></p>`}
    ${topics.length ? `<details class="topics"><summary>${own.topics}</summary><dl>${topics.map(({ [tongue]: [topic, about] }) => `<div><dt>${topic}</dt> <dd>${about}</dd></div>`).join("")}</dl></details>` : ""}
    <p class="turn">${beside(step - 1, (one) => `← ${one}`)}${beside(step + 1, (one) => `${one} →`)}</p>`;
}
function draw() {
  const asked = input.value.trim().toLowerCase();
  for (const one of main.querySelectorAll("[data-step]")) one.toggleAttribute("aria-current", !asked && Number(one.dataset.step) === step);
  for (const one of main.querySelectorAll(".sieve button")) one.setAttribute("aria-pressed", one.dataset.only === only);
  if (asked) drawFound(asked);
  else drawStep();
}

/** Opens a lesson wherever it is, from the name in another one. */
function visit(key) {
  [opened, only, step, input.value] = [key, "all", Number(key.split("-")[0]), ""];
  history.replaceState(null, "", `#step-${step}`);
  draw();
  document.getElementById(`lesson-${key}`).scrollIntoView({ block: "center" });
  board.querySelector(`[data-id="${key}"]`).focus({ preventScroll: true });
}
main.addEventListener("click", ({ target }) => {
  const [lesson, other, sieve] = ["[data-id]", "[data-to]", "[data-only]"].map((one) => target.closest(one)?.dataset);
  if (other) visit(other.to);
  else if (lesson) {
    opened = opened === lesson.id ? null : lesson.id;
    draw();
    board.querySelector(`[data-id="${lesson.id}"]`).focus({ preventScroll: true });
  } else if (sieve) {
    only = sieve.only;
    draw();
  }
});
input.addEventListener("input", () => {
  opened = null;
  draw();
});

/** The step that the address names. `first` is true when the page has just been opened: then one sees its top too, where there is room for both. */
function follow(first) {
  const n = Number(/^#step-(\d+)$/.exec(location.hash)?.[1]);
  if (!STEPS[n - 1]) return;
  [step, opened, input.value] = [n, first && start.step === n ? opened : null, ""];
  draw();
  if (!first || NARROW.matches) main.querySelector(".plan").scrollIntoView();
  main.querySelector(`[data-step="${n}"]`).scrollIntoView({ block: "nearest", inline: "center" });
}
addEventListener("hashchange", () => follow(false));
frame("syllabus", "All lessons");
draw();
follow(true);
