// A robot drives along metre marks beside a clock. Way divided by time is its speed, and the units tell which sum gives a distance.
// In Practice its program takes the wheel to be 1000 times larger than it is.

import { plain, say, svg, text } from "../drawing/draw.js";
import { distance } from "../drawing/force.js";
import { ROBOT_WHEEL, robot, wheel } from "../drawing/robot.js";
import { WHEEL, believed, speed } from "./units.js";

const [X, METRE, FLOOR] = [104, 150, 470]; // x of the start, units for 1 m, and y of the floor
const [SIZE, NOSE] = [0.62, 92 * 0.62]; // of the robot, and how far its front is from its middle
const WAIT = 1.4; // s at the end before it drives again
const MARKS = [0, 1, 2, 3, 4]; // m
const CLOCK = { x: 662, y: 176, r: 70 };
const ROAD = { y: 640, from: 104, to: 640 };
const BIG = { x: 622, y: 152, r: 60 }; // the wheel, seen larger
const ASKED = { far: 2, time: 4 }; // the question "how far?": 0.5 m/s for 4 s
const SUMS = [["m/", "s", " × ", "s", " = m"], ["m/s ÷ s"], ["s ÷ m/s"]]; // what the units become with each answer. Every second piece of the first one is undone by the other

const left = (y, name, words = "") => text(48, y, words, { class: name, "text-anchor": "start" });

function clock() {
  const at = (n, r) => `${(r * Math.sin(n * 0.2 * Math.PI)).toFixed(1)} ${(-r * Math.cos(n * 0.2 * Math.PI)).toFixed(1)}`;
  const ticks = Array.from({ length: 10 }, (_, n) => `M${at(n, CLOCK.r - 5)}L${at(n, CLOCK.r - 15)}`).join("");
  const [hand, words] = [svg("path", { class: "clock-hand", d: `M0 0V${16 - CLOCK.r}` }), text(CLOCK.x, CLOCK.y + CLOCK.r + 44, "", { class: "clock-words" })];
  return {
    node: svg("g", {}, svg("g", { transform: `translate(${CLOCK.x} ${CLOCK.y})` }, svg("circle", { class: "clock-face", r: CLOCK.r }), svg("path", { class: "clock-ticks", d: ticks }), hand, svg("circle", { class: "clock-hub", r: 6 })), words),
    show(seconds) {
      hand.setAttribute("transform", `rotate(${seconds * 36})`);
      say(words, `${seconds.toFixed(1)} s`);
    },
  };
}

export class Drive {
  time = 0;

  constructor(words, state) {
    this.words = words;
    this.state = state;
    this.robot = robot();
    this.rider = svg("g", {}, svg("g", { transform: `scale(${SIZE})` }, this.robot.node));
    [this.way, this.clock, this.steps] = [distance(), clock(), svg("path", { class: "each-second" })];
    [this.result, this.meaning] = [left(130, "readout"), left(198, "each-words")];
    this.taught = svg("g", {}, this.result, this.meaning, this.clock.node, this.steps);

    const across = distance();
    across.set(BIG.x - BIG.r, BIG.x + BIG.r, BIG.y + BIG.r + 56, `${WHEEL.mm} mm`);
    const large = wheel(BIG.r);
    large.node.setAttribute("transform", `translate(${BIG.x} ${BIG.y})`);
    [this.thought, this.mine] = [left(192, "readout"), left(256, "each-words")];
    this.road = svg("g", {}, svg("path", { class: "floor", d: `M${ROAD.from} ${ROAD.y}H${ROAD.to}` }), svg("g", { transform: `translate(${ROAD.from} ${ROAD.y}) scale(0.24)` }, robot().node), text(ROAD.from - 40, ROAD.y + 40, words.really, { "text-anchor": "start" }),
      svg("path", { class: "flag-pole", d: `M${ROAD.to} ${ROAD.y}v-66` }), svg("path", { class: "flag", d: `M${ROAD.to} ${ROAD.y - 66}h76v32h-76Z` }), text(ROAD.to, ROAD.y + 40, "2000 m = 2 km"));
    this.asked = svg("g", {}, left(92, "", words.thinks), this.thought, this.mine, this.road, text(BIG.x, 70, words.wheel), large.node, across.node, text(BIG.x, 316, words.taken, { class: "taken" }));

    this.node = svg("svg", { class: "drive-picture", viewBox: "0 0 800 700", role: "group" }, svg("path", { class: "floor", d: `M-900 ${FLOOR}H1700` }),
      svg("path", { class: "marks", d: MARKS.map((n) => `M${X + n * METRE} ${FLOOR + 4}v16`).join("") }), MARKS.map((n) => text(X + n * METRE, FLOOR + 50, `${n} m`, { class: "metre-words" })), this.taught, this.asked, this.way.node, this.rider);
  }

  open(key) {
    this.key = key;
    this.time = 0;
    this.written = null;
    this.taught.style.display = key === "practice-3" ? "none" : "";
    this.asked.style.display = key === "practice-3" ? "" : "none";
  }

  update(seconds) {
    const { key, state } = this;
    const { far, time: takes } = key === "learn-9" ? state : key === "learn-10" ? ASKED : { far: WHEEL.rolled, time: 4 };
    if (far !== this.far || takes !== this.takes) Object.assign(this, { far, takes, time: 0 });
    const drives = key !== "learn-10" || state.pick === 0; // it waits until the right sum is found
    this.time = drives ? (this.time + seconds) % (takes + WAIT) : 0;
    const now = Math.min(this.time, takes);
    const gone = (far * now) / takes;
    this.rider.setAttribute("transform", `translate(${(X + gone * METRE - NOSE).toFixed(1)} ${FLOOR})`);
    this.robot.turn((gone * METRE) / (ROBOT_WHEEL * SIZE));
    this.way.node.style.opacity = key === "practice-3" && state.solved ? 0 : 1; // the road takes its place
    this.way.set(X, X + gone * METRE, FLOOR + 124, gone < 0.35 ? "" : `${plain(Math.round(gone * 10) / 10)} m`);
    if (key === "practice-3") return this.think();
    this.steps.setAttribute("d", Array.from({ length: Math.floor(now + 0.001) }, (_, n) => `M${X + ((n + 1) * far * METRE) / takes} ${FLOOR - 2}v-24`).join("")); // where it was after each second
    this.clock.show(now);
    return key === "learn-9" ? this.teach(far, takes) : this.ask();
  }

  teach(far, takes) {
    const { state, words } = this;
    this.write(state.times ? [`${far * takes} m × s`] : [`${speed(far, takes)} m/s`]);
    say(this.meaning, state.times ? words.nothing : words.each.replace("{n}", speed(far, takes)));
  }

  /** Which sum gives a distance? The units say it. */
  ask() {
    const { state: { pick }, words } = this;
    this.write(pick === null ? ["? m"] : SUMS[pick]);
    say(this.meaning, pick === null ? words.asked : pick === 0 ? words.fits : words.not);
  }

  /** The large words at the top. Where they come in pieces, every second one is struck out. */
  write(pieces) {
    const all = pieces.join("");
    if (all === this.written) return;
    this.written = all;
    this.result.replaceChildren(...pieces.map((one, n) => svg("tspan", { class: n % 2 ? "undone" : "" }, one)));
  }

  think() {
    const { state: { typed, solved }, words } = this;
    say(this.thought, solved ? `${believed(WHEEL)} m` : "? m");
    say(this.mine, typed === null || solved ? "" : `${words.yours}: ${plain(typed)} m`);
    this.road.style.opacity = solved ? 1 : 0;
  }
}
