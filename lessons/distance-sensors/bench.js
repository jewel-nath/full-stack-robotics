// The pictures of Build: what one needs, the sensor and its divider on the breadboard, a wall at 50 cm, four targets, a torch and a mirror, and a room that is measured by hand.

import { follow, put, svg, text, tint } from "../drawing/draw.js";
import { distance } from "../drawing/force.js";
import { axes } from "../drawing/frame.js";
import { breadboard, cable, place, resistor, ruler } from "../drawing/parts.js";
import { ahead, box, ray } from "../drawing/rays.js";
import { sonar as sonarFront } from "../drawing/chip.js";
import { chip, eyes, line, said, seen } from "./room.js";
import { EIGHTH, TAPED, show } from "./sensors.js";
import { KILO, LINES, PINS, RESISTORS, SENSOR, WIRES } from "./table.js";

const BOARD = [214, 110, 1.18]; // the breadboard: its corner and size
const [BRAIN_X, BRAIN_Y] = [10, 330];
const NAMES = Object.values(PINS);
const pinAt = (n) => [156, 52 + n * 44];

/** A board with an ESP32 from above, with the four pins that are used at its right edge. Small, it has no words. */
const brain = (small = false) => svg("g", {}, NAMES.map((_, n) => svg("rect", { class: "steel", x: 124, y: pinAt(n)[1] - 4, width: 36, height: 8, rx: 2 })), svg("rect", { class: "brain-plate", width: 134, height: 250, rx: 10 }), svg("rect", { class: "steel", x: 14, y: 14, width: 54, height: 72, rx: 4 }), svg("rect", { class: "steel", x: 36, y: 226, width: 54, height: 36, rx: 5 }),
  small ? [] : [text(58, 218, "ESP32", { class: "pin-name" }), NAMES.map((name, n) => text(124, pinAt(n)[1] + 7, name, { class: "pin-name", "text-anchor": "end" }))]);

const paperSheet = (w, h) => svg("rect", { class: "paper-sheet", x: -w / 2, y: -h, width: w, height: h, rx: 2 });
const torch = () => svg("g", { class: "torch" }, svg("rect", { class: "torch-body", x: -92, y: -13, width: 62, height: 26, rx: 5 }), svg("path", { class: "torch-body", d: "M-32 -13L0 -22V22L-32 13Z" }));
const cushion = () => svg("rect", { class: "cushion", x: -60, y: -62, width: 120, height: 62, rx: 24 });
const pane = () => svg("g", {}, svg("rect", { class: "window-pane", x: -52, y: -92, width: 104, height: 92, rx: 3 }), svg("path", { class: "lane", d: "M0 -92V0M-52 -46H52" }));

const KIT = { // where each thing stands, and for which way it is needed
  brain: { at: [130, 190], ways: ["sound", "light"] }, sonar: { at: [400, 190], ways: ["sound"] }, laser: { at: [670, 190], ways: ["light"] },
  board: { at: [130, 370], ways: ["sound", "light"] }, kilos: { at: [400, 370], ways: ["sound"] }, targets: { at: [670, 370], ways: ["sound", "light"] },
  torch: { at: [130, 560], ways: ["none"] }, mirror: { at: [400, 560], ways: ["none"] }, tape: { at: [670, 560], ways: ["sound", "light", "none"] },
};
const scaled = (size, node, x = 0, y = 0) => svg("g", { transform: `translate(${x} ${y}) scale(${size})` }, node);
const DRAWINGS = {
  brain: () => scaled(0.5, brain(true), -34, -132), sonar: () => scaled(1, sonarFront(74).node, 0, -40),
  laser: () => svg("g", {}, svg("rect", { class: "sonar-board", x: -44, y: -64, width: 88, height: 60, rx: 5 }), svg("rect", { class: "puck-head", x: -15, y: -48, width: 30, height: 18, rx: 3 }), [-30, -10, 10, 30].map((x) => svg("circle", { class: "window-pane", cx: x, cy: -14, r: 4 }))),
  board: () => scaled(0.31, breadboard().node, -74, -104), kilos: () => [-74, -46, -18].map((y) => place(resistor(1000, 60, 22).node, -52, y)), targets: () => svg("g", {}, scaled(0.8, cushion(), -42), scaled(0.8, pane(), 52)),
  torch: () => scaled(1, torch(), 44, -34), mirror: () => svg("g", {}, svg("rect", { class: "mirror-face", x: -66, y: -84, width: 52, height: 76, rx: 4 }), place(paperSheet(56, 78), 34, -8)), tape: () => scaled(1, ruler(9, 14), -62, -14),
};

const EXAMPLE = Array.from({ length: 360 / EIGHTH }, (_, n) => Math.round(ray(box([0, 0], 4.2, 3), [1.7, 1.3], n * EIGHTH).far * 20) / 20); // m, a room that is only computed
export const example = () => Object.fromEntries(EXAMPLE.map((far, n) => [n * EIGHTH, far]));

export const BENCH = {
  "build-0": (names, kit) => {
    const items = Object.keys(kit).map((name) => {
      const [x, y] = KIT[name].at;
      return { name, node: svg("g", { class: "kit-item", transform: `translate(${x} ${y})` }, DRAWINGS[name](), text(0, 32, kit[name][0], { class: "kit-name" }), text(0, 60, kit[name][1], { class: "kit-job" })) };
    });
    return { node: items.map((one) => one.node), update: (_, { way }) => items.forEach(({ name, node }) => node.classList.toggle("not-now", !KIT[name].ways.includes(way))) };
  },

  "build-1": () => {
    const board = breadboard({ named: true });
    const [left, top, size] = BOARD;
    const at = (name) => {
      if (NAMES.includes(name)) return pinAt(NAMES.indexOf(name)).map((one, n) => one + [BRAIN_X, BRAIN_Y][n]);
      const [x, y] = board.at(name[0] === "-" ? `N${name.slice(1)}` : name);
      return [left + x * size, top + y * size];
    };
    const row = Object.values(SENSOR).map(at);
    const middle = (row[0][0] + row.at(-1)[0]) / 2;
    const y = row[0][1];
    const sensor = svg("g", {}, [-88, 88].map((x) => svg("rect", { class: "module-eye", x: middle + x - 54, y: y - 104, width: 108, height: 84, rx: 6 })), svg("rect", { class: "module-board", x: middle - 157, y: y - 22, width: 314, height: 13, rx: 2 }), row.map(([x]) => svg("rect", { class: "steel", x: x - 2.5, y: y - 10, width: 5, height: 13 })));
    const parts = Object.fromEntries(Object.entries(RESISTORS).map(([name, legs]) => {
      const [[x1, y1], [x2, y2]] = legs.map(at);
      const far = Math.hypot(x2 - x1, y2 - y1);
      return [name, place(resistor(KILO * 1000, 40, (far - 40) / 2).node, x1, y1, (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI)];
    }));
    const VOLTS = { down: 0, sensor: 0, ground: 0, feed: 1, trig: 0.66, echo: 0.66 };
    const wires = Object.fromEntries(Object.entries(WIRES).map(([name, ends]) => {
      const [[x1, y1], [x2, y2]] = ends.map(at);
      const far = NAMES.includes(ends[0]);
      const way = far ? cable([x1, y1], [x1 + 60, y1, x2 - (name === "ground" ? 30 : 8), y2 + (name === "ground" ? 60 : 90), x2, y2]) : cable([x1, y1], [x1 - 12, y1 + 20, x2 - 12, y2 - 20, x2, y2]);
      return [name, svg("g", { class: "cable" }, svg("path", { d: way.d, pathLength: 1 }))];
    }));
    const usb = svg("g", { class: "cable" }, svg("path", { d: `M${BRAIN_X + 63} 720V${BRAIN_Y + 262}`, pathLength: 1 }));
    usb.style.setProperty("--own", "var(--thing)");
    const lies = { "sensor-board": sensor, ...parts };
    const spots = Array.from({ length: 4 }, () => svg("circle", { class: "next-spot" }));
    const holes = (name) => (name === "sensor-board" ? Object.values(SENSOR) : RESISTORS[name] ?? WIRES[name] ?? []);
    return {
      node: [svg("g", { transform: `translate(${left} ${top}) scale(${size})` }, board.node), place(brain(), BRAIN_X, BRAIN_Y), Object.values(parts), Object.values(wires), usb, sensor, spots],
      update(_, { steps }) {
        const powered = steps.has(LINES.length - 1);
        LINES.forEach((all, n) => all.forEach((name) => {
          if (lies[name]) seen(lies[name], steps.has(n));
          else if (name === "usb") usb.classList.toggle("in", powered);
          else {
            wires[name].classList.toggle("in", steps.has(n));
            wires[name].style.setProperty("--own", powered ? tint(VOLTS[name]) : "var(--loose)");
          }
        }));
        const next = LINES.findIndex((all, n) => !steps.has(n));
        const places = next < 1 ? [] : LINES[next].flatMap(holes).map(at);
        spots.forEach((spot, n) => {
          spot.style.display = places[n] ? "" : "none";
          if (places[n]) for (const [name, value] of Object.entries({ cx: places[n][0], cy: places[n][1] })) spot.setAttribute(name, value);
        });
      },
    };
  },

  "build-2": (names) => {
    const [X, CM, Y] = [130, 9.6, 250];
    const own = distance();
    const screen = svg("rect", { class: "code-card", x: 90, y: 430, width: 620, height: 190, rx: 12 });
    const rows = names.serial.map((words, n) => text(120, 480 + n * 44, words, { class: "code-word", "text-anchor": "start" }));
    own.set(X, X + TAPED * CM, Y + 74, `${TAPED} cm`);
    const wave = svg("g", {}, line("wave-out", "M0 -26Q16 0 0 26M-14 -20Q-5 0 -14 20"));
    return {
      long: 2.2,
      node: [line("true-line", `M40 ${Y + 30}H760`), svg("g", { transform: `translate(${X} ${Y - 20}) scale(1.4)` }, eyes()), svg("rect", { class: "wood", x: X + TAPED * CM, y: Y - 150, width: 26, height: 180 }), wave, own.node, text(90, 408, names.screen, { class: "beside-word", "text-anchor": "start" }), screen, rows],
      update(time) {
        const gone = Math.min(2, time);
        const back = gone > 1;
        wave.setAttribute("transform", `translate(${X + (back ? 2 - gone : gone) * TAPED * CM} ${Y - 20}) scale(${back ? -1 : 1} 1)`);
        wave.style.opacity = gone >= 2 ? 0 : back ? 0.45 : 1;
        rows.forEach((one, n) => (one.style.opacity = time > 0.5 + n * 0.5 ? 1 : 0));
      },
    };
  },

  "build-3": (names) => {
    const [TOP, ROW] = [150, 132];
    const wood = (turn) => svg("rect", { class: "wood", x: -6, y: -44, width: 14, height: 88, transform: `rotate(${turn})` });
    const things = [wood(0), wood(45), svg("rect", { class: "cushion", x: -14, y: -44, width: 40, height: 88, rx: 18 }), svg("rect", { class: "window-pane", x: -6, y: -48, width: 12, height: 96 })];
    const rows = things.map((thing, n) => {
      const y = TOP + n * ROW;
      return { cells: [450, 640].map((x) => text(x, y + 10, "?", { class: "sum-word on-stage" })), node: svg("g", {}, text(40, y - 38, names.targets[n], { class: "small-word", "text-anchor": "start" }), place(eyes(), 80, y + 20), line("lane", `M92 ${y + 20}H262`), place(thing, 276, y + 14)) };
    });
    return {
      node: [[450, 640].map((x, n) => text(x, 78, names.fourHead[n], { class: "beside-word" })), rows.map(({ node, cells }) => [node, cells])],
      update: (_, { steps }) => rows.forEach(({ cells }, n) => cells.forEach((cell, k) => (cell.textContent = steps.has(n + 1) ? names.expected[n][k] : "?"))),
    };
  },

  "build-4": (names) => {
    const [X, Y, FAR] = [230, 330, 400]; // the torch, and 50 cm to the mirror, from above
    const spread = line("torch-light");
    const [glass, sheet] = [svg("rect", { class: "mirror-face", x: 0, y: -46, width: 9, height: 92 }), svg("rect", { class: "paper-sheet", x: 0, y: -84, width: 6, height: 168 })];
    const [spot, glow, rays] = [line("torch-light"), svg("ellipse", { class: "torch-light", cx: X - 118, cy: Y, rx: 16, ry: 84 }), Array.from({ length: 9 }, () => line("thin-ray faint"))];
    const own = distance();
    own.set(X, X + FAR, 620, "50 cm");
    const [says, angle] = [said("", "start"), said("", "start", "sum-word on-stage")];
    let turned = 0;
    return {
      node: [svg("rect", { class: "wood", x: 40, y: 90, width: 720, height: 480, rx: 8, opacity: 0.45 }), glow, spread, spot, rays, svg("rect", { class: "paper-sheet", x: X - 126, y: Y - 84, width: 8, height: 168 }), place(torch(), X, Y), glass, sheet, own.node, says, angle],
      update(_, { steps }, passed) {
        const mirror = !steps.has(4);
        const lean = !mirror ? 45 : steps.has(3) ? 20 : 0;
        turned = follow(turned, lean, passed * 3);
        for (const one of [glass, sheet]) one.setAttribute("transform", `translate(${X + FAR} ${Y}) rotate(${turned.toFixed(1)})`);
        seen(glass, mirror);
        seen(sheet, !mirror);
        const slip = 40 * Math.tan((turned * Math.PI) / 180); // where the edges of the light meet the turned face
        spread.setAttribute("d", `M${X} ${Y - 18}L${(X + FAR + slip).toFixed(1)} ${Y - 40}L${(X + FAR - slip).toFixed(1)} ${Y + 40}L${X} ${Y + 18}Z`);
        const way = ((180 + 2 * turned) * Math.PI) / 180;
        const long = Math.min(FAR + 118, turned > 3 ? 196 / Math.abs(Math.sin(way)) : 999);
        const [cx, cy] = [X + FAR + Math.cos(way) * long, Y + Math.sin(way) * long];
        const [ox, oy] = [Math.sin(way) * 44, -Math.cos(way) * 44];
        spot.setAttribute("d", mirror ? `M${X + FAR} ${Y - 38}L${(cx - ox).toFixed(1)} ${(cy - oy).toFixed(1)}L${(cx + ox).toFixed(1)} ${(cy + oy).toFixed(1)}L${X + FAR} ${Y + 38}Z` : "");
        glow.style.opacity = mirror ? 0 : 0.35;
        rays.forEach((one, n) => {
          const to = ((180 + turned + (n - 4) * 20) * Math.PI) / 180;
          one.setAttribute("d", mirror ? "" : `M${X + FAR} ${Y}l${(Math.cos(to) * 130).toFixed(1)} ${(Math.sin(to) * 130).toFixed(1)}`);
        });
        put(angle, 40, 62, `${show(lean, 0)}°`, "start");
        put(says, 130, 62, steps.has(1) ? (!mirror ? names.paperBright : lean ? names.spotGone : names.spotBack) : "", "start");
      },
    };
  },

  "build-5": (names) => {
    const [METRE, X, Y] = [105, 380, 372];
    const own = axes("body");
    own.set([X, Y], 0, 66, 66);
    const beams = Array.from({ length: 360 / EIGHTH }, () => line("thin-ray faint"));
    const [ring, marks, chosen] = [svg("circle", { class: "pull-ring", r: 15 }), Array.from({ length: 360 / EIGHTH }, () => svg("circle", { class: "chart-dot", r: 9 })), said("", "middle", "sum-word on-stage")];
    const names8 = Array.from({ length: 360 / EIGHTH }, () => text(0, 0, "", { class: "small-word" }));
    return {
      node: [beams, own.node, svg("circle", { class: "chart-dot", cx: X, cy: Y, r: 7 }), ring, marks, names8, chosen, text(400, 672, names.above, { class: "note-word" })],
      update(_, { tapes, taped, dir, told }) {
        const longest = Math.max(...Object.values(tapes));
        const unit = Math.min(METRE, 250 / longest);
        marks.forEach((mark, n) => {
          const degrees = n * EIGHTH;
          const [x, y] = ahead([0, 0], degrees, tapes[degrees] * unit);
          beams[n].setAttribute("d", `M${X} ${Y}l${x.toFixed(1)} ${(-y).toFixed(1)}`);
          for (const [name, value] of Object.entries({ cx: X + x, cy: Y - y })) mark.setAttribute(name, value.toFixed(1));
          mark.style.fill = taped.has(degrees) ? "var(--robot)" : "";
          const [wx, wy] = ahead([0, 0], degrees, Math.max(tapes[degrees] * unit + 36, degrees > 90 ? 0 : 126)); // not on the names of the axes
          put(names8[n], X + wx, Y - wy + 8, `${degrees}°`);
          if (degrees === dir) for (const [name, value] of Object.entries({ cx: X + x, cy: Y - y })) ring.setAttribute(name, value.toFixed(1));
        });
        const [x, y] = ahead([0, 0], dir, tapes[dir]);
        const secret = dir === 135 && !told;
        put(chosen, 400, 62, `${dir}°, ${show(tapes[dir])} m: ${secret ? "x = ?" : `x = ${show(x)}, y = ${show(y)}`}`);
      },
    };
  },
};
