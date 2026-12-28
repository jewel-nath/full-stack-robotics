// One arm on one motor, from the side: its angle, and its two shadows on the rulers of the floor and of the wall. What else a screen shows is in SCENES.

import { follow, put, svg, text } from "../drawing/draw.js";
import { plate } from "../drawing/sheet.js";
import { weight } from "../torque/lever.js";
import { ARM, LOAD, RADIAN, along, high, mistaken, radians, show, turned } from "./turn.js";

const QUARTER = { at: [190, 516], cm: 9, floor: 590, wall: 604 }; // the joint, units for one cm, and where the two rulers are
const ROUND = { at: [340, 312], cm: 5.8, floor: 584, wall: 622, round: true };
const SCENES = {
  "learn-0": { ...QUARTER, wallOnly: true },
  "learn-1": { at: [400, 350], cm: 6, bare: true, dial: true, round: true },
  "learn-2": { ...QUARTER, lamps: true },
  "learn-3": { ...QUARTER, metre: true, names: true },
  "learn-4": { ...QUARTER, names: true },
  "learn-5": { ...QUARTER, wallOnly: true, thirds: true },
  "learn-6": { ...ROUND, names: true },
  "learn-10": { at: [400, 350], cm: 5.6, bare: true, string: true, round: true },
  "practice-0": { ...QUARTER, names: true, asks: true },
  "practice-1": { ...QUARTER, names: true, asks: true, wallOnly: true },
  "practice-2": { ...ROUND, wallOnly: true, program: true },
  "practice-3": { ...QUARTER, asks: true, floorOnly: true, load: true },
};
const THIRDS = [0, 30, 60];
const DIAL = Array.from({ length: 12 }, (_, n) => n * 30);
const wide = 46; // of a ruler

/** The place on a circle round (x, y), in the units of the picture. */
export const spot = ([x, y], r, angle) => [x + r * Math.cos(radians(angle)), y - r * Math.sin(radians(angle))];
const at = ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/** The way along a circle from 0° to an angle, more than half a turn too. */
export function arc(middle, r, angle) {
  const steps = Math.max(1, Math.ceil(Math.abs(angle) / 90));
  return `M${at(spot(middle, r, 0))}${Array.from({ length: steps }, (_, n) => `A${r} ${r} 0 0 ${angle > 0 ? 0 : 1} ${at(spot(middle, r, (angle * (n + 1)) / steps))}`).join("")}`;
}

/** An arm that lies along +x from its joint at (0, 0). Its end is the white dot. `size(units)` makes it so long. */
export function link(kind = "", hand = true) {
  const [body, band, end] = [svg("rect", { class: "arm-part", x: -17, y: -15, height: 30, rx: 15 }), svg("path", { class: "arm-band" }), svg("g", {}, hand ? [svg("rect", { class: "arm-motor", x: -78, y: -19, width: 34, height: 38, rx: 6 }), svg("path", { class: "finger", d: "M-46 -15H-6L4 -11V-6H-34V6H4V11L-6 15H-46Z" })] : [], svg("circle", { class: "end-dot", r: 8 }))];
  const node = svg("g", { class: `link ${kind}` }, body, band, end);
  return {
    node,
    set([x, y], units, angle) {
      node.setAttribute("transform", `translate(${x} ${y}) rotate(${-angle})`);
      body.setAttribute("width", Math.max(34, units - (hand ? 34 : -8)));
      band.setAttribute("d", `M34 0H${Math.max(36, units - 96)}`);
      end.setAttribute("transform", `translate(${units} 0)`);
    },
  };
}

/** A ruler of the floor or of the wall with its zero at the joint, and the numbers inside it. */
export function scale(scene, upright, from, to, step, say = show) {
  const { at: [x, y], cm, floor, wall } = scene;
  const place = (value) => (upright ? y - value * cm : x + value * cm);
  const marks = Array.from({ length: Math.round((to - from) / step) + 1 }, (_, n) => from + n * step);
  const [a, b] = [place(from), place(to)];
  const across = wide + (from < 0 ? 22 : 8); // a minus takes room
  const box = upright ? { x: wall, y: b - 14, width: across, height: a - b + 28 } : { x: a - 18, y: floor, width: b - a + 36, height: wide };
  return svg("g", { class: "shadow-ruler" }, svg("rect", { class: "ruler-body", rx: 4, ...box }),
    svg("path", { class: "ruler-marks", d: marks.map((one) => (upright ? `M${wall} ${place(one)}h11` : `M${place(one)} ${floor}v10`)).join("") }),
    marks.map((one) => (upright ? text(wall + across - 7, place(one) + 8, say(one), { class: "ruler-number", "text-anchor": "end" }) : text(place(one), floor + 35, say(one), { class: "ruler-number" }))));
}

/** A long lamp round (x, y), as wide as its light. */
const lamp = (x, y, long, turn) => svg("g", { transform: `translate(${x} ${y}) rotate(${turn})` }, svg("rect", { class: "lamp-case", x: -long / 2 - 8, y: -20, width: long + 16, height: 20, rx: 6 }), svg("rect", { class: "lamp-light", x: -long / 2, y: -4, width: long, height: 12, rx: 6 }));

export class Arm {
  now = { angle: 0, long: ARM, light: 0 };
  time = 0;

  constructor(words, state) {
    Object.assign(this, { words, state });
    this.back = svg("g");
    this.light = svg("g", { class: "lamplight" }, (this.beam = svg("path", { class: "beam" })), (this.shade = svg("path", { class: "cast" })), (this.lamps = { above: lamp(370, 40, 428, 0), side: lamp(26, 338, 416, -90) }).above, this.lamps.side);
    this.level = svg("path", { class: "plumb" });
    this.sector = svg("path", { class: "sector" });
    this.rays = svg("path", { class: "ray" });
    this.bars = svg("path", { class: "shadow-bar" });
    this.lit = svg("path", { class: "shadow-bar lit" });
    this.string = svg("path", { class: "string-round" });
    this.knots = svg("g");
    this.pale = link("pale-link", false);
    this.link = link();
    this.motor = svg("g", {}, svg("rect", { class: "arm-motor", x: -44, y: -36, width: 74, height: 72, rx: 9 }));
    this.joint = svg("g", {}, svg("circle", { class: "joint", r: 22 }), svg("circle", { class: "hub", r: 6 }));
    this.load = weight();
    [this.degrees, this.note, this.under] = ["angle-word", "note-word", "note-word"].map((name) => text(0, 0, "", { class: name }));
    [this.onFloor, this.onWall] = [plate(), plate()];
    this.node = svg("svg", { class: "one-arm", viewBox: "0 0 800 700", role: "group" }, this.light, this.back, this.level, this.sector, this.rays, this.bars, this.lit, this.string, this.knots, this.motor, this.pale.node, this.load.node, this.link.node, this.joint, this.degrees, this.note, this.under, this.onFloor.node, this.onWall.node);
  }

  open(key) {
    const scene = (this.scene = SCENES[key]);
    const { round, metre, wallOnly, floorOnly, bare, dial } = scene;
    const least = round ? -ARM : 0;
    const [step, say] = metre ? [8, (value) => show(value / ARM)] : [round ? 20 : 10, show];
    this.back.replaceChildren(...[
      bare || wallOnly ? [] : scale(scene, false, least, ARM, step, say),
      bare || floorOnly ? [] : scale(scene, true, least, ARM, step, say),
      bare ? [] : text(floorOnly ? scene.at[0] + ARM * scene.cm + 60 : scene.wall + 27, floorOnly ? scene.floor + 32 : scene.at[1] + (round ? ARM * scene.cm + 44 : 46), metre ? "m" : "cm", { class: "ruler-unit" }),
      dial ? this.dial(scene) : [],
      scene.string ? svg("circle", { class: "round-way", cx: scene.at[0], cy: scene.at[1], r: ARM * scene.cm }) : [],
      scene.thirds ? this.thirds(scene) : [],
    ].flat());
    for (const one of [this.motor, this.joint]) one.setAttribute("transform", `translate(${scene.at.join(" ")})`);
    Object.assign(this.now, { angle: this.state.angle, long: this.state.long });
    this.time = 0;
  }

  dial({ at: middle, cm }) {
    const r = ARM * cm;
    return [svg("circle", { class: "dial-round", cx: middle[0], cy: middle[1], r: r + 14 }), svg("path", { class: "dial-marks", d: DIAL.map((one) => `M${at(spot(middle, r + 14, one))}L${at(spot(middle, r + (one % 90 ? 26 : 34), one))}`).join("") }),
      DIAL.map((one) => {
        const [x, y] = spot(middle, r + (one % 180 ? 62 : 78), one);
        return text(x, y + 9, `${one}°`, { class: one % 90 ? "dial-number" : "dial-number main" });
      })].flat();
  }

  /** The quarter turn in three equal parts, and what each of them lifts. */
  thirds(scene) {
    const { at: [x, y], cm, wall } = scene;
    const r = ARM * cm;
    return [svg("path", { class: "third-arms", d: [0, 30, 60, 90].map((one) => `M${x} ${y}L${at(spot([x, y], r, one))}`).join("") }), svg("path", { class: "round-way", d: arc([x, y], r, 90) }),
      svg("path", { class: "ray", d: [30, 60, 90].map((one) => `M${at(spot([x, y], r, one))}H${wall}`).join("") }),
      ...THIRDS.map((from) => text(wall + 66, y - ((high(ARM, from) + high(ARM, from + 30)) / 2) * cm + 11, `+${show(high(ARM, from + 30) - high(ARM, from))}`, { class: "lift-word", "text-anchor": "start" }))];
  }

  update(seconds) {
    const { scene, state, now, words } = this;
    const { at: joint, cm, floor, wall } = scene;
    this.time += seconds;
    const goal = scene.thirds ? state.third + 30 * Math.min(1, Math.max(0, (this.time % 3.4) - 0.5) / 1.6) : state.angle;
    now.angle = scene.thirds && this.time % 3.4 < 0.5 ? goal : follow(now.angle, goal, seconds * (scene.thirds ? 14 : 5));
    now.long = follow(now.long, state.long, seconds * 7);
    const { angle, long } = now;
    const [tipX, tipY] = spot(joint, long * cm, angle);
    const known = !scene.asks || state.told;
    const floors = !scene.bare && !scene.wallOnly && known;
    const walls = !scene.bare && !scene.floorOnly && known;

    this.link.set(joint, long * cm, angle);
    this.level.setAttribute("d", `M${joint[0] + 30} ${joint[1]}H${scene.bare ? joint[0] + ARM * cm : wall}`);
    this.turn(joint, angle, scene);
    const only = scene.lamps && state.lamp;
    const [falls, throws] = [floors && only !== "side", walls && only !== "above"];
    this.rays.setAttribute("d", `${falls ? `M${tipX} ${tipY}V${floor}` : ""}${throws && !scene.thirds ? `M${tipX} ${tipY}H${wall}` : ""}`);
    this.bars.setAttribute("d", `${falls ? `M${joint[0]} ${floor - 8}H${tipX}` : ""}${throws ? `M${wall - 8} ${joint[1]}V${tipY}` : ""}`);
    this.lit.setAttribute("d", scene.thirds ? `M${wall - 8} ${joint[1] - high(ARM, state.third) * cm}V${tipY}` : "");
    const digits = scene.metre ? 2 : 1;
    const size = scene.metre ? 1 : state.long;
    const name = (one) => (scene.names ? `${one} ` : "");
    const value = (one, what) => (scene.names && scene.metre ? `${name(one)}${show(what, digits)}` : show(what, digits));
    if (scene.bare) for (const one of [this.onFloor, this.onWall]) one.to(); // no rulers there
    else this.onFloor.to(Math.max(joint[0] + (scene.round ? -260 : 40), tipX), floor + wide + 24, falls ? value("cos", along(size, state.angle)) : "");
    if (!scene.bare) this.onWall.to(wall + 118 - (scene.round ? 8 : 0), Math.max(24, tipY), throws && !scene.thirds && !scene.program ? value("sin", high(size, state.angle)) : "");
    this.shine(joint, [tipX, tipY], scene, seconds);
    this.carry(tipX, tipY, scene);
    this.pull(joint, angle, scene);
    this.lose(joint, scene, seconds);
    if (!scene.string && !scene.program) for (const one of [this.note, this.under]) put(one, 0, 0, "");
    if (scene.load) put(this.note, 76, joint[1] + 10, `${state.told ? show(LOAD * along(ARM, 60)) : "?"} kg·cm`);
    else if (scene.asks && scene.wallOnly && !state.told) this.onWall.to(wall + 27, 112, "?");
    else if (scene === SCENES["learn-0"] && state.guess === 0) put(this.note, wall + 78, joint[1] - 20 * cm + 10, words.guessed, "start");
  }

  /** The angle: a white slice from the level up to the arm, and its number. */
  turn(joint, angle, { bare, string, round, thirds }) {
    const r = string ? 84 : bare ? 96 : round ? 74 : 104;
    this.sector.setAttribute("d", Math.abs(angle) < 0.5 ? "" : Math.abs(angle) > 359.5 ? `${arc(joint, r, angle)}Z` : `${arc(joint, r, angle)}L${joint.join(" ")}Z`);
    const tight = Math.abs(angle) < 34;
    const [x, y] = tight ? [joint[0] + r + 38, joint[1] + 48] : spot(joint, r + 38, angle / 2);
    put(this.degrees, x, y + (tight ? 0 : 9), string || thirds ? "" : `${show(this.state.angle)}°`);
  }

  /** The lamp above throws the shadow on the floor, the lamp at the side the one on the wall. */
  shine([x, y], [tipX, tipY], { lamps, floor, wall }, seconds) {
    this.now.light = follow(this.now.light, lamps ? 1 : 0, seconds * 5);
    this.light.style.opacity = this.now.light.toFixed(2);
    if (!lamps) return;
    const above = this.state.lamp === "above";
    this.lamps.above.style.opacity = above ? 1 : 0;
    this.lamps.side.style.opacity = above ? 0 : 1;
    this.beam.setAttribute("d", above ? `M${x - 34} 48H${wall - 20}V${floor}H${x - 34}Z` : `M34 130H${wall}V${y + 30}H34Z`);
    this.shade.setAttribute("d", above ? `M${x} ${y}L${tipX} ${tipY}V${floor}H${x}Z` : `M${x} ${y}L${tipX} ${tipY}H${wall}V${y}Z`);
  }

  /** In the question on torque a weight hangs at the end. */
  carry(x, y, { load }) {
    this.load.node.style.opacity = load ? 1 : 0;
    if (load) this.load.set(x, y, LOAD, `${LOAD} kg`, 1);
  }

  /** Radians: a string as long as the arm, laid round the circle once, twice, three times. */
  pull(joint, angle, { string, cm }) {
    this.string.setAttribute("d", string ? arc(joint, ARM * cm, angle) : "");
    if (!string) return this.knots.replaceChildren();
    const count = Math.floor(angle / RADIAN + 0.01);
    if (this.knots.children.length !== count * 2) this.knots.replaceChildren(...Array.from({ length: count }, (_, n) => {
      const [x, y] = spot(joint, ARM * cm + 40, (n + 1) * RADIAN);
      return [svg("path", { class: "knot", d: `M${at(spot(joint, ARM * cm - 15, (n + 1) * RADIAN))}L${at(spot(joint, ARM * cm + 15, (n + 1) * RADIAN))}` }), text(x, y + 10, String(n + 1), { class: "knot-number" })];
    }).flat());
    put(this.note, 400, 46, `${show(this.state.angle)}° = ${show(radians(this.state.angle), 2)} rad`);
    put(this.under, 0, 0, "");
  }

  /** The program that took 90 for radians: where its arm would stand, after 14 turns and a bit. */
  lose(joint, { program, cm, wall }) {
    const { state, words } = this;
    const shown = program && state.guess !== null;
    this.pale.node.style.opacity = shown ? 1 : 0;
    if (!program) return;
    const { rest } = turned(90);
    this.pale.set(joint, ARM * cm, rest);
    this.onWall.to(wall + 110, joint[1] - mistaken(ARM, 90) * cm, show(mistaken(ARM, 90)));
    put(this.note, joint[0], 34, words.program);
    put(this.under, joint[0], 668, shown ? words.fourteen : "");
    if (shown) this.rays.setAttribute("d", `${this.rays.getAttribute("d")}M${at(spot(joint, ARM * cm, rest))}H${wall}`);
  }
}
