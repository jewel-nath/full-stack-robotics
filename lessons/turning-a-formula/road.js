// The corridor with the robot and its parcel: how long it takes at a speed that one tries, and how far it gets in the time that it has.

import { parcel } from "../drawing/arm.js";
import { sign } from "../drawing/balance.js";
import { put, say, svg, text } from "../drawing/draw.js";
import { clock, lane, rider } from "../drawing/lane.js";
import { table } from "../drawing/notes.js";
import { DISTANCE, TIME, TRIED, short } from "./formula.js";

const AT = { y: 214, from: 96, metre: 100 };
const REST = 2.2; // s that it stands before it sets off again

/** Robot, corridor and watch, for both pictures. `run(seconds, speed, all)` lets it drive for `all` seconds, again and again, and says where it is and when. */
class Trip {
  time = 0;

  constructor(watch) {
    this.road = lane({ ...AT, marks: DISTANCE, walls: true });
    this.rider = rider({ ...AT, size: 0.5 });
    this.rider.carry(svg("g", { transform: "translate(0 -26) scale(1.5)" }, parcel()));
    this.clock = clock(watch);
    this.nodes = [this.road.node, this.rider.node, this.clock.node];
  }

  run(seconds, speed, all) {
    if (speed !== this.speed) this.time = 0;
    this.speed = speed;
    this.time += seconds;
    if (this.time > all + REST) this.time = 0;
    const now = Math.min(all, this.time);
    this.rider.to(now * speed);
    this.clock.show(now);
    return { now, gone: now * speed, arrived: this.time >= all };
  }
}

/** Three speeds to try. Those that were tried stand in the table, and the one that is wanted stands there from the first. */
export class Tries {
  constructor(words, state) {
    Object.assign(this, { words, state, trip: new Trip({ x: 730, y: 372 }) });
    this.table = table({ x: 96, y: 330, wide: 380, columns: [[14, "start"], [366, "end"]], line: 60, most: TRIED.length + 1, head: words.tries });
    this.node = svg("svg", { class: "road-picture", viewBox: "0 0 800 700", role: "group" }, this.trip.nodes, this.table.node);
  }

  open() {
    this.trip.time = 0;
  }

  update(seconds) {
    const { state: { speed, tried }, words } = this;
    const { now, arrived } = this.trip.run(seconds, speed, DISTANCE / speed);
    if (arrived) tried.add(speed);
    const rows = [...TRIED.filter((one) => tried.has(one) || one === speed).map((one) => ({ time: DISTANCE / one, said: `${one} m/s`, known: tried.has(one), one })), { time: TIME, said: `${words.wanted} m/s`, known: true }].sort((a, b) => b.time - a.time);
    this.table.show(rows.map(({ said, time, known }) => [said, known ? `${time} s` : `${now.toFixed(1)} s`]), rows.findIndex(({ one }) => one === speed));
  }
}

/** An answer is put back into the formula: at that speed the robot drives for as long as it has. Where is it then? */
export class Test {
  constructor(words, state) {
    Object.assign(this, { state, trip: new Trip({ x: 730, y: 372 }), sign: sign(400, 536) });
    this.place = text(0, 0, "", { class: "road-place" });
    this.sides = [text(348, 552, "", { class: "road-side", "text-anchor": "end" }), text(452, 552, `${DISTANCE}`, { class: "road-side", "text-anchor": "start" })];
    this.node = svg("svg", { class: "road-picture", viewBox: "0 0 800 700", role: "group" }, this.trip.nodes, this.place, this.sign.node, this.sides);
  }

  open() {
    this.trip.time = 0;
  }

  update(seconds) {
    const { answer } = this.state;
    const { gone, arrived } = this.trip.run(seconds, answer, TIME);
    const outside = gone > DISTANCE + 1;
    const x = outside ? 700 : AT.from + gone * AT.metre - 46;
    put(this.place, x, 314, outside ? `${short(arrived ? answer * TIME : Math.floor(gone))} m →` : arrived ? `${short(gone)} m` : "");
    say(this.sides[0], `${short(answer)} × ${TIME}`);
    this.sign.show(Math.abs(answer * TIME - DISTANCE) < 1e-6);
  }
}
