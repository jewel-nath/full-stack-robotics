// The pictures of Build: what one needs, the ramp of two books, the four wires, what the chip says flat and on the ramp, and a minute at rest.

import { put, svg, text, tint } from "../drawing/draw.js";
import { arrow, distance, height } from "../drawing/force.js";
import { PINS, motionBoard, motionEdge } from "../drawing/motion.js";
import { table } from "../drawing/notes.js";
import { papers } from "../drawing/papers.js";
import { books, cable, ruler } from "../drawing/parts.js";
import { pencil } from "../drawing/sheet.js";
import { EXAMPLE, LSM, PRINTED, RAMP, SHARE, drift, joined, record, said as says, show, slope } from "./chip.js";
import { line, said, turned } from "./scenes.js";

const [LEFT, RIGHT] = [130, 740];
const [Y1, Y2] = [250, 560]; // of the two tables on the screen "zero"

/** Which pins each wire joins, and the line of the list that puts it on. */
export const WIRES = [{ from: "GND", to: "GND", line: 1 }, { from: "3V3", to: "VCC", line: 2 }, { from: "21", to: "SDA", line: 3 }, { from: "22", to: "SCL", line: 4 }];
export const PLUG = 5; // the line of the list in which the USB cable goes in

/** A board with an ESP32 from above, upright, with the four pins that are used at its right edge. */
function brain({ named = true } = {}) {
  const names = ["3V3", "GND", "22", "21"];
  const at = (n) => 60 + n * 44;
  return {
    pins: Object.fromEntries(names.map((name, n) => [name, [176, at(n)]])),
    node: svg("g", {}, names.map((_, n) => svg("rect", { class: "steel", x: 140, y: at(n) - 4, width: 40, height: 8, rx: 2 })), svg("rect", { class: "brain-plate", width: 150, height: 290, rx: 10 }), svg("rect", { class: "steel", x: 14, y: 16, width: 62, height: 84, rx: 4 }), svg("rect", { class: "steel", x: 48, y: 262, width: 54, height: 40, rx: 5 }),
      named ? [text(75, 248, "ESP32", { class: "motion-mark" }), names.map((name, n) => text(142, at(n) + 9, name, { class: "motion-pin of-brain", "text-anchor": "end" }))] : []),
  };
}

/** A ramp: a hard cover whose upper edge lies on a book, true to scale. `set({ high, far }, size)` in cm, with `size` units for one. It begins at (x, y), and what comes back is where it touches the book. */
function ramp(x, y) {
  const [book, pages, cover, rider] = [svg("rect", { class: "book-cover", rx: 4 }), svg("rect", { class: "pages" }), line("cover-line"), svg("g", {}, motionEdge(90))];
  return {
    node: svg("g", {}, book, pages, cover, rider),
    set({ high, far }, size) {
      const [wide, tall] = [14 * size, high * size];
      for (const [name, value] of Object.entries({ x: x + far * size, y: y - tall, width: wide, height: tall })) book.setAttribute(name, value);
      for (const [name, value] of Object.entries({ x: x + far * size + wide - 14, y: y - tall + 4, width: 14, height: Math.max(0, tall - 8) })) pages.setAttribute(name, value);
      const [dx, dy] = [far * size, -tall];
      const long = Math.hypot(dx, dy);
      cover.setAttribute("d", `M${x} ${y - 5}l${dx + (dx / long) * 26} ${dy + (dy / long) * 26}`);
      const lean = slope(high, far);
      turned(rider, x + dx * 0.5 + (dy / long) * 10, y + dy * 0.5 - (dx / long) * 10, lean);
      return [x + dx, y + dy];
    },
  };
}

const KIT = { // where each thing stands, and which way of measuring needs it
  books: { at: [130, 170], ways: ["phone", "board"] }, ruler: { at: [400, 170], ways: ["phone", "board"] }, phone: { at: [670, 170], ways: ["phone"] },
  brain: { at: [130, 400], ways: ["board"] }, sensor: { at: [400, 400], ways: ["board"] }, wires: { at: [670, 400], ways: ["board"] }, cable: { at: [130, 590], ways: ["board"] }, page: { at: [400, 590], ways: ["phone", "board", "example"] },
};
const scaled = (size, node, x = 0, y = 0) => svg("g", { transform: `translate(${x} ${y}) scale(${size})` }, node);
const drawings = {
  books: () => books(3), ruler: () => scaled(1, ruler(9, 15), -68, -10),
  phone: () => svg("rect", { class: "phone-case", x: -40, y: -140, width: 80, height: 140, rx: 12 }),
  brain: () => scaled(0.48, brain({ named: false }).node, -40, -146), sensor: () => scaled(0.6, motionBoard({ named: false }).node, 0, -92),
  wires: () => svg("g", {}, [0, 1, 2, 3].map((n) => svg("g", { class: "loose", "data-volts": "loose" }, svg("path", { d: `M-64 ${-70 + n * 16}c34 -28 74 28 124 -4` })))),
  cable: () => svg("g", { class: "loose", "data-volts": "loose" }, svg("path", { d: "M-50 -24c10 -70 90 -70 100 0" }), svg("rect", { class: "steel", x: -60, y: -26, width: 22, height: 26, rx: 3 }), svg("rect", { class: "steel", x: 40, y: -26, width: 22, height: 26, rx: 3 })),
  page: () => svg("g", {}, svg("rect", { class: "paper-sheet", x: -62, y: -84, width: 124, height: 78, rx: 6 }), svg("path", { class: "drawn", d: "M-46 -22L-14 -40L14 -36L46 -64" })),
};

export const BENCH = {
  kit: (names, words) => {
    const items = Object.keys(words).map((name) => {
      const [x, y] = KIT[name].at;
      return { name, node: svg("g", { class: "kit-item", transform: `translate(${x} ${y})` }, drawings[name](), text(0, 34, words[name][0], { class: "kit-name" }), text(0, 62, words[name][1], { class: "kit-job" })) };
    });
    return { node: items.map((one) => one.node), update(_, { way }) { for (const { name, node } of items) node.classList.toggle("not-now", !KIT[name].ways.includes(way)); } };
  },

  ramp: () => {
    const [X, Y] = [130, 440];
    const own = ramp(X, Y);
    const [high, far, words, arc] = [height(), distance(), said("sum-word on-stage", "end"), line("lean-arc")];
    return {
      node: [own.node, svg("rect", { class: "table-top", x: -900, y: Y, width: 2600, height: 12 }), arc, high.node, far.node, words],
      update(_, state) {
        const cm = Math.min(16, 636 / (state.far + 21)); // so that it fits
        const [x, y] = own.set(state, cm);
        const lean = slope(state.high, state.far);
        far.set(X, x, Y + 74, `${state.far} cm`);
        high.set(y, Y, x + 14 * cm + 114, `${show(state.high)} cm`);
        const r = 96;
        arc.setAttribute("d", `M${X + r} ${Y}A${r} ${r} 0 0 0 ${X + r * Math.cos((lean * Math.PI) / 180)} ${Y - r * Math.sin((lean * Math.PI) / 180)}`);
        words.textContent = `${show(lean)}°`;
        words.setAttribute("x", X - 12);
        words.setAttribute("y", Y - 20);
      },
    };
  },

  wire: () => {
    const [main, sensor] = [brain(), motionBoard()];
    const [A, B] = [{ x: 70, y: 220 }, { x: 560, y: 210, size: 1.25 }];
    const from = (name) => [A.x + main.pins[name][0], A.y + main.pins[name][1]];
    const to = (name) => [B.x + B.size * sensor.pins[name][0], B.y + B.size * sensor.pins[name][1]];
    const cables = WIRES.map((one) => {
      const [[x1, y1], [x2, y2]] = [from(one.from), to(one.to)];
      const deep = 470 + PINS.indexOf(one.to) * 34;
      const way = cable([x1, y1], [x1 + 60, y1, x2, deep + 60, x2, y2]);
      return { ...one, node: svg("g", { class: "cable" }, svg("path", { d: way.d, pathLength: 1 })) };
    });
    const usb = svg("g", { class: "cable" }, svg("path", { d: `M${A.x + 75} 720V${A.y + 300}`, pathLength: 1 }));
    usb.style.setProperty("--own", "var(--thing)");
    const spots = [0, 1].map(() => svg("circle", { class: "next-spot" }));
    return {
      node: [svg("g", { transform: `translate(${A.x} ${A.y})` }, main.node), svg("g", { transform: `translate(${B.x} ${B.y}) scale(${B.size})` }, sensor.node), usb, cables.map((one) => one.node), spots],
      update(_, { ticks }) {
        const powered = ticks.has(PLUG);
        usb.classList.toggle("in", powered);
        for (const one of cables) {
          one.node.classList.toggle("in", ticks.has(one.line));
          one.node.style.setProperty("--own", powered ? tint(one.from === "GND" ? 0 : 1) : "var(--loose)");
        }
        const next = ticks.has(0) ? WIRES.find((one) => !ticks.has(one.line)) : null;
        const places = next ? [from(next.from), to(next.to)] : [];
        spots.forEach((spot, n) => {
          spot.style.display = places[n] ? "" : "none";
          if (places[n]) for (const [name, value] of Object.entries({ cx: places[n][0], cy: places[n][1] })) spot.setAttribute(name, value);
        });
      },
    };
  },

  program: (names) => {
    const all = record({ ...PRINTED, noise: LSM.noise });
    const [seen, turnedBy, both] = [all.map((one) => one.seen), joined(all, 1), joined(all, SHARE)];
    const starts = [names.atTable.replace("{zero}", show(says(0))), names.atRest.replace("{rate}", EXAMPLE.rate)].map((one, n) => text(110, 322 + n * 34, one, { class: "note-word", "text-anchor": "start" }));
    const rows = table({ x: 130, y: 370, wide: 540, line: 45, most: 6, columns: [[70, "end"], [230, "end"], [390, "end"], [530, "end"]], head: ["seconds", "tilt", "gyro", "both"] });
    const [board, mark, name] = [svg("g", {}, motionEdge(190)), arrow("own"), text(0, 0, "Y", { class: "beside-word" })];
    let clock = 0;
    return {
      node: [line("goal-line", "M250 200H560"), board, mark.node, name, svg("rect", { class: "code-card", x: 90, y: 286, width: 620, height: 404, rx: 12 }), starts, rows.node],
      update(_, state, passed) {
        clock = (clock + passed) % PRINTED.seconds;
        const lean = PRINTED.real(clock);
        const [c, s] = [Math.cos((lean * Math.PI) / 180), Math.sin((lean * Math.PI) / 180)];
        turned(board, 400, 200, lean);
        mark.set(400 + 108 * c, 200 - 108 * s, 60 * c, -60 * s);
        put(name, 400 + 194 * c, 209 - 194 * s, "Y");
        const last = Math.floor(clock * 2);
        rows.show(Array.from({ length: Math.min(6, last) }, (_, n) => last - Math.min(6, last) + n + 1).map((half) => [half / 2, seen[half * 50], turnedBy[half * 50][1], both[half * 50][1]].map((value) => value.toFixed(1).replace("-", "−"))));
      },
    };
  },

  zero: (names) => {
    const [first, second] = [[Y1, says(0)], [Y2, says(slope(RAMP.high, RAMP.far))]].map(([y, angle]) => ({ y, angle }));
    const own = ramp(90, Y2);
    own.set(RAMP, 16);
    const plates = [first, second].map(({ y, angle }) => svg("g", {}, svg("rect", { class: "tag-box", x: 560, y: y - 184, width: 180, height: 68, rx: 12 }), text(650, y - 138, `${show(angle)}°`, { class: "tag-value" }), text(650, y - 200, names.chip, { class: "note-word" })));
    const measured = text(90, Y2 + 62, `${names.ruler} ${show(slope(RAMP.high, RAMP.far))}°`, { class: "beside-word", "text-anchor": "start" });
    return {
      node: [own.node, svg("g", { transform: `translate(300 ${Y1})` }, motionEdge(120)), [Y1, Y2].map((y) => svg("rect", { class: "table-top", x: 60, y, width: 680, height: 10 })), plates, text(90, Y1 + 50, names.flat, { class: "beside-word", "text-anchor": "start" }), measured],
      update(_, { told }) { measured.style.opacity = told ? 1 : 0; },
    };
  },

  minute: (names) => {
    const [paper] = papers([{ top: 330, foot: 594 }], { to: 60, marks: [0, 10, 20, 30, 40, 50, 60], name: names.seconds }, [{ to: 24, marks: [0, 5, 10, 15, 20], name: names.believed }]);
    const [run, pen, pale, words] = [line("drawn of-thing"), pencil(0.8), svg("g", { class: "believed" }, motionEdge(180)), said("sum-word on-stage", "start")];
    let gone = 0;
    return {
      node: [svg("rect", { class: "wood", x: 180, y: 190, width: 440, height: 16, rx: 4 }), pale, svg("g", { transform: "translate(400 190)" }, motionEdge(180)), paper.node, line("truly", `M${LEFT} 594H${RIGHT}`), run, pen.node, words],
      update(_, { told, taken }, passed) {
        gone = told ? Math.min(EXAMPLE.seconds, gone + passed * 10) : 0;
        const angle = taken ? 0 : drift(EXAMPLE.rate, gone);
        run.setAttribute("d", told ? paper.line([[0, 0], [gone, angle]]) : "");
        pen.to(...(told ? [paper.x(gone), paper.y(angle)] : []));
        pale.style.opacity = angle > 1 ? 1 : 0;
        turned(pale, 400, 190, angle);
        words.textContent = told ? `${show(angle, 0)}°` : "?";
        words.setAttribute("x", 640);
        words.setAttribute("y", 150);
      },
    };
  },
};
