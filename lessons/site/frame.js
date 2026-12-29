// What the first page, the syllabus and the guide share: the bar at the top, the footer, the wish for another language, and where the learner is.

import { STEPS } from "../list.js";
import { path } from "../needs.js";
import { tint } from "../drawing/draw.js";
import { visited } from "../player/count.js";
import { switcher, together, tongue } from "../player/language.js";
import { next as nextOf, progress } from "../player/memory.js";
import { FORM, send, tell } from "../player/tell.js";
import { COMMON } from "../player/words.js";
import { WORDS } from "./words.js";

export const words = together(WORDS[tongue]);
export const fill = (sentence, values) => sentence.replace(/\{(\w+)\}/g, (_, name) => values[name]);

// ---- the lessons, and how far the learner has come ----

export const of = (step) => step.groups.flatMap((group) => group.lessons);
export const lessons = STEPS.flatMap((step) => of(step).map((one) => ({ ...one, step: step.n })));
export const ready = lessons.filter((one) => one.folder);
export const order = path(STEPS).filter((one) => one.folder); // so that nothing is needed before it was taught
export const done = (one) => Boolean(one.folder) && progress(one.folder).done;
export const begun = ready.some((one) => progress(one.folder).at);
const MATHEMATICS = 3; // this step is learned beside the others, whenever one of them needs it. So nobody is sent there from here
const { folder } = nextOf(ready, order.filter((one) => one.step !== MATHEMATICS));
export const next = ready.find((one) => one.folder === folder);

// ---- where links lead ----

const ROOT = new URL("../", import.meta.url).href;
const page = (name) => `${ROOT}${name}?${tongue}`;
export const to = {
  home: page(""),
  guide: page("guide/"),
  syllabus: (n) => page("syllabus/") + (n ? `#step-${n}` : ""),
  /** A lesson, at the screen where the learner stopped. */
  lesson: (one) => page(`${one.folder}/`) + (!done(one) && progress(one.folder).at ? `#${progress(one.folder).at}` : ""),
  file: (name) => ROOT + name,
};

/** The colour of a step: it rises from the first to the last, as a voltage does. */
export const colour = (n) => tint((n - 1) / STEPS.length);
export const stop = (n) => `<span class="stop" style="--own: ${colour(n)}">${n}</span>`;

// ---- the frame ----

const NAME = "Full Stack Robotics";
const HOME = "https://github.com/jewel-nath/full-stack-robotics";
const LOGO = `<img src="${ROOT}icon.svg" width="28" height="28" alt="">`;

/** Puts the bar and the footer round `main`. `here` is "home", "syllabus" or "guide", and `title` the English name of the page, under which it is counted. */
export function frame(here, title) {
  const { bar, foot } = words;
  const places = [["syllabus", bar.syllabus, to.syllabus()], ["guide", bar.guide, to.guide], ["projects", bar.projects, `${to.home}#projects`]];
  const top = Object.assign(document.createElement("header"), { className: "bar" });
  top.innerHTML = `<a class="brand" href="${to.home}">${LOGO}<span>${NAME}</span></a>
    <nav id="places">${places.map(([name, one, href]) => `<a href="${href}"${name === here ? ' aria-current="page"' : ""}>${one}</a>`).join("")}${begun ? `<a class="on-with" href="${to.lesson(next)}">${bar.again}</a>` : ""}</nav>
    <button type="button" class="menu" aria-expanded="false" aria-controls="places" aria-label="${bar.menu}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7H21M3 17H21"/></svg></button>`;
  top.querySelector(".menu").before(switcher());
  document.body.prepend(top);

  const menu = top.querySelector(".menu");
  const open = (on) => {
    top.classList.toggle("opened", on);
    menu.setAttribute("aria-expanded", on);
  };
  menu.addEventListener("click", () => open(!top.classList.contains("opened")));
  top.querySelector("nav").addEventListener("click", ({ target }) => target.closest("a") && open(false));
  addEventListener("keydown", ({ key }) => key === "Escape" && open(false));
  addEventListener("scroll", () => top.classList.toggle("moved", scrollY > 8), { passive: true });

  const end = document.createElement("footer");
  end.innerHTML = `<a class="brand" href="${to.home}">${LOGO}<span>${NAME}</span></a>
    <nav aria-label="${foot.places}">${places.map(([, one, href]) => `<a href="${href}">${one}</a>`).join("")}<a href="https://robotics-wiki.jewelnath.dev/">Robotics Wiki</a><a href="${HOME}">GitHub</a></nav>
    <p>${foot.begun}</p><button type="button" class="wished" data-wish>${foot.wish}</button>`;
  const { button, box } = tell({ ...COMMON[tongue].tell, open: foot.tell }, () => title);
  end.querySelector("nav").append(button);
  end.append(box);
  document.body.append(end);

  const wish = wishes(title);
  document.addEventListener("click", ({ target }) => target.closest?.("[data-wish]") && wish());
  visited(tongue, title);
}

/** Goes to the place that the address names: the page was not built yet when the browser looked for it. */
export const arrive = () => /^#[\w-]+$/.test(location.hash) && document.querySelector(location.hash)?.scrollIntoView();

// ---- a wish for another language: it goes the way of the feedback ----

const LANGUAGES = ["हिन्दी (Hindi)", "Español (Spanish)", "العربية (Arabic)", "Português (Portuguese)", "Bahasa Indonesia", "Français (French)", "Deutsch (German)", "Türkçe (Turkish)", "தமிழ் (Tamil)", "नेपाली (Nepali)", "اردو (Urdu)", "中文 (Chinese)", "日本語 (Japanese)", "Русский (Russian)"];

/** The box in which one asks for a language. Gives what opens it. */
function wishes(title) {
  const own = words.wish;
  const box = Object.assign(document.createElement("dialog"), { className: "wish" });
  box.setAttribute("aria-labelledby", "wish-title");
  box.innerHTML = `<form><h2 id="wish-title">${own.ask}</h2><p>${own.why}</p>
    <label for="wish-name">${own.name}</label><input id="wish-name" name="language" list="wish-list" required maxlength="60" autocomplete="off" placeholder="${own.such}">
    <datalist id="wish-list">${LANGUAGES.map((one) => `<option value="${one}">`).join("")}</datalist>
    <label class="tick"><input type="checkbox" name="help"><span>${own.help}</span></label><input class="trap" name="more" tabindex="-1" autocomplete="off" aria-hidden="true">
    <p class="failed" role="alert"></p><div><button class="press">${own.send}</button><button type="button" class="plain">${own.close}</button></div></form>
    <div class="sent" role="status" hidden><h2>${own.thanks}</h2><p></p><button type="button" class="press">${own.fine}</button></div>`;
  document.body.append(box);
  const [form, sent] = [box.querySelector("form"), box.querySelector(".sent")];
  const say = (html) => (box.querySelector(".failed").innerHTML = html);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const { language, help, more } = form.elements;
    const name = language.value.trim();
    if (!name) return;
    const go = form.querySelector(".press");
    go.disabled = true;
    say("");
    const arrived = await send(`Another language: ${name}${help.checked ? ". I can help to translate" : ""}`, `${title}, a wish for another language`, more.value);
    go.disabled = false;
    if (!arrived) return say(own.failed.replace("<a>", `<a href="${FORM}">`));
    sent.querySelector("p").textContent = fill(own.sent, { name });
    [form.hidden, sent.hidden] = [true, false];
    sent.querySelector("button").focus();
  });
  box.addEventListener("click", ({ target }) => (target === box || target.closest("[type=button]")) && box.close());
  return () => {
    form.reset();
    say("");
    [form.hidden, sent.hidden] = [false, true];
    box.showModal();
  };
}
