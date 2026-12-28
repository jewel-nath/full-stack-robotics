// Build: coins in a cup pull a toy car over a table, by a thread that runs over a reel. First so many that it only goes on evenly, then a few more.

import { follow, put, svg, text } from "../drawing/draw.js";
import { distance } from "../drawing/force.js";
import { pushing } from "../drawing/hand.js";
import { clock } from "../drawing/lane.js";
import { kitchenScale, place, ruler } from "../drawing/parts.js";
import { wheel } from "../drawing/robot.js";
import { blocks } from "./cart.js";

const [TABLE, REEL, NOSE] = [300, 612, 60]; // y of the table top, x of the reel, units from the middle of the car to its front
const [FROM, FAR] = [120, 320]; // x where the car begins, and the units for the way that is measured
const HANG = 356; // y of the cup at first

/** The toy car, on (0, 0). */
function car() {
  const wheels = [-32, 34].map((x) => ({ x, own: wheel(15) }));
  const load = blocks(1);
  load.node.querySelector("text").textContent = "";
  return {
    node: svg("g", {}, svg("path", { class: "toy", d: "M-58 -14V-32Q-58 -40 -48 -40H-34L-20 -60H14L30 -40H50Q60 -38 60 -28V-14Z" }), svg("path", { class: "toy-window", d: "M-24 -40L-15 -53H10L19 -40Z" }), wheels.map(({ x, own }) => svg("g", { transform: `translate(${x} -15)` }, own.node)), svg("g", { transform: "translate(-3 -60) scale(0.7)" }, load.node)),
    roll: (way) => wheels.forEach(({ own }) => own.turn(way / 15)),
    load: (on) => load.set(on ? 1 : 0),
  };
}

/** The cup that hangs from (0, 0), with coins in it, and yellow ones that are extra. */
function cup() {
  const coin = (x, y, name) => svg("rect", { class: name, x, y, width: 34, height: 8, rx: 3 });
  const plain = [0, 1, 2].map((n) => coin(-20 + (n % 2) * 5, 70 - n * 9, "coin"));
  const extra = [0, 1].map((n) => coin(-18 + n * 5, 43 - n * 9, "coin extra"));
  return {
    node: svg("g", {}, svg("path", { class: "thread", d: "M-30 26L0 0L30 26" }), svg("path", { class: "paper-cup", d: "M-32 24H32L24 84H-24Z" }), plain, extra),
    set: (count, more) => (plain.forEach((one, n) => (one.style.opacity = n < count ? 1 : 0)), extra.forEach((one) => (one.style.opacity = more ? 1 : 0))),
  };
}

const reel = () => svg("g", {}, svg("circle", { class: "reel", r: 21 }), svg("path", { class: "reel-line", d: "M0 -15V15M-15 0H15" }), svg("circle", { class: "reel-pencil", r: 7 }));
const phone = () => svg("g", {}, svg("rect", { class: "phone-body", x: -32, y: -58, width: 64, height: 116, rx: 11 }), svg("rect", { class: "phone-screen", x: -26, y: -46, width: 52, height: 90, rx: 4 }));

export class Bench {
  now = { time: 0 };

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    this.kit = this.things(words.kit);
    this.car = car();
    this.cup = cup();
    this.reel = reel();
    this.thread = svg("path", { class: "thread" });
    this.hand = pushing();
    this.mark = svg("path", { class: "brake-line" });
    this.far = distance();
    this.clock = clock({ x: 700, y: 90 });
    this.scene = svg("g", {}, svg("rect", { class: "ground-floor", x: -900, y: 676, width: 2600, height: 18 }), svg("rect", { class: "wood", x: -40, y: TABLE, width: 620, height: 20, rx: 3 }), svg("path", { class: "table-legs", d: "M40 320V676M520 320V676" }), svg("rect", { class: "pencil-body", x: 566, y: TABLE - 5, width: 40, height: 10 }), this.mark, this.thread, this.car.node, this.hand, place(this.reel, REEL, TABLE), this.cup.node, this.far.node, this.clock.node);
    this.scale = kitchenScale();
    const weighed = car();
    weighed.load(false);
    const beside = cup();
    beside.set(3, true);
    this.weighing = svg("g", { transform: "translate(400 420) scale(1.5)" }, this.scale.node, svg("g", { transform: "translate(-34 0) scale(0.8)" }, weighed.node), svg("g", { transform: "translate(52 -51) scale(0.6)" }, beside.node));
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.kit, this.scene, this.weighing);
  }

  things(names) {
    const [small, own] = [car(), cup()];
    small.load(false);
    own.set(3, false);
    const scale = kitchenScale();
    scale.show("0 g");
    const drawings = {
      car: svg("g", { transform: "translate(0 30)" }, small.node), spool: svg("g", {}, svg("rect", { class: "pencil-body", x: -70, y: -5, width: 140, height: 10 }), svg("g", { transform: "scale(1.5)" }, reel())), cup: svg("g", { transform: "translate(0 -46)" }, own.node),
      scale: svg("g", { transform: "translate(0 -14) scale(0.8)" }, scale.node), tape: svg("g", { transform: "translate(-88 8)" }, ruler(22, 8)), phone: svg("g", { transform: "scale(0.86)" }, phone()),
    };
    return svg("g", {}, Object.entries(names).map(([name, [what, job]], n) => svg("g", { transform: `translate(${n % 2 ? 590 : 210} ${100 + Math.floor(n / 2) * 222})` }, drawings[name], text(0, 92, what, { class: "kit-name" }), text(0, 124, job, { class: "kit-job" }))));
  }

  open(index) {
    this.index = index;
    this.kit.style.display = index === 0 ? "" : "none";
    this.scene.style.display = [1, 2, 4].includes(index) ? "" : "none";
    this.weighing.style.display = index === 3 ? "" : "none";
    Object.assign(this.now, { time: 0, along: 0 });
  }

  update(ticks, seconds) {
    const { state, index } = this;
    if (index === 3) return this.scale.show(`${state.total} g`);
    if (!index) return;
    const heavy = index === 4;
    if (index === 1) this.pull(seconds, { tied: ticks.has(0), coins: ticks.has(1) ? 3 : 0, extra: ticks.has(2), even: ticks.has(1) && !ticks.has(2), held: ticks.has(2) });
    else if (heavy) this.pull(seconds, { tied: true, coins: ticks.has(1) ? 3 : 2, extra: ticks.has(2), even: ticks.has(1) && !ticks.has(2), runs: ticks.has(2), loaded: ticks.has(0), marked: true });
    else this.pull(seconds, { tied: true, coins: 3, extra: true, runs: ticks.has(1), held: !ticks.has(1), marked: ticks.has(0) });
  }

  /** The car on the table: it stands, is held, goes on evenly after a nudge, or gains speed. */
  pull(seconds, { tied, coins, extra, even = false, runs = false, held = false, loaded = false, marked = false }) {
    const { now, state } = this;
    const long = runs ? state.time * (loaded ? Math.SQRT2 : 1) : 2.6; // s for the whole way
    now.time = even || runs ? now.time + seconds : 0;
    if (now.time > long + 1.4) now.time = -0.4;
    const t = Math.max(0, Math.min(long, now.time)) / long;
    const goal = even ? t : runs ? t * t : 0;
    now.along = even || runs ? goal : follow(now.along, 0, seconds * 5);
    const x = FROM + now.along * FAR;
    const front = x + NOSE;
    this.car.node.setAttribute("transform", `translate(${x.toFixed(1)} ${TABLE})`);
    this.car.roll(now.along * FAR);
    this.car.load(loaded);
    this.reel.setAttribute("transform", `rotate(${((now.along * FAR * 180) / Math.PI / 21).toFixed(1)})`);
    const down = HANG + now.along * FAR * 0.68;
    this.thread.setAttribute("d", tied ? `M${front} ${TABLE - 24}L${REEL} ${TABLE - 22}A21 21 0 0 1 ${REEL + 21} ${TABLE}V${down}` : "");
    this.cup.node.setAttribute("transform", `translate(${REEL + 21} ${down.toFixed(1)})`);
    this.cup.node.style.opacity = tied ? 1 : 0;
    this.cup.set(coins, extra);
    const nudges = even && now.time < 0.25;
    this.hand.style.opacity = held || nudges ? 1 : 0;
    this.hand.setAttribute("transform", `translate(${x - 58} ${TABLE - 26}) rotate(90) scale(0.62)`);
    this.mark.setAttribute("d", marked ? `M${FROM + NOSE + FAR} ${TABLE - 6}v-96M${FROM + NOSE} ${TABLE - 6}v-96` : "");
    this.far.set(marked ? FROM + NOSE : 0, marked ? FROM + NOSE + FAR : 0, TABLE - 124, marked ? `${state.way} cm` : "");
    this.clock.node.style.display = runs ? "" : "none";
    this.clock.show(Math.max(0, Math.min(long, now.time)));
  }
}
