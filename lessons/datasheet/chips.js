// The screens with chips: both drivers beside their first pages, the letters on a chip, what is joined to which pin, and what a sheet does not say.

import { say, svg, text } from "../drawing/draw.js";
import { leaf } from "../drawing/leaf.js";
import { DRV, L298, WORST } from "./limits.js";
import { strip } from "./strip.js";

const line = (kind, d = "") => svg("path", { class: kind, d });
const rect = (kind, x = 0, y = 0, width = 0, height = 0, rx = 0) => svg("rect", { class: kind, x, y, width, height, rx });
const said = (x, y, words = "", kind = "beside-word", anchor = "middle") => text(x, y, words, { class: kind, "text-anchor": anchor });
const EIGHT = [0, 1, 2, 3, 4, 5, 6, 7];

/** A chip with eight legs on each side, its middle at (x, y), `wide` × `high`. From below one sees its pad, if it has one. */
function flat({ x, y, wide, high, printed = "", below = false, pad = false }) {
  const [left, top, step] = [x - wide / 2, y - high / 2, high / 8];
  const legs = EIGHT.flatMap((n) => [left - wide * 0.15, left + wide].map((at) => rect("chip-leg", at, top + step * (n + 0.28), wide * 0.15, step * 0.44)));
  return svg("g", { class: "flat-chip" }, legs, rect("chip-case", left, top, wide, high, wide * 0.05), pad ? rect("chip-pad", x - wide * 0.3, y - high * 0.3, wide * 0.6, high * 0.6, 3) : [], below ? [] : svg("circle", { class: "chip-dot", cx: left + wide * 0.16, cy: top + wide * 0.16, r: wide * 0.055 }), printed ? said(x, y + 10, printed, "chip-print") : []);
}

// ---- 1: two first pages ----

const MM = 9; // units for a millimetre: both chips are drawn in one scale
/** The L298 as one holds it: a metal back with a hole, a dark body, and 15 legs in a row. */
const large = (x, foot) => svg("g", {}, EIGHT.concat([8, 9, 10, 11, 12, 13, 14]).map((n) => rect("chip-leg", x - 8.9 * MM + n * 1.27 * MM - 3, foot - 5 * MM, 6, 5 * MM)), rect("chip-pad", x - 10 * MM, foot - 22 * MM, 20 * MM, 10 * MM, 3), svg("circle", { class: "chip-hole", cx: x, cy: foot - 19 * MM, r: 1.9 * MM }), rect("chip-case", x - 10 * MM, foot - 15.7 * MM, 20 * MM, 10.7 * MM, 3));

export function fronts(names) {
  const page = (x, { name, maker }, title, rows) => leaf({ x, y: 30, wide: 362, tall: 600, name, line: 50, lines: [{ small: maker }, { small: title }, ...Object.entries(rows).map(([key, words]) => ({ key, cells: [words] }))] });
  const pages = [page(8, DRV, "Dual H-Bridge Motor Driver", { volts: "2.7 to 10.8 V", amps: "1.5 A RMS per H-Bridge", loss: "Low on-resistance, 360 mΩ" }), page(380, L298, "Dual full-bridge driver", { volts: "Supply up to 46 V", amps: "Total DC current up to 4 A", loss: "Low saturation voltage" })];
  return {
    node: [pages.map((one) => one.node), flat({ x: 189, y: 480, wide: 4.4 * MM, high: 5 * MM }), said(189, 604, "5 mm", "leaf-word leaf-small"), large(561, 560), said(561, 604, "20 mm", "leaf-word leaf-small"), said(375, 676, names.sameScale, "note-word")],
    update: (_, { headline }) => pages.forEach((one) => one.light(headline)),
  };
}

// ---- 3: the letters behind the name ----

export function lettered(names) {
  const cards = Object.entries(DRV.cases).map(([key, { letters, marked, amps, warms }], n) => {
    const x = n ? 600 : 200;
    return { key, node: svg("g", { class: "case-card" }, rect("case-face", x - 184, 24, 368, 600, 16), said(x, 74, `DRV8833${letters}`, "sum-word on-stage"), flat({ x: x - 88, y: 218, wide: 128, high: 190 }), said(x - 88, 226, marked, "chip-print"), flat({ x: x + 90, y: 218, wide: 128, high: 190, below: true, pad: key === "pwp" }), said(x - 86, 350, names.above, "note-word"), said(x + 92, 350, names.below, "note-word"), said(x, 432, `${amps} A RMS`, "sum-word on-stage"), said(x, 476, names.allDay, "note-word"), said(x, 548, `${warms} °C/W`, "sum-word on-stage"), said(x, 592, names.toAir, "note-word")) };
  });
  return { node: [cards.map((one) => one.node), said(400, 672, names.larger, "note-word")], update: (_, { which }) => cards.forEach((one) => one.node.classList.toggle("lit", one.key === which)) };
}

// ---- 9: pins, and what is joined to them ----

const LEFT = ["nSLEEP", "AOUT1", "AISEN", "AOUT2", "BOUT2", "BISEN", "BOUT1", "nFAULT"];
const RIGHT = ["AIN1", "AIN2", "VINT", "GND", "VM", "VCP", "BIN2", "BIN1"];
const GROUPS = {
  logic: { pins: ["AIN1", "AIN2", "BIN1", "BIN2"], says: "VIH  min 2 V" },
  sleep: { pins: ["nSLEEP"], says: "VIH  min 2.5 V" },
  power: { pins: ["VM", "GND"], says: "VM  2.7 to 10.8 V" },
  caps: { pins: ["VINT", "VM", "VCP"], says: "10 µF, 2.2 µF, 0.01 µF" },
  motors: { pins: ["AOUT1", "AOUT2", "BOUT1", "BOUT2"], says: "AOUT1, AOUT2: motor winding A" },
};
export function pinned(names) {
  const [TOP, STEP, A, B] = [84, 66, 290, 510];
  const y = (n) => TOP + n * STEP;
  const pins = [...LEFT.map((name, n) => ({ name, n, x: A, way: -1 })), ...RIGHT.map((name, n) => ({ name, n, x: B, way: 1 }))].map(({ name, n, x, way }) => ({ name, node: svg("g", { class: "pin-of" }, rect("pin-lit", way < 0 ? x + 2 : x - 104, y(n) - 24, 102, 46, 6), rect("chip-leg", way < 0 ? x - 34 : x, y(n) - 9, 34, 18), text(x - way * 10, y(n) + 9, name, { class: "pin-name", "text-anchor": way < 0 ? "start" : "end" })) }));
  const wire = (d) => line("pin-wire", d);
  const stub = (n, words, way, long = 40) => [wire(`M${way < 0 ? A - 34 : B + 34} ${y(n)}h${way * long}`), said(way < 0 ? A - 34 - long - 10 : B + 34 + long + 10, y(n) + 9, words, "pin-word", way < 0 ? "end" : "start")];
  const motor = (from, to, name) => [wire(`M${A - 34} ${y(from)}H150V${y(to)}H${A - 34}`), svg("circle", { class: "motor-sign", cx: 150, cy: (y(from) + y(to)) / 2, r: 34 }), said(150, (y(from) + y(to)) / 2 + 11, name, "sum-word")];
  const capacitor = (n, words) => {
    const [x, middle] = [590, y(n) + STEP / 2];
    return [wire(`M${x} ${y(n)}V${middle - 7}M${x} ${middle + 7}V${y(n + 1)}`), line("plate", `M${x - 22} ${middle - 7}h44M${x - 22} ${middle + 7}h44`), said(x + 32, middle + 9, words, "pin-word", "start")];
  };
  const right = B + 34;
  const says = said(400, 670, "", "sum-word on-stage");
  return {
    node: [rect("chip-case", A, 40, B - A, 550, 10), pins.map((one) => one.node), motor(1, 3, "A"), motor(4, 6, "B"), stub(0, names.brain, -1), stub(7, names.brain, -1), stub(2, "0 V", -1, 14), stub(5, "0 V", -1, 14), stub(0, names.brain, 1), stub(1, names.brain, 1), stub(6, names.brain, 1), stub(7, names.brain, 1),
      wire(`M${right} ${y(2)}H590M${right} ${y(3)}H740M${right} ${y(4)}H740M${right} ${y(5)}H590`), said(748, y(3) + 9, "0 V", "pin-word", "start"), said(748, y(4) + 9, "6 V", "pin-word", "start"), capacitor(2, "2.2 µF"), capacitor(3, "10 µF"), capacitor(4, "0.01 µF"), says],
    update(_, { group }) {
      pins.forEach((one) => one.node.classList.toggle("lit", GROUPS[group].pins.includes(one.name)));
      say(says, GROUPS[group].says);
    },
  };
}

// ---- 10: what a sheet does not say ----

export function gapped(names) {
  const own = strip({ x: 300, wide: 130 });
  own.show({ name: names.inChip, most: 150, zones: [[0, 85, "works"], [85, 150, "grey"]], notes: [[118, names.silent], [85, "85 °C", true], [48, `max ${WORST} Ω`], [0, "0 °C", true], [150, "150 °C", true]] });
  const page = (x, revision, row) => leaf({ x, y: 120, wide: 380, tall: 400, name: DRV.name, number: revision, line: 56, columns: [[0, "start"]], lines: [{ title: "7.1 Overview" }, { small: "… output current up to" }, { key: "row", cells: [row] }], foot: revision === "SLVSAR1E" ? "REVISED JULY 2015" : "REVISED MARCH 2015" });
  const [old, fresh] = [page(12, "SLVSAR1D", "700 mA RMS"), page(408, "SLVSAR1E", "1.5 A RMS")];
  fresh.light("row");
  const errata = leaf({ x: 60, y: 100, wide: 680, name: "ESP32-S3", number: "Series SoC Errata", line: 62, columns: [[0, "start"]], lines: [{ title: "[ADC-183]" }, { small: "The Digital Controller (DMA)" }, { small: "of SAR ADC2 Cannot Work" }, { small: "" }, { key: "row", cells: ["Affected revisions: v0.0 v0.1 v0.2"] }, { small: "Solution: No fix scheduled." }] });
  errata.light("row");
  const twin = (x, code, words) => [flat({ x, y: 300, wide: 230, high: 300 }), said(x, 290, "ATMEGA328", "chip-print"), said(x, 340, code, "chip-print"), said(x, 520, words, "beside-word")];
  const views = { silent: [own.node], revision: [old.node, fresh.node], errata: [errata.node], fake: [twin(210, "1004", names.real), twin(590, "0723", names.fake), said(400, 620, names.bought, "note-word")] };
  const groups = Object.fromEntries(Object.entries(views).map(([name, all]) => [name, svg("g", {}, all)]));
  return { node: Object.values(groups), update: (_, { gap }) => Object.entries(groups).forEach(([name, one]) => (one.style.display = name === gap ? "" : "none")) };
}
