// A field and a magnet that follows it: the stepper that is turned by hand, under a load and with lost steps, and the motor with three coils. All of them move as motors.js computes it, slower than real ones.

import { follow, say, svg, text } from "../drawing/draw.js";
import { waves } from "../drawing/heat.js";
import { span } from "../drawing/papers.js";
import { sheet } from "../drawing/sheet.js";
import { THREE_COILS, TWO_PAIRS, stator } from "../drawing/stator.js";
import { HALVES, HEAT, Magnet, PAIRS, ROUND, STEPPER, ahead, counted, field, pulls, show, three } from "./motors.js";

const line = (kind, d = "") => svg("path", { class: kind, d });
const said = (x, y, words = "", kind = "beside-word", anchor = "middle") => text(x, y, words, { class: kind, "text-anchor": anchor });
const placed = (node, x, y, size = 1) => svg("g", { transform: `translate(${x} ${y}) scale(${size})` }, node);
const part = (torque) => (Math.abs(torque) < 0.04 ? 0 : Math.abs(torque)); // it sticks a little before its place: that is no torque worth a word

/** A stepper's coils and its magnet at (x, y). `to(amps, seconds, load)` lets the magnet turn, and gives how far the field is ahead. */
function turned(names, [x, y, size], start = 0) {
  const own = stator({ poles: TWO_PAIRS, field: names.field });
  const magnet = new Magnet(start);
  return {
    magnet, node: placed(own.node, x, y, size),
    to(amps, seconds, load = 0) {
      const now = field(PAIRS, amps);
      magnet.step({ angle: now.angle }, seconds, load);
      own.show({ amps, magnet: magnet.angle, angle: now.angle, load });
      return ahead(now.angle, magnet.angle);
    },
  };
}

/** An upright bar from 0 to 100 %, with its name above. */
function gauge(x, name) {
  const [TOP, FOOT, WIDE] = [190, 560, 70];
  const [fill, words] = [svg("rect", { class: "gauge-fill", x: x - WIDE / 2, width: WIDE }), said(x, FOOT + 46, "", "sum-word on-stage")];
  return {
    node: svg("g", {}, svg("rect", { class: "gauge-box", x: x - WIDE / 2, y: TOP, width: WIDE, height: FOOT - TOP }), fill, svg("path", { class: "gauge-box", d: `M${x - WIDE / 2} ${TOP}h${WIDE}` }), said(x, TOP - 24, name), words),
    set(part) {
      const high = Math.max(0, Math.min(1, part)) * (FOOT - TOP);
      fill.setAttribute("y", FOOT - high);
      fill.setAttribute("height", high);
      say(words, `${Math.round(part * 100)} %`);
    },
  };
}

/** The torque over how far the field is ahead: the same line for a stepper and for a motor with three coils. `most` is the torque at a quarter turn. */
function curve(names, { most, marks, name }) {
  const paper = sheet({ left: 550, right: 775, top: 150, foot: 400, across: { name: names.ahead, to: 180, marks: [0, 90, 180], show: (one) => `${one}°` }, up: { at: 488, name, to: marks.at(-1), marks } });
  const [dot, level] = [svg("circle", { class: "chart-dot", r: 11 }), line("load-level")];
  return {
    node: svg("g", {}, paper.node, line("drawn", paper.line(span(0, 180).map((at) => [at, most * pulls(at)]))), level, dot),
    set(gap, load = null) {
      const at = Math.max(0, Math.min(180, gap));
      dot.setAttribute("cx", paper.x(at));
      dot.setAttribute("cy", paper.y(most * pulls(at)));
      paper.tell([{ time: at, words: `${Math.round(at)}°` }]);
      level.setAttribute("d", load === null ? "" : `M${paper.x(0)} ${paper.y(load)}H${paper.x(180)}`);
    },
  };
}

/** Two numbers of steps that should be the same. */
function counts(names) {
  const rows = [[names.program, 80], [names.motor, 190], [names.missing, 300]].map(([name, y]) => ({ name: said(512, y, name, "beside-word", "start"), value: said(512, y + 50, "", "count-word", "start") }));
  return {
    node: svg("g", {}, rows.map((one) => [one.name, one.value])),
    set(program, motor, words) {
      say(rows[0].value, words(program));
      say(rows[1].value, words(motor));
      say(rows[2].value, `${words(program - motor)}`);
      rows[2].value.classList.toggle("bad", program !== motor);
    },
  };
}

/** The axis of a printer: its carriage stands where the motor has brought it, and a dashed one where the program believes it to be. */
function axis(names) {
  const [LEFT, WIDE, RAIL] = [118, 15.5, 575];
  const [real, believed] = [svg("g", {}, svg("rect", { class: "robot-body", x: -40, y: -34, width: 80, height: 58, rx: 8 }), svg("path", { class: "nozzle", d: "M-13 24H13L4 46H-4Z" })), svg("rect", { class: "believed", x: -40, y: -34, width: 80, height: 58, rx: 8 })];
  const stop = svg("rect", { class: "end-switch", x: 44, y: RAIL - 30, width: 26, height: 50, rx: 4 });
  return {
    node: svg("g", {}, svg("rect", { class: "rail", x: 40, y: RAIL - 9, width: 720, height: 18, rx: 5 }), stop, real, believed, said(44, RAIL + 82, names.endSwitch, "note-word", "start")),
    set(motor, program, touched) {
      real.setAttribute("transform", `translate(${LEFT + motor * WIDE} ${RAIL})`);
      believed.setAttribute("transform", `translate(${LEFT + program * WIDE} ${RAIL})`);
      stop.classList.toggle("on", touched);
    },
  };
}
const GENTLY = 3; // how quickly a load comes on: the share of it in a second
const MOST = 38; // steps along the axis, before it goes back
const [EACH, HELD, BACK] = [0.55, 4.5, 16]; // s for a step, how many steps long the axis is held, and how many steps in a second it goes back

export const FIELDS = {
  "learn-0": (names) => {
    const own = turned(names, [400, 355, 0.98]);
    return { node: own.node, update: (_, { tried }, passed) => void own.to(ROUND[tried ? 1 : 0], passed) };
  },

  "learn-1": (names) => {
    const own = turned(names, [330, 355, 0.95]);
    const [bar, first] = [gauge(716, names.torque), said(330, 676, "", "note-word")];
    let [seen, began] = [null, 0];
    return {
      node: [own.node, bar.node, first],
      open: () => (seen = null),
      update(_, { way }, passed) {
        const fresh = seen !== way;
        const gap = own.to(ROUND[way], fresh ? 0 : passed);
        if (fresh) [seen, began] = [way, part(pulls(gap))];
        bar.set(part(pulls(gap)));
        say(first, `${names.pressed} ${Math.round(began * 100)} %`);
      },
    };
  },

  "learn-3": (names) => {
    const own = turned(names, [250, 300, 0.76], 45);
    const line = curve(names, { most: STEPPER.holds, marks: [0, 2, 4], name: "kg·cm" });
    const [hot, heat] = [waves({ count: 8, gap: 34 }), said(250, 660, "", "watts")];
    let hangs = 0; // kg·cm: the load comes on gently, else the magnet swings past a quarter turn and slips
    const fresh = () => {
      hangs = 0;
      own.magnet.set(45);
    };
    return {
      node: [own.node, line.node, placed(hot.node, 250, 604), heat],
      open: fresh,
      update(_, { load, tried }, passed) {
        hangs = follow(hangs, load, passed * GENTLY);
        const gap = own.to(HALVES[1], passed, hangs / STEPPER.holds);
        line.set(gap, hangs);
        hot.move(tried ? 6 : 0, passed);
        say(heat, tried ? `${show(HEAT, 1)} W` : "");
      },
    };
  },

  "learn-4": (names) => {
    const own = turned(names, [238, 215, 0.72]);
    const [both, rail, held] = [counts(names), axis(names), said(238, 445, names.held)];
    let now;
    const fresh = () => {
      now = { program: 0, wait: 0, held: 0, back: false, jams: 0, homes: 0 };
      own.magnet.set(0);
    };
    fresh();
    return {
      node: [own.node, both.node, rail.node, held],
      open: fresh,
      update(_, { jams, homes }, passed) {
        const { magnet } = own;
        if (jams !== now.jams) Object.assign(now, { jams, held: HELD * EACH, back: false });
        if (homes !== now.homes) Object.assign(now, { homes, back: true, held: 0 });
        now.held = Math.max(0, now.held - passed);
        if (now.back) { // both go back as far, until the switch is touched: there both are 0
          const far = Math.min(magnet.angle / 90, BACK * passed);
          magnet.set(magnet.angle - far * 90);
          now.program -= far;
          if (magnet.angle < 1) {
            fresh();
            Object.assign(now, { jams, homes });
          }
        } else if ((now.wait += passed) > EACH) Object.assign(now, { wait: 0, program: now.program + 1, back: now.program >= MOST });
        own.to(ROUND[((Math.round(now.program) % 4) + 4) % 4], now.back || now.held ? 0 : passed);
        held.style.opacity = now.held ? 1 : 0;
        const motor = magnet.angle / 90;
        both.set(Math.round(now.program), Math.round(motor), (n) => counted(names, n));
        rail.set(motor, now.program, motor < 0.5);
      },
    };
  },

  "learn-8": (names) => {
    const kinds = [false, true].map((outside) => stator({ poles: THREE_COILS, outside, field: names.field }));
    const shown = kinds.map((one) => placed(one.node, 252, 320, 0.76));
    const line = curve(names, { most: 100, marks: [0, 50, 100], name: names.torquePart });
    let [magnet, speed] = [0, 0];
    return {
      node: [shown, line.node],
      update(_, { lead, outside }, passed) {
        speed = follow(speed, 150 * pulls(lead), passed * 3);
        magnet += speed * passed;
        kinds.forEach((one, n) => {
          shown[n].classList.toggle("away", outside !== Boolean(n));
          one.show({ amps: three(magnet + lead), magnet, angle: magnet + lead });
        });
        line.set(lead);
      },
    };
  },

  "practice-1": (names) => {
    const own = turned(names, [400, 355, 0.98]);
    let seen = null;
    return {
      node: own.node,
      open: () => (seen = null),
      update(_, { picked }, passed) {
        if (seen !== picked) own.magnet.set(0);
        seen = picked;
        own.to(ROUND[picked === null ? 0 : picked + 1], passed);
      },
    };
  },
};
