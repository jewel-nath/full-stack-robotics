// The motors at work: servos on one wire, the ESC between battery and motor, what a driver sees of its magnet, and which motor is taken for which job.

import { arm } from "../drawing/arm.js";
import { follow, say, svg, text, tint } from "../drawing/draw.js";
import { servo } from "../drawing/motors.js";
import { table } from "../drawing/notes.js";
import { span } from "../drawing/papers.js";
import { drone, wheel } from "../drawing/robot.js";
import { sheet } from "../drawing/sheet.js";
import { THREE_COILS, stator } from "../drawing/stator.js";
import { BUS, DRONE, HEAD, HOBBY, KG_CM, LARGE, STEPPER, WHEEL, forEach, freeSpeed, rpmOf, show, thousands, three } from "./motors.js";

const line = (kind, d = "") => svg("path", { class: kind, d });
const said = (x, y, words = "", kind = "beside-word", anchor = "middle") => text(x, y, words, { class: kind, "text-anchor": anchor });
const rect = (kind, x, y, width, height, rx = 0) => svg("rect", { class: kind, x, y, width, height, rx });
const placed = (node, x, y, size = 1) => svg("g", { transform: `translate(${x} ${y}) scale(${size})` }, node);

// ---- servos on one wire ----

const [BRAIN, WIRE, SECOND] = [96, 176, 480]; // x of the brain, y of the wire, x of the servo that is spoken to
const [TRAVELS, THINKS] = [0.8, 0.35]; // s of a message on its way, and until the next one
const [GOAL, STUCK] = [90, 40]; // degrees

/** What a servo answers: its angle and its load. A blocked one is at full load, and at none once it has let go. */
function answer(names, { angle, stuck }, gone) {
  const [load, amps] = gone ? [0, 0] : stuck ? [100, BUS.amps] : [10, 0.2];
  const is = `${show(angle, 0)}°`;
  return { says: `${is}, ${load} %`, rows: [[names.asked, `${GOAL}°`], [names.isAt, is], [names.load, `${load} %`], [names.current, `${amps} A`]] };
}

function chained(names) {
  const servos = [300, SECOND, 660].map((x) => ({ x, own: servo(4.6) }));
  const [box, words] = [svg("rect", { class: "message", height: 48, rx: 10, y: WIRE - 24 }), said(0, WIRE + 9, "", "message-word")];
  const rows = table({ x: 200, y: 446, wide: 400, line: 50, most: 4, columns: [[0, "start"], [400, "end"]] });
  const wood = rect("wood", SECOND + 62, 238, 34, 62, 4);
  const off = said(SECOND + 30, 424, names.letsGo, "beside-word");
  let now;
  const fresh = (asks, blocked) => (now = { asks, blocked, angle: 0, ordered: 0, stuck: 0, reads: null, line: [{ says: names.order, out: true }, { says: names.where, out: true }, { out: false }], time: 0 });
  return {
    node: [rect("chip-box", BRAIN - 62, WIRE - 50, 124, 100, 12), said(BRAIN, WIRE + 10, names.brain, "chip-box-word"), line("bus-line", `M${BRAIN + 62} ${WIRE}H740${servos.map(({ x }) => `M${x + 40} ${WIRE}V306`).join("")}`), wood,
      servos.map(({ x, own }, n) => [placed(own.node, x, 330), said(x + 30, 392, String(n + 1), "servo-id")]), box, words, rows.node, off],
    open: () => fresh(0, false),
    update(_, { asks, blocked }, passed) {
      if (blocked !== now.blocked) fresh(asks, blocked);
      if (asks !== now.asks) {
        now.asks = asks;
        if (!now.line.length) now.line.push({ says: names.where, out: true }, { out: false });
      }
      // the arm: it goes where it was told, until something is in its way
      const goal = blocked ? Math.min(STUCK, now.ordered) : now.ordered;
      now.angle = Math.min(goal, now.angle + 150 * passed);
      now.stuck = blocked && now.angle === STUCK ? now.stuck + passed : 0;
      const gone = now.stuck > BUS.letsGo;
      if (gone && !now.told) {
        now.told = true;
        now.line.push({ says: names.where, out: true }, { out: false });
      }
      // one message after the other
      const [message] = now.line;
      if (message) {
        now.time += passed;
        const part = Math.min(1, now.time / TRAVELS);
        if (!message.out && !message.says) Object.assign(message, answer(names, now, gone)); // it says how things are when it begins to speak
        const { says } = message;
        const wide = says.length * 15 + 30;
        const [from, to] = [BRAIN + 70 + wide / 2, SECOND + 40];
        const x = from + (to - from) * (message.out ? part : 1 - part);
        box.setAttribute("x", x - wide / 2);
        box.setAttribute("width", wide);
        words.setAttribute("x", x);
        say(words, says);
        if (now.time > TRAVELS + THINKS) {
          if (message.says === names.order) now.ordered = GOAL;
          if (!message.out) now.reads = message.rows;
          now.line.shift();
          now.time = 0;
        }
      }
      for (const one of [box, words]) one.style.opacity = message ? 1 : 0;
      servos.forEach(({ own }, n) => own.turn(n === 1 ? now.angle : 0));
      wood.style.opacity = blocked ? 1 : 0;
      off.style.opacity = gone ? 1 : 0;
      rows.node.style.opacity = now.reads ? 1 : 0;
      rows.show(now.reads ?? [], blocked ? 1 : -1);
    },
  };
}

// ---- the ESC, and what KV means ----

function throttled(names) {
  const phases = [-34, 0, 34].map((aside) => line("esc-wire", `M446 ${190 + aside}H${590}`));
  const chips = [0, 1, 2].flatMap((n) => [166, 214].map((y) => rect("esc-chip", 300 + 48 * n, y - 17, 32, 34, 3)));
  const volts = said(490, 116, "", "sum-word on-stage");
  const blades = svg("g", {}, line("propeller", "M-9 0C-26 -40 -20 -118 2 -128C20 -112 18 -40 9 0C26 40 20 118 -2 128C-20 112 -18 40 -9 0Z"));
  const flying = svg("g", {}, svg("circle", { class: "propeller-disc", r: 128 }), svg("circle", { class: "steel", r: 34 }), blades, svg("circle", { class: "axle", r: 9 }));
  const rolling = wheel(112);
  const shown = [placed(flying, 640, 190), placed(rolling.node, 640, 190)];
  const rows = table({ x: 50, y: 420, wide: 700, line: 62, most: 2, columns: [[0, "start"], [330, "end"], [520, "end"], [700, "end"]], head: ["", "KV", names.freely, names.oneAmpere] });
  let [angle, turned] = [0, 0];
  return {
    node: [phases, line("esc-wire power-plus", "M140 160H280"), line("esc-wire power-minus", "M140 220H280"), rect("holder", 40, 126, 104, 128, 10), said(92, 200, `${DRONE.volts} V`, "chip-box-word"), rect("esc-board", 280, 126, 172, 128, 10), chips, said(366, 296, names.esc), volts, shown, rows.node],
    update(_, { throttle, large }, passed) {
      const given = (DRONE.volts * throttle) / 100;
      const speed = throttle / 100; // the picture does not turn as fast as the motor
      angle += speed * 260 * passed;
      phases.forEach((one, n) => (one.style.stroke = tint(0.5 + (three(angle)[n] * 1.5 * speed) / 2)));
      say(volts, `${show(given, 1)} V`);
      shown.forEach((one, n) => one.classList.toggle("away", large !== Boolean(n)));
      turned += speed * (large ? 200 : 1300) * passed;
      blades.setAttribute("transform", `rotate(${turned % 360})`);
      rolling.turn((turned * Math.PI) / 180);
      const row = (name, one, each) => [name, thousands(one.kv), `${thousands(Math.round(freeSpeed(one.kv, given)))} rpm`, `${show(each)} kg·cm`];
      rows.show([row(names.droneMotor, DRONE, forEach(DRONE.kv)), row(names.wheelMotor, LARGE, LARGE.torque / KG_CM)], large ? 1 : 0);
      flying.classList.toggle("fast", throttle > 30);
    },
  };
}

// ---- what the driver sees ----

const BLIND = 10; // % of its speed, assumed: below it the motor's own volts are too small to tell anything
const ring = (from, to) => {
  const at = (radius, degrees) => `${(radius * Math.sin((degrees * Math.PI) / 180)).toFixed(1)} ${(-radius * Math.cos((degrees * Math.PI) / 180)).toFixed(1)}`;
  const large = to - from > 180 ? 1 : 0;
  return `M${at(262, from)}A262 262 0 ${large} 1 ${at(262, to)}L${at(218, to)}A218 218 0 ${large} 0 ${at(218, from)}Z`;
};

function sees(names) {
  const own = stator({ poles: THREE_COILS, field: names.field });
  const belief = line("belief");
  const paper = sheet({ left: 560, right: 775, top: 200, foot: 400, across: { name: names.time, to: 1, marks: [], squares: [0.25, 0.5, 0.75] }, up: { at: 500, name: names.ownVolts, from: -1, to: 1, marks: [0], squares: [-0.5, 0, 0.5] } });
  const wave = line("volts-line");
  const halls = [0, 1, 2].map((n) => ({ lamp: svg("circle", { class: "hall-lamp", cx: 590 + 76 * n, cy: 290, r: 30 }), bit: said(590 + 76 * n, 301, "", "hall-bit"), name: said(590 + 76 * n, 356, ["A", "B", "C"][n], "note-word") }));
  const number = said(664, 310, "", "watts");
  const [title, verdict] = [said(664, 230), said(400, 672, "", "beside-word")];
  const groups = { own: svg("g", {}, paper.node, wave), hall: svg("g", {}, halls.map(({ lamp, bit, name }) => [lamp, bit, name])), encoder: svg("g", {}, number) };
  let [magnet, went] = [20, 0];
  return {
    node: [placed([belief, own.node], 252, 325, 0.76), Object.values(groups), title, verdict],
    update(_, { knows, speed }, passed) {
      magnet = (magnet + speed * 1.5 * passed) % 360;
      went += speed * passed;
      const blind = knows === "own" && speed < BLIND;
      const third = Math.floor(magnet / 60) * 60;
      const field = blind ? null : knows === "hall" ? third + 120 : magnet + 90; // a third sees in sixths of a turn, so its field jumps
      own.show({ amps: blind ? [0, 0, 0] : three(field), magnet, angle: field });
      belief.setAttribute("d", blind ? ring(0, 359.9) : knows === "hall" ? ring(third, third + 60) : ring(magnet - (knows === "own" ? 5 : 2), magnet + (knows === "own" ? 5 : 2)));
      belief.classList.toggle("unknown", blind);
      for (const [name, one] of Object.entries(groups)) one.classList.toggle("away", name !== knows);
      wave.setAttribute("d", paper.line(span(0, 1, 60).map((t) => [t, (speed / 100) * 0.92 * Math.sin(2 * Math.PI * (t * (speed / 40)) + went / 25)])));
      halls.forEach(({ lamp, bit }, n) => {
        const on = (((magnet - 120 * n + 90) % 360) + 360) % 360 < 180;
        lamp.classList.toggle("on", on);
        say(bit, on ? "1" : "0");
      });
      say(number, `${show(magnet, 0)}°`);
      say(title, knows === "own" ? "" : names.saying[knows]);
      say(verdict, blind ? names.believes.nothing : names.believes[knows]);
    },
  };
}

// ---- which motor for which job ----

const JOBS = ["axis", "wheel", "joint", "drone", "grip"];

function chosen(names) {
  const rows = [
    [`${STEPPER.holds} kg·cm`, "750 rpm", `$${STEPPER.dollars}`], [`${WHEEL.torque} kg·cm`, `${WHEEL.rpm} rpm`, `$${WHEEL.dollars}`], [`${BUS.stall} kg·cm`, `${show(rpmOf(BUS.sixty), 0)} rpm`, `$${BUS.dollars}`],
    [`${show(forEach(DRONE.kv) * DRONE.amps)} kg·cm`, `${thousands(freeSpeed(DRONE.kv, DRONE.volts))} rpm`, `$${DRONE.dollars}`], [`${HOBBY.torque} kg·cm`, `${rpmOf(HOBBY.sixty)} rpm`, `$${HOBBY.dollars}`],
  ].map(([torque, speed, price], n) => [names.motors[n], torque, speed, names.place[n], price]);
  const list = table({ x: 34, y: 262, wide: 732, line: 62, most: 5, columns: [[0, "start"], [318, "end"], [462, "end"], [668, "end"], [732, "end"]], head: ["", names.fullTorque, names.fastest, names.placeKnown, names.price] });
  const roll = wheel(84);
  const lifts = arm([11, 9, 7]);
  const carriage = svg("g", {}, rect("robot-body", -44, -36, 88, 62, 8), line("nozzle", "M-14 26H14L4 50H-4Z"));
  const fingers = [-1, 1].map(() => rect("finger-bar", -11, -8, 22, 104, 5));
  const icons = {
    axis: svg("g", {}, rect("rail", 180, 100, 440, 18, 5), carriage), wheel: placed([roll.node, rect("wood", -230, 84, 460, 14, 3)], 400, 112), joint: placed(lifts.node, 330, 150, 0.62),
    drone: placed(drone(), 400, 150, 1.7), grip: svg("g", {}, rect("arm-motor", 330, 30, 140, 46, 8), fingers, placed([rect("parcel-box", -24, -24, 48, 48, 5), line("parcel-tape", "M0 -24V24")], 400, 136)),
  };
  const asks = said(400, 130, names.pressOne);
  let time = 0;
  return {
    node: [Object.values(icons), asks, list.node],
    update(_, { job }, passed) {
      time += passed;
      const wave = Math.sin(time * 1.6);
      asks.classList.toggle("away", job !== null);
      for (const [name, one] of Object.entries(icons)) one.classList.toggle("away", name !== job);
      carriage.setAttribute("transform", `translate(${400 + 150 * wave} 109)`);
      roll.turn(time * 3);
      lifts.pose([62 + 16 * wave, -18 + 10 * wave, -30]);
      fingers.forEach((one, n) => one.setAttribute("transform", `translate(${400 + (n ? 1 : -1) * (37 + 22 * Math.max(0, wave))} 82)`));
      list.show(rows, JOBS.indexOf(job));
    },
  };
}

// ---- Practice ----

/** A robot's head from above, that turns to the side. */
function head(names) {
  const face = svg("g", {}, rect("robot-body", -110, -100, 220, 200, 60), svg("circle", { class: "robot-eye", cx: -46, cy: -62, r: 25 }), svg("circle", { class: "robot-eye", cx: 46, cy: -62, r: 25 }), svg("circle", { class: "robot-pupil", cx: -46, cy: -70, r: 11 }), svg("circle", { class: "robot-pupil", cx: 46, cy: -70, r: 11 }));
  const tip = (HEAD.degrees * Math.PI) / 180;
  let angle = 0;
  return {
    node: [line("goal-line", "M400 400V90"), line("goal-line", `M400 400L${400 + 310 * Math.sin(tip)} ${400 - 310 * Math.cos(tip)}`), said(478, 116, `${HEAD.degrees}°`, "sum-word on-stage"), svg("g", { transform: "translate(400 400)" }, face), said(400, 600, names.above, "note-word")],
    open: () => (angle = 0),
    update(_, { told }, passed) {
      angle = follow(angle, told ? HEAD.degrees : 0, passed * 3);
      face.setAttribute("transform", `rotate(${angle.toFixed(1)})`);
    },
  };
}

/** A tower that was printed, and from one layer on everything stands a little aside. */
function shifted(names) {
  const layers = Array.from({ length: 16 }, (_, n) => rect("print-layer", 270 + (n > 7 ? 34 : 0), 560 - 26 * n, 230, 26, 9));
  const nozzle = line("nozzle", "M-20 -46H20V-14L6 0H-6L-20 -14Z");
  let time = 0;
  return {
    node: [rect("wood", 150, 586, 500, 18, 3), layers, nozzle, said(400, 654, names.printed, "note-word")],
    update(_, state, passed) {
      time += passed;
      nozzle.setAttribute("transform", `translate(${419 + 100 * Math.sin(time * 1.5)} 170)`);
    },
  };
}

/** A camera on a mast that looks round, and says where it looks once the right motor is under it. */
function looks(names) {
  const camera = svg("g", {}, line("view-cone", "M0 -20L-120 -230A260 260 0 0 1 120 -230Z"), rect("arm-motor", -58, -40, 116, 80, 12), svg("circle", { class: "robot-eye", cy: -40, r: 22 }), svg("circle", { class: "robot-pupil", cy: -44, r: 10 }));
  const says = said(400, 620, "", "watts");
  let time = 0;
  return {
    node: [svg("circle", { class: "dial-face", cx: 400, cy: 390, r: 110 }), svg("g", { transform: "translate(400 390)" }, camera), says],
    update(_, { told }, passed) {
      time += passed;
      const angle = 50 * Math.sin(time * 0.9);
      camera.setAttribute("transform", `rotate(${angle.toFixed(1)})`);
      say(says, told ? `${show(angle, 0)}°` : "?");
    },
  };
}

export const AT_WORK = { "learn-7": chained, "learn-9": throttled, "learn-10": sees, "learn-11": sees, "learn-12": chosen, "practice-0": head, "practice-2": shifted, "practice-3": looks };
