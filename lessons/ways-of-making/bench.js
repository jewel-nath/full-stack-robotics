// Build: a strip of carton that is folded and measured, the holder out of the same carton, two plates with a tab and a slot, and a marble in clay.

import { follow, put, svg, text } from "../drawing/draw.js";
import { distance, height } from "../drawing/force.js";
import { ruler } from "../drawing/parts.js";
import { drawn } from "./bent.js";
import { line, rect, said, see, sheetL, word } from "./parts.js";
import { HOLDER, cut, folded, show } from "./ways.js";

const FLAT = { x: 150, y: 250, mm: 5 }; // the strip as it is drawn and pressed
const BENT = { x: 280, y: 590, mm: 5 };
const ball = (x, y, r = 62) => svg("circle", { class: "marble", cx: x, cy: y, r });

/** A flat piece of carton from above, `long` mm, with the waves inside along it and a line for its fold. */
function piece() {
  const [face, waves, fold, long, near, says] = [rect("carton", FLAT.x, FLAT.y - 180, 0, 180), line("carton-waves"), line("fold-line"), distance(), distance(), said("beside-word", "start")];
  return {
    node: svg("g", {}, face, waves, fold, long.node, near.node, says),
    set(mm, foldAt, { marked, pressed, words = "" }) {
      const wide = mm * FLAT.mm;
      face.setAttribute("width", wide);
      waves.setAttribute("d", Array.from({ length: 11 }, (_, n) => `M${FLAT.x} ${FLAT.y - 165 + n * 15}h${wide}`).join(""));
      const x = FLAT.x + foldAt * FLAT.mm;
      fold.setAttribute("d", marked ? `M${x} ${FLAT.y - 180}v180` : "");
      fold.classList.toggle("pressed", pressed);
      long.set(FLAT.x, FLAT.x + wide, FLAT.y + 50, `${show(mm, 1)} mm`);
      near.set(FLAT.x, marked ? x : FLAT.x, FLAT.y - 200, marked ? `${show(foldAt)} mm` : "");
      put(says, x + 16, FLAT.y - 82, marked ? words : "", "start");
    },
  };
}

export class Bench {
  constructor({ names, kit }, state) {
    Object.assign(this, { state, names, degrees: 0, lifted: 0, pressed: 0 });
    this.strip = piece();
    this.cutting = piece();
    this.ells = [0, 1].map(() => ({ own: sheetL(BENT), up: height(), deep: distance() }));
    this.adds = said();
    this.tab = this.tabbed(names);
    this.clay = this.pressing(names);
    const ell = ({ own, up, deep }) => svg("g", { class: "of-carton" }, own.node, up.node, deep.node);
    this.views = [
      this.things(kit),
      svg("g", {}, this.strip.node, ell(this.ells[0]), this.adds),
      svg("g", {}, this.cutting.node, ell(this.ells[1])),
      this.tab.node,
      this.clay.node,
    ];
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.views);
  }

  things(names) {
    const drawings = {
      carton: svg("g", {}, rect("carton", -120, -80, 240, 130), line("carton-waves", Array.from({ length: 8 }, (_, n) => `M-120 ${-70 + n * 16}h240`).join("")), rect("carton", -120, 50, 240, 12)),
      tools: svg("g", {}, svg("g", { transform: "translate(-120 6)" }, ruler(24, 10)), svg("g", { class: "scissors", transform: "translate(-50 -40) rotate(-60) scale(1.7)" }, line("", "M0 -40L5 4L-1 4Z"), line("", "M4 -40L-3 4L3 4Z"), svg("circle", { cx: -8, cy: 14, r: 9 }), svg("circle", { cx: 10, cy: 14, r: 9 })), svg("g", { transform: "translate(70 -44) rotate(20)" }, rect("pen", -60, -7, 110, 14, 7), line("pen-tip", "M50 -6L70 0L50 6Z"))),
      clay: line("clay", "M-120 50Q-140 -20 -70 -46Q0 -78 72 -44Q140 -14 120 50Z"),
      marble: svg("g", {}, rect("film", -20, -56, 150, 106, 6), ball(-60, 6, 40)),
    };
    return svg("g", {}, Object.entries(names).map(([name, [what, job]], n) => svg("g", { transform: `translate(${n % 2 ? 590 : 210} ${n < 2 ? 160 : 480})` }, drawings[name], text(0, 118, what, { class: "kit-name" }), text(0, 152, job, { class: "kit-job" }))));
  }

  /** A plate that stands, with a slot below, and a lying one whose tab goes into it. Seen from behind and above, drawn slanted. */
  tabbed(names) {
    const [X, Y, SIZE, SLOT, HIGH] = [230, 420, 300, 100, 20];
    const middle = X + SIZE / 2;
    const standing = svg("g", {}, line("carton", `M${X} ${Y}V${Y - SIZE}H${X + SIZE}V${Y}H${middle + SLOT / 2}V${Y - HIGH}H${middle - SLOT / 2}V${Y}Z`));
    const SLANT = 0.45;
    const lying = line("carton", `M${X} ${Y}H${middle - SLOT / 2}l${HIGH * SLANT} ${-HIGH}h${SLOT}l${-HIGH * SLANT} ${HIGH}H${X + SIZE}l${-SIZE * 0.42 * SLANT} ${SIZE * 0.42}H${X - SIZE * 0.42 * SLANT}Z`);
    const [tab, slot] = [word(middle, Y + 34, "tab"), word(middle, Y - HIGH - 16, "slot")];
    let far = 1;
    return {
      node: svg("g", {}, standing, lying, tab, slot, word(X + SIZE + 20, Y - 150, names.plate, "start"), word(X + SIZE + 20, Y + 90, names.foot, "start")),
      set({ ticks, tried }, passed) {
        this.clock = (this.clock ?? 0) + passed;
        const goal = ticks > 2 ? (tried ? 0.5 - 0.5 * Math.cos(this.clock * 1.6) : 0) : 1;
        far = follow(far, goal, passed * 5);
        const move = `translate(${-100 * far * SLANT} ${100 * far})`;
        for (const [one, from] of [[standing, 1], [slot, 1], [lying, 2], [tab, 2]]) one.style.opacity = ticks < from ? 0.4 : 1; // pale while it is still to be cut
        for (const one of [lying, tab]) one.setAttribute("transform", move);
      },
    };
  }

  /** The lump of clay in a cut, with the marble pressed in less than half, and then deeper. */
  pressing(names) {
    const [X, TOP, R] = [400, 380, 62];
    const [lump, film, marble, says, ring] = [line("clay"), line("film-line"), ball(X, 0, R), said(), svg("circle", { class: "catch-ring", r: 88, cx: X, cy: TOP + 22 })];
    let [down, up] = [-1.6, 0];
    return {
      node: svg("g", {}, lump, film, marble, ring, rect("wood", 90, 560, 620, 22, 3), says, word(X, 536, names.clay)),
      set({ ticks, tried }, passed) {
        const deep = ticks > 2;
        const goal = ticks === 0 ? -1.6 : ticks === 1 ? -1.25 : deep ? 0.6 : -0.4; // of its radius, how far its middle lies below the top
        down = follow(down, goal, passed * 4);
        this.clock = tried ? (this.clock ?? 0) + passed : 0;
        const pulls = tried ? 5 * Math.abs(Math.sin(this.clock * 2.4)) : 0;
        up = pulls;
        marble.setAttribute("cy", TOP + down * R - up);
        const middle = deep ? 0.6 : -0.4;
        const half = R * Math.sqrt(1 - middle ** 2); // of the opening
        const large = deep ? 1 : 0;
        const hollow = ticks > 1 ? `H${X - half}A${R} ${R} 0 ${large} 0 ${X + half} ${TOP}` : "";
        lump.setAttribute("d", `M170 560Q150 ${TOP + 30} 210 ${TOP}${hollow}H590Q650 ${TOP + 30} 630 560Z`);
        film.setAttribute("d", ticks > 0 ? `M210 ${TOP}${hollow}H590` : "");
        see(ring, tried);
        put(says, X, 250, ticks > 1 ? names[deep ? "deep_in" : "half_in"] : "");
      },
    };
  }

  open(index) {
    this.index = index;
    this.views.forEach((view, n) => (view.style.display = n === index ? "" : "none"));
  }

  /** The folded piece in a cut, with its two outer sizes. */
  fold({ own, up, deep }, on, sizes, words, passed) {
    this.degrees = follow(this.degrees, on ? 90 : 0, passed * 4);
    const shape = own.set(folded(this.state.carton), ...sizes, this.degrees);
    const done = this.degrees > 88;
    see(own.node, on);
    up.set(done ? BENT.y - sizes[0] * BENT.mm : 0, done ? BENT.y : 0, BENT.x + sizes[1] * BENT.mm + 150, done ? words[0] : "");
    deep.set(BENT.x, done ? BENT.x + sizes[1] * BENT.mm : BENT.x, BENT.y + 52, done ? words[1] : "");
    return shape;
  }

  update(passed) {
    const { index, state, names } = this;
    const { ticks, outer } = state;
    const { more, flat, fold } = cut(outer);
    if (index === 1) {
      this.strip.set(100, 50, { marked: ticks > 1, pressed: ticks > 1, words: names.score });
      this.strip.node.style.opacity = ticks ? 1 : 0.4; // still to be cut
      const half = show(outer / 2, 2);
      this.fold(this.ells[0], ticks > 2, [outer / 2, outer / 2], ticks > 3 ? [`${half} mm`, `${half} mm`] : ["? mm", "? mm"], passed);
      put(this.adds, 140, 440, ticks > 3 ? `${half} + ${half} = ${show(outer, 1)} mm` : "");
    } else if (index === 2) {
      this.cutting.set(flat, fold, { marked: true, pressed: ticks > 1 });
      this.fold(this.ells[1], ticks > 1, [HOLDER.tall, 18], state.told ? ["33 mm", "18 mm"] : [names.tall_ask, names.tall_ask], passed);
    } else if (index === 3) this.tab.set(state, passed);
    else if (index === 4) this.clay.set(state, passed);
  }
}
