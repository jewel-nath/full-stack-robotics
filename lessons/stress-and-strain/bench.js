// Build: a strip of a plastic bag carries a bottle. It comes back from a small load, and from a certain one on it runs away.

import { put, svg, text } from "../drawing/draw.js";
import { kitchenScale, ruler } from "../drawing/parts.js";

const [X, TOP, CM] = [330, 70, 22]; // units
const flask = (size = 1) => {
  const water = svg("rect", { class: "flask-water", x: -36, width: 72 });
  return { node: svg("g", { transform: `scale(${size})` }, water, svg("path", { class: "flask-glass", d: "M-14 0V26Q-38 36 -38 60V166Q-38 176 -28 176H28Q38 176 38 166V60Q38 36 14 26V0Z" }), svg("rect", { class: "flask-cap", x: -17, y: -12, width: 34, height: 14, rx: 3 })), fill: (share) => { water.setAttribute("y", 174 - 120 * share); water.setAttribute("height", 120 * share); } };
};

export class Bench {
  now = { time: 0, long: 10 };

  constructor(words, state) {
    const { names, kit } = words;
    Object.assign(this, { state, names });
    this.kit = this.things(kit);
    this.film = svg("path", { class: "film" });
    this.string = svg("path", { class: "flask-string" });
    this.dots = [0, 1].map(() => svg("path", { class: "film-mark" }));
    this.flask = flask();
    this.rule = svg("g", { transform: `translate(${X + 110} ${TOP + 2 * CM}) rotate(90)` }, ruler(18, CM));
    this.says = [0, 1].map(() => text(0, 0, "", { class: "sum-word on-stage", "text-anchor": "start" }));
    this.scene = svg("g", {}, svg("rect", { class: "wood", x: X - 150, y: TOP - 30, width: 300, height: 30, rx: 4 }), this.rule, this.string, this.film, this.dots, this.flask.node, this.says);
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.kit, this.scene);
  }

  things(names) {
    const bottle = flask(0.95);
    bottle.fill(0.6);
    const scale = kitchenScale();
    scale.show("240 g");
    const drawings = {
      bag: svg("path", { class: "film", d: "M-62 70V-50H-44V-86H-22V-50Q0 -36 22 -50V-86H44V-50H62V70Z" }),
      rule: svg("g", {}, svg("g", { transform: "translate(-110 40)" }, ruler(22, 10)), svg("path", { class: "pen", d: "M-60 -20L50 -60L58 -46L-50 -8Z" })),
      bottle: svg("g", { transform: "translate(0 -92)" }, bottle.node), scale: svg("g", { transform: "translate(0 -10)" }, scale.node),
    };
    return svg("g", {}, Object.entries(names).map(([name, [what, job]], n) => svg("g", { transform: `translate(${n % 2 ? 590 : 210} ${n < 2 ? 160 : 480})` }, drawings[name], text(0, 118, what, { class: "kit-name" }), text(0, 152, job, { class: "kit-job" }))));
  }

  open(index) {
    this.index = index;
    this.now = { time: 0, long: 10 };
    this.kit.style.display = index ? "none" : "";
    this.scene.style.display = index ? "" : "none";
  }

  /** What hangs there, in g, and how far the marks are apart, in cm. */
  goal() {
    const { index, now, state } = this;
    if (index === 1) return { grams: state.ticks >= 4 ? 30 : 0, long: 10, hangs: state.ticks >= 4 };
    if (index === 2) return state.tried && now.time % 5 > 2.5 ? { grams: 0, long: 10, hangs: false } : { grams: 100, long: 10.5, hangs: true };
    if (index === 3) {
      const grams = Math.min(250, 50 + Math.floor((now.time % 9) / 1.2) * 50);
      return { grams, long: grams < 250 ? 10 + grams / 220 : 10 + Math.min(5.5, 1.1 + (now.time % 9 - 4.8) * 2.4), hangs: true };
    }
    if (index === 4) return { grams: state.grams, long: 11.1, hangs: true };
    return { grams: state.tried ? 500 : 250, long: 11.1, hangs: true, wide: state.tried ? 2 : 1 };
  }

  update(seconds) {
    const { now, index, names } = this;
    if (!index) return;
    now.time += seconds;
    const { grams, long, hangs, wide = 1 } = this.goal();
    now.long += (long - now.long) * Math.min(1, seconds * 8);
    const [a, b] = [TOP + 2 * CM, TOP + (2 + now.long) * CM];
    const foot = b + 2 * CM;
    const over = Math.max(0, now.long - 11.2);
    const half = wide * CM * 0.9;
    const thin = half * (1 - Math.min(0.45, over * 0.11)); // where it runs away it gets narrow
    this.film.setAttribute("d", `M${X - half} ${TOP}V${a + 30}Q${X - thin} ${(a + b) / 2 - 30} ${X - thin} ${(a + b) / 2}Q${X - thin} ${(a + b) / 2 + 30} ${X - half} ${b - 20}V${foot}H${X + half}V${b - 20}Q${X + thin} ${(a + b) / 2 + 30} ${X + thin} ${(a + b) / 2}Q${X + thin} ${(a + b) / 2 - 30} ${X + half} ${a + 30}V${TOP}Z`);
    this.dots.forEach((one, n) => one.setAttribute("d", `M${X - half} ${n ? b : a}H${X + half}`));
    this.string.setAttribute("d", hangs ? `M${X} ${foot - 8}V${foot + 34}` : "");
    this.flask.node.style.opacity = hangs ? 1 : 0;
    this.flask.node.setAttribute("transform", `translate(${X} ${foot + 40})`);
    this.flask.fill(Math.min(1, grams / 500));
    put(this.says[0], 540, 250, `${show(now.long)} cm`, "start");
    put(this.says[1], 540, foot + 150, hangs && index !== 1 ? `${grams} g` : "", "start");
  }
}
const show = (value) => value.toFixed(1);
