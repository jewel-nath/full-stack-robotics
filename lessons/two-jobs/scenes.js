// What stands on the stage: a program above, and below it what it does over the time. When something happens comes from time.js.

import { sonar } from "../drawing/chip.js";
import { put, say, svg, text } from "../drawing/draw.js";
import { jobs, shining } from "../drawing/jobs.js";
import { lane, rider } from "../drawing/lane.js";
import { program } from "../drawing/program.js";
import { sheet } from "../drawing/sheet.js";
import { BUILD, SHOWN } from "./programs.js";
import { BLINK, BUTTON, EVERY, EXTRA, FULL, GAP, HIT, HOLD, LAP, LAST, LATE, ROBOT, ROUND, ROUNDS, STATES, STEP, answered, behind, believed, counting, horn, looks, overTheEnd, round, show, stateAt, stops, turns, wallAfter, wrapped } from "./time.js";

const [LEFT, WIDE] = [40, 720];
const card = (source, more) => program({ x: 8, y: 14, wide: 784, source, most: 27.2, ...more }); // so large that one can read it on a phone
const seconds = (ms) => show(ms / 1000, 1);
const hide = (node, away) => node.classList.toggle("away", away);
/** How many of these times have passed. */
const passed = (times, now) => times.filter((one) => one <= now).length;

// ---- the robot that drives at a wall ----

/** A floor with a wall at its end. The robot has what it saw last written over it. `to(ms)` puts it where it is then, `seen` being the times of its looks, and `stop` when it stops. */
function road(floor, names) {
  const own = { y: floor, from: 180, metre: 400 };
  const [ground, robot] = [lane(own), rider({ ...own, size: 0.5 })];
  const wall = own.from + (ROBOT.start / 1000) * own.metre;
  const crash = svg("path", { class: "crash", d: `M${wall - 6} ${floor - 82}l-14 -20M${wall + 12} ${floor - 84}v-24M${wall + 30} ${floor - 82}l14 -20` });
  const words = text(0, floor - 76, "");
  return {
    node: svg("g", {}, ground.node, svg("rect", { class: "wood", x: wall, y: floor - 74, width: 24, height: 74 }), robot.node, words, crash),
    to(ms, seen, stop) {
      const now = Math.min(ms, stop ?? HIT);
      const saw = seen.findLast((one) => one <= now) ?? 0;
      const way = (ROBOT.start - wallAfter(now)) / 1000;
      robot.to(way);
      put(words, Math.min(own.from + way * own.metre - 46, wall - 148), floor - 76, names.saw.replace("{n}", show(wallAfter(saw) / 1000, 1)));
      hide(crash, stop !== null || ms < HIT);
    },
  };
}

/** A loop with two delays: while it waits, nobody looks. */
function waiting(names) {
  const code = card(SHOWN.waits(BLINK));
  const ground = road(436, names);
  const rows = jobs({ top: 494, names: [names.light, names.program, names.looks], high: 40, gap: 10, to: 3000, marks: [0, 1000, 2000, 3000], show: (ms) => (ms === 3000 ? "3 s" : seconds(ms)) });
  return {
    long: 3, node: [code.node, ground.node, rows.node],
    update(time, { key, delay, tried }) {
      const ms = key === "learn-0" && !tried ? Math.min(900, time * 1000) : time * 1000; // before the guess one sees only how it begins
      const [seen, stop] = [looks(2 * delay, 3000), stops(2 * delay)];
      const parts = Array.from({ length: Math.ceil(3000 / delay) }, (_, n) => ({ from: n * delay, to: (n + 1) * delay }));
      code.write(SHOWN.waits(delay));
      code.show({ line: Math.floor(ms / delay) % 2 ? 5 : 3 });
      ground.to(ms, seen, stop);
      rows.show([...parts.filter((_, n) => n % 2 === 0).map((one) => ({ lane: 0, ...one, kind: "on" })), ...parts.map((one) => ({ lane: 1, ...one, kind: "waits", words: "delay" })), { lane: 2, at: seen, tall: true }], ms);
    },
  };
}

/** Two lights and the sensor, each with its own time. */
function together(names) {
  const code = card(SHOWN.both(500, 300));
  const ground = road(424, names);
  const rows = jobs({ top: 480, names: [`${names.light} A`, `${names.light} B`, names.looks], high: 42, gap: 10, to: 3000, marks: [0, 1000, 2000, 3000], show: (ms) => (ms === 3000 ? "3 s" : seconds(ms)) });
  const seen = looks(ROUND, 3000);
  return {
    long: 3, node: [code.node, ground.node, rows.node],
    update(time, { everyA, everyB }) {
      const ms = time * 1000;
      const both = [everyA, everyB].map((every) => turns(every, ROUND, 3000, false));
      const fresh = both.findIndex((all) => all.some((one) => one <= ms && ms - one < 140));
      code.write(SHOWN.both(everyA, everyB));
      code.show({ line: fresh < 0 ? 4 : fresh + 2 });
      ground.to(ms, seen, stops(ROUND));
      rows.show([...shining(0, both[0], 3000), ...shining(1, both[1], 3000), { lane: 2, at: seen, kind: "thin" }], ms);
    },
  };
}

// ---- the clock ----

export const TICK = 100; // ms for a round on this screen, slow enough to be seen
export const TICKS = 21; // rounds, before it begins again
/** What the three numbers are in a round, and whether the light turned in it. */
export function clocked(n) {
  const now = n * TICK;
  const due = n > 0 && n % (EVERY / TICK) === 0;
  const last = Math.max(0, Math.ceil(n / (EVERY / TICK)) - 1) * EVERY;
  return { now, last, since: now - last, due };
}

function clock(names) {
  const code = card(SHOWN.clock);
  const [Y, GAUGE] = [374, 476];
  const values = ["now", "last", "now - last"].map((name, n) => {
    const x = LEFT + n * 246;
    const value = text(x + 114, Y + 73, "", { class: "value-number" });
    return { value, node: svg("g", {}, svg("rect", { class: "value-box", x, y: Y + 32, width: 228, height: 56, rx: 6 }), text(x + 4, Y + 20, name, { class: "value-name", "text-anchor": "start" }), value) };
  });
  const [bar, says] = [svg("rect", { class: "since-bar", x: LEFT, y: GAUGE, height: 26 }), text(LEFT + WIDE - 8, GAUGE + 56, "", { "text-anchor": "end" })];
  const rows = jobs({ top: 562, names: [names.light, names.round], high: 36, gap: 9, right: 736, to: 2000, marks: [0, 500, 1000, 1500, 2000], show: (ms) => (ms === 2000 ? "2000 ms" : String(ms)), now: false });
  return {
    node: [code.node, values.map((one) => one.node), svg("rect", { class: "since-bed", x: LEFT, y: GAUGE, width: WIDE, height: 26 }), bar, says, rows.node],
    update(_, { rounds }) {
      const { now, last, since, due } = clocked(rounds);
      code.show({ line: due ? 5 : 3 });
      [now, last, since].forEach((one, n) => say(values[n].value, show(one)));
      bar.setAttribute("width", (Math.min(EVERY, since) / EVERY) * WIDE);
      bar.classList.toggle("lit", due);
      say(says, due ? names.due : names.notYet.replace("{n}", show(since)));
      rows.show([...shining(0, looks(EVERY, now).slice(1), now + 1), { lane: 1, at: looks(TICK, now), tall: true }], now + 1);
    },
  };
}

const TURNED = 0.16; // degrees for a ms, on the face of a clock of which only the piece round 0 is drawn
const SPAN = 620; // ms that pass
function face(names) {
  const code = card(SHOWN.end);
  const [X, Y, R] = [400, 340, 150];
  const spot = (ms, r) => {
    const turn = ((ms * TURNED - 90) * Math.PI) / 180;
    return [X + r * Math.cos(turn), Y + r * Math.sin(turn)].map((one) => one.toFixed(1));
  };
  const arc = (a, b, r) => `M${spot(a, r).join(" ")}A${r} ${r} 0 ${(b - a) * TURNED > 180 ? 1 : 0} 1 ${spot(b, r).join(" ")}`;
  const start = LAST - FULL;
  const ticks = Array.from({ length: 13 }, (_, n) => (n - 6) * 100);
  const [gone, hand, says, sum] = [svg("path", { class: "face-gone" }), svg("path", { class: "face-hand" }), text(0, 0, "", { class: "face-word" }), text(X, Y + 26, "", { class: "sum-word on-stage" })];
  const rows = jobs({ top: 548, names: ["A", "B"], high: 40, gap: 10, left: 90, to: SPAN, marks: [0, 96, 500], show: (ms) => (ms === 96 ? names.over : ms ? `${ms} ms` : "last") });
  const { byNext, bySince } = overTheEnd(SPAN);
  return {
    long: 3,
    node: [code.node, svg("circle", { class: "face-rest", cx: X, cy: Y, r: R }), svg("path", { class: "face-ring", d: arc(-600, 600, R) }), svg("path", { class: "face-ticks", d: ticks.map((ms) => `M${spot(ms, R - 7).join(" ")}L${spot(ms, R + 7).join(" ")}`).join("") }), gone,
      svg("path", { class: "face-last", d: `M${spot(start, R - 50).join(" ")}L${spot(start, R).join(" ")}` }), hand, text(X, Y - 22, "now - last", { class: "value-name" }), text(X, Y - R - 22, "0", { class: "face-zero" }), text(X - 60, Y - R - 14, `last ${show(LAST)}`, { class: "face-word", "text-anchor": "end" }), says, sum, text(X, Y + R - 22, names.rest, { class: "face-rest-word" }), rows.node],
    update(time, { tried }) {
      const ms = Math.min(SPAN, time * 210);
      code.show({ line: -1 });
      gone.setAttribute("d", ms > 2 ? arc(start, start + ms, R - 24) : "");
      hand.setAttribute("d", `M${spot(start + ms, R - 50).join(" ")}L${spot(start + ms, R).join(" ")}`);
      const [x, y] = spot(start + ms, R + 24);
      put(says, x, Number(y) + 9, `now ${show(wrapped(LAST + Math.round(ms)))}`, "start");
      hide(says, ms < 130); // not while it would lie on the other number
      say(sum, `${Math.round(ms)} ms`);
      rows.show(tried ? [{ lane: 0, at: byNext, tall: true }, { lane: 1, at: bySince, tall: true }] : [], ms);
    },
  };
}

function drift(names) {
  const code = card(SHOWN.drift);
  const paper = sheet({ left: 150, right: 740, top: 190, foot: 580, across: { to: 120, marks: [0, 30, 60, 90, 120], name: names.beats }, up: { to: 1600, marks: [0, 400, 800, 1200, 1600], at: LEFT, name: names.lateBy } });
  const lines = ["drawn of-thing", "drawn"].map((kind) => svg("path", { class: kind }));
  const words = ["A", "B"].map((one) => text(0, 0, one, { class: "beside-word on-paper" }));
  return {
    long: 6, node: [code.node, paper.node, lines, words],
    update(time, { round: each }) {
      const beats = Math.max(1, Math.round(Math.min(1, time / 1.8) * 120)); // then it stands still, to be read
      const all = Array.from({ length: beats + 1 }, (_, n) => [n, behind(n, each)]);
      lines.forEach((line, n) => line.setAttribute("d", paper.line(all.map(([one, late]) => [one, late[n]]))));
      const last = behind(beats, each);
      const apart = Math.abs(paper.y(last[0]) - paper.y(last[1])) > 60;
      words.forEach((one, n) => put(one, paper.x(beats) - 8, paper.y(last[n]) - 16, apart ? "AB"[n] : n ? "A, B" : "", "end"));
      code.show({ line: -1 });
    },
  };
}

// ---- how long a round takes ----

const SHOWS = 110; // ms on the scale
function rounds(names) {
  const code = card(SHOWN.round({ echo: true, print: true }));
  const rows = jobs({ top: 380, names: [names.program, names.looks, names.finger], high: 56, gap: 18, to: SHOWS, marks: [0, 25, 50, 75, 100], show: (ms) => (ms === 100 ? "100 ms" : String(ms)), name: names.slowed });
  return {
    long: 3.3, node: [code.node, rows.node],
    update(time, state) {
      const { jobs: own, all } = round(state);
      const ms = (time / 3.3) * SHOWS;
      const [blocks, seen] = [[], looks(all, SHOWS)];
      for (const from of seen) {
        let at = from;
        for (const { name, ms: takes } of own) blocks.push({ lane: 0, from: at, to: (at += takes), kind: name === "lights" ? "on" : name === "print" ? "waits" : "job", words: name === "lights" ? "" : names[name], name });
      }
      const press = Math.min(0.5, all / 4);
      code.write(SHOWN.round(state));
      const now = blocks.findLast((one) => one.from <= ms && one.name !== "lights");
      code.show({ line: now && all > 1 ? (now.name === "echo" ? 3 : state.echo ? 4 : 3) : 1 });
      rows.show([...blocks, { lane: 1, at: seen, tall: all > 3 }, { lane: 2, from: press, to: all, kind: "late", words: names.waits }], ms);
    },
  };
}

function speeds(names) {
  const code = card(SHOWN.speed(false));
  const total = ROUNDS.reduce((sum, one) => sum + one, 0);
  const ends = ROUNDS.map((_, n) => ROUNDS.slice(0, n + 1).reduce((sum, one) => sum + one, 0));
  const rows = jobs({ left: 150, right: 740, top: 214, names: [names.rounds], high: 54, to: total });
  const paper = sheet({ left: 150, right: 740, top: 340, foot: 580, across: { to: total, marks: [0, 40, 100, 140], show: (ms) => (ms === 140 ? "140 ms" : String(ms)), name: "" }, up: { to: 3.5, marks: [0, 0.5, 1, 2, 3], show: (one) => show(one, 1), at: LEFT, name: names.believes } });
  const line = svg("path", { class: "drawn" });
  return {
    long: 3, node: [code.node, rows.node, paper.node, line, text(445, 672, names.steady, { class: "small-word" })],
    update(time, { measured, tried }) {
      const ms = (time / 3) * total;
      const known = (n) => believed(n < 0 ? STEP : ROUNDS[n], measured); // it knows a speed at the end of a round, and keeps it until the next one ends
      const points = ROUNDS.flatMap((takes, n) => [ends[n] - takes, ends[n]].filter((at) => at <= ms).map((at) => [at, known(n - 1)]));
      const open = ends.findIndex((one) => one > ms);
      code.write(SHOWN.speed(measured));
      code.show({ line: 1, part: { line: 1, words: measured ? "(now - last)" : "10" } });
      rows.show(ROUNDS.map((takes, n) => ({ lane: 0, from: ends[n] - takes, to: ends[n], kind: n % 2 ? "robot" : "job", words: takes > STEP ? `${takes} ms` : "" })), ms);
      line.setAttribute("d", tried || measured ? paper.line([...points, ...(open < 0 ? [] : [[ms, known(open - 1)]])]) : "");
    },
  };
}

// ---- a long job in pieces ----

const STOPPED = 900; // ms that the picture goes on after the motors are off
function pieces(names) {
  const code = card(SHOWN.pieces, { count: 6 });
  const [Y, R, FIRST, APART] = [384, 58, 108, 194];
  const at = (n) => FIRST + n * APART;
  const nodes = STATES.map(([name], n) => ({ ring: svg("circle", { class: "state", cx: at(n), cy: Y, r: R }), word: text(at(n), Y + 9, name.toUpperCase(), { class: "state-word" }) }));
  const tip = (x, y, way) => (way === "right" ? `M${x - 14} ${y - 10}L${x} ${y}L${x - 14} ${y + 10}` : `M${x - 10} ${y + 14}L${x} ${y}L${x + 10} ${y + 14}`);
  const arrows = STATES.map((_, n) => svg("path", { class: "state-arrow", d: n < 3 ? `M${at(n) + R + 4} ${Y}H${at(n + 1) - R - 5}${tip(at(n + 1) - R - 5, Y, "right")}` : `M${at(3)} ${Y + R + 4}V${Y + R + 32}H${at(0)}V${Y + R + 6}${tip(at(0), Y + R + 6, "up")}` }));
  const labels = [...[0, 1, 2].map((n) => text((at(n) + at(n + 1)) / 2, Y - 42, names.goes[n], { class: "state-label" })), text(400, Y + R + 22, names.goes[3], { class: "state-label" })];
  const rows = jobs({ top: 524, names: [names.state, names.stop], high: 46, gap: 12, to: LAP + STOPPED, marks: [0, 1000, 2000, 3000], show: (ms) => (ms === 3000 ? "3 s" : seconds(ms)) });
  return {
    node: [code.node, arrows, nodes.map(({ ring, word }) => [ring, word]), labels, rows.node],
    update(_, state, gone) {
      const { byStates, pressed } = state;
      const off = pressed === null ? null : answered(pressed, byStates);
      state.clock = Math.min(state.clock + gone * 1000, off === null ? Infinity : off + STOPPED);
      if (state.clock >= LAP && off === null) state.clock = 0;
      const drives = off === null ? state.clock : Math.min(off - 1, state.clock);
      const { n } = stateAt(drives);
      const still = off !== null && state.clock >= off;
      const blocks = [];
      for (const [name, ms] of STATES) {
        const from = blocks.at(-1)?.end ?? 0;
        blocks.push({ lane: 0, from, to: Math.min(from + ms, off ?? LAP), end: from + ms, kind: name === "drive" ? "robot" : "job", words: name });
      }
      code.write(byStates ? SHOWN.pieces : SHOWN.whole);
      code.show({ line: still ? (byStates ? 1 : 0) : byStates ? n + 2 : n ? n + 1 : 1 });
      nodes.forEach(({ ring }, i) => ring.classList.toggle("lit", i === n && !still));
      rows.show([...blocks, ...(pressed === null ? [] : [{ lane: 1, from: pressed, to: Math.max(off, pressed + 40), kind: "late", words: names.waits }, { lane: 1, at: [pressed], tall: true }])], state.clock);
    },
  };
}

// ---- two that change one number ----

function two(names) {
  const rows = jobs({ top: 34, left: 230, names: [names.oneCore, `${names.twoCores} 1`, `${names.twoCores} 2`], high: 38, gap: 10, to: 12, now: false });
  const turn = Array.from({ length: 12 }, (_, n) => ({ lane: 0, from: n, to: n + 1, kind: n % 2 ? "robot" : "job", words: "AB"[n % 2] }));
  const both = [0, 1].map((n) => ({ lane: n + 1, from: 0, to: 12, kind: n ? "robot" : "job", words: "AB"[n] }));
  const [TOP, LINE] = [330, 62];
  const side = (who, x) => {
    const steps = names.steps.map((words, n) => {
      const y = TOP + n * LINE;
      const face = svg("rect", { class: "small-step", x, y, width: 236, height: 50, rx: 8 });
      return { face, node: svg("g", {}, face, text(x + 118, y + 33, words, { class: "small-word" })) };
    });
    const holds = text(x + 118, TOP + 3 * LINE + 38, "", { class: "holds-word" });
    return { steps, holds, node: svg("g", {}, text(x + 118, TOP - 20, names.thread.replace("{n}", who), { class: "holds-word" }), steps.map((one) => one.node), holds) };
  };
  const sides = { A: side("A", LEFT), B: side("B", 524) };
  const count = text(400, TOP + 98, "", { class: "count-number" });
  return {
    long: 3,
    node: [rows.node, sides.A.node, sides.B.node, svg("rect", { class: "value-box", x: 312, y: TOP + 34, width: 176, height: 96, rx: 8 }), text(400, TOP + 14, "count", { class: "value-name" }), count, text(400, TOP + 172, names.memory, { class: "small-word" })],
    update(time, { order }) {
      const now = counting(order);
      rows.show([...turn, ...both], (time / 2.4) * 12);
      say(count, String(now.count));
      for (const [who, { steps, holds }] of Object.entries(sides)) {
        const { done, holds: has } = now[who];
        steps.forEach(({ face }, n) => {
          face.classList.toggle("done", n < done);
          face.classList.toggle("lit", n === done - 1 && order.at(-1) === who);
        });
        say(holds, names.holds.replace("{n}", has === null ? "?" : String(has)));
      }
    },
  };
}

// ---- Practice ----

function gap(names) {
  const code = card(SHOWN.gap);
  const { seen, lit, sounds } = horn(5000);
  const rows = jobs({ top: 400, names: [`${names.light} A`, names.button, names.horn], high: 50, gap: 16, to: 5000, marks: [0, 1000, 2000, 3000, 4000, 5000], show: (ms) => (ms === 5000 ? "5 s" : seconds(ms)) });
  return {
    long: 2.5, node: [code.node, rows.node],
    update(time, { told }) {
      code.show({ line: told ? 4 : -1 });
      rows.show([...shining(0, lit, 5000), { lane: 1, at: seen, kind: "thin" }, ...(told ? sounds.map((from) => ({ lane: 2, from, to: from + GAP.lasts, kind: "job" })) : [{ lane: 2, from: 0, to: 5000, kind: "waits", words: "?" }])], time * 2000);
    },
  };
}

function late(names) {
  const code = card(SHOWN.late);
  const { every, round: each } = LATE;
  const last = Math.ceil(every / each) * each;
  const first = jobs({ top: 340, names: [names.round], high: 60, to: 150, marks: [0, 30, 60, 90, 120, 150], show: (ms) => (ms === 150 ? "150 ms" : String(ms)), name: names.firstRounds, now: false });
  const end = jobs({ top: 340, names: [names.round], high: 60, from: 930, to: 1080, marks: [960, 990, last, last + each], name: names.dueAt, now: false });
  const due = svg("path", { class: "due-line", d: `M${end.x(every)} 322V418` });
  const after = svg("g", {}, end.node, due, text(end.x(every), 310, names.dueWord));
  return {
    node: [code.node, first.node, after],
    update(_, { told }) {
      hide(first.node, told);
      hide(after, !told);
      code.show({ line: 0 });
      first.show([{ lane: 0, at: looks(each, 150), tall: true }]);
      end.show([{ lane: 0, at: looks(each, 1080), tall: true }]);
    },
  };
}

function ever(names) {
  const code = card(SHOWN.ever);
  const eyes = sonar(120);
  const rows = jobs({ top: 590, names: [names.program], high: 50, to: 10, now: false });
  return {
    long: 2.4,
    node: [code.node, svg("g", { transform: "translate(230 420)" }, eyes.node, svg("path", { class: "loose-wire", d: "M-40 54V92M0 54V92M40 54C40 96 70 84 78 122" }), svg("path", { class: "led-leg", d: "M78 122l4 14" })), text(340, 556, "ECHO", { class: "value-name", "text-anchor": "start" }), names.loose.map((words, n) => text(410, 410 + n * 46, words, { "text-anchor": "start" })), rows.node],
    update(time, { told }) {
      code.show({ line: told ? 3 : -1 });
      hide(rows.node, !told);
      rows.show([{ lane: 0, from: 0, to: 10, kind: "waits", words: names.forever }], 0.5 + time * 4);
    },
  };
}

function busy(names) {
  const code = card(SHOWN.jobs(BUTTON));
  const all = BUTTON.reduce((sum, one) => sum + one);
  const rows = jobs({ top: 420, names: [names.program, names.finger], high: 56, gap: 18, to: 2 * all });
  return {
    long: 3, node: [code.node, rows.node],
    update(time, { told }) {
      const blocks = [0, all].flatMap((from) => BUTTON.map((ms, n) => ({ lane: 0, from: from + BUTTON.slice(0, n).reduce((sum, one) => sum + one, 0), to: from + BUTTON.slice(0, n + 1).reduce((sum, one) => sum + one, 0), kind: ["job", "robot", "waits"][n], words: names.threeJobs[n] })));
      const ms = (time / 3) * 2 * all;
      code.show({ line: 1 });
      rows.show([...blocks, ...(told ? [{ lane: 1, from: 0.5, to: all, kind: "late", words: `${all} ms` }] : []), { lane: 1, at: [0.5], tall: true }], ms);
    },
  };
}

// ---- Build: the loop, what it does, and what it prints ----

/** What the lights and the button do in each of the three programs, for 4 s. The finger lies on the button from 1.5 to 3 s. */
const PRESS = [1500, 3000];
function played(name) {
  const until = 4000;
  if (name === "waits") {
    const heard = PRESS.map((one) => Math.ceil(one / (2 * HOLD)) * 2 * HOLD);
    return { a: looks(2 * HOLD, until), b: looks(2 * HOLD, until).map((one) => one + HOLD), heard };
  }
  const each = name === "slow" ? EXTRA : 1;
  return { a: turns(500, each, until, false), b: turns(300, each, until, false), heard: PRESS.map((one) => Math.ceil(one / each) * each) };
}
const built = (name, prints) => (names) => {
  const code = card(BUILD.loops[name]);
  const rows = jobs({ top: code.foot + 22, names: [`${names.light} A`, `${names.light} B`, names.finger, `${names.light} C`], high: 38, gap: 9, to: 4000, marks: [0, 1000, 2000, 3000, 4000], show: (ms) => (ms === 4000 ? "4 s" : seconds(ms)) });
  const top = rows.foot + 54;
  const [printed, own] = [text(LEFT + 20, top + 58, "", { class: "printed", "text-anchor": "start" }), played(name)];
  return {
    long: 4,
    node: [code.node, rows.node, svg("rect", { class: "printer", x: LEFT, y: top, width: WIDE, height: 78, rx: 12 }), printed, text(LEFT + WIDE - 20, top + 58, names.prints, { class: "printed quiet", "text-anchor": "end" })],
    update(time, { told }) {
      code.show({ line: -1 });
      say(printed, told ? prints : "?");
      rows.show([...shining(0, own.a, 4000), ...shining(1, own.b, 4000), { lane: 2, from: PRESS[0], to: PRESS[1], kind: "job", words: names.pressed }, ...(told ? [{ lane: 3, from: own.heard[0], to: own.heard[1], kind: "on" }] : [{ lane: 3, from: 0, to: 4000, kind: "waits", words: "?" }])], time * 1000);
    },
  };
};

export const SCENES = {
  "learn-0": waiting, "learn-1": waiting, "learn-2": clock, "learn-3": together, "learn-4": face, "learn-5": drift, "learn-6": rounds, "learn-7": speeds, "learn-8": pieces, "learn-9": two,
  "practice-0": gap, "practice-1": late, "practice-2": ever, "practice-3": busy,
  "build-2": built("waits", "1200"), "build-3": built("clock", "1"), "build-4": built("slow", "31"),
};
/** What begins a scene anew. */
export const mark = ({ delay, everyA, everyB, round: each, echo, print, baud, measured, tried, told }) => [delay, everyA, everyB, each, echo, print, baud, measured, tried, told].join();
