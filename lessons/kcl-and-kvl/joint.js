// The plug of the robot that crawls, from very close by and cut open. While it is loose its metal touches in one spot only, and all of the current has to
// squeeze through there. A meter reaches the metal from behind, where the wires go in: on V while the robot runs, and with the beep, its battery out.

import { follow, svg, text, tint } from "../drawing/draw.js";
import { waves } from "../drawing/heat.js";
import { beep, multimeter } from "../drawing/multimeter.js";
import { Net } from "../drawing/net.js";
import { place } from "../drawing/parts.js";
import { Hands } from "../multimeter/hands.js";
import { CRAWLS, short } from "./circuit.js";

const Y = 190; // the middle of both wires
const [REAR, FRONT, HIGH, WALL] = [120, 392, 104, 30]; // of one half of the plug: where its wire goes in, where the other half begins, how far it reaches up and down, and how thick it is
const [PIN, THICK] = [520, 40]; // where the pin on the left ends, and how thick the metal is
const APART = 26; // units between the halves while they are loose
const SPRINGS = { in: [[-29, -29], [29, 29]], loose: [[-10, -38], [26, 62]] }; // the two springs on the right: how far from Y each is at its foot and at its tip
const [FOOT, TIP] = [590, 430]; // x of the two
const SPOT = [512, Y - 20]; // where a loose one touches
const FAR = [-70, 870]; // the wires go on beyond the stage
const METER = [300, 344];
const [SIZE, LEAN] = [0.8, 65]; // of the probes, and how they lean
const REST = { red: [250, 400, 0], black: [556, 400, 0] };

export class Joint {
  dial = null; // what the meter was asked last: "V" or "beep"
  tried = new Set();
  pushed = false; // whether the plug is in as far as it goes
  loose = 1; // from 0 to 1, how far it is out in the picture

  constructor(words) {
    this.words = words;
    const bar = (x, width) => svg("rect", { class: "joint-metal", x, y: Y - THICK / 2, width, height: THICK, rx: 9 });
    const wire = (from, to) => svg("path", { class: "joint-wire", d: `M${from} ${Y}H${to}` });
    this.springs = SPRINGS.in.map(() => svg("path", { class: "joint-spring" }));
    this.left = svg("g", {}, half(), wire(FAR[0], REAR + 60), bar(REAR + 40, PIN - REAR - 40));
    this.right = svg("g", {}, half(true), wire(620, FAR[1]), bar(FOOT - 14, 74), svg("rect", { class: "joint-metal", x: FOOT - 10, y: Y - 40, width: 30, height: 80, rx: 9 }), this.springs);
    this.nets = { loose: new Net({ all: { from: "left", to: "right", way: [[FAR[0], Y], [470, Y], SPOT, ...this.spring(0, 1).toReversed().slice(1), [FOOT + 60, Y], [FAR[1], Y]] } }), in: new Net({
      left: { from: "left", to: "pin", way: [[FAR[0], Y], [446, Y]] }, up: { from: "pin", to: "foot", way: [[446, Y], [470, Y - 29], [FOOT, Y - 29], [FOOT + 24, Y]] },
      down: { from: "pin", to: "foot", way: [[446, Y], [470, Y + 29], [FOOT, Y + 29], [FOOT + 24, Y]] }, right: { from: "foot", to: "right", way: [[FOOT + 24, Y], [FAR[1], Y]] },
    }) };
    this.nets.loose.set({ all: CRAWLS.amps });
    this.nets.in.set({ left: CRAWLS.amps, up: CRAWLS.amps / 2, down: CRAWLS.amps / 2, right: CRAWLS.amps });
    this.steam = waves({ count: 3, gap: 30 });
    this.spot = svg("g", { class: "hot" }, svg("circle", { class: "spot-edge", cx: SPOT[0], cy: SPOT[1], r: 23 }), place(this.steam.node, SPOT[0], Y - HIGH - 14));
    this.meter = multimeter();
    this.hands = new Hands({ size: SIZE, hole: (colour) => this.hole(colour), route });
    this.sound = svg("g", { class: "sound" }, svg("path", { d: `M${METER[0] + 222} ${METER[1] + 30}q17 19 0 38M${METER[0] + 242} ${METER[1] + 16}q30 33 0 66M${METER[0] + 262} ${METER[1] + 2}q43 47 0 94` }));
    this.sides = [[58, Y - 40], [744, Y - 40]].map(([x, y]) => text(x, y, "", { class: "joint-volts" }));
    this.node = svg("svg", { class: "joint", viewBox: "0 0 800 700", role: "group" }, this.right, this.left, Object.values(this.nets).map((one) => one.node), this.spot, (this.name = text(REAR, 52, "", { class: "joint-name", "text-anchor": "start" })), this.sides, place(this.meter.node, ...METER), this.sound, this.hands.node);
  }

  hole(colour) {
    const [x, y] = this.meter.holes[colour === "black" ? "COM" : "VΩmA"];
    return [METER[0] + x, METER[1] + y];
  }

  /** The two ends of a spring, its tip first, when the plug is out so far. */
  spring(n, loose) {
    const [foot, tip] = SPRINGS.in[n].map((one, end) => one + (SPRINGS.loose[n][end] - one) * loose);
    return [[FOOT + APART * loose, Y + foot], [TIP + APART * loose, Y + tip]];
  }

  open() {
    Object.assign(this, { dial: null, tried: new Set(), pushed: false, loose: 1, arrived: false });
    this.aim(true);
  }
  ask(dial) {
    Object.assign(this, { dial, arrived: false });
    this.aim();
  }
  push() {
    this.pushed = !this.pushed;
  }
  aim(atOnce = false) {
    const shift = this.pushed ? 0 : APART;
    this.hands.aim("red", this.dial ? [REAR + 56, Y + THICK / 2, LEAN] : REST.red, atOnce);
    this.hands.aim("black", this.dial ? [FOOT + 34 + shift, Y + THICK / 2, -LEAN] : REST.black, atOnce);
  }

  update(seconds) {
    const { dial, pushed, words, nets } = this;
    this.loose = follow(this.loose, Number(!pushed), seconds * 6);
    this.aim();
    if (this.hands.update(seconds) && dial && !this.arrived) {
      this.arrived = true;
      this.tried.add(dial);
      if (dial === "beep") beep();
    }
    const { loose, arrived } = this;
    const runs = dial !== "beep"; // for the beep the battery is out
    const behind = CRAWLS.lifts - (pushed ? 0 : CRAWLS.falls.plug);
    for (const [side, volts] of [[this.left, CRAWLS.lifts], [this.right, behind]]) side.style.setProperty("--own", runs ? tint(volts / CRAWLS.lifts) : "var(--loose)");
    this.right.setAttribute("transform", `translate(${(APART * loose).toFixed(1)} 0)`);
    this.springs.forEach((one, n) => {
      const [[x1, y1], [x2, y2]] = this.spring(n, loose);
      one.setAttribute("d", `M${x1 - APART * loose} ${y1.toFixed(1)}L${x2 - APART * loose} ${y2.toFixed(1)}`);
    });
    for (const [name, net] of Object.entries(nets)) {
      net.node.classList.toggle("away", !runs || Math.abs(loose - (name === "loose" ? 1 : 0)) > 0.02);
      net.move(seconds);
    }
    this.spot.classList.toggle("away", loose < 0.98);
    this.steam.move(runs ? 1.8 : 0, seconds);
    [CRAWLS.lifts, behind].forEach((volts, n) => {
      this.sides[n].textContent = runs ? `${short(volts)} V` : "";
      this.sides[n].style.fill = tint(volts / CRAWLS.lifts, true);
    });
    this.name.textContent = runs ? words.inside : words.out;
    this.sound.classList.toggle("away", !(arrived && dial === "beep"));
    const reading = !arrived ? "" : dial === "V" ? (CRAWLS.lifts - behind).toFixed(2) : "000";
    this.meter.show({ dial: dial ?? "OFF", hole: "VΩmA", reading: { text: reading } });
  }
}

/** One half of the plug, cut open: its two walls, and the room between them. The right one is the left one turned round. */
function half(right = false) {
  const wide = FRONT - REAR;
  const wall = (y) => svg("rect", { class: "joint-wall", x: REAR, y, width: wide, height: WALL, rx: 8 });
  return svg("g", right ? { transform: "translate(800 0) scale(-1 1)" } : {}, svg("rect", { class: "joint-room", x: REAR, y: Y - HIGH + 8, width: wide, height: 2 * HIGH - 16 }), wall(Y - HIGH), wall(Y + HIGH - WALL));
}

/** A lead leaves the meter downwards and goes up on the side of its pen, so that it never lies over the screen. */
function route([fromX, fromY], [x, y]) {
  const right = x > METER[0] + 100;
  if (y > 480) return [[fromX + (right ? 40 : -40), fromY + 50, x, y + 130, x, y]];
  const [side, out] = right ? [METER[0] + 240, 34] : [METER[0] - 40, -34];
  return [[fromX + out, fromY + 46, side, fromY + 36, side, fromY - 110], [side, 420, x + (right ? 30 : -30), y + 110, x, y]];
}
