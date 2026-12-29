// The way of the current from the supply to the chip and back, from above. What lies between its two wires is the loop, and the crosses in it are the field that every gulp
// has to build up. A capacitor between the wires makes the loop shorter. Below it the volts at the chip, 30 million times slower than they are.

import { chip } from "../drawing/chip.js";
import { Fade, Flow, follow, say, svg, text, tint } from "../drawing/draw.js";
import { fieldSign } from "../drawing/magnet.js";
import { meter } from "../drawing/parts.js";
import { ASKED, AWAKE, FAR, GULP, MEAN, PER_CM, SUPPLY, atChip, gulp, keepsBack, show } from "./decouple.js";
import { drawn } from "./lines.js";

const CM = 42; // units for a cm
const [CHIP, SIZE] = [[590, 48], 1.1]; // its corner, and how large it is
const [PIN, HIGH, LOW] = [561, 114, 219]; // x of its two legs, and y of the 3.3 V and of the 0 V
const MIDDLE = (HIGH + LOW) / 2;
const CLOSE = 11; // units from the middle to each wire when they lie side by side
const LASTS = 6; // s in which the picture shows
const SPAN = 2 * GULP.every; // so much time
const NANO = 1e9;
const POINTS = Array.from({ length: 801 }, (_, n) => (n * SPAN) / 800);
const TIME = { from: 0, to: 200, marks: [0, 50, 100, 150, 200] };

/** The volts at the chip as points of a line, in ns and V, at the end of a way of so many H. */
const volts = (henry) => POINTS.map((time) => [time * NANO, atChip(time, henry)]);

/** The two boxes, the wires between them, the loop and its field. */
class Way {
  constructor(names) {
    this.chip = chip(names.chip);
    this.supply = svg("g", {}, svg("rect", { class: "supply-box", x: -112, y: 60, width: 112, height: 204, rx: 14 }), text(-56, 152, names.supply, { class: "box-word" }), text(-56, 194, "3.3 V", { class: "box-word" }));
    this.fade = new Fade([0, 0], [1, 0]);
    this.loop = svg("path", { class: "loop-area" });
    this.signs = Array.from({ length: 24 }, () => {
      const one = fieldSign(13);
      one.set("S");
      return one.node;
    });
    this.field = svg("g", {}, this.signs);
    [this.above, this.below] = [svg("path", { class: "wire" }), svg("path", { class: "wire", stroke: tint(0) })];
    this.above.style.stroke = this.fade.paint;
    this.below.style.stroke = tint(0);
    this.flow = new Flow();
    this.can = svg("g", { class: "lift" }, svg("path", { class: "can-wire", d: `M0 ${HIGH}V${MIDDLE - 9}` }), svg("path", { class: "can-wire low", d: `M0 ${MIDDLE + 9}V${LOW}` }), svg("path", { class: "can-plate", d: `M-24 ${MIDDLE - 9}H24M-24 ${MIDDLE + 9}H24` }));
    this.canWord = text(0, 60, "0.1 µF", { class: "board-word" });
    this.arrow = svg("path", { class: "span-line" });
    this.word = text(0, 0, "", { class: "board-word" });
    this.node = svg("g", {}, this.fade.node, this.loop, this.field, this.above, this.below, this.arrow, this.word, this.supply, svg("g", { transform: `translate(${CHIP.join(" ")}) scale(${SIZE})` }, this.chip.node), this.can, this.canWord, this.flow.node);
  }

  /** `far` cm to the supply, `can` cm to a capacitor or null, and whether the wires lie `close` together. The loop is what lies between the chip and what gives the current. */
  lie({ far, can = null, close = false }) {
    const key = [far.toFixed(2), can?.toFixed(2), close].join();
    if (key === this.key) return;
    this.key = key;
    const [from, given] = [PIN - far * CM, PIN - (can ?? far) * CM];
    const [up, down] = close ? [MIDDLE - CLOSE, MIDDLE + CLOSE] : [HIGH, LOW];
    const bend = close ? Math.min(26, (far * CM) / 3) : 0;
    this.supply.setAttribute("transform", `translate(${from} 0)`);
    this.above.setAttribute("d", `M${from} ${up}H${PIN - bend}L${PIN} ${HIGH}`);
    this.below.setAttribute("d", `M${from} ${down}H${PIN - bend}L${PIN} ${LOW}`);
    this.fade.node.setAttribute("x1", given);
    this.fade.node.setAttribute("x2", PIN + 1);
    this.loop.setAttribute("d", `M${given} ${up}H${PIN - bend}L${PIN} ${HIGH}V${LOW}L${PIN - bend} ${down}H${given}Z`);
    const [columns, rows] = [Math.max(1, Math.floor((PIN - given) / 50)), close ? [MIDDLE] : [MIDDLE - 25, MIDDLE + 25]];
    this.signs.forEach((one, n) => {
      const [column, row] = [Math.floor(n / rows.length), n % rows.length];
      one.style.display = column < columns && PIN - given > 34 ? "" : "none";
      one.setAttribute("transform", `translate(${PIN - ((column + 0.5) * (PIN - given)) / columns} ${rows[row]}) scale(${close ? 0.45 : 1})`);
    });
    this.can.classList.toggle("away", can === null);
    this.canWord.style.display = can === null ? "none" : "";
    if (can !== null) {
      this.can.style.translate = `${given}px 0`;
      this.canWord.setAttribute("x", Math.min(given, 520));
      this.canWord.setAttribute("y", HIGH - 26);
    }
    const inside = `H${PIN + 40}V${LOW}H${PIN}`;
    this.flow.along(can === null ? `M${from} ${up}H${PIN - bend}L${PIN} ${HIGH}${inside}L${PIN - bend} ${down}H${from}` : `M${given} ${MIDDLE}V${HIGH}${inside}H${given}V${MIDDLE}`);
  }

  /** An arrow below the wires over so many cm, with these words. Without words it is gone. */
  measure(cm, words = "") {
    this.arrow.style.display = words ? "" : "none";
    this.arrow.setAttribute("d", `M${PIN - cm * CM} 252V280M${PIN} 252V280M${PIN - cm * CM} 266H${PIN}`);
    this.word.setAttribute("x", PIN - (cm * CM) / 2);
    this.word.setAttribute("y", 304);
    say(this.word, words);
  }

  /** What flows at this time, and the volts that the chip has. */
  run(time, value, seconds) {
    const { share } = gulp(time);
    this.flow.move(share * 330 * seconds);
    this.field.style.opacity = 0.3 + 0.7 * share; // faint while no gulp comes, so that one sees where it will be
    this.fade.set(1, value / SUPPLY);
  }
  tells(low, words) {
    const over = low < AWAKE;
    this.chip.read(words[over ? 1 : 0], over ? "over" : "noticed");
  }
}

const WIDE = { left: 130, right: 740, top: 386, foot: 584 };
const volted = (names, place, name, across = TIME) => drawn({ place, across: { ...across, name: names.nano }, up: { from: 0, to: 6, marks: [0, SUPPLY, 6], name }, full: SUPPLY, least: { value: AWAKE, words: place === WIDE ? names.least : "" } });

/** One picture of the way with the volts at the chip below it. `lies(state)` says how it lies, `measured` what stands under the arrow, `asks(state)` whether the line is still kept back, and `times` how much steeper its gulp is. */
function board(names, { lies, asks = () => false, measured, times = 1 }) {
  const [way, paper] = [new Way(names), volted(names, WIDE, names.atChip)];
  const hidden = text((WIDE.left + WIDE.right) / 2, 458, "?", { class: "hidden-word" });
  const now = {};
  return {
    way,
    node: svg("g", {}, way.node, paper.node, hidden),
    long: LASTS,
    update(time, state, seconds) {
      const goal = lies(state);
      now.far = follow(now.far ?? goal.far, goal.far, seconds * 8);
      now.can = goal.can == null ? null : follow(now.can ?? goal.can, goal.can, seconds * 20);
      way.lie({ ...now, close: goal.close });
      const henry = times * (goal.can ?? goal.far) * PER_CM[goal.close ? "close" : "wide"];
      const at = (time / LASTS) * SPAN;
      const [value, low] = [atChip(at, henry), SUPPLY - keepsBack(henry)];
      const kept = asks(state);
      way.run(at, value, seconds);
      way.tells(kept ? SUPPLY : low, kept ? ["?", "?"] : [names.runs, names.restarts]);
      way.measure(...measured(goal));
      paper.draw(kept ? [] : volts(henry));
      paper.at(at * NANO, kept ? SUPPLY : value);
      paper.tell(!kept && SUPPLY - low > 0.35 ? [{ value: low, words: show(low, 1) }] : []);
      hidden.style.display = kept ? "" : "none";
    },
  };
}

const [GROWS, HOLDS, ENDS] = [0.5, 1.5, 2.5].map((part) => GULP.first + part * GULP.edge); // s: the middle of each part of a gulp
const PARTS = { grows: { at: GROWS, flows: 1, keeps: 1 }, holds: { at: HOLDS, flows: 1, keeps: 0 }, ends: { at: ENDS, flows: 1, keeps: -1 } };
const ONE = { from: 0, to: 60, marks: [0, 20, 40, 60] };

/** One gulp in its three parts: what the loop takes while its field grows, and gives while the field fades. The part that is spoken of stands still. */
function phases(names) {
  const [way, paper] = [new Way(names), volted(names, WIDE, names.atChip, ONE)];
  const says = text(351, HIGH - 26, "", { class: "board-word" });
  const henry = FAR * PER_CM.wide;
  const line = POINTS.filter((time) => time <= 6e-8).map((time) => [time * NANO, atChip(time, henry)]);
  const deep = keepsBack(henry);
  return {
    node: svg("g", {}, way.node, says, paper.node),
    update(_, { part }, seconds) {
      const { at, flows, keeps } = PARTS[part];
      const value = atChip(at, henry);
      way.lie({ far: FAR });
      way.measure(0);
      way.flow.move(flows * 120 * seconds);
      way.field.style.opacity = keeps ? 0.6 : 1;
      way.fade.set(1, value / SUPPLY);
      way.chip.read(`${show(value, 1)} V`, value < AWAKE ? "over" : "noticed");
      say(says, keeps ? names[keeps > 0 ? "loopTakes" : "loopAdds"].replace("#", show(deep)) : names.loopRests);
      paper.draw(line);
      paper.at(at * NANO, value);
    },
  };
}

/** The first screen: the volts at the supply and at the chip, side by side below each of them. */
function twoEnds(names) {
  const way = new Way(names);
  const places = [{ left: 86, right: 366, top: 386, foot: 584 }, { left: 476, right: 756, top: 386, foot: 584 }];
  const across = { from: 0, to: 200, marks: [0, 100, 200] };
  const [supply, own] = places.map((place, n) => volted(names, place, [names.atSupply, names.atChip][n], across));
  const near = 0.5;
  supply.draw(volts(0));
  return {
    node: svg("g", {}, way.node, supply.node, own.node),
    long: LASTS,
    update(time, { has }, seconds) {
      way.lie({ far: FAR, can: has ? near : null });
      const henry = (has ? near : FAR) * PER_CM.wide;
      const at = (time / LASTS) * SPAN;
      const value = atChip(at, henry);
      way.run(at, value, seconds);
      way.tells(SUPPLY - keepsBack(henry), [names.runs, names.restarts]);
      way.measure(0);
      own.draw(volts(henry));
      supply.at(at * NANO, SUPPLY);
      own.at(at * NANO, value);
    },
  };
}

// ---- the gulps: what flows into the chip, beat after beat ----

const [COLUMNS, ROWS] = [9, 6];

function gulps(names) {
  const paper = drawn({ place: WIDE, across: { ...TIME, name: names.nano }, up: { from: 0, to: 60, marks: [0, 25, 50], name: names.flows } });
  const switches = Array.from({ length: COLUMNS * ROWS }, (_, n) => svg("rect", { x: 84 + (n % COLUMNS) * 27, y: 112 + Math.floor(n / COLUMNS) * 27, width: 17, height: 17, rx: 3 }));
  const body = svg("g", { class: "open-chip" }, [0, 1, 2, 3, 4].flatMap((n) => [34, 334].map((x) => svg("rect", { class: "leg", x, y: 100 + n * 36, width: 34, height: 15, rx: 3 }))), svg("rect", { class: "chip-body", x: 60, y: 54, width: 282, height: 232, rx: 14 }), text(201, 92, names.chip, { class: "box-word" }), switches);
  const own = meter("mA");
  own.dial("mA");
  const mean = svg("path", { class: "goal-line", d: `M${WIDE.left} ${paper.y(MEAN * 1000)}H${WIDE.right}` });
  const line = POINTS.map((time) => [time * NANO, gulp(time).share * GULP.amps * 1000]);
  const flat = [[0, MEAN * 1000], [SPAN * NANO, MEAN * 1000]];
  const small = text(201, 38, names.switches, { class: "board-word" });
  let beat = null;
  return {
    node: svg("g", {}, body, small, svg("g", { transform: "translate(540 34) scale(0.8)" }, own.node), paper.node, mean),
    long: LASTS,
    update(time, { tool }) {
      const at = (time / LASTS) * SPAN;
      const count = Math.floor((at - GULP.first) / GULP.every);
      if (count !== beat) {
        beat = count;
        switches.forEach((one, n) => one.classList.toggle("on", (n * 7 + count * 5 + ((n * n) % 11)) % 3 === 0));
      }
      const { share } = gulp(at);
      body.classList.toggle("drinks", share > 0);
      const seen = tool === "scope";
      own.show(`${show(MEAN * 1000, 0)} mA`);
      paper.draw(seen ? line : flat);
      paper.at(at * NANO, seen ? share * GULP.amps * 1000 : MEAN * 1000);
      paper.tell([{ value: MEAN * 1000, words: "5" }]);
      mean.style.display = seen ? "" : "none";
    },
  };
}

// ---- pulling the capacitor with a finger, the mouse or the keys ----

/** `move(cm)` hears where it is pulled to, counted from the chip. */
function pullable(own, move) {
  const { way } = own;
  const grip = svg("rect", { class: "pull-grip hit", x: -46, y: HIGH - 60, width: 92, height: LOW - HIGH + 84, rx: 12, tabindex: 0, role: "slider", "aria-label": "0.1 µF" });
  way.can.append(grip);
  const cm = ({ clientX, clientY }) => (PIN - new DOMPoint(clientX, clientY).matrixTransform(own.node.getScreenCTM().inverse()).x) / CM;
  let held = null;
  grip.addEventListener("touchstart", (event) => event.preventDefault(), { passive: false }); // the page must not scroll with this finger
  grip.addEventListener("pointerdown", (event) => {
    held = event.pointerId;
    grip.setPointerCapture(held);
  });
  grip.addEventListener("pointermove", (event) => event.pointerId === held && move(cm(event)));
  for (const name of ["pointerup", "pointercancel"]) grip.addEventListener(name, () => (held = null));
  return own;
}

/** The scenes of these screens. `state.pull(cm)` hears where the capacitor is pulled to. */
export const boards = (state) => ({
  "learn-0": twoEnds,
  "learn-1": gulps,
  "learn-2": phases,
  "learn-3": (names) => board(names, { lies: ({ reach, close }) => ({ far: reach, close }), measured: ({ far }) => [far, `${show(far, 1)} cm`] }),
  "learn-5": (names) => pullable(board(names, { lies: ({ place }) => ({ far: FAR, can: place }), asks: ({ tried }) => !tried, measured: ({ can }) => (can < 1.5 ? [can, ""] : [can, `${show(can, 1)} cm`]) }), (cm) => state.pull(cm)),
  "practice-0": (names) => board(names, { lies: () => ({ far: FAR, can: ASKED.far }), asks: ({ told }) => !told, measured: ({ can }) => [can, `${can} cm`], times: ASKED.amps / ASKED.seconds / (GULP.amps / GULP.edge) }),
});
