// The pictures of sound: there and back, warm air, calls that are too long or come too soon, and a wall that stands aslant.

import { follow, put, svg, text } from "../drawing/draw.js";
import { distance } from "../drawing/force.js";
import { thermometer } from "../drawing/heat.js";
import { clock, lane } from "../drawing/lane.js";
import { robot } from "../drawing/robot.js";
import { COLD, MEASURED, SEES, SONAR, WALL, believed, blind, echo, far, says, show, sound } from "./echo.js";
import { barrier, bat, line, module, moth, puck, runner, said, seen, small, to } from "./parts.js";

const MOTH = 0.6; // m from the bat of learn-4

/** A robot on the floor at y whose ultrasonic sensor has its mouth at x. */
const seeing = (x, y, size) => svg("g", {}, svg("g", { transform: `translate(${x - 26 - 92 * size} ${y}) scale(${size})` }, robot().node), svg("g", { transform: `translate(${x} ${y - 70 * size})` }, module()));

/** Three who ask how far something is, each with a wave that goes there and back, and how far it has gone so far. */
export function askers(names) {
  const [X, END, LONG] = [190, 640, 2]; // s for the way there and back
  const rows = [
    { y: 118, foot: 188, who: svg("g", { transform: `translate(${X} 118)` }, bat()), thing: svg("g", { transform: `translate(${END} 118)` }, moth()), light: false },
    { y: 312, foot: 406, who: seeing(X, 358, 0.66), thing: barrier(232, 358), light: false },
    { y: 498, foot: 632, who: svg("g", { transform: `translate(${X - 85} 584) scale(0.66)` }, robot().node, svg("g", { transform: "translate(-34 -120) scale(1.5)" }, puck())), thing: barrier(458, 584), light: true, from: X - 85, high: 584 - 0.66 * 120 - 22 },
  ].map((one) => ({ ...one, run: runner(one.light), count: said("", "middle", "sum-word on-stage"), long: distance() }));
  for (const { thing } of rows) thing.to?.(END);
  return {
    long: 3,
    node: [line("floor", `M20 358H780M20 584H780`), rows.map(({ who, thing, run, count, long }) => [thing.node ?? thing, who, run.node, count, long.node]), small(names.slowed, 680)],
    update(time, { tried }) {
      const share = Math.min(1, time / LONG);
      for (const { y, foot, run, count, long, from = X, high = y } of rows) {
        run.at(share * 2 * (END - from), from, END, high);
        put(count, 415, y - 52, names.gone.replace("{n}", (2 * share).toFixed(1)));
        long.set(from, END, foot, tried ? names.metre : "? m");
      }
    },
  };
}

/** A robot that calls at a wall, and the way of the call under the floor: there, and folded back. `of(state)` gives how far the wall is, and what is still asked: how `far` it is, or how `long` one has to wait. */
export function there(names, of) {
  const [X, METRE, FLOOR, SLOWER] = [160, 110, 330, 100];
  const own = lane({ y: FLOOR, from: X, metre: METRE, marks: 5 });
  const [wall, run, watch] = [barrier(180, FLOOR), runner(), clock({ x: 440, y: 90, unit: "ms" })];
  const [goes, comes] = [svg("rect", { class: "way-out", x: X, y: 440, height: 34 }), svg("rect", { class: "way-back", y: 490, height: 34 })];
  const words = [text(X - 16, 466, names.there, { class: "beside-word", "text-anchor": "end" }), text(X - 16, 516, names.back, { class: "beside-word", "text-anchor": "end" })];
  const says = [said("", "start"), said("", "start")];
  const [riddle, unknown] = [text(X + 2.5 * METRE, FLOOR - 40, "?", { class: "riddle" }), text(400, 104, "? ms", { class: "clock-words" })];
  return {
    long: 3.4,
    node: [own.node, seeing(X, FLOOR, 0.66), wall.node, run.node, watch.node, goes, comes, words, says, riddle, unknown, small(names.hundred, 620)],
    update(time, state) {
      const { wall: metres, asks = "" } = of(state);
      const quiet = asks === "far";
      const gone = Math.min(2 * metres, (time / SLOWER) * sound());
      const [out, back] = [Math.min(gone, metres), Math.max(0, gone - metres)];
      const full = gone >= 2 * metres;
      wall.to(own.x(metres));
      seen(wall.node, !quiet);
      run.at(gone * METRE, X, own.x(metres), FLOOR - 46);
      if (quiet && gone > 0.7 && gone < 2 * metres - 0.7) seen(run.node, false); // else one could read off where it turns round
      seen(riddle, quiet);
      watch.show(Math.min(time / SLOWER, echo(metres)) * 1000);
      seen(watch.node, asks !== "long");
      seen(unknown, asks === "long");
      goes.setAttribute("width", out * METRE);
      comes.setAttribute("x", X + (metres - back) * METRE);
      comes.setAttribute("width", back * METRE);
      for (const one of [goes, comes]) seen(one, !quiet);
      [466, 516].forEach((y, n) => put(says[n], quiet ? X + 6 : own.x(metres) + 14, y, quiet ? "? m" : full ? `${show(metres, 1)} m` : "", "start"));
    },
  };
}

/** Thunder: its light is there at once, its sound walks 1 km in 3 s, one way only. In real time. */
function thunder(names) {
  const [HOME, CLOUD, Y] = [150, 640, 300];
  const [flash, watch, long] = [line("bolt", "M640 190L612 268H636L618 352L672 252H646L668 190Z"), clock({ x: 440, y: 90 }), distance()];
  const waves = runner();
  const bright = svg("rect", { class: "flash", x: 0, y: 0, width: 800, height: 700 });
  long.set(HOME, CLOUD, 470, "1 km");
  return {
    long: 3.6,
    node: [bright, svg("path", { class: "cloud", d: "M560 190Q540 130 600 126Q622 78 676 104Q742 96 734 152Q764 190 716 194Z" }), flash, svg("path", { class: "house", d: "M70 380V310L110 270L150 310V380Z" }), svg("rect", { class: "house-door", x: 98, y: 336, width: 24, height: 44 }), line("floor", "M20 380H780"), waves.node, watch.node, long.node, text(400, 560, names.oneway, { class: "beside-word" })],
    update(time) {
      const all = 1000 / sound();
      seen(bright, time < 0.12);
      flash.classList.toggle("over", time > 0.35);
      waves.at((Math.min(time, all) / all) * (CLOUD - HOME - 1), CLOUD, HOME - 1, Y);
      watch.show(Math.min(time, all));
    },
  };
}

/** The robot and its wall, or the thunderstorm. */
export function ways(names) {
  const kinds = [there(names, ({ wall }) => ({ wall })), thunder(names)];
  const groups = kinds.map((one) => svg("g", {}, [one.node].flat(Infinity)));
  return {
    long: 3.6,
    node: groups,
    update(time, state) {
      const now = state.storm ? 1 : 0;
      groups.forEach((one, n) => (one.style.display = n === now ? "" : "none"));
      kinds[now].update(time, state);
    },
  };
}

/** Bars on one ruler: how far a wall is, and what a sensor says. `of(state)` gives the rows, each { metres, words, kind }, and how warm it is. */
export function bars(names, of) {
  const [X, METRE] = [90, 220];
  const at = (metres) => X + metres * METRE;
  const marks = Array.from({ length: 26 }, (_, n) => n);
  const scale = svg("g", { class: "ruler" }, svg("rect", { class: "ruler-body", x: X - 8, y: 560, width: 2.5 * METRE + 16, height: 34, rx: 3 }), svg("path", { class: "ruler-marks", d: marks.map((n) => `M${at(n / 10)} 560v${n % 5 ? 9 : 16}`).join("") }));
  const numbers = [0, 1, 2].map((n) => text(at(n), 626, n === 2 ? "2 m" : String(n), { class: "metre-word" }));
  const [first, second] = [0, 1].map((n) => ({ bar: svg("rect", { x: X, y: 330 + n * 130, height: 44 }), name: text(X, 316 + n * 130, "", { class: "beside-word", "text-anchor": "start" }), value: said("", "start", "sum-word on-stage"), long: 0 }));
  const [warm, wall, run, true2] = [thermometer({ x: 730, foot: 470, tall: 230, low: 0, high: 40, limit: 99 }), barrier(90, 240), runner(), line("goal-line", `M${at(2)} 240V556`)];
  warm.node.querySelectorAll(".too-hot, .limit-mark, .limit-words").forEach((one) => one.remove());
  wall.to(at(2));
  return {
    long: 3,
    node: [scale, numbers, true2, [first, second].map(({ bar, name, value }) => [bar, name, value]), warm.node, wall.node, svg("g", { transform: `translate(${X} 170)` }, module()), run.node, small(names.hundred)],
    update(time, state, passed) {
      const { rows, degrees } = of(state);
      warm.show(degrees);
      run.at((time / 100) * sound(degrees) * METRE, X, at(2), 170);
      [first, second].forEach((one, n) => {
        const { metres, words, kind } = rows[n];
        one.long = metres === null ? 0 : one.long ? follow(one.long, metres, passed * 8) : metres;
        one.bar.setAttribute("class", kind);
        one.bar.setAttribute("width", one.long * METRE);
        put(one.name, X, 316 + n * 130, words, "start");
        put(one.value, X + 2.13 * METRE, 363 + n * 130, metres === null ? "? m" : `${metres.toFixed(2)} m`, "start");
      });
    },
  };
}

/** A bat whose call is still leaving when its echo is back. The call and its echo are bands, as long as they are in the air. */
export function tooNear(names) {
  const [X, METRE, SLOWER, SPACE] = [150, 400, 300, 58]; // SPACE: units for a ms
  const zone = svg("rect", { class: "blind", x: X, y: 110, height: 190 });
  const edge = said("", "start");
  const [call, back] = [svg("rect", { class: "way-out", y: 172, height: 24 }), svg("rect", { class: "way-back", y: 226, height: 24 })];
  const lanes = [0, 1].map((n) => ({ y: 470 + n * 92, bar: svg("rect", { class: n ? "way-back" : "way-out", y: 448 + n * 92, height: 36 }) }));
  const drowned = svg("rect", { class: "drowned", y: 540, height: 36 });
  const [cursor, nowWord] = [line("sweep"), text(0, 428, names.now, { class: "metre-word" })];
  const START = 210;
  const marks = [0, 0.5, 1, 1.5];
  return {
    long: 3.1,
    node: [zone, svg("path", { class: "chart-line-thin", d: `M${X} 300H${X + 1.5 * METRE}${marks.map((m) => `M${X + m * METRE} 300v12`).join("")}` }), marks.map((m) => text(X + m * METRE, 340, m === 1.5 ? "1.5 m" : String(m), { class: "metre-word" })), call, back, svg("g", { transform: `translate(${X} 200)` }, bat()), svg("g", { transform: `translate(${X + MOTH * METRE} 211) scale(1.2)` }, moth()), edge,
      lanes.map(({ y, bar }, n) => [text(START - 14, y + 6, n ? names.echo : names.call, { class: "beside-word", "text-anchor": "end" }), line("time-lane", `M${START} ${y + 14}H760`), bar]), drowned, cursor, nowWord, small(names.threehundred, 650)],
    update(time, { call: ms }) {
      const now = Math.min((time / SLOWER) * 1000, 9.4); // ms
      const [long, first] = [(ms / 1000) * sound(), echo(MOTH) * 1000];
      const front = (now / 1000) * sound();
      const wide = blind(ms) * METRE;
      zone.setAttribute("width", wide);
      put(edge, X + wide + 10 > 620 ? X + wide - 10 : X + wide + 10, 138, `${show(blind(ms))} m`, X + wide + 10 > 620 ? "end" : "start");
      const band = (node, from, till) => {
        node.setAttribute("x", X + from * METRE);
        node.setAttribute("width", Math.max(0, till - from) * METRE);
        seen(node, till > from);
      };
      band(call, Math.max(0, front - long), Math.min(MOTH, front));
      band(back, Math.max(0, 2 * MOTH - front), Math.min(MOTH, 2 * MOTH - (front - long)));
      const bar = (node, from, till) => {
        node.setAttribute("x", START + from * SPACE);
        node.setAttribute("width", Math.max(0, Math.min(now, till) - from) * SPACE);
        seen(node, now > from && till > from);
      };
      bar(lanes[0].bar, 0, ms);
      bar(lanes[1].bar, first, first + ms);
      bar(drowned, first, ms);
      cursor.setAttribute("d", `M${START + now * SPACE} 436V586`);
      nowWord.setAttribute("x", START + now * SPACE);
    },
  };
}

/** Two calls and their two echoes on one line of time, and what the program makes of them. */
export function tooSoon(names) {
  const [X, METRE, T, MS] = [140, 96, 150, 5.8]; // MS: units for one ms on the line of time
  const [CALLS, ECHOES, FLOOR] = [440, 520, 250];
  const [wall, ghost, runs] = [barrier(120, FLOOR), barrier(120, FLOOR, { ghost: true }), [runner(), runner()]];
  const at = (ms) => T + ms * MS;
  const links = [0, 1].map(() => line("link"));
  const sent = [0, 1].map(() => svg("rect", { class: "way-out", y: CALLS - 34, width: 14, height: 34 }));
  const came = [0, 1].map(() => svg("rect", { class: "way-back", y: ECHOES - 34, width: 14, height: 34 }));
  const [measured, cursor, nowWord, ghosts, since] = [distance(), line("sweep"), text(0, 382, names.now, { class: "metre-word" }), said("", "middle"), said("", "start")];
  const marks = [0, 20, 40, 60, 80, 100];
  wall.to(X + WALL * METRE);
  return {
    long: 3,
    node: [line("floor", `M20 ${FLOOR}H780`), seeing(X, FLOOR, 0.6), wall.node, ghost.node, ghosts, text(X + WALL * METRE + 14, 104, `${WALL} m`, { class: "beside-word" }), runs.map((one) => one.node),
      [names.calls, names.echoes].map((one, n) => text(T - 16, (n ? ECHOES : CALLS) - 8, one, { class: "beside-word", "text-anchor": "end" })), line("time-lane", `M${T} ${CALLS}H770M${T} ${ECHOES}H770`), marks.map((ms) => text(at(ms), 660, ms === 100 ? "100 ms" : String(ms), { class: "metre-word" })), svg("path", { class: "chart-line-thin", d: `M${T} 622H770${marks.map((ms) => `M${at(ms)} 622v10`).join("")}` }), links, sent, came, cursor, nowWord, since, text(T - 16, 592, names.measured, { class: "beside-word", "text-anchor": "end" }), svg("g", { class: "by-robot" }, measured.node)],
    update(time, { gap }) {
      const now = (time / 3) * 104;
      const needs = echo(WALL) * 1000;
      const soon = gap < needs;
      const seems = believed(WALL, gap);
      [0, gap].forEach((start, n) => {
        sent[n].setAttribute("x", at(start) - 7);
        came[n].setAttribute("x", at(start + needs) - 7);
        seen(sent[n], now >= start);
        seen(came[n], now >= start + needs);
        const till = Math.max(0, Math.min(1, (now - start) / needs));
        links[n].setAttribute("d", till ? `M${at(start)} ${CALLS}L${at(start + needs * till)} ${CALLS + (ECHOES - 34 - CALLS) * till}` : "");
        runs[n].at(Math.max(0, now - start) * (sound() / 1000) * METRE, X, X + WALL * METRE, FLOOR - 42 - n * 44);
      });
      const from = soon ? gap : 0;
      const ready = now >= needs;
      seen(measured.node, ready);
      measured.set(at(from), at(needs), 584, "");
      put(since, at(needs) + 16, 593, ready ? `${show(needs - from, 0)} ms` : "", "start");
      nowWord.setAttribute("x", at(now));
      put(ghosts, X + seems * METRE + (soon ? 14 : 0), 104, ready && soon ? `${show(seems, 1)} m ?` : "");
      ghost.to(X + seems * METRE);
      seen(ghost.node, ready && soon);
      cursor.setAttribute("d", `M${at(now)} 392V622`);
    },
  };
}

/** A sensor from above, its cone, and a wall that can be turned. The front of the sound runs along many rays, and each is thrown back as by a mirror. */
export function cone(names, of) {
  const [X, Y, FAR] = [110, 350, 440]; // the sensor, and units to the middle of the wall
  const half = SONAR.cone / 2;
  const rays = Array.from({ length: 25 }, (_, n) => ((n - 12) / 12) * half);
  const turn = (degrees) => (degrees * Math.PI) / 180;
  const [out, edge, back] = [line("call"), line("echo-edge"), line("echo")];
  const wall = svg("rect", { class: "wood", x: 0, y: -170, width: 24, height: 340 });
  const cloth = svg("path", { class: "curtain", d: `M0 -170${Array.from({ length: 10 }, (_, n) => `q${n % 2 ? -26 : 26} 17 0 34`).join("")}` });
  const reach = 560;
  const spread = svg("path", { class: "cone", d: `M${X} ${Y}L${X + reach} ${Y - reach * Math.tan(turn(half))}V${Y + reach * Math.tan(turn(half))}Z` });
  const reads = said("", "start", "sum-word on-stage");
  const path = (points) => (points.length > 1 ? `M${points.map((one) => one.map((n) => n.toFixed(1)).join(" ")).join("L")}` : "");
  return {
    long: 2.6,
    node: [spread, wall, cloth, out, edge, back, svg("g", { transform: `translate(${X} ${Y}) scale(1.3)` }, module()), text(X - 80, 600, names.reads, { class: "beside-word", "text-anchor": "start" }), reads],
    update(time, state) {
      const { tilt, soft } = of(state);
      const gone = (time / 2.2) * 2 * FAR;
      const slant = turn(tilt);
      const normal = [-Math.cos(slant), -Math.sin(slant)]; // of the wall, towards the sensor
      const [going, coming] = [[], []];
      for (const ray of rays) {
        const way = [Math.cos(turn(ray)), Math.sin(turn(ray))];
        const hits = (FAR * normal[0]) / (way[0] * normal[0] + way[1] * normal[1]);
        if (gone <= hits) going.push([X + way[0] * gone, Y + way[1] * gone]);
        else {
          const dot = way[0] * normal[0] + way[1] * normal[1];
          const thrown = [way[0] - 2 * dot * normal[0], way[1] - 2 * dot * normal[1]];
          coming.push([X + way[0] * hits + thrown[0] * (gone - hits), Y + way[1] * hits + thrown[1] * (gone - hits)]);
        }
      }
      for (const one of [wall, cloth]) one.setAttribute("transform", `translate(${X + FAR} ${Y}) rotate(${tilt})`);
      wall.style.display = soft ? "none" : "";
      cloth.style.display = soft ? "" : "none";
      out.setAttribute("d", path(going));
      for (const one of [edge, back]) {
        one.setAttribute("d", path(coming));
        one.style.opacity = soft ? 0 : Math.max(0, Math.min(1, (2 * FAR + 60 - gone) / 60));
      }
      const heard = !soft && tilt <= half;
      put(reads, X - 80, 646, heard ? `${show(Math.cos(slant), 1)} m` : names.nothing, "start");
    },
  };
}

const row = (metres, words, kind) => ({ metres, words, kind });
/** What the learner has asked for, as rows of the ruler. */
export const warmBars = (names) => bars(names, ({ warm, tried }) => ({ degrees: warm, rows: [row(2, names.truth, "bar-true"), row(tried ? says(2, warm) : null, names.reads, "bar-read")] }));
export const coldBars = (names) => bars(names, ({ told }) => ({ degrees: told ? COLD : 20, rows: [row(2, names.evening, "bar-read"), row(says(2, COLD), names.morning, "bar-read")] }));
export const tenMs = (names) => there(names, ({ told }) => ({ wall: far(MEASURED.ms / 1000), asks: told ? "" : "far" }));
export const fiveMetres = (names) => there(names, ({ told }) => ({ wall: SEES, asks: told ? "" : "long" }));
