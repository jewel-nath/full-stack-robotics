// Build: spaghetti across a gap, a cup of salt at its middle. Ten pieces give a heap, five new ones test the factor that was made of it.

import { follow, put, svg, text } from "../drawing/draw.js";
import { kitchenScale } from "../drawing/parts.js";
import { PIECES } from "./safety.js";
import { stack } from "./scenes.js";

const [LEFT, RIGHT, TOP, FLOOR, CM] = [160, 360, 200, 640, 20]; // units: the two edges, 10 cm apart, how high the books are, and one cm
const [MIDDLE, REST] = [(LEFT + RIGHT) / 2, 2.5 * CM]; // the middle of the gap, and how much of the piece lies on the books
const [CUP, BOWL] = [330, FLOOR - 70];
const FALL = 2 * CM;
const ALL = PIECES.old + PIECES.fresh;

const line = (kind, d = "") => svg("path", { class: kind, d });
const cup = () => svg("g", {}, line("salt-cup", "M-44 0H44L34 92H-34Z"), svg("path", { class: "salt" }));
const pile = (x) => svg("g", {}, Array.from({ length: 8 }, (_, n) => svg("rect", { class: `book-cover ${n % 2 ? "other" : ""}`, x: x + (n % 3) * 2, y: TOP + n * 55, width: 126, height: 55, rx: 4 })));
const glasses = () => svg("g", {}, [-92, 14].map((x) => svg("rect", { class: "lens", x, y: -34, width: 78, height: 62, rx: 22 })), line("frame-line", "M-14 -14Q0 -26 14 -14M-92 -12L-112 -26M92 -12L112 -26"));

export class Bench {
  now = { time: 0, salt: 0 };

  constructor({ names, kit }, state) {
    Object.assign(this, { state, names });
    this.kit = this.things(kit);
    this.noodle = line("noodle");
    this.mark = line("middle-mark");
    this.thread = line("string");
    this.cup = cup();
    this.span = svg("g", {}, line("goal-line", `M${LEFT} 96V${TOP - 14}M${RIGHT} 96V${TOP - 14}`), text(MIDDLE, 84, "10 cm", { class: "beside-word" }));
    this.reads = text(MIDDLE, 40, "", { class: "sum-word on-stage" });
    this.blocks = stack({ x: 580, wide: 80, top: 440, foot: FLOOR, side: "right" });
    this.tapes = line("tape", `M${LEFT - REST} ${TOP - 3}v28M${RIGHT + REST} ${TOP - 3}v28`);
    this.rig = svg("g", {}, pile(LEFT - 130), pile(RIGHT), this.tapes, this.thread, this.cup, line("bowl", `M${MIDDLE - 84} ${BOWL}H${MIDDLE + 84}Q${MIDDLE + 70} ${FLOOR} ${MIDDLE + 40} ${FLOOR}H${MIDDLE - 40}Q${MIDDLE - 70} ${FLOOR} ${MIDDLE - 84} ${BOWL}Z`), line("floor-line", `M30 ${FLOOR}H506`), this.noodle, this.mark, this.span, this.reads, this.blocks.node);
    this.marks = ["weakest", "average"].map((name) => ({ name, stem: line("load-line"), says: text(0, 0, "", { class: "beside-word" }), grams: text(0, 0, "", { class: "sum-word on-stage" }) }));
    this.row = svg("g", {}, line("chart-axes", "M70 480H740M70 470v20"), text(70, 526, "0 g", { class: "chart-word" }), this.marks.map((one) => [one.stem, one.says, one.grams]));
    this.ring = svg("circle", { class: "weakest-ring", r: 30 });
    this.places = Array.from({ length: ALL }, (_, n) => (n < PIECES.old ? 70 + n * 42 : 540 + (n - PIECES.old) * 42));
    this.fifteen = svg("g", {}, this.places.map((x, n) => line(`noodle ${n < PIECES.old ? "" : "fresh"}`, `M${x} 240V500`)), text(259, 560, names.old, { class: "beside-word" }), text(624, 560, names.fresh, { class: "beside-word" }), this.ring, (this.weak = text(0, 0, "", { class: "beside-word" })));
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.kit, this.rig, this.row, this.fifteen);
  }

  things(names) {
    const scale = kitchenScale();
    scale.show("70 g");
    const drawings = {
      pasta: svg("g", {}, [-45, -15, 15, 45].map((y, n) => line("noodle", `M${-118 + n * 6} ${y + 10}h230`))),
      cup: svg("g", { transform: "translate(0 -30)" }, cup(), line("string", "M-44 0Q0 -110 44 0")),
      books: svg("g", {}, [0, 1, 2].map((n) => svg("rect", { class: `book-cover ${n % 2 ? "other" : ""}`, x: -100 + n * 5, y: 34 - n * 36, width: 180, height: 36, rx: 4 }))),
      scale: svg("g", {}, svg("g", { transform: "translate(0 -10)" }, scale.node), svg("g", { transform: "translate(0 -62) scale(0.9)" }, glasses())),
    };
    return svg("g", {}, Object.entries(names).map(([name, [what, job]], n) => svg("g", { transform: `translate(${n % 2 ? 590 : 210} ${n < 2 ? 160 : 480})` }, drawings[name], text(0, 118, what, { class: "kit-name" }), text(0, 152, job, { class: "kit-job" }))));
  }

  open(index) {
    this.index = index;
    this.now = { time: 0, salt: 0, tried: this.state.tried };
    for (const [node, on] of [[this.kit, index === 0], [this.rig, [1, 4, 5].includes(index)], [this.row, index === 2], [this.fifteen, index === 3], [this.blocks.node, index > 3], [this.span, index === 1]]) node.style.display = on ? "" : "none";
  }

  update(seconds) {
    const { now, index, state } = this;
    if (now.tried !== state.tried) Object.assign(now, { tried: state.tried, time: 0 });
    now.time += seconds;
    if (index === 2) this.line();
    else if (index === 3) this.lots();
    else if (index) this.hang(seconds);
  }

  /** The piece on the books with its cup: whole, or broken with the cup in the bowl. */
  hang(seconds) {
    const { now, index, names, state: { ticks, tried, first, half } } = this;
    const [lies, hangs, filled] = index === 1 ? [ticks > 1, ticks > 2, ticks > 3] : [true, true, true];
    const lifted = index === 5;
    const air = lifted && tried ? Math.max(0, 1 - (now.time / 0.5) ** 2) : 1; // 1 is as high as it was lifted, 0 where the thread gets tight
    const falls = index === 1 ? filled && now.salt > 0.93 : lifted && tried && air === 0;
    now.salt = follow(now.salt, filled ? 1 : 0, seconds * (index === 1 ? 1.5 : 9));
    now.gone = falls ? Math.min(1, (now.gone ?? 0) + seconds * 2.5) : 0;
    const sink = hangs && !falls ? (lifted ? 0 : 14 * (0.3 + 0.7 * now.salt)) : 0;
    const drop = now.gone ** 2;
    const [from, to, lean] = [LEFT - REST, RIGHT + REST, drop * 1.1]; // each half tips over the edge of its books
    const tipped = (edge, way) => `M${edge - way * REST * Math.cos(lean)} ${TOP - 4 - REST * Math.sin(lean)}L${edge + way * 5 * CM * Math.cos(lean)} ${TOP - 4 + 5 * CM * Math.sin(lean)}`;
    this.noodle.setAttribute("d", !lies ? "" : falls ? tipped(LEFT, 1) + tipped(RIGHT, -1) : `M${from} ${TOP - 4}H${LEFT}Q${MIDDLE} ${TOP - 4 + 2 * sink} ${RIGHT} ${TOP - 4}H${to}`);
    this.mark.setAttribute("d", lies && !falls ? `M${MIDDLE} ${TOP - 11 + sink}v14` : "");
    const y = falls ? CUP + drop * (BOWL - CUP - 40) : CUP + sink - (lifted ? FALL * air : 0);
    this.cup.style.opacity = this.thread.style.opacity = hangs ? 1 : 0;
    this.cup.setAttribute("transform", `translate(${MIDDLE} ${y.toFixed(1)})`);
    this.cup.lastChild.setAttribute("d", now.salt > 0.02 ? `M${-34 - 8 * now.salt} ${92 - 74 * now.salt}H${34 + 8 * now.salt}L32 90H-32Z` : "");
    const ring = falls ? y - 60 : TOP + sink; // slack threads bow to the side
    const bow = lifted && !falls ? 26 * air : 0;
    this.thread.setAttribute("d", `M${MIDDLE - 44} ${y}Q${MIDDLE - 30 - bow} ${(y + ring) / 2} ${MIDDLE} ${ring}Q${MIDDLE + 30 + bow} ${(y + ring) / 2} ${MIDDLE + 44} ${y}`);
    put(this.reads, MIDDLE, index === 1 ? 40 : 130, index === 1 ? (ticks > 4 ? `${first} g` : "") : `${half} g`);
    if (index > 3) this.blocks.set(0.5, [1, falls ? 4 : 1], names.average, { passed: seconds });
  }

  /** The two numbers of the heap on one line of grams. */
  line() {
    const { names, state } = this;
    const at = (grams) => 70 + (grams / (state.average * 1.25)) * 640;
    this.marks.forEach(({ name, stem, says, grams }, n) => {
      const [x, y] = [at(state[name]), 390 - n * 116];
      stem.setAttribute("d", `M${x} 480V${y + 14}`);
      put(says, x, y - 44, names[name]);
      put(grams, x, y, `${state[name]} g`);
    });
  }

  /** Which of the fifteen is the weakest? It may be any of them, so the ring goes from one to another. */
  lots() {
    const n = (Math.floor(this.now.time / 0.9) * 7) % ALL; // each comes once in fifteen
    this.ring.setAttribute("cx", this.places[n]);
    this.ring.setAttribute("cy", 240);
    put(this.weak, Math.min(620, Math.max(180, this.places[n])), 180, this.names.weak);
  }
}
