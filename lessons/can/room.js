// The screens on what fits: how full a bus is, how long it may be, and what one finds when it is silent.

import { say, svg } from "../drawing/draw.js";
import { meter } from "../drawing/parts.js";
import { ASKED, HALF, ONE, RATES, ZERO, bitLasts, ends, load, mostBits, roundTrip, show } from "./can.js";
import { box, colour, seen, words } from "./pair.js";

const wire = (d, kind = "") => svg("path", { class: `wire thin ${kind}`, d });

// ---- 9 and Practice 3: how full ----

const [LEFT, LONG] = [60, 680]; // units: the left edge of the bars, and how long they are
const MOST = 28; // blocks in one round

/** One round as a bar of time, a block for each message, and below it how much of the bus is used. */
function filling(names, kilo, y = 0) {
  const speed = kilo * 1000;
  const blocks = Array.from({ length: MOST }, () => svg("rect", { class: "block", y: y + 130, height: 84, rx: 3 }));
  const [title, per] = [words(LEFT, y + 92, "", "", "start"), words(LEFT, y + 262, names.blocks, "small", "start")];
  const [used, percent] = [svg("rect", { class: "used-bar", x: LEFT, y: y + 390, height: 70 }), words(LEFT, y + 368, "", "large", "start")];
  return {
    node: svg("g", {}, title, svg("rect", { class: "empty-bar", x: LEFT, y: y + 130, width: LONG, height: 84 }), blocks, per, svg("rect", { class: "empty-bar", x: LEFT, y: y + 390, width: LONG, height: 70 }), used, percent,
      svg("path", { class: "goal-line", d: `M${LEFT + (LONG * HALF) / 100} ${y + 376}V${y + 484}` }), words(LEFT + (LONG * HALF) / 100, y + 516, names.half, "small"), words(LEFT + LONG, y + 494, "100%", "small", "end")),
    show(motors, rate, passed, known = true) {
      this.clock = ((this.clock ?? 0) + passed * 0.4) % 1.15;
      const round = 1e6 / rate; // µs
      const wide = ((mostBits(8) * 1e6) / speed / round) * LONG;
      const full = load(motors, rate, speed);
      const over = full > 100;
      blocks.forEach((one, n) => {
        const from = n * wide;
        const on = known && n < 2 * motors && from < LONG;
        seen(one, on);
        if (!on) return;
        one.setAttribute("x", LEFT + from + 1);
        one.setAttribute("width", Math.max(1.5, Math.min(wide, LONG - from) - 2));
        one.classList.toggle("back", n % 2 === 1);
        one.classList.toggle("over", over);
        one.style.opacity = !over && from / LONG > this.clock ? 0.25 : 1;
      });
      say(title, names.oneRound.replace("{v}", show(round / 1000, 1)));
      used.setAttribute("width", known ? (LONG * Math.min(100, full)) / 100 : 0);
      used.classList.toggle("over", over);
      say(percent, known ? `${show(full, 1)}%${over ? `: ${names.tooFull}` : ""}` : "? %");
    },
  };
}

function howFull(names) {
  const own = filling(names, 1000, 40);
  return { node: own.node, update: (_, { motors, rounds }, passed) => own.show(motors, rounds, passed) };
}
function askedFull(names) {
  const own = filling(names, ASKED.kilo, 40);
  return { node: own.node, update: (_, { told }, passed) => own.show(ASKED.motors, ASKED.rate, passed, told) };
}

// ---- 10: how long ----

const [NEAR, SPAN, WIDEST] = [120, 540, 250]; // x of the left part, units for the longest cable, and its m

function howLong(names) {
  const pairOf = [wire(""), wire("")];
  const [near, far] = [box(20, 120, 100, 100, "A"), svg("g", {}, box(0, 120, 100, 100, "B"))];
  const [metres, bead] = [words(0, 96, "", "large"), svg("g", {}, svg("circle", { class: "runner", r: 21 }), words(0, 10, "", "bit"))];
  const bar = (y, kind) => svg("rect", { class: kind, x: LEFT, y, height: 64 });
  const [whole, there, back] = [bar(420, "empty-bar"), bar(420, "used-bar"), bar(420, "used-bar pale")];
  whole.setAttribute("width", LONG);
  const [title, says, limit, verdict] = [words(LEFT, 392, "", "", "start"), words(LEFT, 526, "", "", "start"), svg("path", { class: "goal-line" }), words(LEFT, 620, "", "large", "start")];
  const [allowed, chips] = [words(0, 566, "", "small"), words(0, 460, names.chips, "small")];
  return {
    long: 2.6,
    node: [pairOf, near, far, metres, bead, whole, there, back, limit, title, says, allowed, chips, verdict],
    update(time, { metres: long, pace }) {
      const { kilo, metres: most } = RATES[pace];
      const end = NEAR + 60 + (SPAN - 60) * (long / WIDEST);
      pairOf.forEach((one, n) => {
        one.setAttribute("d", `M${NEAR} ${152 + n * 36}H${end}`);
        one.style.stroke = colour(ZERO[n]);
      });
      far.setAttribute("transform", `translate(${end} 0)`);
      metres.setAttribute("x", (NEAR + end) / 2);
      say(metres, `${long} m`);
      const way = Math.min(2, (time / 2.2) * 2);
      const x = NEAR + (way < 1 ? way : 2 - way) * (end - NEAR);
      bead.setAttribute("transform", `translate(${x} 270)`);
      say(bead.lastChild, way < 1 ? "1" : "0");
      const [bit, both] = [bitLasts(kilo), roundTrip(long)];
      const units = (ns) => Math.min(LONG, (ns / bit) * LONG);
      there.setAttribute("width", units(Math.min(1, way) * (both / 2)));
      back.setAttribute("x", LEFT + units(both / 2));
      back.setAttribute("width", Math.max(0, Math.min(LONG - units(both / 2), units(Math.max(0, way - 1) * (both / 2)))));
      for (const one of [there, back]) one.classList.toggle("over", long > most);
      limit.setAttribute("d", `M${LEFT + units(roundTrip(most))} 408V498`);
      allowed.setAttribute("x", Math.max(LEFT + 150, LEFT + units(roundTrip(most))));
      seen(chips, long <= most);
      chips.setAttribute("x", (LEFT + units(roundTrip(most)) + LEFT + LONG) / 2);
      say(allowed, names.reaches.replace("{v}", most));
      say(title, names.bitIs.replace("{v}", bit.toLocaleString("en")));
      say(says, names.thereAndBack.replace("{v}", both.toLocaleString("en")));
      say(verdict, long > most ? names.tooLong : names.shortEnough);
    },
  };
}

// ---- 11 and Practice 4: a silent bus ----

const SPOTS = [40, 236, 432]; // x of three parts
const TAPE = [250, 296]; // y of the two wires
const RESISTORS = { sixty: [1, 0, 1], single: [1, 0, 0], forty: [1, 1, 1] };

function silent(names, asked = false) {
  const pairOf = TAPE.map((y) => wire(`M60 ${y}H560`));
  const parts = SPOTS.map((x, n) => {
    const [body, says] = [svg("rect", { class: "part-body", x, y: 90, width: 150, height: 104, rx: 14 }), words(x + 75, 172, "", "on-dark small")];
    const drops = svg("path", { class: "drop-line", d: `M${x + 50} 194V${TAPE[0]}M${x + 90} 194V${TAPE[1]}` });
    const plug = svg("g", {}, svg("path", { class: "end-ohms", d: `M${x + 120} ${TAPE[0]}V${TAPE[1] + 80}M${x + 90} ${TAPE[1]}V${TAPE[1] + 80}H${x + 120}` }), svg("rect", { class: "resistor-body", x: x + 107, y: TAPE[1] + 14, width: 26, height: 50, rx: 6 }), words(x + 100, TAPE[1] + 116, "120 Ω", "small"));
    const joints = [[50, 0], [90, 1]].map(([off, n]) => svg("circle", { class: "joint-dot", cx: x + off, cy: TAPE[n], r: 7 }));
    plug.append(svg("circle", { class: "joint-dot", cx: x + 120, cy: TAPE[0], r: 7 }));
    return { body, says, plug, node: svg("g", {}, plug, drops, joints, body, words(x + 75, 132, asked ? names.two[n / 2] ?? "" : names.three[n], "on-dark small"), says) };
  });
  const tool = meter("VΩmA");
  const leads = svg("g", {}, svg("path", { class: "lead red", d: `M560 ${TAPE[0]}C600 ${TAPE[0]} 600 660 724 604` }), svg("path", { class: "lead black", d: `M560 ${TAPE[1]}C590 ${TAPE[1]} 580 690 682 604` }));
  const [finds, more] = [words(40, 520, "", "large", "start"), words(40, 566, "", "", "start")];
  const capsule = svg("g", {}, svg("rect", { class: "capsule", x: -38, y: -20, width: 76, height: 40, rx: 20 }), words(0, 9, "ID", ""));
  return {
    long: 2.4,
    node: [pairOf, parts.filter((_, n) => !asked || n !== 1).map((one) => one.node), leads, svg("g", { transform: "translate(588 312)" }, tool.node), capsule, finds, more],
    update(time, { fault, told }) {
      const shown = asked ? "alone" : fault;
      const measuring = shown in RESISTORS;
      const [title, note] = names.silent[asked && !told ? "asked" : shown];
      say(finds, title);
      say(more, note);
      const lies = RESISTORS[shown] ?? RESISTORS.sixty;
      parts.forEach(({ body, says, plug }, n) => {
        const kept = asked && !told && n > 0; // what is wrong with it is still asked
        const off = !kept && (measuring || (shown === "alone" ? n > 0 : n === 2));
        body.classList.toggle("asleep", off);
        say(says, kept ? "?" : off ? (shown === "mad" ? names.busOff : names.off) : n === 0 ? names.sends : names.works);
        seen(plug, lies[n]);
      });
      seen(leads, measuring);
      seen(tool.node, measuring);
      tool.dial(measuring ? "Ω" : "OFF");
      tool.show(measuring ? show(ends(lies.reduce((sum, one) => sum + one, 0)), 0) : "", "Ω");
      seen(capsule, !measuring);
      capsule.setAttribute("transform", `translate(${120 + ((time % 1.2) / 1.2) * 430} 273)`);
      pairOf.forEach((one, n) => (one.style.stroke = measuring ? "var(--loose)" : colour((time % 1.2 < 1 ? ZERO : ONE)[n])));
    },
  };
}

export const ROOM = { "learn-8": howFull, "learn-9": howLong, "learn-10": silent, "practice-2": askedFull, "practice-3": (names) => silent(names, true) };
