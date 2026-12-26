// The two probes of a meter with their leads. They glide to where they are aimed, and only where they have arrived do they touch anything.

import { follow, svg } from "../drawing/draw.js";
import { cable, probe } from "../drawing/parts.js";

const FAST = 9; // how much of its way a probe takes in a second, as a share: it slows down as it comes near
const NEAR = 0.7; // units

export class Hands {
  node = svg("g", { class: "hands" });

  /** `hole(colour)` is where a lead leaves the meter, and `route(from, tail, lean)` gives the curves of its way to the pen, as `cable` in parts.js takes them. */
  constructor({ size, hole, route }) {
    Object.assign(this, { size, hole, route });
    this.all = Object.fromEntries(["black", "red"].map((colour) => {
      const [pen, lead, end] = [probe(colour), svg("path", { class: `lead ${colour}` }), svg("circle", { class: `lead-end ${colour}`, r: 10 * (size > 0.85 ? 1.6 : 1) })];
      this.node.append(lead, end, pen.node);
      return [colour, { colour, pen, lead, end, goal: null, now: null }];
    }));
  }

  /** Aims a probe: its tip at (x, y), leaning so many degrees. `at once` puts it there. */
  aim(colour, [x, y, lean = 0], atOnce = false) {
    const hand = this.all[colour];
    hand.goal = [x, y, lean];
    if (atOnce) hand.now = null;
  }

  /** Lets them go on. Returns whether both have arrived. */
  update(seconds) {
    let still = true;
    for (const hand of Object.values(this.all)) {
      const goal = [...hand.goal, ...this.hole(hand.colour)];
      const before = hand.now;
      hand.now = before ? before.map((one, n) => follow(one, goal[n], seconds * FAST)) : goal;
      if (hand.now.some((one, n) => Math.abs(one - goal[n]) > NEAR)) still = false;
      else hand.now = goal;
      if (!before || before.some((one, n) => one !== hand.now[n])) this.draw(hand);
    }
    return still;
  }

  draw(hand) {
    const { now: [x, y, lean, fromX, fromY], pen, lead, end } = hand;
    const long = pen.tail[1] * this.size;
    const angle = (lean * Math.PI) / 180;
    const tail = [x - long * Math.sin(angle), y + long * Math.cos(angle)];
    const { d, forth, back } = cable([fromX, fromY], ...this.route([fromX, fromY], tail, lean));
    pen.node.setAttribute("transform", `translate(${x} ${y}) rotate(${lean}) scale(${this.size})`);
    lead.setAttribute("d", d);
    end.setAttribute("cx", fromX);
    end.setAttribute("cy", fromY);
    Object.assign(hand, { tip: [x, y], tail, from: [fromX, fromY], forth, back });
  }
}
