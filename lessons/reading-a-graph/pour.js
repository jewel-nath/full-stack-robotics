// The experiment: water runs into a bottle that stands at the side of its own graph. The picture shows the step that comes next. With the sound on
// it goes along with the knocks, second by second, so that one can do it together with the picture.

import { bottle } from "../drawing/bottle.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { clock } from "../drawing/lane.js";
import { ruler as drawnRuler } from "../drawing/parts.js";
import { pencil, sheet } from "../drawing/sheet.js";
import { BOTTLE, EXAMPLE, MARKS, NEXT, START, TICK, at, filling, ruler, until, wideAt } from "./graph.js";

const [KIT, STREAM, LINES, SHEET, DOTS, SAY, TEST] = [0, 1, 2, 3, 4, 5, 6]; // the screens of the building
const CM = 17.4; // units
const FOOT = 590;
const [UNDER, HOME] = [112, 262]; // x of the bottle below the stream, and beside the sheet
const PAPER = { left: 404, right: 758, top: FOOT - 26 * CM, foot: FOOT };
const SPOUT = 88; // y where the stream begins
const LAST = MARKS.at(-1);
const FASTER = 5; // times, while no sound is heard
const LATER = 2; // s that it rests before it begins again
const EDGE = (BOTTLE.wide / 2) * CM;
const WATCH = { [STREAM]: [700, 150], [LINES]: [700, 58], [TEST]: [700, 58] }; // where the clock stands, beside the button that holds the picture still
const CUE = { [STREAM]: [610, 562], [LINES]: [581, 178], [TEST]: [581, 178] };
const path = (name) => svg("path", { class: name });
const rect = (name, x, y, width, height, rx = 0) => svg("rect", { class: name, x, y, width, height, rx });
const range = (last, by = 1) => Array.from({ length: Math.round(last / by) + 1 }, (_, n) => n * by);
const SMALL = { x: 134, foot: 270, cm: 8.4 }; // the bottle among the things that one needs
const HAND = { left: 446, foot: 610, cm: 24, wide: 12.6, high: 20.4 }; // the learner's own paper: 1 cm is larger here than at the bottle
const only = (screens, ...inside) => svg("g", { "data-on": screens.join(" ") }, inside);

export class Pour {
  constructor(words, state, beat) {
    Object.assign(this, { words, state, beat, water: filling() });
    this.sheet = sheet({ ...PAPER, across: { to: 100, marks: [0, 20, 40, 60, 80], squares: range(100, 10), name: words.time }, up: { to: 26, marks: range(25, 5), squares: range(25, 5), name: words.water, at: 318 } });
    this.flask = bottle({ cm: CM, high: BOTTLE.high, wideAt });
    this.stream = path("water-stream");
    const bucket = svg("g", {}, svg("path", { class: "bucket-water", d: "M37 658H187V640H36Z" }), svg("path", { class: "bucket-side", d: "M22 560L34 664H190L202 560" }));
    const tap = svg("g", {}, svg("path", { class: "tap-metal", d: `M-900 48H88V36Q88 26 98 26H126Q136 26 136 36V${SPOUT}H88V76H-900Z` }), rect("tap-metal", 98, 8, 28, 20, 4), rect("tap-knob", 76, -6, 72, 18, 8));
    this.narrow = svg("path", { class: "narrow-line", d: `M${-EDGE - 12} ${-BOTTLE.straight * CM}H${EDGE + 12}` });
    [this.narrowly, this.first] = [text(0, 0, "", { class: "narrow-word" }), text(0, 0, "", { class: "narrow-word" })];
    this.watch = clock({ x: 0, y: 0 });
    this.knocks = range(8).slice(1).map((n) => svg("g", { transform: `translate(${498 + ((n - 1) % 4) * 75} ${n > 4 ? 476 : 400})` }, svg("circle", { class: "beat", r: 31 }), text(0, 11, String(n), { class: "beat-word" })));
    this.cue = [text(0, 0, "", { class: "cue-when" }), text(0, 0, "", { class: "cue-what" })];
    [this.line, this.foretold, this.level, this.guide] = [path("drawn water-line"), path("drawn supposed"), path("level-with"), path("read-way")];
    this.dots = MARKS.map(() => svg("circle", { class: "chart-dot", r: 9 }));
    this.next = svg("circle", { class: "next-spot", r: 24 });
    this.pen = pencil(0.8);
    this.ruler = svg("g", { class: "laid-ruler" }, drawnRuler(26, 15));
    const upright = svg("g", { transform: `translate(${HOME - 96} ${FOOT}) rotate(-90)` }, drawnRuler(26, CM), range(25, 5).map((cm) => text(0, 0, String(cm), { class: "ruler-cm", transform: `translate(${cm * CM} -24) rotate(90)`, "text-anchor": "end", dy: 8 })));
    this.fifty = svg("g", {}, path("fifty-line"), text(0, 0, "", { class: "fifty-word" }));
    this.stands = svg("g", {}, this.flask.node, only([STREAM], this.narrow, this.narrowly, this.first), this.fifty);
    this.watching = svg("g", {}, this.watch.node);
    const numbers = [...this.sheet.node.querySelectorAll(".chart-word")].filter((one) => one.textContent !== "0"); // what is level with the water runs behind them
    this.node = svg("svg", { class: "pour-picture", viewBox: "0 0 800 700", role: "group" },
      only([SHEET, DOTS, SAY], rect("table-top", -900, FOOT, 1212, 12)), only([DOTS, SAY], rect("table-top", 300, FOOT, 1400, 12)), only([SHEET], this.byHand()),
      only([LINES, DOTS, SAY, TEST], this.sheet.node, only([SAY, TEST], this.ruler, this.guide, this.foretold), this.line, this.level, numbers, this.dots),
      only([STREAM, LINES, TEST], this.stream, bucket), only([SHEET, DOTS], upright), only([STREAM, LINES, SHEET, DOTS, SAY, TEST], this.stands), only([SHEET], this.written), only([STREAM, LINES, TEST], tap, this.watching, this.cue), only([STREAM], text(610, 346, words.high, { class: "knocks-name" }), this.knocks),
      only([LINES, TEST], this.pen.node), only([KIT], this.kit()), this.next);
  }

  /** The paper that the learner draws on. Each step of the text adds what it says. */
  byHand() {
    const { left, foot, cm, wide, high } = HAND;
    const [x, y] = [(time) => left + (time / TICK) * 2 * cm, (up) => foot - up * cm];
    const halves = (long) => range(Math.floor(long * 2)).map((n) => (n * cm) / 2);
    const paper = svg("g", {}, rect("sheet-paper", left - 56, foot - high * cm - 48, wide * cm + 82, high * cm + 94), svg("path", { class: "hand-squares", d: halves(wide).map((at) => `M${left + at} ${foot}v${-high * cm}`).concat(halves(high).map((at) => `M${left} ${foot - at}h${wide * cm}`)).join("") }));
    const marks = MARKS.map((time) => svg("circle", { class: "chart-dot", r: 8, cx: x(time) }));
    this.hand = {
      x, y, marks,
      steps: [ // what each tick of the text puts on the paper; the first one is at the bottle
        svg("g", {}, svg("path", { class: "hand-axes", d: `M${left} ${foot - high * cm}V${foot}H${left + wide * cm}` }), svg("circle", { class: "hand-zero", cx: left, cy: foot, r: 7 }), text(left - 16, foot + 32, "0", { class: "hand-word" })),
        svg("g", {}, svg("path", { class: "hand-axes", d: range(60, 10).slice(1).map((time) => `M${x(time)} ${foot - 7}v14`).join("") }), range(60, 10).slice(1).map((time) => text(x(time), foot + 34, time === 60 ? "60 s" : String(time), { class: "hand-word" }))),
        svg("g", {}, svg("path", { class: "hand-axes", d: range(20).slice(1).map((up) => `M${left - 7} ${y(up)}h14`).join("") }), range(20, 5).slice(1).map((up) => text(left - 14, y(up) + 9, String(up), { class: "hand-word", "text-anchor": "end" })), text(left, y(high) - 14, "cm", { class: "hand-word" })),
        svg("g", {}, marks),
      ],
    };
    this.written = svg("g", {}, MARKS.map(() => text(0, 0, "", { class: "written-word", "text-anchor": "start" })));
    return svg("g", {}, paper, this.hand.steps);
  }

  /** Everything that one needs, with its name and what it is for. */
  kit() {
    const { kit } = this.words;
    const named = (x, y, [name, job], thing) => svg("g", { transform: `translate(${x} ${y})` }, thing, text(0, 44, name, { class: "kit-name" }), text(0, 78, job, { class: "kit-job" }));
    this.small = bottle({ cm: SMALL.cm, high: BOTTLE.high, wideAt });
    const tape = svg("g", {}, svg("circle", { class: "tape-ring", cx: -34, cy: -46, r: 40 }), svg("circle", { class: "tape-hole", cx: -34, cy: -46, r: 22 }), svg("path", { class: "pen-body", d: "M28 0L22 -22L62 -128H82L42 -8Z" }), svg("path", { class: "pencil-tip", d: "M28 0L22 -22L42 -14Z" }));
    const paper = svg("g", {}, rect("sheet-paper", -74, -136, 148, 136), svg("path", { class: "sheet-squares", d: range(6).map((n) => `M${-74 + n * 24.67} -136V0M-74 ${-136 + n * 22.67}H74`).join("") }));
    const pail = svg("g", {}, svg("path", { class: "bucket-handle", d: "M-62 -98Q0 -176 62 -98" }), svg("path", { class: "bucket-whole", d: "M-64 -98H64L50 0H-50Z" }));
    const phone = svg("g", {}, rect("phone", -37, -132, 74, 132, 12), rect("phone-screen", -30, -119, 60, 106, 4), svg("circle", { class: "beat", cy: -66, r: 19 })); // not yellow: that is the ring of the next step
    return svg("g", { class: "in-kit" }, named(SMALL.x, SMALL.foot, kit.bottle, this.small.node), named(400, 270, kit.tape, tape), named(666, 270, kit.paper, paper), named(134, 570, kit.bucket, pail), named(400, 570, kit.ruler, svg("g", { transform: "translate(-91 -40)" }, drawnRuler(14, 13))), named(666, 570, kit.page, phone));
  }

  open(index) {
    Object.assign(this, { step: index, time: 0, x: HOME, laid: 0, poured: 0, knock: null });
    this.node.dataset.step = index;
    for (const one of this.node.querySelectorAll("[data-on]")) one.style.display = one.dataset.on.split(" ").includes(String(index)) ? "" : "none";
    this.watching.setAttribute("transform", `translate(${(WATCH[index] ?? [0, 0]).join(" ")})`);
  }

  has(n) {
    return this.ticks?.has(n);
  }

  /** What the learner has measured. Where not all is there yet, an example, but on the screen of the typing only what was typed. */
  get heights() {
    const { step, state: { mine: { marks } } } = this;
    return step === DOTS || marks.length === MARKS.length ? marks : EXAMPLE;
  }

  /** The straight line in the middle of what was measured. */
  get through() {
    const { heights } = this;
    return ruler((heights.length === MARKS.length ? heights : EXAMPLE).map((one, n) => [MARKS[n], one]));
  }

  /**
   * The seconds of the experiment, up to `to`. Without the sound they run faster, from `from` and again and again. With it they are those of the
   * knocks: at a high knock the bottle goes under, and before it there is time for getting ready. That is the second one, or the next one after the
   * learner was `ready`. `again`: then too it begins once more, always at a high knock.
   */
  clock(passed, from, to, { ready = true, again = false } = {}) {
    const heard = this.beat.time;
    const first = Math.ceil(from / TICK) * TICK;
    if (heard === null || !ready) this.knock = null;
    if (!ready) return first - TICK;
    if (heard !== null) {
      this.knock ??= Math.max(TICK, Math.ceil(heard / TICK) * TICK);
      const since = heard - this.knock;
      const round = Math.ceil((to - first) / TICK + 1) * TICK;
      return Math.min(to, first + (again ? ((since + TICK) % round) - TICK : since));
    }
    this.time += passed * FASTER;
    if (this.time > to - from + LATER * FASTER) this.time = 0;
    return Math.min(to, from + this.time);
  }

  /** The clock shows the seconds from one high knock to the next. */
  tell(time) {
    this.watch.show(this.beat.time === null ? (time + TICK) % TICK : this.beat.time % TICK);
  }

  update(ticks, passed) {
    this.ticks = ticks;
    if (this.step === KIT) return void this.preparing();
    const { sheet: { x, y }, flask, step } = this;
    const scene = { [STREAM]: this.trying, [LINES]: this.marking, [SHEET]: this.drawing, [DOTS]: this.copying, [SAY]: this.saying, [TEST]: this.testing }[step].call(this, passed);
    const { high, under = false, runs = false, marks = [], time = null, line = [], spot = null, dots = [], from = null, ruled, cue = null, small = false } = scene;
    this.x = follow(this.x, under ? UNDER : HOME, passed * 12);
    flask.fill(high);
    flask.mark(marks);
    this.stands.setAttribute("transform", `translate(${this.x.toFixed(1)} ${FOOT})`);
    const wet = Math.abs(this.x - UNDER) < 12;
    this.stream.setAttribute("d", runs ? `M${UNDER} ${SPOUT}V${wet ? FOOT - high * CM : 646}` : "");
    this.line.setAttribute("d", this.sheet.line(line));
    const beside = time === null ? from : [Math.max(0, time), high]; // what is level with the water, or with a line on the tape
    this.level.setAttribute("d", beside ? `M${(this.x + (wideAt(beside[1]) / 2) * CM).toFixed(1)} ${y(beside[1]).toFixed(1)}H${x(beside[0]).toFixed(1)}` : "");
    if (time === null) this.pen.to();
    else this.pen.to(x(Math.max(0, time)), y(high));
    this.dots.forEach((one, n) => {
      one.style.opacity = dots[n] === undefined ? 0 : 1;
      if (dots[n] !== undefined) for (const [name, value] of Object.entries({ cx: x(MARKS[n]), cy: y(dots[n]) })) one.setAttribute(name, value);
    });
    this.point(spot, small);
    if (ruled) this.lay(ruled, passed);
    this.watching.style.opacity = step === TEST && this.state.guess !== null ? 0 : 1; // then one only watches how it fills
    const [cx, cy] = CUE[step] ?? [0, 0];
    put(this.cue[0], cx, cy, cue === null ? "" : this.words.soon);
    put(this.cue[1], cx, cy + 40, cue === null ? "" : this.words.cues[cue]);
  }

  /** A ring where the next step is done. Beside a scale it is small, so that it covers no number. */
  point(spot, small = false) {
    this.next.style.opacity = spot ? 1 : 0;
    this.next.setAttribute("r", small ? 13 : 24);
    if (spot) this.next.setAttribute("transform", `translate(${spot.map((one) => one.toFixed(1)).join(" ")})`);
  }

  /** The ruler on the dots, the line drawn along it, and the way from 50 s to the side. */
  lay({ on = false, drawn = 0, read = false, known = false, mark = null }, passed) {
    const { sheet: { x, y, tell }, through } = this;
    const [from, to] = [[x(-2), y(through.at(-2))], [x(60), y(through.at(60))]];
    this.laid = follow(this.laid, on ? 1 : 0, passed * 7);
    this.ruler.style.opacity = this.laid;
    this.ruler.setAttribute("transform", `translate(${from[0]} ${from[1] + (1 - this.laid) * 70}) rotate(${(Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI}) translate(0 18)`);
    this.foretold.setAttribute("d", drawn ? this.sheet.line([[0, through.at(0)], [drawn, through.at(drawn)]]) : "");
    const high = through.at(NEXT);
    this.guide.setAttribute("d", read ? `M${x(NEXT)} ${PAPER.foot}V${y(high)}H${PAPER.left}` : "");
    tell(read ? [{ time: NEXT, words: String(NEXT) }, { value: high, words: known ? String(Math.round(high * 10) / 10) : "?" }] : []);
    const [line, words] = this.fifty.children;
    line.setAttribute("d", mark === null ? "" : `M-46 ${-mark * CM}H12`);
    put(words, -16, -(mark ?? 0) * CM - 7, mark === null ? "" : String(NEXT), "end");
  }

  // ---- the screens ----

  /** The bottle gets its tape, and then water and the first line. */
  preparing() {
    const [taped, begun] = [0, 1].map((n) => this.has(n));
    this.small.tape(taped);
    this.small.fill(begun ? START : 0);
    this.small.mark(begun ? [START] : []);
    this.point(taped && begun ? null : [SMALL.x, SMALL.foot - (taped ? START : 12) * SMALL.cm]);
  }

  /** Set the stream: open the tap, then the bottle fills up to where it gets narrower, and one counts the high knocks. */
  trying(passed) {
    const { words } = this;
    const open = this.has(0);
    const last = this.water.find(([, high]) => high >= BOTTLE.straight)[0];
    const time = this.clock(passed, -6, last, { ready: open, again: true });
    this.knocks.forEach((one, n) => one.classList.toggle("on", time >= (n + 1) * TICK));
    this.tell(open ? time : 0);
    put(this.narrowly, EDGE + 20, -BOTTLE.straight * CM + 8, words.narrow, "start");
    put(this.first, EDGE + 20, -START * CM + 8, words.first, "start");
    return { high: at(this.water, Math.max(0, time)), under: open && time >= -0.5, runs: open, marks: [START], spot: open ? null : [UNDER, 22], cue: open && time < 0 ? 0 : null };
  }

  /** Four lines: pour out, put it under, three lines, take it away and make the fourth. */
  marking(passed) {
    const step = [0, 1, 2, 3].findIndex((n) => !this.has(n)); // the one that comes next, -1 when all are ticked off
    const heard = this.beat.time !== null;
    const [from, to] = heard || step < 0 ? [-6, 46] : [[-6, -6], [-6, 9], [-1, 32], [28, 46]][step];
    const time = this.clock(passed, from, to);
    this.tell(time);
    const marks = MARKS.filter((one) => time >= one + (one === LAST ? 2 : 0)).map((one) => at(this.water, one));
    const now = Math.max(0, Math.min(time, LAST));
    this.poured = !heard && step === 0 ? (this.poured + passed) % 3.4 : 0; // it still holds what ran in while one tried the stream
    const high = !heard && step === 0 ? 9 - 5 * Math.max(0, Math.min(1, this.poured - 1)) : at(this.water, now);
    return { high, under: time >= -0.4 && time < LAST, runs: true, marks: [START, ...marks.slice(1)], time: time < 0 ? null : now, line: time <= 0 ? [] : until(this.water, now), dots: time < 0 ? [] : marks, cue: !heard && step === 0 ? null : time < 0 ? 0 : time < 30 ? 1 : time < LAST ? 2 : null };
  }

  /** The graph on the learner's own paper: measure, the corner and two lines, the seconds, the centimetres, and then the dots. */
  drawing() {
    const { hand: { x, y, marks, steps }, heights } = this;
    const own = heights.length === MARKS.length ? heights : EXAMPLE;
    const done = [0, 1, 2, 3, 4].map((n) => this.has(n));
    steps.forEach((one, n) => (one.style.opacity = done[n + 1] ? 1 : 0));
    marks.forEach((one, n) => one.setAttribute("cy", y(own[n])));
    [...this.written.children].forEach((one, n) => put(one, HOME + EDGE - 5, FOOT - own[n] * CM - 5, done[0] ? own[n].toFixed(1) : "", "end"));
    const spot = [[HOME, FOOT - own[2] * CM], [x(0), y(0)], [x(30), y(0)], [x(0), y(10)], [x(0), y(own[0])]][done.indexOf(false)] ?? null;
    return { high: own.at(-1), marks: own, spot, small: done.indexOf(false) === 4 };
  }

  /** What was measured, line by line. The next one is asked for with a ring. */
  copying() {
    const { state: { mine: { marks } }, sheet: { x, y } } = this;
    const [next, all] = [marks.length, marks.length === MARKS.length];
    return { high: all ? marks.at(-1) : EXAMPLE.at(-1), marks: next ? marks : EXAMPLE, dots: marks, from: next ? [MARKS[next - 1], marks.at(-1)] : null, spot: all ? null : [x(MARKS[next]), y(next ? marks.at(-1) + 2 : START)], small: true };
  }

  /** The ruler, the line, and what it says for 50 s. */
  saying() {
    const { heights, through, state: { told } } = this;
    const [laid, drawn, read] = [0, 1, 2].map((n) => this.has(n));
    return { high: heights.at(-1), marks: heights, dots: heights, ruled: { on: laid && !drawn, drawn: drawn ? 60 : 0, read: read || told, known: told, mark: told ? through.at(NEXT) : null }, spot: laid || told ? null : [this.sheet.x(20), this.sheet.y(through.at(20))] };
  }

  /** Ten more seconds under the stream, and after the answer on into the neck. */
  testing(passed) {
    const { heights, through } = this;
    const all = this.state.guess !== null;
    const own = filling(through.at(0), through.slope * TICK); // the learner's own stream
    const end = own.at(-1)[0];
    const time = this.clock(passed, all ? LAST : LAST - 6, all ? end : NEXT + 8);
    this.tell(time);
    const now = Math.max(LAST, all ? time : Math.min(NEXT, time));
    const line = Array.from({ length: 50 }, (_, n) => LAST + ((now - LAST) * n) / 49).map((one) => [one, at(own, one)]);
    return { high: at(own, now), under: time >= LAST - 0.4 && time < (all ? end : NEXT), runs: true, marks: heights, dots: heights, time: now, line, ruled: { drawn: all ? Math.min(100, end) : 60, mark: through.at(NEXT) }, cue: all ? null : time < LAST ? 0 : time < NEXT ? 2 : null };
  }
}
