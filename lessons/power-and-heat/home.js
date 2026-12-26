// The electricity meter at home, and what runs behind it: an iron or a fan. Both use up one unit. A table keeps how long each of them took.

import { svg, text } from "../drawing/draw.js";
import { waves } from "../drawing/heat.js";
import { table } from "../drawing/notes.js";
import { place } from "../drawing/parts.js";
import { HOME, hours } from "./heat.js";

const FILM = 1.8; // s that the picture takes for one unit, however many hours that are
const [METER, THING] = [[62, 96], [548, 236]];
const BLADE = 176; // units from the middle of the fan to the end of a blade

export class Home {
  constructor(words, state) {
    Object.assign(this, { words, state });
    this.things = { iron: iron(), fan: fan() };
    this.units = text(208, 104, "", { class: "digits", "text-anchor": "end" });
    this.clock = text(THING[0], 394, "", { class: "home-clock" });
    this.name = text(THING[0], 346, "", { class: "home-name" });
    this.table = table({ x: 84, y: 440, wide: 632, columns: [[0, "start"], [436, "end"], [632, "end"]], line: 58, most: 2, head: words.home.head });
    this.node = svg("svg", { class: "home-picture", viewBox: "0 0 800 700", role: "group" }, text(METER[0] + 125, METER[1] - 22, words.home.meter),
      Object.entries({ iron: "M312 220C360 220 372 176 424 180", fan: "M312 180C380 180 330 40 420 40H548" }).map(([name, d]) => svg("path", { class: `home-cable of-${name}`, d })),
      place(svg("g", {}, svg("rect", { class: "home-meter", width: 250, height: 216, rx: 16 }), svg("rect", { class: "home-screen", x: 24, y: 44, width: 202, height: 86, rx: 8 }), this.units, text(125, 176, "unit", { class: "home-unit" })), ...METER),
      Object.entries(this.things).map(([name, one]) => place(svg("g", { class: `of-${name}` }, one.node), ...THING)), this.name, this.clock, this.table.node);
  }

  open() {
    Object.assign(this, { thing: null, gone: 0, done: [] });
  }

  /** Switches one of them on, from the first hour. The other one has had its unit by then. */
  start(name) {
    if (this.thing) this.keep();
    Object.assign(this, { thing: name, gone: 0, done: this.done.filter((one) => one !== name) });
  }

  keep() {
    if (!this.done.includes(this.thing)) this.done.push(this.thing);
  }

  update(seconds) {
    const { words: { home }, thing, things } = this;
    const shown = thing ?? "iron";
    const all = hours(HOME[shown]);
    this.gone = thing ? Math.min(all, this.gone + (seconds / FILM) * all) : 0;
    const on = Boolean(thing) && this.gone < all;
    if (thing && !on) this.keep();
    for (const name of Object.keys(things)) this.node.classList.toggle(`shows-${name}`, name === shown);
    things.iron.warm(on && shown === "iron", seconds);
    things.fan.turn(on && shown === "fan" ? seconds : 0);
    this.units.textContent = ((this.gone * HOME[shown]) / 1000).toFixed(2);
    this.name.textContent = home[shown];
    this.clock.textContent = this.time(this.gone);
    this.table.show(this.done.map((name) => [home[name], this.time(hours(HOME[name])), "1 unit"]), this.done.indexOf(thing));
  }

  /** So many hours as hours and minutes. */
  time(all) {
    const minutes = Math.round(all * 60);
    const { hours: only, clock } = this.words.home;
    return (minutes % 60 ? clock : only).replace("{h}", Math.floor(minutes / 60)).replace("{m}", minutes % 60);
  }
}

/** An iron from the side, its tip to the right. Warm waves rise from it while it is on. */
function iron() {
  const steam = waves({ count: 5, gap: 44 });
  const lamp = svg("circle", { class: "iron-lamp", cx: -78, cy: 22, r: 8 });
  let now = 0;
  return {
    node: svg("g", {}, svg("path", { class: "iron-handle", d: "M-112 2V-34Q-112 -56 -90 -56H6Q28 -56 34 -36L44 -8" }), svg("path", { class: "iron-body", d: "M-124 60V14Q-124 -10 -100 -10H-6C62 -8 106 14 134 60Z" }), svg("circle", { class: "iron-dial", cx: -20, cy: 24, r: 17 }), lamp,
      svg("path", { class: "steel", d: "M-128 60H138Q150 68 154 76H-128Z" }), svg("g", { transform: "translate(10 -72)" }, steam.node)),
    warm(on, seconds) {
      now += ((on ? 5 : 0) - now) * Math.min(1, seconds * 5);
      steam.move(now, seconds);
      lamp.classList.toggle("on", on);
    },
  };
}

/** A ceiling fan from the side: its three blades look shorter as they come towards one. */
function fan() {
  const blades = Array.from({ length: 3 }, () => svg("rect", { class: "fan-blade", height: 13, rx: 5 }));
  let angle = 0.4;
  const lay = () => blades.forEach((one, n) => {
    const [across, near] = [Math.cos(angle + (n * 2 * Math.PI) / 3), Math.sin(angle + (n * 2 * Math.PI) / 3)];
    const [from, to] = [Math.sign(across) * 26, across * BLADE];
    one.setAttribute("x", Math.min(from, to));
    one.setAttribute("y", -14 + near * 11);
    one.setAttribute("width", Math.abs(to - from));
  });
  lay();
  return {
    node: svg("g", {}, svg("path", { class: "home-ceiling", d: "M-190 -204H190" }), svg("rect", { class: "steel", x: -6, y: -204, width: 12, height: 176 }), blades, svg("rect", { class: "fan-hub", x: -48, y: -34, width: 96, height: 46, rx: 17 })),
    turn(seconds) {
      angle += seconds * 11;
      lay();
    },
  };
}
