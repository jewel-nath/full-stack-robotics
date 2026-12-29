// Build: three rulers under one bag of water, weighed and then made equally stiff in the mind, and two strips of card that droop differently.

import { bar, hanging } from "../drawing/bar.js";
import { follow, put, say, svg, text } from "../drawing/draw.js";
import { heavyBook, kitchenScale } from "../drawing/parts.js";
import { RULERS, evened, show } from "./material.js";
import { columns } from "./scenes.js";

const KINDS = Object.keys(RULERS);
const LOOKS = { steel: ["steel", 5], plastic: ["pla", 9], wood: ["wood", 11] }; // the colour of each ruler, and how thick it is drawn
const [EDGE, MM] = [190, 1.7]; // the edge of the table, and units for a mm
const PLACES = [190, 420, 650];
const DROOPS = { along: 18, across: 40 }; // mm, what two strips of card may do under a coin: assumed

const line = (kind, d = "") => svg("path", { class: kind, d });
const rect = (kind, x, y, width, height, rx = 0) => svg("rect", { class: kind, x, y, width, height, rx });
const bag = (size = 1) => svg("g", { transform: `scale(${size})` }, line("bag-string", "M0 0V34"), line("bag-water", "M-8 34Q-46 60 -42 100Q-38 128 0 128Q38 128 42 100Q46 60 8 34Z"), line("bag-tie", "M-10 34H10"));
const coin = () => svg("ellipse", { class: "coin", rx: 17, ry: 6 });

/** A strip that sticks out over the edge of a table at height y, with a book on its other end. `set` lays it down. */
function strip(y, kind, thick, hung) {
  const [link, level, says, name] = [bar({ high: thick, kind }), line("goal-line", `M${EDGE} ${y}H545`), text(0, 0, "", { class: "beside-word" }), text(0, 0, "", { class: "beside-word" })];
  const book = svg("g", { transform: `translate(108 ${y - thick})` }, heavyBook());
  let sunk = 0;
  return {
    node: svg("g", {}, level, rect("wood", 20, y, EDGE - 20, 22, 4), hung, link.node, book, says, name),
    set({ long, sag, loaded, words, tells }, passed) {
      sunk = follow(sunk, loaded ? sag : 0, passed * 5);
      const points = hanging(long, sunk, { x: EDGE, y: y - thick / 2 });
      link.set([[40, y - thick / 2], ...points]);
      const [x, end] = points.at(-1);
      hung.style.opacity = loaded ? 1 : 0;
      hung.setAttribute("transform", `translate(${(x - 10).toFixed(1)} ${end.toFixed(1)})`);
      put(name, EDGE + 16, y - thick - 16, words, "start");
      put(says, x + 26, Math.max(y, end) + 10, tells, "start");
    },
  };
}

export class Bench {
  constructor({ names, kit }, state) {
    Object.assign(this, { state, names });
    this.kit = this.things(kit);
    this.rulers = KINDS.map((kind, n) => strip([90, 330, 530][n], ...LOOKS[kind], svg("g", {}, bag(0.62))));
    this.now = columns(PLACES, 270, 150, 60);
    this.then = columns(PLACES, 590, 150, 60);
    this.cards = Object.keys(DROOPS).map((_, n) => strip([420, 560][n], "wood", 6, coin()));
    this.sheet = svg("g", {}, rect("card", 150, 60, 500, 250, 4), rect("card-cut", 190, 90, 300, 50), rect("card-cut", 560, 80, 50, 210), text(340, 124, names.first_strip, { class: "beside-word on-paper" }), text(540, 232, names.second_strip, { class: "chart-word", "text-anchor": "end" }));
    this.whose = text(400, 52, "", { class: "beside-word" });
    this.views = [
      this.kit,
      svg("g", {}, this.rulers.map((one) => one.node)),
      svg("g", {}, this.now.node, this.then.node, this.whose, text(400, 372, names.evened, { class: "beside-word" }), [306, 626].map((y) => KINDS.map((kind, n) => text(PLACES[n], y, names[`${kind}_ruler`], { class: "chart-word" })))),
      svg("g", {}, this.sheet, this.cards.map((one) => one.node)),
    ];
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.views);
  }

  things(names) {
    const drawings = {
      rulers: svg("g", {}, KINDS.map((kind, n) => rect(`face ${LOOKS[kind][0]}`, -120, -50 + n * 42, 240, 24, 3))), bag: svg("g", { transform: "translate(0 -76)" }, bag(1.2)),
      scale: svg("g", { transform: "translate(0 -46) scale(1.2)" }, kitchenScale().node), card: svg("g", {}, rect("card", -60, -76, 120, 150, 4), svg("g", { transform: "translate(100 56) scale(1.4)" }, coin())),
    };
    return svg("g", {}, Object.entries(names).map(([name, [what, job]], n) => svg("g", { transform: `translate(${n % 2 ? 590 : 210} ${n < 2 ? 160 : 480})` }, drawings[name], text(0, 118, what, { class: "kit-name" }), text(0, 152, job, { class: "kit-job" }))));
  }

  open(index) {
    this.index = index;
    this.views.forEach((view, n) => (view.style.display = n === index ? "" : "none"));
  }

  update(passed) {
    const { index, state, names } = this;
    if (index === 1) {
      KINDS.forEach((kind, n) => {
        const [sag, loaded] = [state[`${kind}Sag`], state.ticks > (n ? 3 : 2)];
        this.rulers[n].set({ long: 200 * MM, sag: sag * MM, loaded, words: names[`${kind}_ruler`], tells: loaded ? `${sag} mm` : "" }, passed);
      });
    } else if (index === 2) {
      const write = (value) => `${show(value, 0)} g`;
      const { tried, rulers } = state;
      say(this.whose, tried && rulers === RULERS ? names.guessed : names.weighed);
      this.now.set(KINDS.map((kind) => (tried ? rulers[kind].gram : state[`${kind}Gram`])), write, passed);
      this.then.set(KINDS.map((kind) => (tried ? evened(rulers[kind].gram, rulers[kind].sag, rulers.plastic.sag) : null)), write, passed);
    } else if (index === 3) {
      Object.values(DROOPS).forEach((sag, n) => {
        const away = state.ticks < 1;
        this.cards[n].node.style.opacity = away ? 0 : 1;
        this.cards[n].set({ long: 320, sag: state.tried ? sag * 2.6 : 0, loaded: state.ticks > 1, words: names[n ? "second_strip" : "first_strip"], tells: "" }, passed);
      });
    }
  }
}
