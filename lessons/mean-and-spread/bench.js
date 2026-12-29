// Build: a stop watch that hides its time, the first five stops worked out by hand, and the heaps of the learner's own stops. Without enough of their own it shows an example, and says so.

import { pressable, put, say, svg, text } from "../drawing/draw.js";
import { heap } from "../drawing/heap.js";
import { table } from "../drawing/notes.js";
import { band, marker } from "./scenes.js";
import { CLOCK, byHand, inGroups, mean, median, spread } from "./spread.js";

const BINS = [2, 5, 10, 20, 50, 100]; // hundredths of a second
const STEPS = [10, 20, 50, 100, 200, 500];
const EDGE = 3.6; // spreads that a scale shows to each side
const minus = (value) => (value > 0 ? `+${value}` : String(value).replace("-", "−"));

/** A scale that fits these stops. One that is far out does not widen it: the scale goes by the half of them that lies in the middle. */
function scaleFor(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const wide = Math.max(5, (sorted[Math.floor(values.length * 0.75)] - sorted[Math.floor(values.length * 0.25)]) / 1.35);
  const bin = BINS.find((one) => (2 * EDGE * wide) / one <= 20) ?? BINS.at(-1);
  const [low, high] = [Math.min(median(values) - EDGE * wide, CLOCK.goal - wide), Math.max(median(values) + EDGE * wide, CLOCK.goal + wide)];
  const [from, to] = [Math.floor(low / bin) * bin, Math.ceil(high / bin) * bin];
  const step = STEPS.find((one) => (to - from) / one <= 7) ?? STEPS.at(-1);
  const marks = Array.from({ length: 9 }, (_, n) => (Math.ceil(from / step) + n) * step).filter((one) => one <= to);
  return { from, to, bin, marks, show: (value) => (value / 100).toFixed(1) };
}

export class Bench {
  drawn = {}; // the last heaps, and the times that they were made of

  /** `hands` are what the learner does here: press(), anew() and takeOut(n). */
  constructor({ names, kit }, state, hands) {
    Object.assign(this, { names, state, hands });
    this.kit = this.things(kit);
    this.face = svg("g", { class: "watch-button", role: "button" }, svg("circle", { class: "watch-face", cx: 400, cy: 300, r: 196 }), (this.asks = text(400, 306, "", { class: "watch-word" })), (this.counts = text(400, 356, "", { class: "note-word" })));
    this.button();
    this.slots = Array.from({ length: CLOCK.first }, (_, n) => svg("circle", { class: "slot", r: 13 }));
    this.done = text(400, 60, "", { class: "sum-word on-stage" });
    this.anew = pressable(svg("g", { class: "anew", role: "button" }, svg("rect", { class: "hit", x: 610, y: 18, width: 180, height: 56, rx: 10 }), text(700, 54, names.anew, { class: "note-word" })), () => hands.anew());
    this.watch = svg("g", {}, this.done, this.face, this.slots, this.anew);
    this.sums = table({ x: 90, y: 60, wide: 620, line: 62, columns: [[0, "start"], [220, "end"], [430, "end"], [620, "end"]], head: ["", names.time, names.from, names.square] });
    this.under = [0, 1].map((n) => text(710, 480 + n * 56, "", { class: "sum-word on-stage", "text-anchor": "end" }));
    this.table = svg("g", {}, this.sums.node, this.under);
    this.heaps = svg("g");
    this.note = text(400, 690, "", { class: "note-word" });
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.kit, this.watch, this.table, this.heaps, this.note);
  }

  /** The hand counts when it comes down, not when it lets go. Whoever presses by a helper of the browser sends only a click. */
  button() {
    const { face, hands } = this;
    face.setAttribute("tabindex", "0");
    face.addEventListener("touchstart", (event) => event.preventDefault(), { passive: false }); // no zoom by two quick touches
    face.addEventListener("pointerdown", (event) => event.button === 0 && hands.press());
    face.addEventListener("click", (event) => event.detail === 0 && hands.press());
    face.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      if (!event.repeat) hands.press();
    });
  }

  things(names) {
    const drawings = {
      page: svg("g", {}, svg("rect", { class: "device", x: -74, y: -96, width: 148, height: 150, rx: 14 }), svg("circle", { class: "watch-face", cy: -21, r: 46 })),
      paper: svg("g", {}, svg("rect", { class: "paper-sheet", x: -66, y: -100, width: 120, height: 154 }), svg("path", { class: "list-lines", d: "M-46 -72H20M-46 -46H30M-46 -20H6M-46 6H24" }), svg("path", { class: "pen", d: "M92 -76L44 34L38 52L54 40L102 -70Z" })),
      phone: svg("g", {}, svg("rect", { class: "device", x: -48, y: -104, width: 96, height: 162, rx: 14 }), svg("rect", { class: "paper-sheet", x: -36, y: -88, width: 72, height: 34 }), text(0, -62, "√100", { class: "phone-word" }), svg("path", { class: "keys", d: [0, 1, 2, 3].map((row) => [0, 1, 2].map((one) => `M${-26 + one * 26} ${-34 + row * 24}h.1`).join("")).join("") })),
      quiet: svg("g", {}, svg("path", { class: "chair", d: "M-52 54V-96M-52 -14H40V54M-52 -14Q-10 -26 40 -14" }), svg("path", { class: "floor-line", d: "M-90 56H90" })),
    };
    return svg("g", {}, Object.entries(names).map(([name, [what, job]], n) => svg("g", { transform: `translate(${n % 2 ? 590 : 210} ${n < 2 ? 160 : 480})` }, drawings[name], text(0, 108, what, { class: "kit-name" }), text(0, 142, job, { class: "kit-job" }))));
  }

  open(index) {
    Object.assign(this, { index, waits: 1 }); // s in which the button tries to take the keyboard
    this.kit.style.display = index ? "none" : "";
    this.table.style.display = index === 2 ? "" : "none";
  }

  update(seconds) {
    const { index, state, names } = this;
    const watching = index === 1 || (index > 3 && state.view === "watch");
    this.watch.style.display = watching ? "" : "none";
    this.heaps.style.display = !watching && index > 2 ? "" : "none";
    say(this.note, index > 1 && !watching && state.example ? names.example : "");
    if (watching) this.runs(seconds);
    else if (index === 2) this.hand();
    else if (index === 3) this.single();
    else if (index === 4) this.double();
    else if (index === 5) this.result();
  }

  runs(seconds) {
    const { names, state: { stops, most, before }, slots, face, done } = this;
    const [count, on] = [stops.times.length, stops.since !== null];
    const block = Math.min(Math.floor(count / CLOCK.first) * CLOCK.first, Math.max(0, most - CLOCK.first)); // twenty are drawn at a time
    if (this.waits > 0) { // so that the space bar works at once
      this.waits = document.activeElement === face ? 0 : this.waits - seconds;
      face.focus({ preventScroll: true });
    }
    face.classList.toggle("on", on);
    face.classList.toggle("full", count >= most);
    say(this.asks, count >= most ? names.full : on ? names.stop : names.start);
    say(this.counts, on ? names.counting : "");
    say(done, names.of.replace("{n}", count).replace("{all}", most));
    this.anew.style.display = count > before ? "" : "none";
    slots.forEach((slot, n) => {
      slot.style.display = n < most ? "" : "none";
      slot.setAttribute("cx", most > 10 ? 220 + (n % 10) * 40 : 340 + n * 40);
      slot.setAttribute("cy", 560 + Math.floor(n / 10) * 42);
      slot.classList.toggle("in", n < count - block);
    });
  }

  hand() {
    const { names, state: { kept, stage } } = this;
    const own = byHand(kept);
    this.sums.show(own.five.map((time, n) => [n + 1, time, stage ? minus(own.away[n]) : "?", stage > 1 ? own.squares[n] : "?"]));
    say(this.under[0], stage ? `${names.mean} ${own.middle}` : "");
    say(this.under[1], stage > 1 ? `√${own.square.toFixed(0)} = ${own.spread.toFixed(1)}` : "");
  }

  /** Draws anew only when the times are other ones. */
  made(name, key, draw) {
    if (this.drawn.key !== `${name}${key}`) {
      this.drawn = { key: `${name}${key}`, ...draw() };
      this.heaps.replaceChildren(...this.drawn.nodes.flat(Infinity));
    }
    return this.drawn;
  }

  /** A heap of the stops that are shown, in which each dot can be taken out and put back. Beside one that is outside of the scale stands where it is. */
  loose(all, scale, room) {
    const pile = heap({ ...scale, ...room, name: this.names.singles });
    pile.put(all);
    pile.dots.forEach((dot, n) => pressable(dot, () => this.hands.takeOut(n)));
    const [least, most] = [Math.min(...all), Math.max(...all)];
    const far = [least < scale.from && [scale.from, `← ${(least / 100).toFixed(1)}`], most > scale.to && [scale.to, `${(most / 100).toFixed(1)} →`]].filter(Boolean);
    return { pile, far: far.map(([edge, words]) => text(pile.x(edge), room.foot - 60, words, { class: "beside-word" })) };
  }

  /** The first stops. */
  single() {
    const { names, state: { shown } } = this;
    const all = shown.map((one) => one.at);
    const { pile, strips, middle, goal, says } = this.made("single", all, () => {
      const { pile, far } = this.loose(all, scaleFor(all), { top: 190, foot: 570, most: 8 });
      const [strips, middle, goal, says] = [[band(), band()], marker("of-mean"), marker("of-goal"), text(400, 50, "", { class: "note-word" })];
      return { pile, strips, middle, goal, says, nodes: [strips.map((one) => one.node), goal.node, middle.node, pile.node, far, says] };
    });
    pile.dots.forEach((dot, n) => dot.classList.toggle("wild", shown[n].out));
    const kept = shown.filter((one) => !one.out).map((one) => one.at);
    const [at, wide] = [mean(kept), spread(kept)];
    strips.forEach((strip, n) => strip.put(pile.x(at - (2 - n) * wide), pile.x(at + (2 - n) * wide), 130, 570));
    middle.put(pile.x(at), 130, 570, `${names.mean} ${(at / 100).toFixed(2)}`, at < CLOCK.goal ? "end" : "start");
    goal.put(pile.x(CLOCK.goal), 110, 570, names.goal);
    say(says, kept.length < shown.length ? names.out.replace("{n}", shown.length - kept.length) : "");
  }

  double() {
    const { names, state: { kept, shown } } = this;
    const all = shown.map((one) => one.at);
    const { above } = this.made("double", [kept, all], () => {
      const [scale, means] = [scaleFor(all), inGroups(kept)];
      const { pile: above, far } = this.loose(all, scale, { top: 40, foot: 250, most: 11 });
      const piles = [above, heap({ ...scale, top: 390, foot: 570, most: 8, name: names.fours })];
      const strips = [kept, means].map((values, n) => {
        const strip = band();
        strip.put(piles[n].x(mean(values) - spread(values)), piles[n].x(mean(values) + spread(values)), n ? 390 : 40, n ? 570 : 250);
        return strip.node;
      });
      piles[1].put(means);
      return { above, nodes: [strips, piles.map((one) => one.node), far] };
    });
    above.dots.forEach((dot, n) => dot.classList.toggle("wild", shown[n].out));
  }

  result() {
    const { names, state: { kept, last } } = this;
    this.made("result", [kept, last], () => {
      const wide = spread(kept);
      const pile = heap({ ...scaleFor([-1, -0.7, 0, 0.7, 1].map((one) => CLOCK.goal + one * wide)), top: 200, foot: 480, name: names.late });
      const [strip, goal] = [band(), marker("of-goal")];
      strip.put(pile.x(CLOCK.goal - wide), pile.x(CLOCK.goal + wide), 200, 480);
      goal.put(pile.x(CLOCK.goal), 170, 480, names.goal);
      const x = pile.x(Math.max(CLOCK.goal - 3 * wide, Math.min(CLOCK.goal + 3 * wide, last)));
      const words = text(0, 0, "", { class: "sum-word on-stage" });
      put(words, x, 390, (last / 100).toFixed(2));
      return { nodes: [strip.node, goal.node, pile.node, svg("circle", { class: "heap-dot", cx: x, cy: 440, r: 20 }), words] };
    });
  }
}
