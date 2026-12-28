// A ring and a disc roll down two equal slopes at the same time.

import { put, svg, text } from "../drawing/draw.js";
import { clock } from "../drawing/lane.js";
import { RAMP, SHAPES, arrives, rolls } from "./inertia.js";

const R = 46;
const [FROM, LONG] = [100, 560]; // x where a slope begins, and its length in the picture
const TILT = (RAMP.slope * Math.PI) / 180;
const TOPS = [150, 420]; // y of the upper ends
const SLOW = 0.6;

/** Five yellow marks show how a wheel turns. */
const marks = (r) => Array.from({ length: 4 }, (_, n) => svg("circle", { class: "race-mark", cx: r * Math.cos((n * Math.PI) / 2), cy: r * Math.sin((n * Math.PI) / 2), r: 5 }));

export class Race {
  now = { time: 0 };

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    const ring = svg("g", {}, svg("circle", { class: "race-ring", r: R - 8 }), marks(R - 8));
    const disc = svg("g", {}, svg("circle", { class: "race-disc", r: R }), marks(R - 12));
    this.wheels = [ring, disc];
    this.places = this.wheels.map((one) => svg("g", {}, one));
    const slopes = TOPS.map((y) => svg("path", { class: "wood", d: `M${FROM - 60} ${y - 60 * Math.tan(TILT)}L${FROM + LONG + 60} ${y + (LONG + 60) * Math.tan(TILT)}V${y + (LONG + 60) * Math.tan(TILT) + 18}L${FROM - 60} ${y - 60 * Math.tan(TILT) + 18}Z` }));
    const ends = TOPS.map((y) => svg("path", { class: "end-line", d: `M${FROM + LONG + R} ${y + LONG * Math.tan(TILT) - 4}v-120` }));
    this.names = [words.names.ring, words.names.disc].map((one, n) => text(FROM - 40, TOPS[n] + 88, one, { class: "pull-name", "text-anchor": "start" }));
    this.won = text(FROM + LONG - 150, TOPS[1] + LONG * Math.tan(TILT) + 88, "", { class: "speed-words" });
    this.clock = clock({ x: 720, y: 70 });
    this.node = svg("svg", { class: "race-picture", viewBox: "0 0 800 700", role: "group" }, slopes, ends, this.places, this.names, this.won, this.clock.node);
  }

  open() {
    this.now.time = -0.4;
  }

  update(seconds) {
    const { now, state } = this;
    now.time = state.tried ? now.time + seconds * SLOW : -0.4;
    const last = arrives(SHAPES.ring);
    if (now.time > last + 0.9) now.time = -0.4;
    [SHAPES.ring, SHAPES.disc].forEach((share, n) => {
      const t = Math.max(0, Math.min(arrives(share), now.time));
      const way = ((rolls(share) * t * t) / 2 / RAMP.long) * LONG;
      const [x, y] = [FROM + way * Math.cos(TILT) + R * Math.sin(TILT), TOPS[n] + way * Math.sin(TILT) - R * Math.cos(TILT)];
      this.places[n].setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      this.wheels[n].setAttribute("transform", `rotate(${((way / R) * 180) / Math.PI})`);
    });
    this.clock.show(Math.max(0, Math.min(last, now.time)));
    put(this.won, FROM + LONG - 150, TOPS[1] + LONG * Math.tan(TILT) + 88, now.time > arrives(SHAPES.disc) ? this.words.first : "");
  }
}
