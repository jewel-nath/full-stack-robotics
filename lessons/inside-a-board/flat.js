// The layers of the motor switch one by one, flat, for as long as the 3D picture is not there, and where a browser cannot show it.

import { board, layer } from "../drawing/board.js";
import { svg } from "../drawing/draw.js";
import { DESIGN } from "../drawing/motor-switch.js";

const WHICH = { silk: "print", mask: "mask", copper: "copper", core: "core" };

export class Flat {
  node = svg("svg", { class: "flat-layers", viewBox: "0 0 800 700", role: "group" });
  made = {};

  /** The name of a layer as in layers.js, or "parts" for the whole board. */
  show(name) {
    if (name === this.name) return;
    this.name = name;
    const [what, below] = name.split("_");
    this.made[name] ??= svg("g", { transform: "translate(40 80)" }, name === "parts" ? board(DESIGN, { mm: 18, parts: true }).node : svg("g", { transform: "scale(18)" }, what === "silk" ? layer(DESIGN, "mask", below ? "bottom" : "top") : [], layer(DESIGN, WHICH[what], below ? "bottom" : "top")));
    this.node.replaceChildren(this.made[name]);
  }
}
