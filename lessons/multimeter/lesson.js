// Lesson 2 of electronics: the multimeter. A robot is dead, and the meter is the eye that finds out why.

import { beep } from "../drawing/multimeter.js";
import { play } from "../player/player.js";
import { BATTERY, FUSE, PARTS, Robot, across } from "./circuit.js";
import { Close, SCENES as CLOSE } from "./close.js";
import { Loop, SCENES as LOOP } from "./loop.js";
import { WORDS } from "./words.js";

const RUNNING = 5.36; // V that the motor makes itself while it turns freely: 6 V less 0.16 A in its 4 Ω
const SLOWLY = 1 / 95; // the fuse melts in a hundredth of a second, and the picture takes about one for it
const MEND = 1500; // ms between seeing what is broken and mending it
const BEGIN = { // how the robot and its meter stand when a screen opens
  "learn-0": { fault: "plug" },
  "learn-2": { on: true, own: RUNNING, dial: "V" },
  "learn-3": { on: true, own: RUNNING, dial: "V" },
  "learn-4": { fault: "battery", dial: "Ω" }, // the battery is taken out
  "learn-5": { fault: "battery", dial: "beep" },
  "learn-6": { dial: "10A", hole: "10A" },
  "learn-7": { dial: "mA" },
  "learn-10": { on: true, fault: "plug", dial: "V", black: 0 },
  "practice-0": { battery: -5.9, dial: "V", red: 1, black: 0 },
  "practice-2": { on: true, dial: "V", black: 0 },
  "practice-3": { led: true, fuse: false, dial: "mA", red: 1, black: 2 },
};
const PLACED = { p3: 3, p4: 4, t1: 1, t2: 2, t3: 3, t4: 4, t5: 5 }; // where a word puts the red probe
const LIMITS = { v2: ["V", 2], v20: ["V", 20], v200: ["V", 200], r200: ["Ω", 200], r2000: ["Ω", 2000], r20k: ["Ω", 20000] };
const ASKED = { // what each job needs: on a dial with numbers, and on one without
  V: { shop: ["VΩmA", "V", 20, "V 20"], auto: ["VΩ", "V", null, "V"] },
  beep: { shop: ["VΩmA", "beep", null, "beep"], auto: ["VΩ", "Ω", null, "Ω"] },
  A: { shop: ["10A", "10A", null, "10A"], auto: ["10A", "10A", null, "10A"] },
};
const JOBS = { jobV: "V", jobBeep: "beep", jobA: "A" };
const near = (value, goal, off) => Math.abs(value - goal) <= goal * off;

class Meter {
  model = new Robot();
  touches = new Set(); // in "the hidden fault", the places that were touched
  job = null; // in "three jobs", the one that was chosen,
  tried = false; // whether the meter was touched since,
  finished = new Set(); // and those that are done
  asks = "V"; // in "any other meter", the job, and which meter lies there
  face = "shop";

  constructor(page) {
    this.page = page;
    const { words } = page;
    const work = { turn: (dial, range) => this.turn(dial, range), plug: (hole) => this.plug(hole) };
    this.loop = new Loop(words, this.model, { ...work, touch: (n) => this.touch(n), press: () => this.press(), arrive: () => this.arrive() });
    this.close = new Close(words, work);
    page.add(this.loop.node, "loop");
    page.add(this.close.node, "close");
  }

  open(key) {
    clearTimeout(this.later);
    if (key in LOOP) {
      this.model.set({ battery: BATTERY, led: false, on: false, fault: null, own: 0, dial: "OFF", hole: "VΩmA", red: null, black: null, fuse: true, ...BEGIN[key] });
      this.loop.open(key);
      if (key === "practice-2") this.another();
      else if (this.page.replies[key]) this.answer(this.page.replies[key].picked); // somebody comes back to a question
    } else {
      this.close.open(key);
      Object.assign(this, { job: null, asks: "V", face: "shop" });
      this.finished.clear();
      if (key === "learn-9") this.ask({});
      if (key === "practice-1") this.tell();
      if (key.startsWith("build")) delete this.page.replies[key]; // the number is gone from the picture, so what was said to it goes too
    }
    this.page.show(key in LOOP ? "loop" : "close");
  }

  move(seconds) {
    const { model, loop, close, page } = this;
    if (page.view === "close") return close.update(seconds, page.ticks);
    const melts = model.fuse && model.dial === "mA" && Math.abs(model.state.through) > FUSE.amps;
    if (model.step(seconds * (melts ? SLOWLY : 1))) page.refresh(); // the meter's fuse has gone
    loop.melting = melts && model.fuse ? Math.min(1, model.heat / FUSE.melts) : 0;
    loop.update(seconds);
  }

  // ---- what the learner does ----

  /** The dial of the meter, small or large. */
  turn(dial, range = null) {
    if (this.page.view === "close") {
      this.close.set({ dial, range });
      this.tried = true;
      this.settle();
    } else {
      this.model.set({ dial });
      this.arrive();
    }
    this.page.refresh();
  }

  /** The red lead goes into another hole. */
  plug(hole) {
    if (this.page.view === "close") {
      this.close.set({ hole });
      this.tried = true;
      this.settle();
    } else this.model.set({ hole });
    this.page.refresh();
  }

  /** The switch in the picture. */
  press() {
    this.model.set({ on: !this.model.on });
    this.page.refresh();
  }

  /** A bare place in the picture: the red probe goes there. */
  touch(n) {
    const { key } = this.page;
    if (!LOOP[key].meter || (key.startsWith("practice") && key !== "practice-2") || !n) return;
    if (key === "practice-2") this.touches.add(n);
    this.loop.aim({ red: n, black: 0 });
    this.page.refresh();
  }

  /** The probes have got there. */
  arrive() {
    if (this.model.reading.beeps) beep();
    if (this.loop.scene.fades) this.loop.found = [3, 4].every((n) => this.loop.touched.has(n) || this.model.red === n); // now one knows where to look
    this.page.refresh();
  }

  act(name) {
    const { model, loop, page: { key } } = this;
    if (key in CLOSE) return this.actClose(name);
    if (name === "go") return this.press();
    if (PARTS.includes(name) && key === "learn-0") loop.lit = loop.lit === name ? null : name;
    else if (PARTS.includes(name)) {
      model.set(this.first);
      loop.aim(across(name));
    } else if (name === "off" || name === "join") {
      model.set({ on: !model.on });
      loop.aim(across("switch"));
    } else if (name === "on") {
      const out = Boolean(model.fault);
      model.set({ on: out, fault: out ? null : "battery" });
      loop.aim(across("motor"));
    } else if (name === "swap") {
      const { red, black } = loop.goal.red === null || loop.goal.black === null ? across("battery") : loop.goal;
      loop.aim({ red: black, black: red });
    } else if (name === "gap") loop.aim(this.isOn("gap") ? { red: null, black: null } : across("switch"));
    else if (name === "blow") {
      model.set({ dial: "mA", hole: "VΩmA" });
      loop.aim(across("battery"));
    } else if (name === "renew") {
      model.set({ fuse: true });
      loop.aim({ red: null, black: null });
    } else if (name === "fix") model.set({ fault: model.fault ? null : "plug", own: 0 });
    else if (name === "again") this.another();
    else this.touch(PLACED[name]);
    return undefined;
  }

  actClose(name) {
    const { close } = this;
    const same = (...all) => all.every((one) => close.lit.includes(one));
    const light = (...all) => (close.lit = same(...all) ? [] : all);
    if (name === "holes") light("hole VΩmA", "hole COM", "hole 10A");
    else if (name === "dial") light("dial");
    else if (name === "probes") light("red", "black");
    else if (name === "large") close.set(this.isOn("large") ? { hole: "VΩmA" } : { hole: "10A" });
    else if (name in LIMITS) {
      const [dial, range] = LIMITS[name];
      close.set({ dial, range, thing: dial === "V" ? "battery" : "resistor" });
    } else if (name.startsWith("ask")) this.ask({ asks: { askV: "V", askBeep: "beep", askA: "A" }[name] });
    else if (name === "shop" || name === "auto") this.ask({ face: name });
    else if (name in JOBS) {
      Object.assign(this, { job: JOBS[name], tried: false });
      this.settle();
    }
  }

  /** "Any other meter": the same job on this meter and on that one. */
  ask(change) {
    Object.assign(this, change);
    const { close, asks, face, page: { words } } = this;
    const [hole, dial, range, mark] = ASKED[asks][face];
    close.look(face);
    close.set({ hole, dial, range });
    const both = face === "auto" && asks === "beep"; // two signs in one place
    close.lit = [`hole ${hole}`, `mark ${mark}`, ...(both ? ["button"] : [])];
    const sign = asks === "V" ? (range ?? "V") : asks === "beep" ? (both ? "Ω, SELECT" : "beep") : "10A";
    close.rows = [hole, sign, words.touch[asks]].map((one, n) => [words.steps[n], one]);
  }

  /** "Three jobs": whether the meter is set for the one that was chosen, and the table beside it. */
  settle() {
    if (this.page.key !== "practice-1") return;
    if (this.state().endsWith("Good")) this.finished.add(this.job);
    this.tell();
  }

  tell() {
    const { close, job, page: { words } } = this;
    const { hole, dial } = close.state;
    close.rows = [hole, dial, job && this.state().match(/Good$|^done$/) ? words.touch[job] : "?"].map((one, n) => [words.steps[n], one]);
  }

  /** Another robot, with its fault in another place. */
  another() {
    const others = PARTS.filter((part) => part !== this.model.fault);
    this.model.set({ ...BEGIN["practice-2"], fault: others[Math.floor(Math.random() * others.length)], own: 0, red: null });
    this.touches.clear();
    delete this.page.replies["practice-2"];
    this.loop.open("practice-2");
  }

  digit(n) {
    if (this.page.key === "practice-2") this.touch(n <= 5 ? n : 0);
  }

  // ---- what the page asks ----

  /** The switch and the fault, as they are when the screen opens. */
  get first() {
    const { on = false, fault = null } = BEGIN[this.page.key] ?? {};
    return { on, fault };
  }

  isOn(name) {
    const { model, loop, close, page: { key } } = this;
    const { goal } = loop;
    const at = ({ red, black }) => goal.red === red && goal.black === black;
    if (key in CLOSE) {
      const { state, lit } = close;
      if (name in LIMITS) return state.dial === LIMITS[name][0] && state.range === LIMITS[name][1];
      if (name in JOBS) return this.job === JOBS[name];
      return { holes: lit.includes("hole COM"), dial: lit.includes("dial"), probes: lit.includes("red"), large: state.hole === "10A", askV: this.asks === "V", askBeep: this.asks === "beep", askA: this.asks === "A", shop: this.face === "shop", auto: this.face === "auto" }[name];
    }
    if (PARTS.includes(name)) return key === "learn-0" ? loop.lit === name : at(across(name)) && model.on === this.first.on && model.fault === this.first.fault;
    if (name in PLACED) return goal.red === PLACED[name];
    return { go: model.on, off: !model.on, join: model.on, on: !model.fault, swap: PARTS.some((part) => at({ red: across(part).black, black: across(part).red })), gap: at(across("switch")), blow: at(across("battery")), renew: false, fix: !model.fault, again: false }[name];
  }

  get numbers() {
    return { count: this.touches.size };
  }

  /** In "three jobs" the meter in the picture is the answer. */
  state() {
    const { job, finished, close } = this;
    if (!job) return "";
    if (finished.size === 3) return "done";
    const { hole, dial } = close.state;
    const name = job === "V" ? "v" : job === "A" ? "a" : "beep";
    const right = (hole === "10A") === (job === "A");
    if (right && dial === { V: "V", beep: "beep", A: "10A" }[job]) return `${name}Good`;
    if (!this.tried) return "start"; // nobody is told that they are wrong before they have done anything
    if (!right) return `${name}Hole`;
    return job === "beep" && dial === "Ω" ? "beepOhms" : `${name}Dial`;
  }

  answer(n) {
    const { model, loop, page: { key } } = this;
    if (key === "practice-0") {
      loop.scene = { ...loop.scene, boxed: false };
      model.set({ battery: n === 1 ? 5.9 : -5.9, on: true, own: 0 });
    }
    if (key === "practice-3") {
      model.set({ on: n === 1, dial: n === 0 ? "V" : "mA" });
      loop.aim(n === 1 ? { red: null, black: null } : across("battery"));
    }
    return key === "practice-2" ? this.judge(n) : undefined;
  }

  /** "The hidden fault": it is somewhere else each time, so the answer is judged here. */
  judge(n) {
    const { model, loop, touches, page: { own: { replies } } } = this;
    const at = PARTS.indexOf(model.fault);
    if (at < 0) return { text: "", right: true };
    if (n !== at) return { text: n < at ? replies.early : replies.late, right: false };
    const count = touches.size;
    const much = replies[!count ? "none" : count > 3 ? "many" : "few"].replace("{n}", count);
    loop.found = true;
    this.later = setTimeout(() => model.set({ fault: null }), MEND);
    return { text: replies[model.fault] + much, right: true };
  }

  check(value) {
    const { key } = this.page;
    const { close } = this;
    if (key === "build-1") return value === 1 ? "lone" : Math.abs(value) < 1 ? "right" : "much";
    if (key === "build-2") {
      close.set({ hold: "old", old: value, dial: "V", range: 20 });
      if (!value) return "none";
      if (value < 0) return "turned";
      return value > 1.8 ? "high" : value >= 1.48 ? "fresh" : value >= 1.3 ? "used" : value >= 1 ? "low" : "empty_cell";
    }
    if (value < 10) return "small";
    close.set({ ohms: value, unknown: false, known: true, walks: false, dial: "Ω", range: value < 200 ? 200 : value < 2000 ? 2000 : value < 20000 ? 20000 : 200000, hold: "ends" });
    return "right";
  }
}

play(Meter, WORDS);
