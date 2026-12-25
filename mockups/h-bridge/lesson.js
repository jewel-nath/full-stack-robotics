// The lesson itself: which screen is open, how the circuit stands in it, and what a press or an answer does.
// A design gives it a place for the picture and lays the screens out in its own way.

import { Bench } from "./bench.js";
import { BATTERY, Circuit, MOTOR_OHMS, PAIRS, short } from "./circuit.js";
import { Diagram } from "./diagram.js";
import { WORDS } from "./words.js";

export const PARTS = ["learn", "practice", "build"];
const SETUP = {
  "learn-0": { bridge: false },
  "learn-1": { bridge: false, view: "inside" },
  "learn-3": { on: PAIRS.forward },
  "learn-5": { on: PAIRS.forward },
  "practice-1": { on: [0, 1, 0, 0] },
  "practice-2": { table: true },
  "practice-3": { on: PAIRS.forward, volts: 12, ohms: 3, held: true },
};
const TRIED = [[1, 1, 0, 0], [0, 1, 1, 0], [0, 1, 0, 1]]; // the switches after each answer to the second question
const STOPS = [PAIRS.coast, PAIRS.brake, PAIRS.short]; // and to the third
const PIECES = ["brushes", "commutator", "coil", "magnets", "can"];

const asked = new URLSearchParams(location.search);
const tongue = asked.has("en") ? "en" : asked.has("bn") ? "bn" : (localStorage.getItem("language") ?? "bn");
const number = (typed) => parseFloat(typed.trim().replace(/[০-৯]/g, (one) => "০১২৩৪৫৬৭৮৯".indexOf(one)).replace(",", "."));

/** Keeps a number and its unit on one line: "12 V" never breaks. */
function together(words) {
  if (typeof words === "string") return words.replace(/(\d) (?=(V|A|Ω|mA)(?![a-z]))/g, "$1\u00a0");
  return Array.isArray(words) ? words.map(together) : Object.fromEntries(Object.entries(words).map(([name, one]) => [name, together(one)]));
}

export class Lesson {
  tongue = tongue;
  words = together(WORDS[tongue]);
  circuit = new Circuit();
  replies = {}; // what the page said to each answer: { text, right, picked }
  resting = false; // true after the pause button in the picture
  key = null;

  /** `opened(key)` is called whenever a screen opens, `changed()` whenever anything on it does. */
  constructor({ picture, look, opened = () => {}, changed = () => {} }) {
    Object.assign(this, { picture, look, opened, changed });
    document.documentElement.lang = tongue;
    document.title = this.words.title;
    const { circuit, words } = this;
    this.keys = PARTS.flatMap((part) => words[part].map((_, n) => `${part}-${n}`));
    this.diagram = new Diagram(look, words, { press: (n) => this.press(n), flip: () => this.act("flip") });
    this.bench = new Bench(words, (n) => this.slide(n));
    this.mini = new Diagram({ ...look, motor: "symbol" }, words, { press: () => {}, flip: () => {} });
    this.mini.node.setAttribute("viewBox", "44 44 772 430");
    this.mini.node.classList.add("mini");
    picture.append(this.diagram.node, this.bench.node, this.mini.node);
    if (look.pause !== false) picture.append(this.pause());
    circuit.listen(() => this.refresh());
    document.addEventListener("click", (event) => this.click(event));
    document.addEventListener("input", (event) => this.input(event));
    document.addEventListener("submit", (event) => this.submit(event));
    document.addEventListener("keydown", (event) => this.type(event));
    let last = performance.now();
    const frame = (now) => {
      requestAnimationFrame(frame);
      this.tick(Math.min(0.25, (now - last) / 1000));
      last = now;
    };
    requestAnimationFrame(frame);
  }

  /** The moving picture is the lesson, so it always moves, also where the system asks for less motion. This button holds it still. */
  pause() {
    const button = Object.assign(document.createElement("button"), { type: "button", className: "rest", innerHTML: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="go" d="M8 5V19L19 12Z"/><path class="wait" d="M7 5H10.5V19H7ZM13.5 5H17V19H13.5Z"/></svg>' });
    const show = () => {
      button.classList.toggle("on", this.resting);
      button.setAttribute("aria-label", this.resting ? this.words.play : this.words.pause);
      button.title = this.resting ? this.words.play : this.words.pause;
    };
    button.addEventListener("click", () => {
      this.resting = !this.resting;
      show();
    });
    show();
    return button;
  }

  // ---- screens ----

  get part() {
    return this.key.split("-")[0];
  }
  get index() {
    return Number(this.key.split("-")[1]);
  }
  /** The key of the address, or the first screen. */
  get asked() {
    const key = location.hash.slice(1);
    return this.keys.includes(key) ? key : this.keys[0];
  }
  neighbour(by) {
    return this.keys[this.keys.indexOf(this.key) + by];
  }

  /** Opens a screen as it begins. The one that is open stays as it is, unless it should begin `again`. */
  go(key, again = false) {
    if (!key || (key === this.key && !again)) return;
    clearTimeout(this.waiting);
    this.key = key;
    const { view = this.part === "build" ? "bench" : "circuit", table = false, ...circuit } = SETUP[key] ?? {};
    const on = this.part === "build" ? PAIRS.forward : PAIRS.coast;
    this.show(view);
    this.diagram.reset(table);
    this.bench.step = this.index;
    this.picked = null;
    if (this.inside) this.inside.picked = null;
    this.circuit.set({ bridge: true, flipped: false, held: false, volts: BATTERY, ohms: MOTOR_OHMS, on, stops: {}, ...circuit });
    history.replaceState(null, "", `#${key}`);
    this.opened(key);
    this.refresh();
  }

  async show(view) {
    this.picture.dataset.view = view;
    if (view !== "inside" || this.inside || this.loading) return;
    this.loading = true;
    try {
      const { Inside } = await import("./inside.js");
      this.inside = new Inside(this.look.depth, this.words, (name) => this.pick(name));
      this.inside.picked = this.picked;
      this.inside.node.append(Object.assign(document.createElement("p"), { className: "turn", textContent: this.words.turn }));
      this.picture.append(this.inside.node);
    } catch (error) {
      console.warn(error);
      this.picture.append(Object.assign(document.createElement("p"), { className: "inside no-depth", textContent: this.words.noDepth }));
    }
  }

  tick(seconds) {
    const { circuit, diagram, bench } = this;
    const { view } = this.picture.dataset;
    if (!this.key || this.resting) return;
    const how = { hidden: this.key === "practice-3" && !this.replies[this.key]?.right };
    if (view === "bench") {
      const { volts } = circuit;
      circuit.volts = bench.ready ? volts : 0;
      circuit.step(seconds);
      circuit.volts = volts;
      bench.update(circuit, seconds, how);
      this.mini.update(circuit, seconds, how);
    } else {
      circuit.step(seconds);
      if (view === "circuit") diagram.update(circuit, seconds, how);
      else this.inside?.update?.(circuit, seconds, how);
    }
    this.ticking?.(seconds);
  }

  // ---- what a press does ----

  press(n) {
    clearTimeout(this.waiting);
    this.touched?.();
    if (this.picture.dataset.view === "circuit" && this.circuit.bridge && this.key !== "practice-3") this.circuit.press(n);
  }

  /** On the table each switch is S1 and S3 in one, or S2 and S4. */
  slide(n) {
    this.touched?.();
    const on = [...this.circuit.on];
    [on[n], on[n + 2]] = [on[n + 2], on[n]];
    this.circuit.set({ on });
  }

  pick(name) {
    this.touched?.();
    this.point(this.picked === name ? null : name);
  }

  /** Shows one part of the opened motor, or all of them. */
  point(name) {
    this.picked = name;
    if (this.inside) this.inside.picked = this.picked;
    this.refresh();
  }

  act(name) {
    const { circuit } = this;
    clearTimeout(this.waiting);
    this.touched?.();
    if (name === "flip") {
      if (!circuit.bridge) circuit.set({ flipped: !circuit.flipped });
    } else if (name === "hold") circuit.set({ held: !circuit.held });
    else if (this.part === "build") circuit.set({ on: PAIRS[name] });
    else if (name === "coast" || name === "brake") this.stop(PAIRS[name]);
    else circuit.set({ on: circuit.state === name ? PAIRS.coast : PAIRS[name], held: false });
  }

  /** A wheel that stands has to roll before it can be stopped. */
  stop(on) {
    const { circuit } = this;
    if (Math.abs(circuit.speed) > 200) return circuit.set({ on });
    circuit.set({ on: PAIRS.forward, held: false });
    this.waiting = setTimeout(() => circuit.set({ on }), 1300);
  }

  click(event) {
    const one = event.target.closest?.("[data-do], [data-piece], [data-answer], [data-go]");
    if (!one || one.closest("svg")) return;
    const home = one.closest("[data-screen]")?.dataset.screen;
    if (home) this.go(home);
    const { go, piece, answer } = one.dataset;
    if (go) this.go(go);
    else if (piece) this.pick(piece);
    else if (answer) this.answer(Number(answer));
    else this.act(one.dataset.do);
  }

  input({ target }) {
    const { set, tick } = target.dataset;
    if (!set && !tick) return;
    const home = target.closest("[data-screen]")?.dataset.screen;
    if (home) this.go(home);
    this.touched?.();
    if (set) this.circuit.set({ [set]: Number(target.value) });
    else {
      this.bench.ticks[Number(tick)] = target.checked;
      this.refresh();
    }
  }

  type(event) {
    const field = event.target.matches?.("input:not([type=checkbox])");
    if (field || event.ctrlKey || event.altKey || event.metaKey) return;
    const n = Number(event.key) - 1;
    if (n >= 0 && n < 4) return this.picture.dataset.view === "bench" ? n < 2 && this.slide(n) : this.press(n);
    const by = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (by) this.step(by);
  }
  step(by) {
    this.go(this.neighbour(by));
  }

  // ---- answers ----

  answer(n) {
    const { circuit, diagram, key, words } = this;
    const { replies } = words.practice[this.index];
    const reply = () => this.reply(key, replies[n], n === (this.index === 1 ? 2 : 1), n);
    if (this.index === 1) {
      circuit.set({ on: TRIED[n] });
      return reply();
    }
    this.reply(key, "", undefined, n);
    diagram.race(circuit, STOPS[n], () => this.key === key && reply());
  }

  submit(event) {
    const form = event.target.closest("[data-sum]");
    if (!form) return;
    event.preventDefault();
    this.go(form.closest("[data-screen]")?.dataset.screen);
    const value = number(form.querySelector("input").value);
    const { replies } = this.words[this.part][this.index];
    const near = (goal) => Math.abs(value - goal) <= goal * 0.02;
    let kind;
    if (Number.isNaN(value)) kind = "empty";
    else if (this.part === "practice") kind = near(4) ? "right" : near(36) ? "times" : near(0.25) ? "upside" : "wrong";
    else kind = value <= 0 ? "none" : value >= 20 ? "milli" : value > 1 ? "danger" : value > 0.35 ? "high" : "good";
    this.reply(this.key, replies[kind], kind === "right" || kind === "good");
  }

  reply(key, text, right, picked) {
    this.replies[key] = { text, right, picked };
    this.refresh();
  }

  /** The first question is answered with the switches themselves. */
  watch() {
    if (this.key !== "practice-0") return;
    const { on, state } = this.circuit;
    const { replies } = this.words.practice[0];
    const count = on.reduce((sum, one) => sum + one, 0);
    this.replies[this.key] = { text: count ? (replies[state] ?? replies.one) : "", right: state === "back" };
  }

  // ---- the page ----

  refresh() {
    if (!this.key) return;
    this.watch();
    const { circuit, words, replies } = this;
    const all = (what) => document.querySelectorAll(what);
    const here = (one) => (one.closest("[data-screen]")?.dataset.screen ?? this.key) === this.key;
    for (const one of all("[data-do]")) {
      const name = one.dataset.do;
      const on = name === "flip" ? circuit.flipped : name === "hold" ? circuit.held : name === "coast" ? !circuit.on.some(Boolean) && this.index === 3 : circuit.state === name;
      one.setAttribute("aria-pressed", here(one) && on);
    }
    for (const one of all("[data-piece]:not(g)")) one.setAttribute("aria-pressed", here(one) && this.picked === one.dataset.piece);
    const shown = { volts: short(circuit.volts), ohms: short(circuit.ohms), stall: short(circuit.stall) };
    for (const kind of ["coast", "brake"]) shown[kind] = circuit.stops[kind] ? words.seconds.replace("{n}", circuit.stops[kind].toFixed(1)) : "";
    for (const one of all("[data-show]")) if (here(one)) one.textContent = shown[one.dataset.show];
    for (const one of all("[data-set]")) if (here(one)) {
      one.value = circuit[one.dataset.set];
      one.style.setProperty("--at", `${((one.value - one.min) / (one.max - one.min)) * 100}%`);
    }
    for (const one of all("[data-tick]")) one.checked = this.bench.ticks[one.dataset.tick];
    for (const one of all("[data-reply]")) {
      const { text = "", right } = replies[one.dataset.reply] ?? {};
      if (one.textContent !== text) one.textContent = text;
      one.className = `reply ${text ? (right ? "right" : "wrong") : ""}`;
    }
    for (const one of all("[data-answer]")) {
      const { picked, right, text } = replies[one.closest("[data-screen]")?.dataset.screen ?? this.key] ?? {};
      const mine = picked === Number(one.dataset.answer);
      one.setAttribute("aria-pressed", mine);
      one.className = mine && text ? (right ? "right" : "wrong") : "";
    }
    this.changed();
  }

  /** The words of one screen as HTML. The heading's level is the design's choice. */
  html(key, level = 2) {
    const [part, n] = key.split("-");
    const { check } = this.words;
    const own = this.words[part][n];
    const live = (words) => words
      .replace(/\[(\w+):([^\]]+)\]/g, (_, name, label) => `<button type="button" ${PIECES.includes(name) ? `class="piece" data-piece` : `class="do" data-do`}="${name}" aria-pressed="false">${label}</button>`)
      .replace(/\{(\w+)\}/g, '<output data-show="$1"></output>');
    const lines = (own.lines ?? []).map((one, i) => `<p class="line" data-line="${i}">${live(one)}</p>${own.sum && i === 1 ? this.sum(own.sum) : ""}`).join("");
    const reply = own.replies ? `<p class="reply" role="status" data-reply="${key}"></p>` : "";
    const options = own.options ? `<ul class="options">${own.options.map((one, i) => `<li><button type="button" data-answer="${i}" aria-pressed="false">${one}</button></li>`).join("")}</ul>` : "";
    const field = own.unit ? `<form class="field" data-sum novalidate><input inputmode="decimal" autocomplete="off" size="5" aria-label="${own.ask}"> <span>${own.unit}</span> <button>${check}</button></form>` : "";
    const ticks = own.ticks ? `<ul class="ticks">${own.ticks.map((one, i) => `<li><label><input type="checkbox" data-tick="${i}"> <span>${one}</span></label></li>`).join("")}</ul>` : "";
    const ask = part === "build" && own.ask ? `<p class="ask">${own.ask}</p>` : "";
    return `<h${level}>${own.title ?? own.ask}</h${level}>${own.how ? `<p class="how">${own.how}</p>` : ""}${lines}${ticks}${ask}${options}${field}${reply}${own.warning ? `<p class="warning">${own.warning}</p>` : ""}`;
  }

  sum({ volts, ohms }) {
    const slider = (name, label, unit, from, to, step) => `<label>${label} <b><span data-show="${name}"></span> ${unit}</b><input type="range" min="${from}" max="${to}" step="${step}" data-set="${name}" aria-label="${label}"></label>`;
    return `<div class="sum"><p class="formula"><span><i data-show="volts"></i> V</span> ÷ <span><i data-show="ohms"></i> Ω</span> = <strong><i data-show="stall"></i> A</strong></p>
      ${slider("volts", volts, "V", 3, 12, 1)}${slider("ohms", ohms, "Ω", 1, 8, 0.5)}</div>`;
  }
}
