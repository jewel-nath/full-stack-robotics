// Build: three equal rubber bands on a sheet of paper, from a dot to three pins. They hold a paper clip between them.

import { follow, put, svg, text } from "../drawing/draw.js";
import { ruler } from "../drawing/parts.js";
import { BANDS, along, rests, up } from "./force.js";

const [X, Y] = [400, 400]; // the dot
const CM = 24; // units
const place = (angle, far = BANDS.pin) => [X + along(far, angle) * CM, Y - up(far, angle) * CM];
const at = ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/** A slack ring of rubber, stretched between two places. */
const loop = ([ax, ay], [bx, by]) => {
  const long = Math.hypot(bx - ax, by - ay) || 1;
  const [nx, ny] = [(-(by - ay) / long) * 7, ((bx - ax) / long) * 7];
  return `M${ax + nx} ${ay + ny}L${bx + nx} ${by + ny}A7 7 0 0 0 ${bx - nx} ${by - ny}L${ax - nx} ${ay - ny}A7 7 0 0 0 ${ax + nx} ${ay + ny}Z`;
};
const clipShape = "M-9 16V-14A9 9 0 0 1 9 -14V12A6 6 0 0 1 -3 12V-10";

export class Bands {
  constructor(words, state) {
    Object.assign(this, { words, state, clipAt: [0, 0] });
    this.kit = this.things(words.kit);
    this.lines = svg("path", { class: "pencil-light" });
    this.dot = svg("circle", { class: "pencil-spot", cx: X, cy: Y, r: 7 });
    this.pins = BANDS.even.map(() => svg("g", {}, svg("circle", { class: "pin-head", r: 11 }), svg("circle", { class: "pin-shine", cx: -3, cy: -3, r: 3 })));
    this.bands = BANDS.even.map(() => svg("path", { class: "rubber" }));
    this.clip = svg("g", {}, svg("path", { class: "clip-edge", d: clipShape }), svg("path", { class: "clip-wire", d: clipShape }));
    this.wedge = svg("path", { class: "paper-fold" });
    this.ruler = svg("g", {}, ruler(12, CM));
    this.arcs = svg("path", { class: "sector-line" });
    this.names = [0, 1, 2].map(() => text(0, 0, "", { class: "angle-word" }));
    this.table = svg("g", {}, svg("rect", { class: "card-board", x: 34, y: 84, width: 732, height: 556, rx: 8 }), svg("rect", { class: "paper-white", x: X - 14.85 * CM, y: Y - 12 * CM, width: 29.7 * CM, height: 21 * CM }), this.lines, this.arcs, this.names, this.wedge, this.ruler, this.dot, this.bands, this.pins, this.clip);
    this.node = svg("svg", { class: "bands-picture", viewBox: "0 0 800 700", role: "group" }, this.kit, this.table);
  }

  things(names) {
    const drawings = {
      bands: svg("g", {}, [-46, 0, 46].map((x) => svg("ellipse", { class: "rubber", cx: x, cy: 0, rx: 17, ry: 46 }))), clip: svg("g", { transform: "scale(2.4)" }, svg("path", { class: "clip-edge", d: clipShape }), svg("path", { class: "clip-wire", d: clipShape })),
      pins: svg("g", {}, [-34, 0, 34].map((x) => [svg("path", { class: "pin-needle", d: `M${x} 0V44` }), svg("circle", { class: "pin-head", cx: x, cy: -6, r: 13 })])), box: svg("g", {}, svg("rect", { class: "card-board", x: -84, y: -56, width: 168, height: 104, rx: 5 }), svg("rect", { class: "paper-white", x: -66, y: -44, width: 132, height: 82 })),
      ruler: svg("g", { transform: "translate(-104 10)" }, ruler(23, 9)), fold: svg("path", { class: "paper-fold", d: "M-60 46H50L-5 -49Z" }),
    };
    return svg("g", {}, Object.entries(names).map(([name, [what, job]], n) => svg("g", { transform: `translate(${n % 2 ? 580 : 210} ${106 + Math.floor(n / 2) * 222})` }, drawings[name], text(0, 90, what, { class: "kit-name" }), text(0, 122, job, { class: "kit-job" }))));
  }

  open(index) {
    this.index = index;
    this.kit.style.display = index ? "none" : "";
    this.table.style.display = index ? "" : "none";
    this.clipAt = index === 3 && this.moved ? this.goal : [0, 0];
  }

  get moved() {
    return this.page?.has(1) ?? false;
  }
  get goal() {
    return this.index === 3 && this.page?.has(1) ? rests(BANDS.turned) : [0, 0];
  }

  update(ticks, seconds) {
    const { index } = this;
    this.page = ticks;
    if (!index) return;
    const has = (n) => ticks.has(n);
    const [draws, hooks, moves] = [index === 1, index === 2, index === 3];
    const lines = draws ? [has(0) ? 1 : 0, has(2) ? 3 : has(1) ? 2 : 0].reduce((a, b) => Math.max(a, b)) : 3;
    const pinned = !draws || has(3);
    const banded = moves || (hooks && has(1));
    const directions = moves && has(0) ? BANDS.turned : BANDS.even;
    this.lines.setAttribute("d", BANDS.even.slice(0, lines).map((angle) => `M${X} ${Y}L${at(place(angle, 10.2))}`).join("") + (moves ? BANDS.turned.slice(1).map((angle) => `M${X} ${Y}L${at(place(angle, 10.2))}`).join("") : ""));
    this.dot.style.opacity = draws && !has(0) ? 0 : 1;
    this.wedge.setAttribute("d", draws && has(0) && !has(1) ? `M${X} ${Y}L${at(place(90, 7))}L${at(place(150, 7))}ZM${X} ${Y}L${at(place(150, 7))}L${at(place(210, 7))}Z` : "");
    this.ruler.style.opacity = draws && has(2) && !has(3) ? 1 : 0;
    this.ruler.setAttribute("transform", `translate(${X} ${Y}) rotate(30)`);
    const wide = lines === 3;
    this.arcs.setAttribute("d", wide && !banded ? `M${at(place(90, 2.6))}A${2.6 * CM} ${2.6 * CM} 0 0 0 ${at(place(210, 2.6))}A${2.6 * CM} ${2.6 * CM} 0 0 0 ${at(place(330, 2.6))}A${2.6 * CM} ${2.6 * CM} 0 0 0 ${at(place(90, 2.6))}` : "");
    [150, 270, 30].forEach((angle, n) => {
      const [x, y] = place(angle, 4.6);
      put(this.names[n], x, y + 10, wide && !banded ? "120°" : "");
    });
    this.pins.forEach((one, n) => {
      one.style.opacity = pinned ? 1 : 0;
      one.setAttribute("transform", `translate(${at(place(directions[n]))})`);
    });
    this.clipAt = this.clipAt.map((one, n) => follow(one, this.goal[n], seconds * 4));
    const middle = [X + this.clipAt[0] * CM, Y - this.clipAt[1] * CM];
    this.bands.forEach((one, n) => {
      one.style.opacity = banded || (hooks && has(0)) ? 1 : 0;
      one.setAttribute("d", loop(place(directions[n]), banded ? middle : place(directions[n], BANDS.pin - BANDS.rest)));
    });
    this.clip.style.opacity = banded ? 1 : 0;
    this.clip.setAttribute("transform", `translate(${middle.map((one) => one.toFixed(1)).join(" ")})`);
  }
}
