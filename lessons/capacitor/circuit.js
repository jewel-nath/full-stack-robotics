// The circuit: a battery, a switch and a capacitor. White beads gather on its upper plate and leave the lower one. No bead ever crosses the gap.

import { Fade, Flow, follow, pace, svg, text, tint } from "../drawing/draw.js";
import { glass, ladder } from "../drawing/ladder.js";
import { tag } from "../drawing/notes.js";
import { led } from "../drawing/parts.js";
import { groundSign, zigzag } from "../drawing/symbols.js";
import { CIRCUIT, FULL, LAMP, WIRES, looks, show, step, volts } from "./fill.js";

const [LEFT, TOP, LOW] = [132, 120, 630]; // the wires
const FOOT = 572;
const [PIVOT, REACH] = [300, 88]; // the switch: where its lever turns, and how long it is
const PLATES = [318, 372]; // y of the two plates
const MOST = 9; // beads on a plate at 6 V
const CAN = { far: 610, lamp: 430 }; // x of the capacitor behind a resistor, and beside an LED
const LAMPS = 650; // x of the LED's branch
const down = [PIVOT - REACH * Math.SQRT1_2, TOP + REACH * Math.SQRT1_2]; // where the lever ends when it empties

export class Circuit {
  now = { volts: 0, lever: 0, time: 0 };

  constructor(words, state) {
    const { names } = words;
    Object.assign(this, { names, state });
    this.battery = ladder({ x: LEFT, foot: FOOT, step: 100, count: 4, each: 1.5 });
    this.battery.show(4);
    this.fade = new Fade([392, 0], [512, 0]);
    this.fall = new Fade([0, 232], [0, 362]);
    const wire = (d = "") => svg("path", { class: "wire", d });
    this.wires = { battery: wire(`M${LEFT} 172V${TOP}H${PIVOT - REACH}`), back: wire(), before: wire(), behind: wire(), out: wire(`M${down.join(" ")}V${LOW}`), lampTop: wire(), lampLow: wire() };
    this.lever = svg("g", {}, svg("path", { class: "two-way", d: `M${PIVOT} ${TOP}H${PIVOT - REACH}` }));
    this.contacts = [[PIVOT, TOP], [PIVOT - REACH, TOP], down].map(([cx, cy]) => svg("circle", { class: "contact", cx, cy, r: 9 }));
    this.body = svg("g", {}, this.fade.node, glass(388, TOP - 30, 128, 60), svg("path", { class: "inner", stroke: this.fade.paint, d: `M392 ${TOP}${zigzag(120, 15)}` }), text(452, TOP - 46, names.ohms));
    this.lampOhms = text(LAMPS + 46, 300, "", { "text-anchor": "start" });
    this.lampBody = svg("g", {}, this.fall.node, glass(LAMPS - 30, 228, 60, 138, "upright"), svg("path", { class: "inner", stroke: this.fall.paint, d: `M${LAMPS} 232${zigzag(130, 15, { down: true })}` }));
    this.lamp = led();
    this.lampPlace = svg("g", { transform: `translate(${LAMPS} 424)` }, this.lamp.node);
    this.plates = PLATES.map((y) => svg("rect", { class: "cap-plate", y: y - 9, width: 190, height: 18, rx: 5 }));
    this.beads = Array.from({ length: MOST }, () => svg("circle", { class: "cap-bead", r: 8 }));
    this.gaps = Array.from({ length: MOST }, () => svg("circle", { class: "cap-gap", r: 8 }));
    this.says = text(0, 0, "", { class: "cap-volts" });
    this.amps = tag();
    this.flow = new Flow();
    this.spark = svg("g", { class: "spark" }, svg("path", { d: Array.from({ length: 8 }, (_, n) => { const a = (n * Math.PI) / 4; return `M${(Math.cos(a) * 24).toFixed(1)} ${(Math.sin(a) * 24).toFixed(1)}L${(Math.cos(a) * 46).toFixed(1)} ${(Math.sin(a) * 46).toFixed(1)}`; }).join("") }));
    this.spark.setAttribute("transform", `translate(${PIVOT - REACH} ${TOP})`);
    this.node = svg("svg", { class: "circuit-picture", viewBox: "0 0 800 700", role: "group" }, Object.values(this.wires), this.battery.node, this.body, this.lampBody, this.lampOhms, this.lampPlace, svg("g", { transform: `translate(${LEFT} ${LOW})` }, groundSign()),
      this.plates, this.flow.node, this.beads, this.gaps, this.lever, this.contacts, this.spark, this.says, this.amps.node);
  }

  open(key) {
    this.key = key;
    this.glows = key === "learn-0" || key === "practice-1";
    this.x = this.glows ? CAN.lamp : CAN.far;
    const { x, glows } = this;
    Object.assign(this.now, { volts: glows || key === "learn-8" ? FULL : 0, time: 0, mode: null, lever: 0 });
    const set = (name, d) => this.wires[name].setAttribute("d", d);
    set("back", `M${LEFT} ${FOOT}V${LOW}H${glows ? LAMPS : x}${glows ? `M${x} ${LOW}V${PLATES[1]}` : `V${PLATES[1]}`}`);
    set("before", glows ? "" : `M${PIVOT} ${TOP}H388`);
    set("behind", glows ? `M${PIVOT} ${TOP}H${LAMPS}V228M${x} ${TOP}V${PLATES[0]}` : `M516 ${TOP}H${x}V${PLATES[0]}`);
    set("lampTop", `M${LAMPS} 366V424`);
    set("lampLow", `M${LAMPS} 468V${LOW}`);
    for (const one of [this.lampBody, this.lampOhms, this.lampPlace, this.wires.lampTop, this.wires.lampLow]) one.style.display = glows ? "" : "none";
    for (const one of [this.wires.out, this.contacts[2]]) one.style.display = glows ? "none" : "";
    this.plates.forEach((one) => one.setAttribute("x", x - 95));
    for (const [n, row] of [this.beads, this.gaps].entries()) row.forEach((one, i) => {
      one.setAttribute("cx", x + (i - (MOST - 1) / 2) * 20);
      one.setAttribute("cy", PLATES[n] + (n ? 1 : -1) * 21);
    });
    this.says.setAttribute("x", x - 112);
    this.says.setAttribute("text-anchor", "end");
    this.says.setAttribute("y", 356);
    this.amps.put(340, LOW, 340, 520, { wide: 210 });
    this.amps.node.style.display = key === "learn-5" ? "" : "none";
  }

  /** Where the switch is: "fill", "empty" or "off". */
  get mode() {
    const { state, key, now } = this;
    if (key === "learn-0" || key === "practice-1") return !state.tried || now.time < 1 ? "fill" : "off";
    if (key === "learn-5") return now.time < 0.7 ? "off" : "fill";
    return state.mode;
  }

  update(seconds) {
    const { now, state, key, glows, x } = this;
    now.time += seconds;
    if (glows && now.time > 6) now.time = 0;
    if (key === "learn-5" && (now.time > 6.4 || now.bare !== state.bare)) Object.assign(now, { bare: state.bare, time: 0, volts: 0 });
    const { mode } = this;
    const bare = glows || (key === "learn-5" && state.bare);
    const farads = key === "practice-1" && state.tried ? LAMP.farads * [2, 1, 1][state.picked ?? 1] : CIRCUIT.farads;
    const lampOhms = key === "practice-1" && state.picked === 2 ? LAMP.ohms / 2 : LAMP.ohms;
    const far = mode === "fill" ? FULL : mode === "empty" ? 0 : null;
    const ohms = bare ? WIRES : CIRCUIT.ohms;
    const before = now.volts;
    const ways = [...(glows && now.volts > LAMP.volts ? [[LAMP.volts, lampOhms]] : []), ...(far === null ? [] : [[far, ohms]])];
    now.volts = step(now.volts, Math.min(0.1, seconds), farads, ways);
    const amps = far === null ? 0 : (far - before) / ohms;
    const full = now.volts / FULL;

    // the switch
    const wanted = mode === "empty" ? -45 : mode === "off" ? 28 : 0;
    now.lever = follow(now.lever, wanted, seconds * 16);
    this.lever.setAttribute("transform", `rotate(${now.lever.toFixed(1)} ${PIVOT} ${TOP})`);
    this.body.style.display = bare ? "none" : "";

    // colours are volts
    const paint = (name, part) => (this.wires[name].style.stroke = part === null ? "var(--loose)" : tint(part));
    paint("battery", 1);
    for (const name of ["back", "out", "lampLow"]) paint(name, 0);
    paint("before", mode === "fill" ? 1 : mode === "empty" ? 0 : full);
    paint("behind", full);
    paint("lampTop", Math.min(now.volts, LAMP.volts) / FULL);
    this.fade.set(mode === "fill" ? 1 : mode === "empty" ? 0 : full, full);
    this.fall.set(full, Math.min(now.volts, LAMP.volts) / FULL);
    this.plates.forEach((one, n) => (one.style.fill = tint(n ? 0 : full)));
    if (bare && !glows) this.wires.before.setAttribute("d", `M${PIVOT} ${TOP}H516`);
    else if (!glows) this.wires.before.setAttribute("d", `M${PIVOT} ${TOP}H388`);

    // what lies on the plates
    const count = full * MOST;
    const shown = (n) => Math.max(0, Math.min(1, count - n));
    const middle = [4, 3, 5, 2, 6, 1, 7, 0, 8];
    middle.forEach((at, n) => { this.beads[at].style.opacity = shown(n); this.gaps[at].style.opacity = shown(n); });
    this.says.textContent = `${show(now.volts)} V`;

    // what flows
    const lampAmps = glows && now.volts > LAMP.volts + 0.005 ? (now.volts - LAMP.volts) / lampOhms : 0;
    this.lampOhms.textContent = `${lampOhms} Ω`;
    this.lamp.shine(looks(lampAmps, (FULL - LAMP.volts) / LAMP.ohms) * 0.9);
    this.run(mode, amps, lampAmps, seconds);
    this.amps.show(mode === "off" || !state.bare ? `${show(Math.max(0, amps) * 1000, 1)} mA` : now.time < 1.6 ? "30 A" : "0 mA");
    this.amps.node.classList.toggle("over", Boolean(state.bare) && mode === "fill" && now.time < 1.6);
    this.spark.style.opacity = key === "learn-5" && state.bare && now.time > 0.7 && now.time < 1.1 ? 1 : 0;
  }

  /** One loop of beads. Between the plates they are not seen, because there are none. */
  run(mode, amps, lampAmps, seconds) {
    const { x, flow, glows } = this;
    let [way, units, hole] = [null, 0, null];
    if (glows) {
      if (lampAmps > 0.0002) {
        way = mode === "off" ? `M${x} ${PLATES[0]}V${TOP}H${LAMPS}V${LOW}H${x}V${PLATES[1]}` : `M${LEFT} ${FOOT}V${TOP}H${LAMPS}V${LOW}H${LEFT}V${FOOT}`;
        units = pace(lampAmps) * 3.4;
      }
    } else if (mode === "fill" && amps > 0.00002) {
      way = `M${LEFT} ${TOP}H${x}V${LOW}H${LEFT}V${TOP}`;
      const at = x - LEFT + PLATES[0] - TOP;
      [units, hole] = [pace(Math.min(0.02, amps)) * 5, [at - 34, at + PLATES[1] - PLATES[0] + 34]];
    } else if (mode === "empty" && amps < -0.00002) {
      way = `M${x} ${PLATES[0]}V${TOP}H${PIVOT}L${down.join(" ")}V${LOW}H${x}V${PLATES[1]}`;
      units = pace(amps) * 5;
    }
    flow.along(way);
    flow.hole = hole;
    flow.move(units * seconds);
  }
}

/** For the papers: the line of the volts and that of the current, as [time, value]. */
export const lines = (long, tau, to, from) => Array.from({ length: 81 }, (_, n) => (n / 80) * long).map((t) => [t, volts(t, tau, to, from)]);
