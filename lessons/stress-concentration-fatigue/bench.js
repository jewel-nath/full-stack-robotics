// Build: a strip of paper with two round bites and two slits, pulled until it tears; then paper clips, bent to and fro, whose counts foretell each other.

import { follow, put, say, svg, text } from "../drawing/draw.js";
import { ruler } from "../drawing/parts.js";

const [LEFT, TOP, MM] = [70, 250, 3.3]; // the strip, 200 × 30 mm
const [LONG, WIDE, STAYS] = [200, 30, 10]; // mm. STAYS is what is left between the cuts
const [BITE, SLIT] = [60, 140]; // mm from the left end
const COIN = 12.5; // mm, the radius of the coin
const ANGLES = { 3: 90, 4: 45, 5: 180 }; // what is bent on which screen

const x = (mm) => LEFT + mm * MM;
const y = (mm) => TOP + mm * MM;
const line = (kind, d = "") => svg("path", { class: kind, d });
const cut = (WIDE - STAYS) / 2; // mm: how deep a bite and a slit are
const half = Math.sqrt(COIN ** 2 - (COIN - cut) ** 2); // mm: how wide the coin's bite is at the edge, from its middle

/** The outline of the strip between two places along it. */
function outline(from, to, bitten, slit) {
  const arc = (way) => (bitten && from < BITE && to > BITE ? (way > 0 ? `H${x(BITE - half)}A${COIN * MM} ${COIN * MM} 0 0 0 ${x(BITE + half)} ${y(0)}` : `H${x(BITE + half)}A${COIN * MM} ${COIN * MM} 0 0 0 ${x(BITE - half)} ${y(WIDE)}`) : "");
  const nick = (way) => (slit && from < SLIT && to > SLIT ? (way > 0 ? `H${x(SLIT) - 1.5}V${y(cut)}h3V${y(0)}` : `H${x(SLIT) + 1.5}V${y(WIDE - cut)}h-3V${y(WIDE)}`) : "");
  return `M${x(from)} ${y(0)}${arc(1)}${nick(1)}H${x(to)}V${y(WIDE)}${nick(-1)}${arc(-1)}H${x(from)}Z`;
}

/** A paper clip that lies flat: its outer loop in grey, its inner one, which is bent, in ink. */
const clip = (inner = "") => svg("g", {}, line("clip-wire", "M34 -44V46Q34 74 6 74Q-22 74 -22 46V-52Q-22 -72 -2 -72"), line(`clip-wire ${inner}`, "M-2 -72Q18 -72 18 -52V40Q18 56 5 56Q-8 56 -8 42V-34"));

export class Bench {
  now = { time: 0, torn: 0, bars: {} };

  constructor({ names, kit }, state) {
    Object.assign(this, { state, names });
    this.kit = this.things(kit);
    this.pieces = [svg("path", { class: "strip-paper" }), svg("path", { class: "strip-paper" })];
    this.marks = line("pencil-marks", [BITE, SLIT].flatMap((at) => [cut, WIDE - cut].map((down) => `M${x(at) - 14} ${y(down)}h28`)).join(""));
    this.coins = svg("g", {}, [cut - COIN, WIDE - cut + COIN].map((down) => svg("circle", { class: "coin", cx: x(BITE), cy: y(down), r: COIN * MM })));
    this.tape = svg("g", {}, [0, LONG - 14].map((at) => svg("rect", { class: "tape", x: x(at), y: y(-1), width: 14 * MM, height: (WIDE + 2) * MM })));
    this.says = [text(x(BITE), y(WIDE) + 92, names.bites, { class: "beside-word" }), text(x(SLIT), y(WIDE) + 92, names.slits, { class: "beside-word" })];
    this.strip = svg("g", {}, this.pieces, this.marks, this.coins, this.tape, this.says);
    this.corner = svg("path", { class: "strip-paper" });
    this.moving = line("clip-wire inner");
    this.count = text(400, 480, "", { class: "sum-word on-stage" });
    this.angle = text(0, 0, "", { class: "beside-word" });
    this.rows = Object.fromEntries([180, 90, 45].map((degrees, n) => [degrees, { bar: svg("rect", { class: "count-bar", x: 190, y: 460 + n * 66, height: 44, rx: 4 }), says: text(0, 0, "", { class: "beside-word", "text-anchor": "start" }), name: text(170, 492 + n * 66, `${degrees}°`, { class: "beside-word", "text-anchor": "end" }) }]));
    this.bent = svg("g", {}, svg("g", { transform: "translate(110 196) scale(1.35)" }, clip("inner")), text(110, 350, names.clip, { class: "note-word" }), text(530, 380, names.side, { class: "note-word" }), this.corner, line("clip-wire", "M400 330H640"), this.moving, this.angle, this.count, (this.table = svg("g", {}, Object.values(this.rows).map((one) => [one.name, one.bar, one.says]))));
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.kit, this.strip, this.bent);
  }

  things(names) {
    const drawings = {
      clips: svg("g", {}, [-70, 0, 70].map((at) => svg("g", { transform: `translate(${at} 0) scale(0.95)` }, clip()))),
      paper: svg("path", { class: "strip-paper", d: "M-64 74V-78H64V74Z" }),
      tools: svg("g", {}, svg("g", { transform: "translate(-120 10)" }, ruler(24, 10)), svg("circle", { class: "coin", cx: 0, cy: -44, r: 36 })),
      glasses: svg("g", {}, svg("rect", { class: "lens", x: -92, y: -34, width: 78, height: 62, rx: 22 }), svg("rect", { class: "lens", x: 14, y: -34, width: 78, height: 62, rx: 22 }), line("frame-line", "M-14 -14Q0 -26 14 -14M-92 -12L-112 -26M92 -12L112 -26")),
    };
    return svg("g", {}, Object.entries(names).map(([name, [what, job]], n) => svg("g", { transform: `translate(${n % 2 ? 590 : 210} ${n < 2 ? 160 : 480})` }, drawings[name], text(0, 118, what, { class: "kit-name" }), text(0, 152, job, { class: "kit-job" }))));
  }

  open(index) {
    this.index = index;
    Object.assign(this.now, { time: 0, torn: 0 });
    this.kit.style.display = index ? "none" : "";
    this.strip.style.display = index === 1 || index === 2 ? "" : "none";
    this.bent.style.display = index > 2 ? "" : "none";
    this.table.style.display = index > 3 ? "" : "none";
  }

  update(seconds) {
    this.now.time += seconds;
    if (this.index === 1 || this.index === 2) this.tear(seconds);
    else if (this.index > 2) this.bend(seconds);
  }

  tear(seconds) {
    const { now, index, pieces } = this;
    const { ticks, tried } = this.state;
    const done = index === 2 ? 9 : ticks;
    const torn = index === 2 && tried;
    now.torn = follow(now.torn, torn ? 34 : 0, seconds * 4);
    pieces[0].setAttribute("d", outline(0, torn ? SLIT : LONG, done > 2, done > 3));
    pieces[1].setAttribute("d", torn ? outline(SLIT, LONG, false, false) : "");
    if (torn) { // each half keeps its side of the slits, and between them the paper is ragged
      const ragged = (way) => Array.from({ length: 8 }, (_, n) => `L${x(SLIT) + way * (n % 2 ? 5 : -2)} ${y(cut + (STAYS * (n + 0.5)) / 8)}`).join("");
      pieces[0].setAttribute("d", outline(0, SLIT, true, false).replace(`H${x(SLIT)}V${y(WIDE)}`, `H${x(SLIT)}V${y(cut)}${ragged(1)}L${x(SLIT)} ${y(WIDE - cut)}V${y(WIDE)}`));
      pieces[1].setAttribute("d", `M${x(SLIT)} ${y(0)}H${x(LONG)}V${y(WIDE)}H${x(SLIT)}V${y(WIDE - cut)}${ragged(1).split("L").slice(1).reverse().map((one) => `L${one}`).join("")}L${x(SLIT)} ${y(cut)}Z`);
    }
    pieces[1].setAttribute("transform", `translate(${now.torn.toFixed(1)} 0)`);
    this.tape.lastChild.setAttribute("transform", `translate(${now.torn.toFixed(1)} 0)`);
    this.marks.style.opacity = index === 1 && done > 1 ? 1 : 0;
    this.coins.style.opacity = index === 1 && done === 2 ? 1 : 0;
    this.tape.style.opacity = done > 4 ? 1 : 0;
    this.says[0].style.opacity = done > 2 ? 1 : 0;
    this.says[1].style.opacity = done > 3 ? 1 : 0;
  }

  bend(seconds) {
    const { now, index, state, names } = this;
    const { first, second, ticks, told } = state;
    const most = ANGLES[index];
    const broken = index === 3 ? ticks >= 5 : index === 4 && told; // what is only foretold has not broken yet
    const swing = broken ? 1 : 0.5 - 0.5 * Math.cos(now.time * 3);
    const turn = (most * swing * Math.PI) / 180;
    const [px, py, long] = [400, 316, 190];
    const off = broken ? 26 : 0;
    this.moving.setAttribute("d", `${broken ? "" : `M400 330Q${px - 12} 323 ${px} ${py}`}M${px - off} ${py - off / 2}L${(px - off + long * Math.cos(turn)).toFixed(1)} ${(py - off / 2 - long * Math.sin(turn)).toFixed(1)}`);
    this.corner.setAttribute("d", most === 90 ? `M400 312V122H590V312Z` : most === 45 ? "M400 312L590 122V312Z" : "M210 312H590V306H210Z");
    put(this.angle, most === 180 ? 400 : 660, most === 180 ? 90 : 200, `${most}°`);
    put(this.count, 400, 480, index === 3 && broken ? names.count.replace("{n}", first) : "");
    if (index === 3) return;
    const counts = { 90: first, 45: index === 5 || told ? second : null, 180: index === 5 && told ? state.third : null };
    const unit = 420 / Math.max(first, second, 1);
    for (const [degrees, { bar, says }] of Object.entries(this.rows)) {
      const n = counts[degrees];
      now.bars[degrees] = follow(now.bars[degrees] ?? 0, (n ?? 0) * unit, seconds * 5);
      bar.setAttribute("width", Math.max(0, now.bars[degrees]).toFixed(1));
      says.setAttribute("x", 204 + now.bars[degrees]);
      says.setAttribute("y", this.rows[degrees].name.getAttribute("y"));
      say(says, n === null ? "?" : degrees === "180" ? names.foretold.replace("{n}", n) : String(n)); // that one is foretold, not counted
    }
  }
}
