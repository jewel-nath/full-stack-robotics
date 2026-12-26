// A wheel that rolls along the floor and lays its rim down as it goes, 20 cm for each turn. And the same as a sum in three lines, as at school.

import { put, say, svg, text } from "../drawing/draw.js";
import { distance } from "../drawing/force.js";
import { wheel } from "../drawing/robot.js";
import { TURN } from "./proportion.js";

/** "1 turn" or "2 turns". */
const said = (words, n) => words.turns[n === 1 ? 0 : 1].replace("{n}", n);
const picture = (name, ...inside) => svg("svg", { class: name, viewBox: "0 0 800 700", role: "group" }, inside);

export class Rolling {
  static AT = { x: 58, y: 380, turn: 228, high: 46 }; // where it starts, the floor, and units for one turn
  static PACE = 0.9; // turns a second
  now = 0; // turns

  constructor(words, state) {
    Object.assign(this, { words, state });
    const { x, y, turn, high } = Rolling.AT;
    this.radius = turn / (2 * Math.PI); // so that its rim is as long as what it lays down
    this.wheel = wheel(this.radius);
    this.rim = svg("rect", { class: "driven", x, y: y + 2, height: high });
    this.cuts = svg("path", { class: "driven-cuts" });
    this.pieces = [0, 1, 2].map((n) => text(x + (n + 0.5) * turn, y + 35, "", { class: "square-words" }));
    this.turns = text(400, 190, "", { class: "count-words" });
    [this.whole, this.long] = [distance(), text(0, 0, "", { class: "count-words" })];
    this.node = picture("rolling-picture", this.rim, this.cuts, svg("path", { class: "floor", d: `M-900 ${y}H1700` }), this.wheel.node, this.pieces, this.turns, this.whole.node, this.long);
  }

  open() {
    this.now = 0;
  }

  update(seconds) {
    const { state: { turned }, words, radius } = this;
    const { x, y, turn, high } = Rolling.AT;
    const left = turned - this.now;
    this.now += Math.sign(left) * Math.min(Math.abs(left), seconds * Rolling.PACE);
    const nose = x + this.now * turn;
    this.wheel.turn(this.now * 2 * Math.PI + Math.PI); // its white mark begins at the floor, and is there again after each turn
    this.wheel.node.setAttribute("transform", `translate(${nose.toFixed(1)} ${y - radius})`);
    this.rim.setAttribute("width", Math.max(0.01, this.now * turn).toFixed(1));
    const whole = Math.floor(this.now + 0.001);
    this.cuts.setAttribute("d", Array.from({ length: whole }, (_, n) => `M${x + (n + 1) * turn} ${y + 2}v${high}`).join(""));
    this.pieces.forEach((one, n) => say(one, n < whole ? `${TURN} cm` : ""));
    say(this.turns, said(words, whole));
    this.whole.set(x, nose, y + 88, "");
    put(this.long, (x + nose) / 2, y + 148, whole ? `${whole * TURN} cm` : "");
  }
}

/** What was measured, what one turn gives, and what as many give as the slider says. */
export class Rows {
  static AT = { x: 52, piece: 87, high: 42 };
  static MEASURED = 5; // turns

  constructor(words, state) {
    Object.assign(this, { words, state });
    this.rows = [130, 340, 550].map((y) => this.row(y));
    this.node = picture("rows-picture", this.rows.map((one) => one.node));
  }

  /** So many turns, each a small wheel over its piece of the way, with words above. */
  row(y) {
    const { x, piece, high } = Rows.AT;
    const turns = Array.from({ length: 8 }, (_, n) => {
      const one = wheel(25).node;
      one.setAttribute("transform", `translate(${x + (n + 0.5) * piece} -27)`);
      return svg("g", {}, svg("rect", { class: "driven", x: x + n * piece, y: 2, width: piece, height: high }), one);
    });
    const [name, sum] = [text(x, -72, "", { class: "side-word", "text-anchor": "start" }), text(x + 170, -72, "", { class: "side-word", "text-anchor": "start" })];
    return {
      node: svg("g", { transform: `translate(0 ${y})` }, turns, name, sum),
      set(count, said, result) {
        turns.forEach((one, n) => (one.style.opacity = n < count ? 1 : 0));
        say(name, said);
        say(sum, result);
      },
    };
  }

  open() {}

  update() {
    const { rows, words, state: { one, turns } } = this;
    const { MEASURED } = Rows;
    rows[0].set(MEASURED, said(words, MEASURED), `${MEASURED * TURN} cm`);
    rows[1].set(1, said(words, 1), `${MEASURED * TURN} ÷ ${MEASURED} = ${TURN} cm`);
    rows[2].set(turns, said(words, turns), `${turns} × ${TURN} = ${turns * TURN} cm`);
    for (const row of rows.slice(1)) row.node.style.opacity = one ? 1 : 0;
  }
}
