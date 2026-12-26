// The experiment on a table: a marble rolls down a channel, a matchbox stops it, and somebody listens whether the two knocks come together. What is
// ticked off in the text is done here too, and a ring shows where the next thing goes. In the end the film runs backwards, and a robot brakes beside it.

import { follow, put, say, svg, text } from "../drawing/draw.js";
import { ROBOT_WHEEL, robot } from "../drawing/robot.js";
import { EXAMPLE, LAST, RISE, rolled, rough } from "./proportion.js";

const [KIT, RAISE, FIRST, SECOND, FILM] = [0, 1, 2, 3, 4]; // the screens of the building
const TABLE = 350; // y
const CM = 5.2; // units
const START = 100; // x of the start line
const [LONG, ASIDE] = [122, 74]; // cm of the channel, and units that it lies further to the right while the books stand beside it
const END = 112; // cm from the start line to its end
const THICK = 12; // of the channel
const BALL = 11; // larger than life
const SIZE = 0.62; // of the robot
const FAR = 15; // cm: where the matchbox stands first
const rect = (name, x, y, width, height, rx = 0) => svg("rect", { class: name, x, y, width, height, rx });
const book = (name, wide, high) => svg("g", {}, rect(`book ${name}`, 0, 0, wide, high, 3), rect("pages", wide - 9, 3, 9, high - 6));

export class Slope {
  time = 0;
  raised = 0; // 0 to 1

  constructor(words, state, beat) {
    Object.assign(this, { words, state, beat });
    this.channel = svg("path", { class: "channel" });
    this.props = [book("one", 116, 20), book("two", 100, 19)];
    this.under = book("two", 74, 16);
    this.ball = svg("circle", { class: "marble", r: BALL });
    this.stop = svg("g", {}, rect("matchbox", 0, -50, 24, 50, 2), rect("striker", 15, -45, 5, 40)); // a book has no room in a channel for cables
    this.mark = svg("g", {}, svg("path", { class: "start-line", d: "M0 -34V6" }), text(0, -44, words.start, { class: "small-word" }));
    this.knock = text(0, 0, words.knock, { class: "knock" });
    this.next = svg("circle", { class: "next-spot", r: 26 });
    this.circles = Array.from({ length: LAST }, (_, n) => svg("g", { transform: `translate(${436 + n * 66} 86)` }, svg("circle", { class: "beat", r: 25 }), text(0, 11, String(n), { class: "beat-word" })));
    this.go = text(436, 142, words.go, { class: "small-word" });
    this.ways = [448, 548].map((y, n) => ({ y, box: rect("rolled", START, y, 0, 44), cuts: svg("path", { class: "rolled-cuts" }), said: text(0, 0, "", { class: "side-word" }), name: text(START - 14, y + 33, `${n + 1} s`, { class: "side-word", "text-anchor": "end" }) }));
    this.times = text(START, 632, "", { class: "side-word", "text-anchor": "start" });
    this.robot = robot();
    this.rider = svg("g", {}, this.robot.node);
    this.node = svg("svg", { class: "slope-picture", viewBox: "0 0 800 700", role: "group" }, svg("path", { class: "brake-line in-film", d: `M${START} ${TABLE + 24}V656` }), rect("table-top", -900, TABLE, 2600, 16), this.props, this.under, this.channel, this.mark, this.stop, this.ball, this.knock, this.next,
      svg("g", { class: "in-beat" }, this.circles, this.go), this.ways.flatMap(({ box, cuts, said, name }) => [box, cuts, said, name]), this.times, svg("g", { class: "in-film" }, svg("path", { class: "floor", d: "M-900 676H1700" }), this.rider), this.kit());
  }

  /** Everything that one needs, with its name and what it does. */
  kit() {
    const { kit, end } = this.words;
    const label = (x, y, [name, job], anchor = "middle") => [text(x, y, name, { class: "kit-name", "text-anchor": anchor }), text(x, y + 32, job, { class: "kit-job", "text-anchor": anchor })];
    const tape = svg("g", { transform: "translate(70 580)" }, rect("tape-case", 0, -58, 66, 58, 12), rect("tape-strip", 60, -16, 116, 14), svg("path", { class: "tape-marks", d: Array.from({ length: 11 }, (_, n) => `M${70 + n * 10} -16v${n % 5 ? 5 : 9}`).join("") }), svg("path", { class: "pencil", d: "M20 18H150L172 25L150 32H20Z" }));
    const page = svg("g", { transform: "translate(446 52)" }, rect("phone", 0, 0, 62, 108, 10), rect("phone-screen", 6, 10, 50, 88, 3), svg("circle", { class: "beat on", cx: 31, cy: 54, r: 16 }));
    const across = svg("g", { transform: "translate(96 118)" }, svg("path", { class: "channel", d: "M-40 -34V30H40V-34H32V22H-32V-34Z" }), svg("circle", { class: "marble", cy: -6, r: 26 }));
    return svg("g", { class: "in-kit" }, label(START + 156, 212, kit.marble), label(430, 212, kit.channel, "start"), across, text(152, 128, end, { class: "kit-job", "text-anchor": "start" }), label(60, 410, kit.books, "start"), label(590, 410, kit.matchbox), tape, label(270, 566, kit.tape, "start"), page, label(526, 104, kit.page, "start"));
  }

  open(index) {
    Object.assign(this, { step: index, time: 0 });
    this.node.dataset.step = index;
    this.raised = index === RAISE && !this.has(0) ? 0 : 1;
  }

  has(n) {
    return this.ticks?.has(n);
  }

  /** How the channel lies: where a place on it is, so many cm from the start line. */
  at(cm) {
    const x = START + cm * CM + (1 - this.raised) * ASIDE;
    return [x, TABLE - THICK - (this.raised * (END - cm) * CM * RISE) / 100];
  }

  /** How far the marble is after so many seconds. Two ways that were measured say how it began, also when it was pushed. */
  gone(seconds) {
    const { first, second } = this.state.mine;
    const one = first ?? EXAMPLE;
    if (!second || this.step < SECOND) return rolled(one, seconds);
    const push = 2 * one - second / 2; // cm a second at the start: none when the second way is four times the first
    return Math.max(0, push * seconds + (second / 2 - one) * seconds ** 2);
  }

  /** How many cm from the start line the matchbox stands, or null. */
  get place() {
    const { step, state: { mine: { first, second } } } = this;
    const one = first ?? EXAMPLE;
    if (step === KIT) return 92;
    if (step === FIRST) return this.has(0) ? (first ?? (this.has(2) ? EXAMPLE : FAR)) : null;
    if (step === SECOND) return second ?? (this.has(0) ? 4 * one : 2 * one);
    return null;
  }

  update(ticks, seconds) {
    this.ticks = ticks;
    const { step, state: { back }, beat } = this;
    this.time += seconds;
    this.raised = follow(this.raised, step === RAISE && !this.has(0) ? 0 : 1, seconds * 5);
    const heard = beat.time;
    const now = (heard ?? this.time) % LAST;
    const stop = this.place;
    const last = step === FILM ? this.gone(2) : (stop ?? END);
    let long = 0; // s until it is stopped
    while (this.gone(long) < last && long < LAST) long += 0.01;
    const t = step === KIT ? 0 : step === FILM && back ? Math.max(0, long - Math.max(0, now - 0.6)) : Math.min(long, now);
    const rolls = step === KIT || step === FILM || (step === RAISE ? this.has(2) : step === FIRST ? this.has(0) : true);
    const cm = step === KIT ? 30 : rolls ? Math.min(last, this.gone(t)) : 0;

    this.lay();
    const [x, y] = this.at(cm);
    this.ball.setAttribute("transform", `translate(${x - BALL} ${y - BALL})`);
    this.ball.style.opacity = step === RAISE && !this.has(2) ? 0 : 1;
    if (stop !== null) {
      const [bx, by] = this.at(stop);
      this.stop.setAttribute("transform", `translate(${bx} ${by}) rotate(3.4)`);
      put(this.knock, bx + 34, by - 66, this.words.knock, "start");
    }
    this.stop.style.opacity = stop === null ? 0 : 1;
    this.knock.style.opacity = stop !== null && step !== KIT && rolls && now >= long && now < long + 0.5 ? 1 : 0;
    this.circles.forEach((one, n) => one.classList.toggle("on", now >= n && now < n + 0.3));
    this.ring(stop);
    this.measured(stop);
    this.go.style.opacity = step === FILM ? 0 : 1; // nobody lets go of it in a film
    if (step === FILM) this.film(cm);
  }

  /** The channel, the books under it and the start line. */
  lay() {
    const { step, raised } = this;
    const [[left, high], [right, low]] = [this.at(END - LONG), this.at(END)];
    this.channel.setAttribute("d", `M${left} ${high}L${right} ${low}v${THICK}L${left} ${high + THICK}Z`);
    this.props.forEach((one, n) => one.setAttribute("transform", `translate(${8 + raised * 26 + n * 8} ${TABLE - 20 - n * 19})`));
    const [x, y] = this.at(END / 2);
    this.under.setAttribute("transform", `translate(${x - 37} ${y + THICK + 1})`);
    this.under.style.opacity = step === RAISE && !this.has(1) ? 0 : 1;
    const [sx, sy] = this.at(0);
    this.mark.setAttribute("transform", `translate(${sx} ${sy + THICK})`);
    this.mark.style.opacity = step === KIT || (step === RAISE && !this.has(2)) ? 0 : 1;
  }

  /** Where the next thing goes. */
  ring(stop) {
    const { step } = this;
    const places = { [RAISE]: [this.at(-6), this.at(END / 2), this.at(0)], [FIRST]: [this.at(FAR), this.at(0), this.at(stop ?? FAR), null], [SECOND]: [this.at(stop ?? 0), null] }[step] ?? [];
    const place = places[places.findIndex((_, n) => !this.has(n))];
    this.next.style.opacity = place ? 1 : 0;
    if (place) this.next.setAttribute("transform", `translate(${place[0]} ${place[1]})`);
  }

  /** What was measured, laid out below. The longer way is cut into pieces as long as the shorter. */
  measured(stop) {
    const { step, state: { mine: { first, second } }, ways } = this;
    const one = first ?? EXAMPLE;
    const longs = step === FILM ? [one, second ?? 4 * one] : step === SECOND ? [one, second ?? stop] : step === FIRST && this.has(3) ? [stop] : [];
    const known = [first !== null || step !== FIRST, second !== null || step === FILM];
    ways.forEach(({ y, box, cuts, said, name }, n) => {
      const cm = longs[n];
      for (const part of [box, cuts, said, name]) part.style.opacity = cm ? 1 : 0;
      if (!cm) return;
      const long = Math.min(cm, 125) * CM;
      box.setAttribute("width", long);
      box.classList.toggle("asked", !known[n]);
      const pieces = n && known[n] ? Array.from({ length: Math.floor(cm / one + 0.03) }, (_, k) => (k + 1) * one).filter((at) => at < cm - 1 && at < 125) : [];
      cuts.setAttribute("d", pieces.map((at) => `M${START + at * CM} ${y}v44`).join(""));
      put(said, START + long + 14, y + 33, known[n] ? `${rough(cm)} cm${n ? `, ${this.words.times.replace("{n}", rough(cm / one))}` : ""}` : "?", "start");
    });
    say(this.times, step === SECOND && second ? `${rough(second)} ÷ ${rough(one)} = ${rough(second / one)}` : "");
  }

  /** The robot that brakes as the marble does in the film that runs backwards: both noses are at the same place. */
  film(cm) {
    this.rider.style.opacity = this.state.back ? 1 : 0;
    this.rider.setAttribute("transform", `translate(${START + cm * CM + 92 * SIZE} 676) scale(${-SIZE} ${SIZE})`);
    this.robot.turn((cm * CM) / (ROBOT_WHEEL * SIZE));
  }
}
