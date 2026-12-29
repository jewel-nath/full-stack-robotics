// The screens with a circuit at the pin: a button with a resistor, and several parts on one wire. The circuit has its fixed places, and its wire rises or sinks to the pin's strip.

import { bands, reading, up } from "../drawing/bands.js";
import { Flow, follow, svg } from "../drawing/draw.js";
import { place } from "../drawing/parts.js";
import { stretched } from "../drawing/stretch.js";
import { switchSign, zigzag } from "../drawing/symbols.js";
import { AGAINST, PARTS, PULL, divided, fight, pulled, show, wanders } from "./level.js";
import { CARD, STRIP, listens, paint, says, seen, wire, words } from "./strips.js";

const [X, TOP, NODE, LOW] = [150, 110, 355, 600]; // the column of button and resistor, the upper wire, the place where the pin's wire begins, and 0 V
const [LEFT, BEND, END] = [40, 270, STRIP.x + STRIP.wide];
const [HALF, SWITCH] = [86, 78]; // half of what a resistor or a button has room for, and how long the button's lever is

/** The wire from the circuit to the pin: level, then up or down to its volts, and through the strip. */
const leads = (from, y, volts) => `M${from} ${y}H${BEND}L${STRIP.x - 26} ${up(volts)}H${END}`;

/** A button standing in a wire, its middle at (x, y). `press(true)` closes it. */
function stands(x, y, label) {
  const own = switchSign(SWITCH, label);
  const node = place(own, x, y - SWITCH / 2, 90);
  return { node, press: (on) => own.setAttribute("aria-checked", String(on)) };
}

/** A button and a resistor between 3.3 V and 0 V, and the pin between the two. With `up` the resistor is above. */
class Pull {
  constructor(names, part = PARTS.brain) {
    this.names = names;
    this.part = part;
    Object.assign(this, { strip: bands(STRIP), card: reading(...CARD, names.reads), ohms: stretched(0.8), flow: new Flow(), high: wire(), low: wire(), pin: wire(), says: words(0, 0, "", "", "start") });
    this.push = [this.key(true), this.key(false)]; // one below the pin, for a pull-up, and one above it
    this.node = svg("g", {}, this.strip.node, this.high, this.low, this.pin, this.ohms.node, this.push.map((one) => one.node), this.flow.node, words(LEFT, TOP - 24, "3.3 V", "", "start"), words(LEFT, LOW + 42, "0 V", "", "start"), this.says, this.card.node);
  }

  key(below) {
    const y = below ? (NODE + LOW) / 2 : (TOP + NODE) / 2;
    return stands(X, y, this.names.button);
  }

  /** `volts` at the pin, or null for one that nothing holds. */
  show({ rises, pressed, volts, ohms, amps, label, clock, resistor = true }, passed) {
    const [above, below] = [(TOP + NODE) / 2, (NODE + LOW) / 2];
    const at = rises ? above : below;
    const keyAt = rises ? below : above;
    const gap = resistor ? HALF : 0;
    this.strip.show(listens(this.part, this.names));
    this.ohms.lay([X, at - HALF], [X, at + HALF], ohms);
    seen(this.ohms.node, resistor);
    const own = rises ? [3.3, volts] : [volts, 0];
    this.ohms.shade(own[0] / 5, own[1] / 5);
    this.push.forEach((one, n) => {
      seen(one.node, rises === (n === 0));
      one.press(pressed);
    });
    const key = [keyAt - SWITCH / 2, keyAt + SWITCH / 2];
    const line = (from, to) => `M${X} ${from}V${to}`;
    this.high.setAttribute("d", `M${LEFT} ${TOP}H${X}V${rises ? at - gap : key[0]}`);
    this.low.setAttribute("d", `M${LEFT} ${LOW}H${X}V${rises ? key[1] : resistor ? at + gap : LOW}`);
    this.pin.setAttribute("d", `${rises ? line(at + gap, key[0]) : line(key[1], resistor ? at - gap : NODE)}${leads(X, NODE, volts)}`);
    paint(this.high, 3.3);
    paint(this.low, 0);
    paint(this.pin, volts);
    this.says.setAttribute("x", X + 52);
    this.says.setAttribute("y", at + 10);
    this.says.textContent = resistor ? label : "";
    this.card.show(says(this.part, volts, clock));
    this.flow.along(amps ? `M${LEFT} ${TOP}H${X}V${LOW}H${LEFT}` : null);
    this.flow.move(passed * Math.min(170, 90 * (amps * 1000) ** 0.4));
  }
}

/** A pull-down or a pull-up at the button of the first screen. */
function decides(names) {
  const own = new Pull(names);
  let volts = 0;
  return {
    node: [own.node],
    update(_, { rises, pressed, clock }, passed) {
      volts = follow(volts, rises === pressed ? 0 : 3.3, passed * 14);
      own.show({ rises, pressed, volts, ohms: 1000, amps: pressed ? 3.3 / PULL : 0, label: "10 kΩ", clock }, passed);
    },
  };
}

/** A pull-up of any size, and a little current that finds a way of its own down to 0 V. */
function sized(names) {
  const own = new Pull(names);
  const [drip, drops, name] = [svg("path", { class: "leak-way", d: `M${BEND - 24} ${NODE}V${LOW}H${X}` }), new Flow(), words(120, LOW + 42, names.leak, "small", "start")];
  const milli = words(700, 610, "", "large");
  own.node.append(drip, drops.node, name, milli);
  drops.along(`M${X} ${TOP}V${NODE}H${BEND - 24}V${LOW}H${X}`);
  let volts = 3.3;
  return {
    node: [own.node],
    update(_, { pull, pressed, clock }, passed) {
      const now = pulled(pull);
      volts = follow(volts, pressed ? 0 : now.volts, passed * 12);
      own.show({ rises: true, pressed, volts, ohms: 200 + 300 * Math.log10(pull / 100), amps: pressed ? now.amps : 0, label: sizes(pull), clock }, passed);
      for (const one of [drip, drops.node, name]) seen(one, !pressed);
      drops.move(12 * passed);
      milli.textContent = pressed ? amount(now.amps) : `${show(now.volts)} V`;
    },
  };
}
const sizes = (ohms) => (ohms >= 1e6 ? `${ohms / 1e6} MΩ` : ohms >= 1000 ? `${ohms / 1000} kΩ` : `${ohms} Ω`);
export const amount = (amps) => `${show(amps * 1000, amps < 1e-4 ? 4 : amps < 0.005 ? 2 : 0)} mA`;

/** Two parts whose outputs lie on one wire. An ordinary one has two switches inside, an open drain only the lower one, and then a pull-up makes the 1. */
function shared(names, drains) {
  const [strip, card, bus, flow] = [bands(STRIP), reading(...CARD, names.reads), wire(), new Flow()];
  const COLUMN = 112;
  const parts = [["A", 100], ["B", 388]].map(([name, y]) => {
    const [upper, lower] = [stands(COLUMN, y + 62, name), stands(COLUMN, y + 178, name)];
    const [box, inner] = [svg("rect", { class: "speaker-box", x: 48, y, width: 150, height: 240, rx: 14 }), [wire(`M${COLUMN} ${y}V${y + 23}`), wire(`M${COLUMN} ${y + 101}V${y + 139}M${COLUMN} ${y + 120}H270`), wire(`M${COLUMN} ${y + 217}V${y + 240}`)]];
    return { y, upper, lower, inner, node: svg("g", { class: "speaker" }, box, inner, upper.node, lower.node, words(74, y + 130, name, "large on-dark"), drains ? [] : words(128, y + 30, "3.3 V", "small on-dark", "start"), words(128, y + 230, "0 V", "small on-dark", "start")) };
  });
  const [pull, short] = [stretched(0.62), words(720, 556, "", "large danger")];
  const above = [wire("M270 40V72"), pull.node, words(290, 54, "3.3 V", "", "start"), words(302, 134, "10 kΩ", "", "start")];
  paint(above[0], 3.3);
  let volts = 1.7;
  return {
    node: [strip.node, bus, ...(drains ? above : []), ...parts.map((one) => one.node), flow.node, card.node, short],
    update(_, { first, second, clock }, passed) {
      const pulls = [first, second]; // which of them make a 0
      const clash = !drains && first !== second;
      const goal = clash ? fight.volts : pulls.some(Boolean) ? 0 : 3.3;
      volts = follow(volts, goal, passed * 14);
      strip.show(listens(PARTS.brain, names));
      parts.forEach(({ upper, lower, inner }, n) => {
        seen(upper.node, !drains);
        seen(inner[0], !drains);
        upper.press(!pulls[n]);
        lower.press(pulls[n]);
        paint(inner[0], 3.3);
        paint(inner[1], volts);
        paint(inner[2], 0);
      });
      paint(bus, volts);
      bus.setAttribute("d", `M270 ${drains ? 180 : 220}V508${leads(BEND, NODE, volts)}`);
      pull.lay([270, 72], [270, 180], 500);
      pull.shade(0.66, volts / 5);
      card.show(says(PARTS.brain, volts, clock));
      short.textContent = clash ? `${show(fight.amps, 1)} A` : "";
      const [a, b] = first ? [1, 0] : [0, 1];
      const outOf = (n) => parts[n].y + 120;
      const last = second ? 1 : 0;
      flow.along(clash ? `M${COLUMN} ${parts[a].y}V${outOf(a)}H270V${outOf(b)}H${COLUMN}V${parts[b].y + 240}` : drains && pulls.some(Boolean) ? `M270 40V${outOf(last)}H${COLUMN}V${outOf(last) + 120}` : null);
      flow.move(passed * (clash ? 220 : 60));
    },
  };
}

/** Practice 1: a pull-up that came with a board that was plugged in, against the learner's own pull-down. */
function against(names) {
  const [strip, card, high, low, pin, up4, down10, flow, volts] = [bands(STRIP), reading(...CARD, names.reads), wire(`M${LEFT} ${TOP}H${X}V146`), wire(`M${LEFT} ${LOW}H${X}V564`), wire(), stretched(0.8), stretched(0.8), new Flow(), words(300, NODE - 34, "", "large")];
  const real = divided(3.3, AGAINST.upper, AGAINST.lower);
  return {
    node: [strip.node, high, low, pin, up4.node, down10.node, flow.node, words(X + 52, 240, "4.7 kΩ", "", "start"), words(X + 52, 490, "10 kΩ", "", "start"), words(LEFT, TOP - 24, "3.3 V", "", "start"), words(LEFT, LOW + 42, "0 V", "", "start"), volts, card.node],
    update(_, { told, clock }, passed) {
      strip.show(listens(PARTS.brain, names));
      up4.lay([X, 146], [X, 318], 500);
      down10.lay([X, 392], [X, 564], 1000);
      up4.shade(told ? 0.66 : null, real / 5);
      down10.shade(told ? real / 5 : null, 0);
      pin.setAttribute("d", `M${X} 318V392${told ? leads(X, NODE, real) : `M${X} ${NODE}H${BEND}`}`);
      paint(high, 3.3);
      paint(low, 0);
      paint(pin, told ? real : null);
      volts.textContent = told ? `${show(real)} V` : "? V";
      card.show(told ? says(PARTS.brain, real, clock) : "?");
      flow.along(told ? `M${LEFT} ${TOP}H${X}V${LOW}H${LEFT}` : null);
      flow.move(40 * passed);
    },
  };
}

/** Practice 2: four ways to join a button, in signs. */
function four(names) {
  const [HIGH, MID, FOOT] = [0, 110, 220];
  const ohm = (from) => `M0 ${from}v14${zigzag(82, 12, { down: true, teeth: 5 })}v14`;
  const key = (from) => `M0 ${from}V${from + 34}M0 ${from + 76}V${from + 110}M0 ${from + 34}L24 ${from + 72}`;
  const dots = (from) => [34, 76].map((y) => svg("circle", { class: "sign-dot", cy: from + y, r: 5 }));
  const ways = {
    A: [svg("path", { class: "sign-wire", d: key(HIGH) }), dots(HIGH)],
    B: [svg("path", { class: "sign-wire", d: ohm(HIGH) + key(MID) }), dots(MID)],
    C: [svg("path", { class: "sign-wire", d: `M0 ${HIGH}V${MID}${key(MID)}` }), dots(MID)],
    D: [svg("path", { class: "sign-wire", d: `M-44 ${HIGH}v14${zigzag(82, 12, { down: true, teeth: 5 })}v14H0${key(HIGH)}` }), dots(HIGH)],
  };
  const has = { A: "h", B: "hl", C: "hl", D: "h" };
  return {
    node: Object.entries(ways).map(([name, own], n) => {
      const [x, y] = [150 + (n % 2) * 380, 90 + Math.floor(n / 2) * 320];
      const [high, low] = ["h", "l"].map((one) => has[name].includes(one));
      return svg("g", { transform: `translate(${x} ${y})` }, own, high ? [svg("path", { class: "sign-wire", d: `M${name === "D" ? -56 : -22} 0H22` }), words(34, 9, "3.3 V", "small", "start")] : [], low ? [svg("path", { class: "sign-wire", d: `M-22 ${FOOT}H22` }), words(34, FOOT + 9, "0 V", "small", "start")] : [],
        svg("path", { class: "sign-wire", d: `M0 ${MID}H110` }), svg("circle", { class: "sign-joint", cy: MID, r: 7 }), svg("rect", { class: "small-brain", x: 110, y: MID - 34, width: 92, height: 68, rx: 9 }), words(156, MID + 9, names.pin, "small on-dark"), words(-96, 14, name, "large"));
    }),
    update() {},
  };
}

/** Practice 4: a button to 3.3 V and nothing else. As long as the meter touches the pin, all seems well. */
function touched(names) {
  const own = new Pull(names);
  const meter = svg("g", {}, svg("path", { class: "sign-wire", d: `M${BEND - 20} ${NODE}V438M${BEND - 20} 518V${LOW}H${X}` }), svg("circle", { class: "meter-ring", cx: BEND - 20, cy: 478, r: 40 }), words(BEND - 20, 492, "V", "large"), words(BEND - 70, 487, names.meter, "small", "end"));
  own.node.append(meter);
  let volts = 1.6;
  return {
    node: [own.node],
    update(_, { pressed, meter: on, clock }, passed) {
      volts = follow(volts, pressed ? 3.3 : on ? 0 : wanders(clock), passed * 12);
      own.show({ rises: false, pressed, volts, ohms: 100, amps: 0, label: "", clock, resistor: false }, passed);
      if (!pressed && !on) paint(own.pin, null);
      seen(meter, on);
    },
  };
}

export const CIRCUITS = { "learn-8": decides, "learn-9": sized, "learn-10": (names) => shared(names, false), "learn-11": (names) => shared(names, true), "practice-0": against, "practice-1": four, "practice-3": touched };
