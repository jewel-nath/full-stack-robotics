// Beads in a whole network of wires. Each of them goes on where it was, and in every wire it runs as fast as the current there asks for. At a junction the
// next one takes the way that has waited longest for its share. So none gets lost and none is added, also while the currents change.

import { svg } from "./draw.js";
import { Way } from "./fork.js";

const SPACE = 36; // units between two beads, as in Flow
const APART = 1.6; // how fast beads that came unevenly spread out again: charge pushes charge away

/** The beads without the picture: `all` holds for each of them its wire and how far along it is. */
export class Traffic {
  all = new Set();

  /**
   * `wires` is { name: { from, to, way } }: the places that a wire joins, by any names, and its corners between them. `beads` says how many a second make 1 A.
   * Where wires begin and none leads to, beads come out, and where wires end and none leads away, they go in: a battery that is drawn as a box, for example.
   */
  constructor(wires, beads) {
    this.beads = beads;
    this.wires = Object.entries(wires).map(([name, { from, to, way }]) => ({ name, from, to, way: new Way(way), amps: 0, due: 0 }));
    for (const wire of this.wires) {
      const many = Math.max(1, Math.round(wire.way.long / SPACE));
      for (let n = 0; n < many; n++) this.all.add({ wire, at: ((n + 0.5) * wire.way.long) / many });
    }
  }

  /** What flows in the wires, in A: more than 0 from `from` to `to`, less the other way. A wire that is not named keeps its current. */
  set(amps) {
    for (const wire of this.wires) wire.amps = amps[wire.name] ?? wire.amps;
  }

  /** Gives a wire other corners between its two places, for somebody has pulled it aside. Each of its beads stays at the same share of its length. */
  bend(name, corners) {
    const wire = this.wires.find((one) => one.name === name);
    const way = new Way(corners);
    for (const bead of this.all) if (bead.wire === wire) bead.at *= way.long / wire.way.long;
    wire.way = way;
  }

  /** The wires that lead away from a place now. */
  away(place) {
    return this.wires.filter(({ from, to, amps }) => (amps > 0 && from === place) || (amps < 0 && to === place));
  }

  move(seconds) {
    const fastest = Math.max(...this.wires.map(({ amps }) => Math.abs(amps))) * this.beads * SPACE;
    const steps = Math.max(1, Math.ceil((fastest * seconds) / (SPACE / 3)));
    for (let n = 0; n < steps; n++) this.step(seconds / steps);
  }

  step(seconds) {
    const speed = ({ amps }) => amps * this.beads * SPACE; // units a second
    const come = [];
    for (const bead of this.all) {
      const { wire } = bead;
      bead.at += speed(wire) * seconds;
      const over = Math.max(bead.at - wire.way.long, -bead.at);
      if (over > 0) come.push({ bead, place: bead.at < 0 ? wire.from : wire.to, late: over / Math.abs(speed(wire) || 1) });
    }
    for (const { bead, place, late } of come.sort((a, b) => b.late - a.late)) {
      const ways = this.away(place);
      if (!ways.length) {
        this.all.delete(bead);
        continue;
      }
      const total = ways.reduce((sum, { amps }) => sum + Math.abs(amps), 0);
      for (const one of ways) one.due += Math.abs(one.amps) / total;
      const next = ways.reduce((a, b) => (b.due > a.due ? b : a));
      next.due -= 1;
      const on = Math.abs(speed(next)) * late;
      Object.assign(bead, { wire: next, at: next.from === place ? on : next.way.long - on });
    }
    for (const place of new Set(this.wires.flatMap(({ from, to }) => [from, to]))) this.spring(place);
    this.spread(seconds);
  }

  /** In every wire where something flows each bead tends to the middle between its neighbours. */
  spread(seconds) {
    const rows = new Map(this.wires.map((wire) => [wire, []]));
    for (const bead of this.all) if (bead.wire.amps) rows.get(bead.wire).push(bead);
    for (const row of rows.values()) {
      row.sort((a, b) => a.at - b.at);
      const goals = row.map(({ at }, n) => (n && row[n + 1] ? (row[n - 1].at + row[n + 1].at) / 2 : at));
      row.forEach((bead, n) => (bead.at += (goals[n] - bead.at) * Math.min(1, seconds * APART)));
    }
  }

  /** Where wires only lead away, the next bead comes as soon as there is room for it. */
  spring(place) {
    if (this.wires.some(({ from, to, amps }) => (amps > 0 && to === place) || (amps < 0 && from === place))) return;
    for (const wire of this.away(place)) {
      const far = Math.min(...[...this.all].filter((one) => one.wire === wire).map(({ at }) => (wire.from === place ? at : wire.way.long - at)), wire.way.long);
      if (far >= SPACE) this.all.add({ wire, at: wire.from === place ? far - SPACE : wire.way.long - far + SPACE });
    }
  }
}

/** The same as a picture. `hide(["name"])` lets nobody see the beads in these wires. */
export class Net {
  node = svg("g", { class: "flow" });
  circles = [];
  hidden = [];

  constructor(wires, { beads = 100 } = {}) {
    this.traffic = new Traffic(wires, beads);
  }
  set(amps) {
    this.traffic.set(amps);
  }
  bend(name, corners) {
    this.traffic.bend(name, corners);
  }
  hide(names) {
    this.hidden = names;
  }
  move(seconds) {
    this.traffic.move(seconds);
    const all = [...this.traffic.all].filter(({ wire }) => !this.hidden.includes(wire.name));
    while (this.circles.length < all.length) this.circles.push(this.node.appendChild(svg("circle", { r: 5 })));
    this.circles.forEach((circle, n) => {
      circle.style.display = n < all.length ? "" : "none";
      if (n >= all.length) return;
      const [x, y] = all[n].wire.way.at(all[n].at);
      circle.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    });
  }
}
