// The second half of Learn, and Practice: what a motor, an LED and a servo want of a timer, what a motor driver makes of it, and two pins that share one counter.

import { say, svg } from "../drawing/draw.js";
import { lane } from "../drawing/lanes.js";
import { servo } from "../drawing/motors.js";
import { gearMotor, led, place } from "../drawing/parts.js";
import { program } from "../drawing/program.js";
import { box, fineness, line, seen, word } from "./count.js";
import { ASKED, CHIP, FINE, SERVO, driven, duty, isOn, output, pulse, show, steps, turnsTo } from "./timer.js";

/** What each of the three asks for: its pin, Hz, bits and number, and how much of the time the picture shows, with what this is called. */
export const JOBS = {
  motor: { pin: 25, hertz: 20000, bits: 11, number: 512, window: 125e-6, round: "50 µs" },
  lamp: { pin: 4, hertz: 1000, bits: 12, number: 41, window: 2.5e-3, round: "1 ms" },
  servo: { pin: 18, hertz: SERVO.hertz, bits: 16, number: pulse(SERVO.middle, 16), window: 50e-3, round: "20 ms" },
};
const CODE = Object.values(JOBS).map(({ pin, hertz, bits, number }) => {
  const calls = [`ledcAttach(${pin}, ${hertz}, ${bits});`, `ledcWrite(${pin}, ${number});`];
  const remarks = ["// pin, Hz, bits", `// ${number} of ${2 ** bits}`];
  const wide = Math.max(...calls.map((one) => one.length));
  return calls.map((one, n) => `${one.padEnd(wide + 1)}${remarks[n]}`).join("\n");
});

/** Learn 6: two lines of code, the pulses that come of them, and what they work. */
export function twoLines(names) {
  const [LEFT, RIGHT, FOOT] = [110, 764, 330];
  const card = program({ x: 20, y: 30, wide: 760, source: CODE[0], longest: Math.max(...CODE.flatMap((one) => one.split("\n")).map((one) => one.length)) });
  const out = lane({ left: LEFT, right: RIGHT, foot: FOOT, high: 110, name: names.pinWord });
  const [span, called] = [line("span-line"), word(0, 392, "", "strong")];
  const [motor, lamp, arm] = [gearMotor(), led(), servo(6)];
  const things = { motor: place(motor.node, 200, 436), lamp: svg("g", { transform: "translate(378 640) rotate(-90) scale(1.3)" }, lamp.node), servo: place(arm.node, 340, 590) };
  lamp.shine(0.3);
  let turned = 0;
  return {
    node: [card.node, out.node, span, called, Object.values(things)],
    update(_, { job }, seconds) {
      const { hertz, bits, number, window, round } = JOBS[job];
      card.write(CODE[Object.keys(JOBS).indexOf(job)]);
      card.show();
      const on = number / 2 ** bits;
      out.show((at) => at >= 0 && (at * hertz) % 1 < on, -window * 0.06, window * 0.94);
      const wide = (RIGHT - LEFT) / hertz / window;
      const from = LEFT + (RIGHT - LEFT) * 0.06;
      span.setAttribute("d", `M${from} ${FOOT + 14}v18H${from + wide}v-18`);
      called.setAttribute("x", from + wide / 2);
      say(called, names.oneRoundLasts.replace("{t}", round));
      for (const [name, one] of Object.entries(things)) seen(one, name === job);
      if (job === "motor") motor.turn((turned += seconds * 0.7));
    },
  };
}

const [SWEEP, REACH] = [9, 45]; // s for there and back, and degrees to each side
/** Learn 7: the piece between 1 and 2 ms, and the steps that lie in it. The arm can only stop at one of them. */
export function twentieth(names) {
  const [LEFT, RIGHT, RULE] = [70, 740, 250];
  const x = (ms) => LEFT + (ms / SERVO.round) * (RIGHT - LEFT);
  const at = (ms) => LEFT + (ms - 1) * (RIGHT - LEFT);
  const strip = [box("round-strip", LEFT, 66, RIGHT - LEFT, 44, 4), box("round-used", x(1), 66, x(2) - x(1), 44, 0), word(LEFT, 48, names.wholeRound, "strong", "start"), line("reach-line", `M${x(1)} 112L${LEFT} ${RULE - 34}M${x(2)} 112L${RIGHT} ${RULE - 34}`)];
  const [face, marks, tip] = [box("rule-face", LEFT, RULE - 34, RIGHT - LEFT, 62, 0), line("rule-marks"), line("rule-tip")];
  const ends = [[1, "start"], [1.5, "middle"], [2, "end"]].map(([ms, anchor]) => word(at(ms), RULE + 62, `${ms} ms`, "", anchor));
  const arm = servo(8);
  const wished = line("wish-line");
  const MIDDLE = [400, 580];
  let time = 0;
  return {
    node: [strip, face, marks, tip, ends, place(arm.node, ...MIDDLE), wished],
    open: () => (time = 0),
    update(_, { bits }, seconds) {
      time += seconds;
      const wish = REACH * Math.sin((2 * Math.PI * time) / SWEEP);
      const real = turnsTo(wish, bits);
      const each = (RIGHT - LEFT) / steps(bits);
      const fine = each < 5; // then the lines are one grey area
      face.classList.toggle("filled", fine);
      marks.setAttribute("d", fine ? "" : Array.from({ length: Math.floor(steps(bits)) + 1 }, (_, n) => { const ms = Math.ceil(steps(bits)) / steps(bits) + n / steps(bits); return ms <= 2 ? `M${at(ms).toFixed(1)} ${RULE - 34}v62` : ""; }).join(""));
      const ms = SERVO.middle + real / SERVO.turn;
      tip.setAttribute("d", `M${at(ms)} ${RULE - 44}V${RULE + 38}`);
      arm.turn(real);
      const [sin, cos] = [Math.sin((wish * Math.PI) / 180), Math.cos((wish * Math.PI) / 180)];
      wished.setAttribute("d", `M${MIDDLE[0] + 140 * sin} ${MIDDLE[1] - 140 * cos}L${MIDDLE[0] + 200 * sin} ${MIDDLE[1] - 200 * cos}`);
    },
  };
}

/** Learn 8: the order at the pin, and what an L298 makes of it. */
export function tooFast(names) {
  const [LEFT, RIGHT, SPAN, BEGIN] = [50, 750, 60, 3]; // µs on the stage, and when the first order comes
  const x = (time) => LEFT + (time / SPAN) * (RIGHT - LEFT);
  const [ORDER, FOOT, HIGH] = [210, 540, 170];
  const order = lane({ left: LEFT, right: RIGHT, foot: ORDER, high: 100 });
  const [full, out, over] = [line("compare-line", `M${LEFT} ${FOOT - HIGH}H${RIGHT}`), line("driver-line"), line("driver-line over")];
  const marks = [0, 20, 40, 60].map((time) => word(x(time), FOOT + 46, time, "small"));
  const never = word(RIGHT, FOOT - HIGH - 66, names.never, "strong danger", "end");
  const hand = line("hand-line");
  let gone = 0;
  return {
    node: [word(LEFT, 70, names.ordered, "strong", "start"), order.node, word(LEFT, FOOT - HIGH - 66, names.gets, "strong", "start"), word(LEFT, FOOT - HIGH - 14, names.allOn, "small", "start"), line("stairs-floor", `M${LEFT} ${FOOT}H${RIGHT}`), full, out, over, marks, word((LEFT + RIGHT) / 2, FOOT + 84, names.micro, "small"), never, hand],
    update(_, { fast }, seconds) {
      gone = (gone + seconds * 9) % SPAN;
      const now = driven(fast);
      const at = (time) => { const since = time - BEGIN; return since < 0 ? 0 : output(since % now.round, now.order); };
      order.show((time) => time >= BEGIN && (time - BEGIN) % now.round < now.order, 0, SPAN);
      const points = Array.from({ length: 1201 }, (_, n) => (n * SPAN) / 1200).map((time) => `${x(time).toFixed(1)} ${(FOOT - HIGH * at(time)).toFixed(1)}`).join("L");
      const bad = now.full === 0;
      out.setAttribute("d", bad ? "" : `M${points}`);
      over.setAttribute("d", bad ? `M${points}` : "");
      seen(never, bad);
      hand.setAttribute("d", `M${x(gone)} 90V${FOOT + 10}`);
    },
  };
}

/** Learn 9: one counter for two pins, or one for each. */
export function shared(names) {
  const [LEFT, RIGHT, WINDOW] = [330, 770, 60]; // ms on the stage
  const lanes = [names.servoPin, names.motorPin].map((words, n) => {
    const foot = [230, 470][n];
    const own = lane({ left: LEFT, right: RIGHT, foot, high: 84 });
    return { own, solid: line("too-quick", Array.from({ length: Math.floor((RIGHT - LEFT) / 7) }, (_, k) => `M${LEFT + 4 + k * 7} ${foot}v-84`).join("")), says: word(RIGHT, foot + 40, "", "strong", "end"), asks: word((LEFT + RIGHT) / 2, foot - 26, "?", "huge"), node: word(LEFT, foot - 104, words, "strong", "start") };
  });
  const clock = (y) => {
    const face = svg("g", {}, box("clock-face-box", 24, y, 220, 150, 12), word(134, y + 34, names.timer, "strong on-dark"));
    const saw = line("clock-saw");
    return { node: svg("g", {}, face, saw), show: (quick) => saw.setAttribute("d", Array.from({ length: quick ? 9 : 3 }, (_, n) => { const wide = 180 / (quick ? 9 : 3); return `M${44 + n * wide} ${y + 128}l${wide} -70v70`; }).join("")) };
  };
  const [one, two] = [clock(230), [clock(110), clock(350)]];
  const ways = [line("clock-way", "M244 305H286V188H330M286 305V428H330"), line("clock-way", "M244 188H330M244 428H330")];
  const arm = servo(4.4);
  const doubt = word(700, 612, "?", "huge");
  let [time, angle] = [0, 0];
  return {
    node: [ways, one.node, two.map((each) => each.node), lanes.map((each) => [each.node, each.solid, each.own.node, each.says, each.asks]), place(arm.node, 560, 620), doubt],
    open: () => ([time, angle] = [0, 0]),
    update(_, { tried, apart }, seconds) {
      time += seconds;
      seen(one.node, !apart);
      seen(ways[0], !apart);
      seen(ways[1], apart);
      two.forEach((each, n) => (seen(each.node, apart), each.show(n === 1)));
      one.show(tried);
      const from = (time * 14) % SERVO.round;
      lanes.forEach(({ own, solid, says, asks }, n) => {
        const quick = apart ? n === 1 : tried || n === 1;
        const unknown = !apart && !tried && n === 0;
        seen(solid, quick && !unknown);
        seen(own.node, !quick && !unknown);
        seen(asks, unknown);
        own.show((at) => at % SERVO.round < (n ? 5 : SERVO.middle), from, from + WINDOW);
        say(says, unknown ? "" : quick ? "20,000 Hz" : "50 Hz");
      });
      const lost = tried && !apart;
      seen(doubt, lost);
      arm.node.classList.toggle("lost", lost);
      angle = lost ? 30 * Math.sin(time * 1.7) + 14 * Math.sin(time * 5.3) : angle * 0.9; // drawn at will: nobody can say what it does
      arm.turn(angle);
    },
  };
}

/** Practice 1: a clock on its way through prescaler and counter to the pin. */
export function chain(names) {
  const { clock, prescaler, top, compare } = ASKED;
  const [EACH, HIGH] = [232, 126];
  const faces = [[names.clock, `${clock / 1e6} MHz`], [names.prescaler, `÷ ${prescaler}`], [names.counter, `0 … ${top}`]].map(([head, value], n) => svg("g", {}, box("chain-face", 24 + n * 260, 90, EACH, HIGH), word(24 + n * 260 + EACH / 2, 130, head, "small"), word(24 + n * 260 + EACH / 2, 184, value, "large")));
  const joins = line("chain-way", "M256 153H284M516 153H544M660 216V300");
  const out = lane({ left: 120, right: 760, foot: 460, high: 110, name: names.pinWord });
  const [asks, says] = [word(440, 560, "? kHz", "huge"), word(440, 620, "", "strong")];
  return {
    node: [joins, faces, word(644, 268, names.compareIs.replace("{n}", compare), "", "end"), out.node, asks, says],
    update(time, { told }) {
      out.show((at) => isOn((at % 1) * (top + 1), compare), 0, 3);
      say(asks, told ? "10 kHz" : "? kHz");
      say(says, told ? names.dutyIs.replace("{n}", show(duty(compare, top) * 100)) : "");
    },
  };
}
export const crystal = (names) => fineness(names, { clock: FINE.clock, fixed: FINE.hertz });

/** Practice 3: a pulse and the number that makes it. */
export function chipPulse(names) {
  const [LEFT, RIGHT, FOOT] = [60, 750, 300];
  const x = (ms) => LEFT + (ms / SERVO.round) * (RIGHT - LEFT);
  const out = line("lane-line", `M${LEFT} ${FOOT}V${FOOT - 130}H${x(CHIP.ms)}V${FOOT}H${RIGHT}V${FOOT - 130}`);
  const [number, arm] = [word(270, 560, "", "huge"), servo(6)];
  return {
    node: [out, line("span-line", `M${LEFT} ${FOOT + 16}v20H${RIGHT}v-20`), word(405, FOOT + 80, names.roundOfSteps.replace("{n}", show(2 ** CHIP.bits)), "strong"), word(x(CHIP.ms) + 14, FOOT - 96, `${CHIP.ms} ms`, "strong", "start"), number, place(arm.node, 520, 570)],
    update(_, { told }) {
      say(number, told ? `${pulse(CHIP.ms, CHIP.bits)}` : "?");
      arm.turn(told ? (CHIP.ms - SERVO.middle) * SERVO.turn : 0);
    },
  };
}

/** Practice 4: four lines, and one of them asks for more than the clock has. */
export function faulty(names) {
  const card = program({ x: 20, y: 60, wide: 760, source: ["ledcAttach(18, 50, 14);     // servo", "ledcAttach(25, 20000, 12);  // motor", "ledcWrite(18, 1229);        // 1.5 ms", "ledcWrite(25, 1024);        // 1024 of 4096"].join("\n") });
  const [arm, motor] = [servo(5.4), gearMotor()];
  return {
    node: [card.node, place(arm.node, 130, 520), place(motor.node, 370, 400), word(190, 660, names.servoFine, "strong"), word(590, 660, names.motorStill, "strong")],
    update: (_, { told, picked }) => card.show({ line: told ? 1 : -1, other: told ? -1 : picked ?? -1 }),
  };
}
