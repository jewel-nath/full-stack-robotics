// The page of a lesson: a picture on the left, one idea at a time on the right, in three parts.
// It lays out the words, opens the screens, and tells the lesson what was pressed, changed or answered.
//
// A lesson is a class. The page calls these, and all but the first three may be left out:
//
//   new Lesson(page)   page.words, page.key, page.add(node, view), page.show(view), page.refresh(), page.solved
//   open(key)          a screen opens, such as "learn-0"
//   move(seconds)      the clock: let the picture go on
//   act(name)          a word written as [name:its label] was pressed
//   isOn(name)         whether that word is on now
//   numbers            what {name} shows in the text, and where the sliders stand
//   set(name, value)   a slider was moved. The lesson's SLIDERS says what each can do
//   answer(n)          an option was chosen. The reply waits for the promise, if there is one. It may be the reply itself, { text, right }, where the lesson has to judge
//   check(value)       a number was written: the name of the reply
//   state()            the name of the reply where the picture itself is the answer
//   guesses()          whether the learner is still to find out what the sentence to keep says. It is hidden so long, as under a question without an answer
//   tick(n, on)        a step of the building was ticked off. page.ticks holds all that are, on the screen that is open
//   digit(n)           a key from 1 to 9 was pressed

import { find } from "../list.js";
import { looked, visited } from "./count.js";
import { switcher, together, tongue } from "./language.js";
import { opened } from "./memory.js";
import { number } from "./number.js";
import { tell } from "./tell.js";
import { whole } from "./whole.js";
import { COMMON } from "./words.js";

const PARTS = ["learn", "practice", "build"];
const fill = (words, values) => words.replace(/\{(\w+)\}/g, (_, name) => values[name]);

export function play(Lesson, words) {
  return new Page(Lesson, words);
}

class Page {
  key = null; // of the open screen
  resting = false; // true while the learner holds the picture still
  replies = {}; // what was said to each answer: { text, right, picked }
  done = {}; // the steps that were ticked off, on each screen a set of its own

  constructor(Lesson, words) {
    this.words = together({ ...COMMON[tongue], ...words[tongue] });
    this.english = words.en; // the names under which it is counted
    this.keys = PARTS.flatMap((part) => this.words[part].map((_, n) => `${part}-${n}`));
    this.frame();
    this.lesson = new Lesson(this);
    document.addEventListener("click", (event) => this.click(event));
    document.addEventListener("input", (event) => this.input(event));
    document.addEventListener("submit", (event) => this.submit(event));
    document.addEventListener("keydown", (event) => this.type(event));
    addEventListener("hashchange", () => this.go(this.asked));
    visited(tongue, words.en.title);
    this.go(this.asked);
    let last = performance.now();
    const beat = (now) => {
      requestAnimationFrame(beat);
      if (!this.resting) this.lesson.move(Math.min(0.25, Math.max(0, now - last) / 1000)); // the first frame may carry a time from before the page was ready
      last = now;
    };
    requestAnimationFrame(beat);
  }

  // ---- the frame ----

  frame() {
    const { words } = this;
    const folder = location.pathname.split("/").at(-2);
    const { course, step, n, count } = find(folder);
    this.list = `../syllabus/?${tongue}#step-${step}`;
    document.title = words.title;
    document.body.innerHTML = `
      <header><h1>${words.title}</h1><a class="place" href="${this.list}"><span>${fill(words.place, { course: course[tongue], n, count })}</span><span>${words.all}</span></a><nav class="parts"></nav></header>
      <main><div class="picture"></div><section class="words"><div class="text"></div><div class="steps"><button type="button" class="before">${words.before}</button><button type="button" class="more" aria-label="${words.more}" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V19M5.5 12.5L12 19L18.5 12.5"/></svg><span>${words.more}</span></button><button type="button" class="next"></button></div></section></main>`;
    this.folder = folder;
    this.picture = document.querySelector(".picture");
    this.picture.dataset.wait = words.wait;
    this.nav = document.querySelector(".parts");
    this.nav.innerHTML = PARTS.map((part) => `<div data-part="${part}"><button type="button" data-go="${part}-0">${words.parts[part]}</button>
      <span>${words[part].map((one, i) => `<button type="button" data-go="${part}-${i}" title="${one.name}" aria-label="${words.parts[part]} ${i + 1}: ${one.name}"></button>`).join("")}</span></div>`).join("");
    this.tell = tell(words.tell, () => `${this.english.title}, ${COMMON.en.parts[this.part]} ${this.index + 1}: ${this.english[this.part][this.index].name}`);
    document.querySelector(".before").after(this.tell.button, this.tell.box);
    document.querySelector(".before").addEventListener("click", () => this.step(-1));
    document.querySelector(".next").addEventListener("click", () => (this.neighbour(1) ? this.step(1) : location.assign(this.list)));
    this.nav.after(switcher());
    const tools = Object.assign(document.createElement("div"), { className: "rest" });
    tools.append(this.hold(), whole(this.picture, words.whole));
    this.picture.append(tools);
    this.goesOn();
  }

  /** Where the text is longer than the screen, a button says so and leads on. Where the buttons have no room beside each other, it is only an arrow, and on the smallest phones they move closer. */
  goesOn() {
    const [pane, row, more] = [document.querySelector(".words"), document.querySelector(".steps"), document.querySelector(".more")];
    const look = () => {
      more.hidden = pane.scrollHeight - pane.clientHeight - pane.scrollTop < 6;
      row.classList.remove("tight", "tighter");
      for (const one of ["tight", "tighter"]) if (row.scrollWidth > row.clientWidth) row.classList.add(one);
    };
    more.addEventListener("click", () => pane.scrollBy({ top: pane.clientHeight * 0.6, behavior: "smooth" }));
    pane.addEventListener("scroll", look, { passive: true });
    const size = new ResizeObserver(() => requestAnimationFrame(look)); // in the next frame, for it changes what is measured
    for (const one of [pane, pane.querySelector(".text")]) size.observe(one);
  }

  /** The moving picture is the lesson, so it also moves where the system asks for less motion. This button holds it still. */
  hold() {
    const button = Object.assign(document.createElement("button"), { type: "button", className: "hold", innerHTML: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="go" d="M8 5V19L19 12Z"/><path class="wait" d="M7 5H10.5V19H7ZM13.5 5H17V19H13.5Z"/></svg>' });
    const name = () => {
      button.classList.toggle("on", this.resting);
      button.title = this.resting ? this.words.play : this.words.pause;
      button.setAttribute("aria-label", button.title);
    };
    button.addEventListener("click", () => {
      this.resting = !this.resting;
      name();
    });
    name();
    return button;
  }

  /** Puts a picture on the stage. It is seen while `show` names one of its views, such as "circuit". */
  add(node, ...views) {
    node.dataset.views = views.join(" ");
    node.classList.add("layer");
    this.picture.append(node);
    this.show(this.view);
  }
  show(view) {
    this.view = view;
    this.picture.dataset.view = view;
    for (const one of this.picture.querySelectorAll(".layer")) one.classList.toggle("shown", one.dataset.views.split(" ").includes(view));
  }

  // ---- screens ----

  get part() {
    return this.key.split("-")[0];
  }
  get index() {
    return Number(this.key.split("-")[1]);
  }
  get own() {
    return this.words[this.part][this.index];
  }
  get asked() {
    const key = location.hash.slice(1);
    return this.keys.includes(key) ? key : this.keys[0];
  }
  /** Whether the question of this screen has been answered rightly. */
  get solved() {
    return Boolean(this.replies[this.key]?.right);
  }
  /** The steps of the building that are ticked off on this screen. */
  get ticks() {
    return (this.done[this.key] ??= new Set());
  }
  neighbour(by) {
    return this.keys[this.keys.indexOf(this.key) + by];
  }
  step(by) {
    this.go(this.neighbour(by));
  }

  go(key) {
    if (!key || key === this.key) return;
    this.key = key;
    this.tell.close();
    const { words, part, own } = this;
    const after = this.neighbour(1);
    const text = document.querySelector(".text");
    history.replaceState(null, "", `#${key}`);
    text.innerHTML = this.html(own);
    text.parentElement.scrollTop = 0;
    document.querySelector(".next").textContent = !after ? words.all : after.endsWith("-0") ? words.begin[after.split("-")[0]] : words.next;
    document.querySelector(".before").hidden = !this.neighbour(-1);
    this.nav.querySelectorAll("span button").forEach((one, n) => {
      one.classList.toggle("seen", n < this.keys.indexOf(key));
      one.toggleAttribute("aria-current", one.dataset.go === key);
    });
    this.nav.querySelectorAll("div").forEach((one) => one.classList.toggle("open", one.dataset.part === part));
    opened(this.folder, key, this.keys);
    looked(this.folder, key, this.keys, this.english[part][this.index].name);
    this.lesson.open(key);
    this.refresh();
  }

  /**
   * One screen. What it has is in its words: title, lines, formula, sum, sliders, warning, ticks, after, ask, options, unit, replies, remember, aside, sources.
   * `sum` is a sum step by step, one row for each step. `aside` is a question that only some will ask, and the paragraphs of its answer.
   */
  html(own) {
    const live = (words) => words
      .replace(/\[(\w+):([^\]]+)\]((?:-[\u0980-\u09ff]+)?[।.,:;?!]?)/g, '<span class="whole"><button type="button" class="do" data-do="$1" aria-pressed="false">$2</button>$3</span>') // a full stop stays with its word, and so does a Bangla ending
      .replace(/\{(\w+)\}/g, '<output data-show="$1"></output>')
      .replace(/≠/g, '<span class="alone">≠</span>');
    const lines = (all = []) => all.map((one) => `<p>${live(one)}</p>`).join("");
    const rows = (all) => all.map((row) => `<tr>${row.map((one) => `<td>${live(one)}</td>`).join("")}</tr>`).join("");
    const list = (kind, all, one) => (all ? `<ul class="${kind}">${all.map((words, n) => `<li>${one(words, n)}</li>`).join("")}</ul>` : "");
    const fold = (head, inside) => `<details class="fold"><summary>${head}</summary>${inside}</details>`; // for whoever wants to know more
    const sliders = Object.entries(own.sliders ?? {}).map(([name, label]) => {
      const { unit, from, to, step } = this.lesson.constructor.SLIDERS[name];
      return `<label>${label} <b><span data-show="${name}"></span>${unit === "°" ? "" : " "}${unit}</b><input type="range" data-set="${name}" min="${from}" max="${to}" step="${step}" aria-label="${label}"></label>`;
    });
    const warning = own.warning ? `<p class="warning">${own.warning}</p>` : ""; // it stands before the steps that it is about
    return [
      `<h2>${own.title ?? own.ask}</h2>`,
      lines([own.how ?? []].flat()),
      lines(own.lines),
      own.formula ? `<p class="formula">${live(own.formula)}</p>` : "",
      own.sum ? `<table class="sum">${rows(own.sum)}</table>` : "",
      sliders.length ? `<div class="sliders">${sliders.join("")}</div>` : "",
      own.ticks ? warning : "",
      list("ticks", own.ticks, (words, n) => `<label><input type="checkbox" data-tick="${n}"> <span>${words}</span></label>`),
      lines(own.after),
      own.title && own.options ? `<p class="ask">${own.ask}</p>` : "",
      list(own.title && own.options?.every((one) => one.length < 24) ? "options few" : "options", own.options, (words, n) => `<button type="button" data-answer="${n}" aria-pressed="false">${words}</button>`),
      own.unit ? `<form class="field" novalidate>${own.title ? `<span class="ask">${own.ask}</span>` : ""}<input inputmode="decimal" autocomplete="off" aria-label="${own.ask}"> <span>${own.unit}</span> <button>${this.words.check}</button></form>` : "",
      own.replies ? '<p class="reply" role="status"></p>' : "",
      own.ticks ? "" : warning,
      own.remember ? `<p class="remember"><b>${this.words.remember}</b> ${own.remember}</p>` : "",
      own.aside ? fold(own.aside[0], lines(own.aside.slice(1))) : "",
      own.sources ? fold(this.words.sources, `<ul>${own.sources.map((one) => `<li>${one}</li>`).join("")}</ul>`) : "",
    ].join("");
  }

  // ---- what the learner does ----

  click({ target }) {
    const one = target.closest?.("[data-go], [data-do], [data-answer]");
    if (!one) return;
    if (one.dataset.go) this.go(one.dataset.go);
    else if (one.dataset.do) this.lesson.act(one.dataset.do);
    else this.answer(Number(one.dataset.answer));
    this.refresh();
  }

  input({ target }) {
    const { set, tick } = target.dataset;
    if (set) this.lesson.set(set, Number(target.value));
    if (tick) {
      this.ticks[target.checked ? "add" : "delete"](Number(tick));
      this.lesson.tick?.(Number(tick), target.checked);
    }
    this.refresh();
  }

  type(event) {
    if (event.target.matches?.("input:not([type=checkbox])") || event.ctrlKey || event.altKey || event.metaKey) return;
    if (/^[1-9]$/.test(event.key)) this.lesson.digit?.(Number(event.key));
    else if (event.key === "ArrowRight") this.step(1);
    else if (event.key === "ArrowLeft") this.step(-1);
  }

  async answer(n) {
    const { key, own } = this;
    this.replies[key] = { picked: n };
    this.refresh();
    const judged = await this.lesson.answer(n);
    if (this.replies[key].picked !== n) return; // another answer came in the meantime
    this.replies[key] = { picked: n, text: own.replies[n], right: n === own.right, ...(judged?.text && judged) };
    this.refresh();
  }

  submit(event) {
    event.preventDefault();
    const value = number(event.target.querySelector("input").value);
    const kind = Number.isNaN(value) ? "empty" : this.lesson.check(value);
    this.replies[this.key] = { text: this.own.replies[kind], right: kind === "right" };
    this.refresh();
  }

  // ---- the page follows the lesson ----

  refresh() {
    const { lesson, key, own } = this;
    if (!lesson || !key) return;
    const all = (what) => document.querySelectorAll(`.text ${what}`);
    if (own.replies && !own.options && !own.unit) {
      const kind = lesson.state();
      this.replies[key] = { text: own.replies[kind] ?? "", right: [own.right].flat().includes(kind) }; // there may be several right ones
    }
    const { text = "", right, picked } = this.replies[key] ?? {};
    const verdict = text ? (right ? "right" : "wrong") : "";
    for (const one of all("[data-do]")) one.setAttribute("aria-pressed", Boolean(lesson.isOn(one.dataset.do)));
    const { numbers = {} } = lesson;
    for (const one of all("[data-show]")) one.textContent = numbers[one.dataset.show] ?? "";
    for (const one of all("[data-set]")) {
      one.value = numbers[one.dataset.set];
      one.style.setProperty("--at", `${((one.value - one.min) / (one.max - one.min)) * 100}%`);
    }
    for (const one of all("[data-tick]")) one.checked = this.ticks.has(Number(one.dataset.tick));
    for (const one of all("[data-answer]")) {
      const mine = picked === Number(one.dataset.answer);
      one.setAttribute("aria-pressed", mine);
      one.className = mine ? verdict : "";
    }
    document.querySelector(".text").classList.toggle("guessing", own.options ? !text : Boolean(lesson.guesses?.())); // what is to be remembered would tell the answer
    for (const one of all(".reply")) {
      if (one.textContent !== text) {
        one.textContent = text;
        if (text) one.scrollIntoView({ block: "nearest" }); // on a phone it may stand under the buttons
      }
      one.className = `reply ${verdict}`;
    }
  }
}
