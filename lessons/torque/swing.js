// The door of the first screen, from above. Pushed at its handle and near its hinge it opens equally far, but the one push is eight times as hard,
// and the way of the hand eight times as short. The arrow is as long as the push is hard, and the dots are the way of the hand.

import { door } from "../drawing/door.js";
import { put, svg, text } from "../drawing/draw.js";
import { arrow, distance } from "../drawing/force.js";
import { pushing } from "../drawing/hand.js";
import { DOOR, harder } from "./torque.js";

const CM = 5.2; // units for one centimetre of the door
const [X, Y] = [236, 424]; // of its hinge
const OPEN = 42; // degrees that it is pushed open
const [PACE, SHUT] = [26, 170]; // degrees in a second: pushed open, and shut again before the next push
const PUSH = 24; // units of the arrow at the handle
const FACE = { handle: 36, hinge: 12 }; // units from the middle of the door to where each arrow begins: at the handle beyond it
const SPOTS = ["handle", "hinge"];

export class Swing {
  angle = 0;
  tried = new Set();

  constructor({ door: words }, state) {
    Object.assign(this, { words, state });
    this.door = door(DOOR.wide * CM, DOOR.handle * CM);
    this.hand = pushing();
    this.spots = SPOTS.map((name) => ({ name, r: DOOR[name] * CM, push: arrow("own"), way: svg("path", { class: "hand-way" }), said: text(0, 0, words.push[name], { class: "push-words" }) }));
    this.names = [text(X - 128, Y + 8, words.wall, { class: "on-wall" }), text(X, Y + 56, words.hinge), (this.handleName = text(X + DOOR.handle * CM, Y - 44, words.handle))];
    const measures = [[DOOR.hinge, 150], [DOOR.handle, 214]].map(([cm, down]) => {
      const one = distance();
      const beside = cm < 20; // too short for its words to stand over it
      one.set(X, X + cm * CM, Y + down, beside ? "" : `${cm} cm`);
      return [one.node, beside ? text(X + cm * CM + 16, Y + down + 9, `${cm} cm`, { class: "distance-words", "text-anchor": "start" }) : []];
    });
    const plumbs = svg("path", { class: "plumb", d: `M${X} ${Y + 72}V${Y + 206}M${X + DOOR.hinge * CM} ${Y + 20}V${Y + 142}M${X + DOOR.handle * CM} ${Y + 20}V${Y + 206}` });
    this.door.leaf.append(this.hand, ...this.spots.map((one) => one.push.node));
    this.node = svg("svg", { class: "swing-picture", viewBox: "0 0 800 700", role: "group" }, plumbs, measures, svg("g", { transform: `translate(${X} ${Y})` }, this.door.node), this.spots.map((one) => [one.way, one.said]), this.names);
  }

  open() {
    Object.assign(this, { angle: 0, at: null });
    this.tried.clear();
  }

  update(seconds) {
    const { state: { push }, tried } = this;
    if (push !== this.at) {
      this.angle -= SHUT * seconds; // it falls shut, and the hand goes to the other place
      if (this.angle <= 0) Object.assign(this, { angle: 0, at: push });
    } else if (push) {
      this.angle = Math.min(OPEN, this.angle + PACE * seconds);
      if (this.angle === OPEN) tried.add(push);
    }
    const { angle, at } = this;
    const turn = (angle * Math.PI) / 180;
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    const place = (along, beyond) => [X + along * cos - beyond * sin, Y - along * sin - beyond * cos]; // on the door, and before it

    this.door.open(angle);
    this.hand.setAttribute("transform", `translate(${DOOR[at ?? "handle"] * CM} 10)`);
    this.handleName.classList.toggle("away", at !== null || tried.size > 0);
    for (const { name, r, push: tip, way, said } of this.spots) {
      const mine = name === at;
      const shown = mine ? Math.min(1, angle / 5) : Number(tried.has(name));
      const long = PUSH * harder(DOOR[name]) * shown;
      tip.set(r, -FACE[name], 0, -long);
      const gone = mine ? turn : tried.has(name) ? (OPEN * Math.PI) / 180 : 0;
      way.setAttribute("d", gone > 0.02 ? `M${X + r} ${Y}A${r} ${r} 0 0 0 ${X + r * Math.cos(gone)} ${Y - r * Math.sin(gone)}` : "");
      const [x, y] = place(r, FACE[name] + long + 24);
      if (name === "handle") put(said, x, y, this.words.push[name], "end");
      else put(said, Math.max(24, x - 98), y, this.words.push[name], "start"); // on a phone its words are wide, and stay in the picture
      for (const node of [tip.node, way, said]) node.classList.toggle("faint", !mine);
      said.classList.toggle("away", shown < 1);
    }
  }
}
