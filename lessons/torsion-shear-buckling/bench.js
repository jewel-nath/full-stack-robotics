// Build: spaghetti on a kitchen scale folds at a push that one can foretell, and a tube of paper loses its stiffness with its tape.

import { bar, bent } from "../drawing/bar.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { kitchenScale, ruler } from "../drawing/parts.js";

const [X, PLATE, CM] = [330, 560, 16]; // units
const coin = () => svg("rect", { class: "coin", x: -34, y: -10, width: 68, height: 12, rx: 4 });
const putty = () => svg("path", { class: "putty", d: "M-26 0Q-24 -20 0 -20Q24 -20 26 0Z" });

export class Bench {
  now = { time: 0, long: 25, aside: 0, turn: 0 };

  constructor(words, state) {
    const { names, kit } = words;
    Object.assign(this, { state, names });
    this.kit = this.things(kit);
    this.stick = bar({ high: 9, kind: "wood" });
    this.scale = kitchenScale();
    this.coin = coin();
    this.press = svg("path", { class: "press", d: "M0 -92V-22M-14 -40L0 -18L14 -40" });
    this.rings = svg("path", { class: "ring-hold" });
    this.says = text(0, 0, "", { class: "sum-word on-stage", "text-anchor": "start" });
    this.pasta = svg("g", {}, svg("path", { class: "floor-line", d: `M90 ${PLATE + 86}H640` }), svg("g", { transform: `translate(${X} ${PLATE})` }, this.scale.node), svg("g", { transform: `translate(${X} ${PLATE})` }, putty()), this.stick.node, this.coin, this.press, this.rings, this.says);
    this.tube = svg("g", {}, ...["bar-body plastic", "twist-line", "tape", "shaft-end"].map((kind) => svg(kind === "shaft-end" ? "ellipse" : "path", { class: kind })), text(400, 560, "", { class: "beside-word" }));
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.kit, this.pasta, this.tube);
  }

  things(names) {
    const scale = kitchenScale();
    scale.show("32 g");
    const drawings = {
      pasta: svg("g", {}, [-24, -8, 8, 24].map((y, n) => svg("rect", { class: "noodle", x: -120 + n * 5, y: y + 20, width: 236, height: 7, rx: 3 }))),
      scale: svg("g", { transform: "translate(0 -10)" }, scale.node),
      paper: svg("g", {}, svg("path", { class: "bar-body plastic", d: "M-60 60V-70H60V60Z" }), svg("circle", { class: "tape-roll", cx: 74, cy: 36, r: 34 }), svg("circle", { class: "tape-hole", cx: 74, cy: 36, r: 18 })),
      rule: svg("g", {}, svg("g", { transform: "translate(-110 44)" }, ruler(22, 10)), svg("g", { transform: "translate(-40 -20)" }, putty()), svg("g", { transform: "translate(50 -22)" }, coin())),
    };
    return svg("g", {}, Object.entries(names).map(([name, [what, job]], n) => svg("g", { transform: `translate(${n % 2 ? 590 : 210} ${n < 2 ? 160 : 480})` }, drawings[name], text(0, 118, what, { class: "kit-name" }), text(0, 152, job, { class: "kit-job" }))));
  }

  open(index) {
    this.index = index;
    this.now = { ...this.now, time: 0 };
    this.kit.style.display = index ? "none" : "";
    this.pasta.style.display = [1, 2, 3].includes(index) ? "" : "none";
    this.tube.style.display = index === 4 ? "" : "none";
  }

  update(seconds) {
    const { now, index, state } = this;
    if (!index) return;
    now.time += seconds;
    if (index === 4) return this.twists(seconds);
    const first = Number(state.first);
    const half = index === 2;
    const middle = index === 3 && state.ticks >= 1;
    now.long = follow(now.long, half ? 12.5 : 25, seconds * 7);
    const presses = index === 1 ? state.ticks >= 3 : index === 2 ? state.told : state.ticks >= 2;
    const most = first * (half || middle ? 4 : 1);
    const share = presses ? Math.min(1, (now.time % 5) / 1.2) : 0;
    const goal = share >= 1 ? (half ? 26 : middle ? 24 : 46) : 0;
    now.aside = follow(now.aside, goal, seconds * 9);
    const long = now.long * CM;
    const tilt = (now.aside * Math.PI) / long;
    const flat = bent(long, (s) => tilt * Math.cos((middle ? 2 : 1) * Math.PI * s), { turn: Math.PI / 2 });
    const [ex, ey] = flat.at(-1);
    const points = flat.map(([x, y]) => [x + X - ex, y + PLATE - 12 - ey]);
    this.stick.set(points);
    const top = points[0][1];
    this.coin.setAttribute("transform", `translate(${X} ${top})`);
    this.press.setAttribute("transform", `translate(${X} ${top})`);
    this.press.style.opacity = presses ? 1 : 0;
    this.rings.setAttribute("d", middle ? `M${X - 120} ${PLATE - 12 - long / 2 - 9}H${X + 120}M${X - 120} ${PLATE - 12 - long / 2 + 9}H${X + 120}` : "");
    this.scale.show(presses ? `${Math.round(most * share)} g` : "0 g");
    put(this.says, X + 120, top + long / 2 + (middle ? 60 : 0), `${half ? "12.5" : "25"} cm`, "start");
  }

  /** A tube of paper whose far end is turned: with its tape on it hardly gives, without it, it does. */
  twists(seconds) {
    const { now, state, names } = this;
    const [body, lines, tape, end, says] = this.tube.children;
    const open = state.ticks >= 3;
    const tries = state.ticks >= 2;
    now.turn = follow(now.turn, tries ? (open ? 1.3 : 0.04) * (0.6 + 0.4 * Math.sin(now.time * 2)) : 0, seconds * 6);
    const [x0, x1, y, r] = [150, 610, 300, 74];
    body.setAttribute("d", `M${x0} ${y - r}H${x1}V${y + r}H${x0}Z`);
    for (const [name, value] of Object.entries({ cx: x1, cy: y, rx: 24, ry: r })) end.setAttribute(name, value);
    const run = (from) => `M${Array.from({ length: 31 }, (_, n) => `${(x0 + ((x1 - x0) * n) / 30).toFixed(1)} ${(y - r * Math.sin(Math.max(-1.55, Math.min(1.55, from + (now.turn * n) / 30)))).toFixed(1)}`).join("L")}`;
    lines.setAttribute("d", [-1.1, -0.7, 0.4, 0.8].map(run).join(""));
    tape.setAttribute("d", run(-0.15));
    tape.setAttribute("class", open ? "slot" : "tape");
    put(says, 400, 480, open ? names.untaped : names.taped);
  }
}
