// The two kinds that one meets most: the round can with a + and a −, and the small ceramic one with neither. And the can put in the wrong way round.

import { ceramic, electrolytic } from "../drawing/capacitor.js";
import { follow, svg, text, tint } from "../drawing/draw.js";
import { waves } from "../drawing/heat.js";

const [CAN, SMALL, FOOT] = [250, 600, 470];

export class Kinds {
  now = { ill: 0, time: 0 };

  constructor(words, state) {
    const { names } = words;
    this.state = state;
    this.can = electrolytic({ wide: 150, high: 210, leg: 100, apart: 70, shorter: 34, printed: ["1000 µF", "16 V"] });
    this.wires = [svg("path", { class: "wire", d: `M${CAN} ${FOOT}V620H60` }), svg("path", { class: "wire", d: `M${CAN + 70} ${FOOT - 34}V620H440` })];
    this.signs = [text(CAN - 36, 588, ""), text(CAN + 106, 588, "")];
    this.steam = waves({ count: 5 });
    this.round = svg("g", {}, this.wires, svg("g", { transform: `translate(${CAN} ${FOOT})` }, this.can.node), svg("g", { class: "hot", transform: `translate(${CAN + 35} 130)` }, this.steam.node), this.signs,
      text(CAN - 26, 446, names.long, { "text-anchor": "end", class: "leg-word" }), text(CAN + 128, 330, names.stripe, { "text-anchor": "start", class: "leg-word" }));
    this.small = svg("g", {}, svg("g", { transform: `translate(${SMALL} 540) scale(1.5)` }, ceramic("104")), text(SMALL, 600, names.disc, { class: "leg-word" }), text(SMALL, 634, names.code, { class: "leg-word" }));
    this.node = svg("svg", { class: "kinds-picture", viewBox: "0 0 800 700", role: "group" }, this.round, this.small);
  }

  open(key) {
    this.key = key;
    this.now.ill = 0;
    this.round.style.opacity = 1;
    this.small.style.display = key === "practice-3" ? "none" : "";
  }

  update(seconds) {
    const { now, state, key } = this;
    const wrong = key === "practice-3" ? !state.told : state.kind === "wrong";
    now.ill = wrong ? follow(now.ill, 1, seconds * 0.9) : follow(now.ill, 0, seconds * 6);
    this.can.ill(now.ill);
    this.steam.move(now.ill * 5, seconds);
    this.wires.forEach((one, n) => (one.style.stroke = tint((n === 0) !== wrong ? 1 : 0)));
    this.signs.forEach((one, n) => (one.textContent = (n === 0) !== wrong ? "+" : "−"));
    if (key === "practice-3") return;
    this.round.style.opacity = state.kind === "small" ? 0.3 : 1;
    this.small.style.opacity = state.kind === "small" ? 1 : 0.3;
  }
}
