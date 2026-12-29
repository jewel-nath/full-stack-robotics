// The pictures of what a sensor sees: four in one room, how wide each looks, where sound and light go astray, what is too near, and the dots of a lidar.

import { follow, put, say, svg, text } from "../drawing/draw.js";
import { distance, height } from "../drawing/force.js";
import { standing } from "../drawing/frame.js";
import { pushing } from "../drawing/hand.js";
import { ruler } from "../drawing/parts.js";
import { ahead, box, pieces } from "../drawing/rays.js";
import { sheet } from "../drawing/sheet.js";
import { chip, cone, dots, drawn, eyes, line, path, puckAbove, said, seen, spotter, twin } from "./room.js";
import { DOOR, EACH, HALL, IN_HALL, LASER, LEG, LIDAR, POST, SHARP, SONAR, STEP, believed, laser, scan, sharp, show, sonar, twice, volts, wide } from "./sensors.js";

// ---- one room, four sensors ----

const BEHIND = 1.4; // m from a doorway to the wall of the corridor behind it
const START = [1.2, 2];
export const FLAT = [
  ...pieces([[4.8, 2 - DOOR / 2], [4.8, 0], [0, 0], [0, 4], [4.8, 4], [4.8, 2 + DOOR / 2]]), ...pieces([[4.8 + BEHIND, 0], [4.8 + BEHIND, 4]]),
  ...box([2.6, 3.2], 0.9, 0.5), ...pieces([[1.4, 0.25], [2.9, 0.25]], "cloth"),
];
export const WHO = ["sonar", "laser", "sharp", "lidar"];
/** What the three that look straight ahead say, for a robot that has driven and turned so far. */
export const readings = ({ drive, turn }) => {
  const pose = [[START[0] + drive, START[1]], turn];
  return { sonar: sonar(FLAT, ...pose), laser: laser(FLAT, ...pose), sharp: sharp(FLAT, ...pose) };
};

export function flat(names) {
  const METRE = 112;
  const spot = spotter([54, 462], METRE);
  const [room, eye, points, robot, thin] = [drawn(spot, FLAT), cone(spot, FLAT), dots(spot), standing(0.62), line("thin-ray")];
  const [NAME, BAR, LONG, ROW, STEP_DOWN] = [40, 330, 100, 520, 46];
  const rows = WHO.map((who, n) => ({ who, name: text(NAME, ROW + n * STEP_DOWN, names.four[who], { class: "small-word", "text-anchor": "start" }), bar: svg("rect", { class: "says-bar", x: BAR, y: ROW - 19 + n * STEP_DOWN, height: 22, rx: 3 }), value: said("", "start") }));
  const now = { x: START[0], turn: 0 };
  return {
    node: [svg("rect", { class: "room-floor", x: spot([0, 0])[0], y: spot([0, 4])[1], width: (4.8 + BEHIND) * METRE, height: 4 * METRE }), room.node, eye.node, thin, points.node, robot.node, rows.map(({ name, bar, value }) => [name, bar, value])],
    update(_, { drive, turn, who, tried }, passed) {
      now.x = follow(now.x, START[0] + drive, passed * 5);
      now.turn = follow(now.turn, turn, passed * 5);
      const place = [now.x, START[1]];
      robot.set(spot(place), now.turn);
      eye.set(place, now.turn, { sonar: SONAR.cone, laser: LASER.cone }[who] ?? 0, { sonar: SONAR.most, laser: LASER.most }[who] ?? 0);
      const far = SHARP.most / 100;
      thin.setAttribute("d", who === "sharp" ? path([place, ahead(place, now.turn, far)].map(spot)) : who === "lidar" && !tried ? Array.from({ length: 24 }, (_, n) => path([place, ahead(place, now.turn + n * 15, 0.7)].map(spot))).join("") : "");
      points.set(who === "lidar" && tried ? scan(FLAT, place, now.turn) : []);
      const says = readings({ drive: now.x - START[0], turn: now.turn });
      rows.forEach(({ who: own, bar, value, name }, n) => {
        const metres = tried ? says[own] : undefined;
        name.style.textDecoration = own === who ? "underline" : "";
        bar.setAttribute("width", metres ? (metres * LONG).toFixed(1) : 0);
        put(value, BAR + (metres ? metres * LONG + 14 : 0), ROW + n * STEP_DOWN, !tried ? "?" : own === "lidar" ? names.around : metres ? `${show(metres, 1)} m` : names.nothing, "start");
      });
    },
  };
}

// ---- how wide ----

const doorAt = (far) => [...pieces([[far, DOOR / 2], [far, 6]]), ...pieces([[far, -DOOR / 2], [far, -6]]), ...pieces([[far + BEHIND, -6], [far + BEHIND, 6]])];
export const throughDoor = (far) => sonar(doorAt(far), [0, 0], 0);

export function doorway(names) {
  const [METRE, Y] = [140, 300];
  const spot = spotter([90, Y], METRE);
  const [wall, eye, span, gap] = [line("room-wall"), cone(spot), height(), height()];
  const edge = line("room-wall-edge");
  const [reads, module, small] = [said("", "start", "sum-word on-stage"), svg("g", { transform: `translate(90 ${Y}) scale(1.4)` }, eyes()), svg("g", { transform: `translate(90 ${Y}) scale(1.4)` }, chip())];
  const title = text(50, 610, names.sonarSays, { class: "beside-word", "text-anchor": "start" });
  let now = 1;
  return {
    node: [eye.node, edge, wall, span.node, gap.node, module, small, title, reads],
    update(_, { away, look }, passed) {
      now = follow(now, away, passed * 6);
      const degrees = look === "sound" ? SONAR.cone : LASER.cone;
      const x = spot([now, 0])[0];
      const [low, high] = [Y + (DOOR / 2) * METRE + 6, Y - (DOOR / 2) * METRE - 6];
      for (const one of [edge, wall]) one.setAttribute("d", `M${x + 6} 40V${high}M${x + 6} ${low}V545M${x + 6 + BEHIND * METRE} 40V545`);
      eye.set([0, 0], 0, degrees, now);
      const half = (wide(now, degrees) / 2) * METRE;
      span.set(Y - half, Y + half, x - 18, "");
      put(span.node.lastChild, x - 14, Y + half + 40, `${show(wide(now, degrees) * 100, 0)} cm`, "end");
      gap.set(high, low, x + 34, "");
      put(gap.node.lastChild, x + 48, Y + 10, `${DOOR * 100} cm`, "start");
      seen(module, look === "sound");
      seen(small, look !== "sound");
      for (const one of [title, reads]) seen(one, look === "sound");
      const heard = throughDoor(now);
      put(reads, 50, 660, heard ? `${show(heard, 1)} m` : names.nothing, "start");
    },
  };
}

// ---- sound and light at a wall that stands aslant ----

export function aslant(names) {
  const [X, FAR, HALF] = [120, 330, 116]; // units: 1 m to the wall
  const rad = (degrees) => (degrees * Math.PI) / 180;
  const bow = [0, 1, 2].map((n) => `M${-n * 14} ${-26 + n * 6}Q${16 - n * 11} 0 ${-n * 14} ${26 - n * 6}`).join("");
  const lanes = [{ y: 190, sound: true }, { y: 510, sound: false }].map((one) => ({
    ...one, wall: svg("g", {}, svg("path", { class: "room-wall-edge", d: `M8 ${-HALF}V${HALF}` }), svg("path", { class: "room-wall", d: `M8 ${-HALF}V${HALF}` })), cloth: svg("path", { class: "room-cloth", d: `M4 ${-HALF}${Array.from({ length: 8 }, (_, n) => `q${n % 2 ? -22 : 22} ${HALF / 8} 0 ${HALF / 4}`).join("")}` }),
    out: line("wave-out", bow), edge: line("wave-edge", bow), back: line("wave-back", bow), beam: line("thin-ray"), rays: Array.from({ length: 7 }, () => line("thin-ray faint")), home: line("thin-ray"), reads: said("", "start", "sum-word on-stage"), name: text(50, one.y - 116, one.sound ? names.bySound : names.byLight, { class: "beside-word", "text-anchor": "start" }), sensor: svg("g", { transform: `translate(${X} ${one.y}) scale(1.3)` }, one.sound ? eyes() : chip()),
  }));
  const put2 = (node, x, y, degrees, on) => {
    node.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${degrees.toFixed(1)})`);
    seen(node, on);
  };
  return {
    long: 2.6,
    node: [lanes.map(({ wall, cloth, out, edge, back, beam, rays, home, reads, name, sensor, sound }) => [beam, rays, home, wall, cloth, sound ? [out, edge, back] : [], sensor, reads, name])],
    update(time, { tilt, soft }) {
      const gone = Math.min(2, time / 1.1); // 1 at the wall, 2 as far again
      const heard = !soft && tilt <= SONAR.cone / 2;
      for (const { y, sound, wall, cloth, out, edge, back, beam, rays, home, reads } of lanes) {
        for (const one of [wall, cloth]) one.setAttribute("transform", `translate(${X + FAR} ${y}) rotate(${tilt})`);
        seen(wall, !soft);
        seen(cloth, soft);
        const leaves = gone <= 1;
        const on = Math.max(0, gone - 1);
        if (sound) {
          const way = 180 + 2 * tilt; // as a mirror throws it, on a screen whose y goes down
          put2(out, X + gone * FAR, y, 0, leaves);
          for (const one of [edge, back]) put2(one, X + FAR + Math.cos(rad(way)) * on * FAR, y + Math.sin(rad(way)) * on * FAR, way, !leaves && !soft && on < 0.98);
        } else {
          beam.setAttribute("d", `M${X} ${y}H${X + Math.min(1, gone) * FAR}`);
          rays.forEach((one, n) => {
            const way = 180 + tilt + (n - 3) * 24;
            const long = on * 120;
            one.setAttribute("d", on ? `M${X + FAR} ${y}l${(Math.cos(rad(way)) * long).toFixed(1)} ${(Math.sin(rad(way)) * long).toFixed(1)}` : "");
          });
          home.setAttribute("d", on ? `M${X + FAR} ${y - 9}L${X + FAR * (1 - on)} ${y - 5}` : "");
        }
        put(reads, 590, y + 12, sound && !heard ? names.nothing : "1 m", "start");
      }
    },
  };
}

// ---- glass, a mirror, black and the sun ----

const PANE = { x: 2.2, low: 0.55, high: 2.45, behind: 3.7 };
const paned = (what) => [...pieces([[PANE.x, PANE.low], [PANE.x, 0], [0, 0], [0, 3], [PANE.x, 3], [PANE.x, PANE.high]]), ...pieces([[PANE.x, PANE.low], [PANE.x, PANE.high]], what), ...pieces([[PANE.x, 0], [PANE.behind, 0], [PANE.behind, 3], [PANE.x, 3]])];
const EYE_AT = [1.2, 1.5];

export function pane(names) {
  const METRE = 160;
  const spot = spotter([48, 560], METRE);
  const [room, points, ray, called] = [drawn(spot), dots(spot), line("thin-ray"), said()];
  const robot = svg("g", { transform: `translate(${spot(EYE_AT).join(" ")})` }, svg("circle", { class: "robot-body", r: 26 }), puckAbove(14));
  let clock = 0;
  return {
    node: [svg("rect", { class: "room-floor", x: spot([0, 3])[0], y: spot([0, 3])[1], width: PANE.behind * METRE, height: 3 * METRE }), room.node, ray, points.node, robot, called],
    update(_, { stuff, tried }, passed) {
      const things = paned(tried ? stuff : "glass");
      room.set(things);
      const all = scan(things, EYE_AT, 0);
      clock = tried ? Math.min(1, clock + passed / 1.6) : 0;
      points.set(all.slice(0, Math.floor(clock * EACH)));
      const one = clock < 1 ? all[Math.floor(clock * EACH)] : null;
      ray.setAttribute("d", one ? path([EYE_AT, one.at].map(spot)) : "");
      put(called, spot([PANE.x, 0])[0], 622, tried && stuff === "mirror" ? names.mirror : names.glass);
    },
    open: () => (clock = 0),
  };
}

// ---- dark things, and daylight ----

export function reaches(names) {
  const [X, METRE] = [120, 440];
  const groups = [{ title: names.inside, far: [LASER.most, LASER.dark] }, { title: names.outside, far: [LASER.day, LASER.darkDay], asked: true }].map(({ title, far, asked }, g) => ({
    asked, title: text(50, 124 + g * 300, title, { class: "beside-word", "text-anchor": "start" }),
    lanes: far.map((metres, n) => {
      const y = 180 + g * 300 + n * 96;
      const [end, beam] = [X + metres * METRE, svg("rect", { class: "says-bar", x: X, y: y - 8, height: 16, rx: 3 })];
      return { metres, beam, value: said("", "start"), y, end, card: svg("rect", { class: n ? "grey-card" : "paper-sheet", x: end, y: y - 36, width: 13, height: 72, rx: 2 }), node: svg("g", { transform: `translate(${X} ${y}) scale(1.1)` }, chip()), name: text(X - 28, y + 58, n ? names.grey : names.white, { class: "small-word", "text-anchor": "start" }) };
    }),
  }));
  let share = 0;
  return {
    node: [text(50, 74, names.promised, { class: "sheet-name", "text-anchor": "start" }), groups.map(({ title, lanes }) => [title, lanes.map(({ beam, value, card, node, name }) => [beam, card, node, name, value])])],
    update(_, { tried }, passed) {
      share = follow(share, tried ? 1 : 0, passed * 4);
      for (const { asked, lanes } of groups) for (const { metres, beam, value, card, y, end } of lanes) {
        const known = !asked || tried;
        beam.setAttribute("width", metres * METRE * (asked ? share : 1));
        seen(card, known);
        put(value, known ? end + 30 : X + 40, y + 10, known ? `${show(metres)} m` : "?", "start");
      }
    },
  };
}

// ---- too near for the Sharp ----

export function tooNear(names) {
  const [LEFT, RIGHT] = [130, 740];
  const CM = (RIGHT - LEFT) / 80;
  const paper = sheet({ left: LEFT, right: RIGHT, top: 330, foot: 580, across: { to: 80, marks: [0, 10, 20, 30, 40, 50, 60, 70, 80], name: names.farCm }, up: { to: 3.5, marks: [0, 1, 2, 3], name: names.volts, at: 40 } });
  const curve = line("drawn of-thing", paper.line(Array.from({ length: 316 }, (_, n) => [1 + n * 0.25, volts(1 + n * 0.25)])));
  const [level, dot, second] = [line("goal-line"), svg("circle", { class: "chart-dot", r: 9 }), svg("circle", { class: "chart-dot", r: 9 })];
  const hand = svg("g", {}, svg("g", { transform: "rotate(-90) scale(0.9)" }, pushing()));
  const [says, bar, riddle] = [said("", "start", "sum-word on-stage"), svg("rect", { class: "says-bar", x: LEFT, y: 230, height: 14, rx: 3 }), text(435, 480, "?", { class: "sum-word on-stage" })];
  const graph = svg("g", {}, paper.node, curve, level, dot, second);
  let now = 2;
  return {
    node: [svg("g", { transform: `translate(${LEFT} 128)` }, twin()), svg("g", { transform: `translate(${LEFT} 210)` }, ruler(80, CM)), hand, bar, says, graph, riddle],
    update(_, { hand: cm, tried }, passed) {
      now = follow(now, cm, passed * 8);
      hand.setAttribute("transform", `translate(${(LEFT + now * CM).toFixed(1)} 128)`);
      seen(graph, tried);
      seen(riddle, !tried);
      const thinks = believed(now);
      bar.setAttribute("width", tried ? thinks * CM : 0);
      put(says, LEFT, 60, `${names.programSays} ${tried ? `${show(thinks, 0)} cm` : "?"}`, "start");
      const y = paper.y(volts(now));
      level.setAttribute("d", `M${LEFT} ${y}H${paper.x(thinks)}V580`);
      for (const [one, x] of [[dot, now], [second, thinks]]) {
        one.setAttribute("cx", paper.x(x));
        one.setAttribute("cy", paper.y(volts(x)));
      }
    },
  };
}

// ---- the gaps between the dots ----

export function gaps(names) {
  const [X, Y, METRE, CM, WALL, FOOT] = [86, 150, 82, 16, 470, 34]; // a metre above, and a centimetre in the lens below
  const rays = line("thin-ray faint");
  const [wall, edge, leg] = [line("room-wall"), line("room-wall-edge"), svg("circle", { class: "leg", r: 3 })];
  const own = distance();
  const [big, hits, spots] = [svg("circle", { class: "leg", r: (LEG / 2) * CM }), said("", "middle", "sum-word on-stage"), line("lidar-dots")];
  const SHOWN = 9; // rays that are drawn to each side
  let [far, clock] = [4, 0];
  return {
    node: [rays, edge, wall, leg, svg("g", { transform: `translate(${X} ${Y})` }, svg("circle", { class: "robot-body", r: 26 }), puckAbove(14)),
      text(50, 338, names.lens, { class: "beside-word", "text-anchor": "start" }), svg("path", { class: "room-wall-edge", d: `M80 ${WALL + FOOT}H720` }), svg("path", { class: "room-wall", d: `M80 ${WALL + FOOT}H720` }), big, spots, own.node, hits, text(400, 670, names.legWide, { class: "note-word" })],
    update(_, { reach }, passed) {
      far = follow(far, reach, passed * 6);
      clock += passed;
      const x = X + far * METRE;
      const gap = wide(far * 100, STEP); // cm
      rays.setAttribute("d", Array.from({ length: 2 * SHOWN + 1 }, (_, n) => `M${X} ${Y}L${x} ${(Y + (n - SHOWN) * (gap / 100) * METRE).toFixed(1)}`).join(""));
      for (const one of [edge, wall]) one.setAttribute("d", `M${x + 8} 60V240`);
      const aside = Math.sin(clock * 0.9) * 9; // cm: the leg stands now here, now there
      leg.setAttribute("cx", x - 8);
      leg.setAttribute("cy", Y + (aside / 100) * METRE);
      big.setAttribute("cx", 400 + aside * CM);
      big.setAttribute("cy", WALL - 30);
      const marks = Array.from({ length: 81 }, (_, n) => (n - 40) * gap).filter((cm) => Math.abs(cm) <= 19.5);
      const met = marks.filter((cm) => Math.abs(cm - aside) <= LEG / 2);
      spots.setAttribute("d", marks.map((cm) => {
        const deep = met.includes(cm) ? Math.sqrt((LEG / 2) ** 2 - (cm - aside) ** 2) * CM : null;
        return `M${(400 + cm * CM).toFixed(1)} ${(deep === null ? WALL + FOOT - 9 : WALL - 30 + deep).toFixed(1)}h0`;
      }).join(""));
      own.set(400, 400 + gap * CM, WALL + 92, "");
      put(own.node.lastChild, 400 + gap * CM + 16, WALL + 101, `${show(gap, 1)} cm`, "start");
      put(hits, 400, 392, names.hits[Math.min(met.length, 2)]);
    },
  };
}

// ---- a scan that bends while the robot moves ----

export function bent(names) {
  const METRE = 84;
  const spot = spotter([64, 540], METRE);
  const corners = [[0, 0], [HALL.wide, 0], [HALL.wide, HALL.deep], [0, HALL.deep]].map(spot);
  const [truth, post, points, robot, ray, slipped, called] = [line("true-line", `${path(corners)}Z`), line("post", `${path(POST.map(({ from }) => spot(from)))}Z`), dots(spot), standing(0.7), line("thin-ray"), line("wave-out"), said("", "end")];
  let [last, all] = ["", []];
  return {
    long: 3,
    node: [svg("rect", { class: "room-floor", x: corners[3][0], y: corners[3][1], width: HALL.wide * METRE, height: HALL.deep * METRE }), truth, ray, points.node, post, slipped, called, robot.node, text(400, 634, names.trueWall, { class: "note-word" }), text(400, 670, names.slower, { class: "note-word" })],
    update(time, { drives, turns }) {
      const share = Math.min(1, time / 3);
      if (last !== `${drives},${turns}`) [last, all] = [`${drives},${turns}`, scan(IN_HALL, HALL.place, 0, { drives, turns })];
      const n = Math.min(EACH - 1, Math.floor(share * EACH));
      points.set(all.slice(0, n + 1));
      const angle = (turns * share) / LIDAR.turns;
      const now = ahead(HALL.place, angle / 2, (drives * share) / LIDAR.turns);
      robot.set(spot(now), angle);
      ray.setAttribute("d", share < 1 ? path([now, ahead(now, angle + n * STEP, all[n].far)].map(spot)) : "");
      const [first, second] = twice(all).map(spot);
      slipped.setAttribute("d", share === 1 && turns ? path([first, second]) : "");
      put(called, first[0] - 22, (first[1] + second[1]) / 2 + 9, share === 1 && turns ? names.post : "", "end");
    },
  };
}
