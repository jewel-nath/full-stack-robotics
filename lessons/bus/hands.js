// A letter by hand: a button, a lamp and one box for each beat. The picture does what the learner does on the table, or sends a letter that is not told yet.

import { button } from "../drawing/button.js";
import { say, svg, tint } from "../drawing/draw.js";
import { track } from "../drawing/frames.js";
import { finger } from "../drawing/hand.js";
import { led, place } from "../drawing/parts.js";
import { FRAME, HIGHEST, LOWEST, MOTION, TWICE, bitsOf, called, codeOf, letterOf, placesOf, read, uart, uartEdges } from "./bus.js";
import { seen, words } from "./uart.js";

export const ROUND = 12; // beats, with two or three of rest
const SIDE = 68; // units for one beat
const LEFT = 60;
const ROW = 470; // y of the upper edge of the boxes

/** The boxes, one for each beat, with a black mark over the one whose turn it is. `under` are their names. */
function boxes(count) {
  const left = LEFT + ((FRAME - count) * SIDE) / 2;
  const all = Array.from({ length: count }, (_, n) => {
    const x = left + n * SIDE;
    const [box, sign, name] = [svg("rect", { class: "beat-box", x, y: ROW, width: SIDE, height: 78 }), words(x + SIDE / 2, ROW + 52, "", "large"), words(x + SIDE / 2, ROW + 114, "", "small")];
    return { box, sign, name, node: svg("g", {}, box, sign, name) };
  });
  const now = svg("path", { class: "beat-now", d: "M-13 0H13L0 18z" });
  return {
    node: [all.map((one) => one.node), now],
    show(levels, under, beat) {
      all.forEach(({ box, sign, name }, n) => {
        box.dataset.level = levels ? levels[n] : "";
        say(sign, levels ? String(levels[n]) : "?");
        say(name, String(under[n]));
      });
      seen(now, beat < count);
      now.setAttribute("transform", `translate(${left + (Math.min(beat, count) + 0.5) * SIDE} ${ROW - 26})`);
    },
  };
}

/** The wire with its lamp and `count` buttons. `show(level, pressed)`. */
function lamped(names, count) {
  const [lamp, line] = [led(), svg("path", { class: "wire thin", d: `M${count ? 150 : 250} 150H${count > 1 ? 650 : 400}M400 150V190` })];
  const keys = [150, 650].slice(0, count).map((x, n) => {
    const [key, hand] = [button(15, 5), svg("g", {}, svg("g", { transform: "rotate(180) scale(0.8)" }, finger()))];
    hand.setAttribute("transform", `translate(${x} 160)`);
    return { key, hand, node: svg("g", {}, place(key.node, x, 150), words(x, 272, names.sides[count > 1 ? n : 2], "small")) };
  });
  const body = svg("g", { transform: "translate(367 334) rotate(-90) scale(1.5)" }, lamp.node);
  const state = words(490, 336, "", "", "start");
  return {
    node: [line, body, keys.map((one) => one.node), state],
    hands: svg("g", { "clip-path": "url(#over-boxes)" }, svg("clipPath", { id: "over-boxes" }, svg("rect", { x: 0, y: 0, width: 800, height: 400 })), keys.map((one) => one.hand)),
    show(level, pressed) {
      lamp.shine(level ? 0.7 : 0);
      line.style.stroke = tint(level);
      say(state, level ? names.shines : names.dark);
      keys.forEach(({ key, hand }, n) => {
        key.press(pressed[n]);
        seen(hand, pressed[n]);
      });
    },
  };
}

const uartNames = (names) => [names.start, ...LOWEST, names.stop];

/** Sending: until the learner has written down what the lamp will do, the boxes keep it for themselves. */
function sending(names) {
  const [row, rig] = [boxes(FRAME), lamped(names, 1)];
  const sum = words(400, 640, "", "large");
  return {
    node: [rig.node, rig.hands, row.node, sum],
    update(_, { letter, written, beat }) {
      const levels = uart(codeOf(letter));
      const level = written && beat < FRAME ? levels[beat] : 1;
      rig.show(level, [level === 0]);
      row.show(written ? levels : null, uartNames(names), beat);
      say(sum, written ? `${placesOf(codeOf(letter))} = ${codeOf(letter)}: ${letter}` : `${letter}: ?`);
    },
  };
}

function hearing(names) {
  const [row, rig] = [boxes(FRAME), lamped(names, 0)];
  const sum = words(400, 640, "", "large");
  return {
    node: [rig.node, row.node, sum],
    update(_, { secret, told, beat }) {
      const levels = uart(codeOf(secret));
      rig.show(beat < FRAME ? levels[beat] : 1, []);
      row.show(told ? levels : null, uartNames(names), beat);
      say(sum, told ? `${placesOf(codeOf(secret))} = ${codeOf(secret)}: ${secret}` : "?");
    },
  };
}

/** Sent with two knocks for each bit, and read at every knock. */
function twice(names) {
  const own = track({ left: 60, bit: 68, from: 0, to: FRAME, foot: 250, high: 100 });
  const edges = [[0, 0], ...uartEdges(TWICE).slice(2)];
  const { looks, byte, whole } = read(uartEdges(TWICE), 0.5);
  const dots = looks.map(({ time, level }) => {
    const [x, y] = [own.x(time), own.foot - level * 100];
    return { x, stem: svg("path", { class: "look-stem", d: `M${x} ${y}V356` }), dot: svg("circle", { class: "look-dot", cx: x, cy: y, r: 8 }), bit: words(x, 388, "?", "bit") };
  });
  const sum = words(400, 520, "", "large");
  const [letter, stop] = [words(400, 580, "", "large"), words(400, 636)];
  return {
    node: [words(36, 72, names.sentSlowly, "", "start"), own.node, dots.map(({ stem, dot, bit }) => [stem, dot, bit]), words(36, 452, names.readerWrites, "", "start"), sum, letter, stop],
    update(_, { told }) {
      own.show(edges, uart(TWICE).map((level, n) => ({ at: n, frame: n === 0 || n === FRAME - 1, over: level, under: "" })));
      dots.forEach(({ bit }, n) => {
        say(bit, told ? String(looks[n].level) : "?");
        bit.classList.toggle("pale", n === 0 || n === FRAME - 1);
      });
      say(sum, told ? `${placesOf(byte)} = ${byte}` : "?");
      say(letter, told && !letterOf(byte) ? names.noLetter : "");
      say(stop, told && !whole ? names.stopGone : "");
    },
  };
}

/** The address of a sensor by hand, and in the ninth beat somebody answers or nobody does. */
function answering(names) {
  const [row, rig] = [boxes(9), lamped(names, 2)];
  const says = words(400, 640, "", "large");
  return {
    node: [rig.node, rig.hands, row.node, says],
    update(_, { written, there, tried, beat }) {
      const levels = [...bitsOf(called(MOTION), HIGHEST), there ? 0 : 1];
      const level = written && beat < levels.length ? levels[beat] : 1;
      rig.show(level, [level === 0 && beat < 8, level === 0 && beat === 8]);
      row.show(written ? levels : null, [...HIGHEST.slice(1), names.write, "ACK"], beat);
      say(says, !written ? "?" : tried ? (there ? names.here : names.nobody) : "");
    },
  };
}

export const HANDS = { "build-2": sending, "build-3": hearing, "build-4": twice, "build-5": answering };
