// A multimeter that can be worked: its dial turns, its red lead has a choice of holes, and one can look inside. And two parts of a robot that a
// meter finds broken: a glass fuse and a plug. Their styles are in multimeter.css. The simple meter of the other lessons is in parts.js.

import { pressable, say, svg, text } from "./draw.js";
import { zigzag } from "./symbols.js";

const [X, Y, KNOB] = [100, 178, 41]; // the middle of the dial, and its radius
const FEET = 318; // y of the holes
const HOLES = { "10A": 42, COM: 100, VΩmA: 158 }; // x
const PLAIN = [["OFF", null, "OFF", 0], ["10A", null, "10A", 60], ["mA", null, "mA", 118], ["beep", null, "", 176]];

/**
 * What stands round the dial: the question, its range where there are several, what is printed there, and where the knob points then, in degrees.
 *   letters  only the questions, for whoever meets a meter for the first time
 *   ranges   the same with three limits each for V and Ω
 *   milli    the letters again, and 200 mV beside the V
 *   shop     nearly as on a DT-830D, with both kinds of V
 *   auto     a meter that finds the range by itself: two signs in one place, a button, a hole for mA alone, and OL where the others show a 1
 */
const FACES = {
  letters: { marks: [...PLAIN, ["Ω", null, "Ω", 230], ["V", null, "V", 308]] },
  ranges: {
    marks: [...PLAIN, ["Ω", 200, "200", 203], ["Ω", 2000, "2000", 230], ["Ω", 20000, "20k", 257], ["V", 2, "2", 283], ["V", 20, "20", 308], ["V", 200, "200", 333]],
    titles: [["V", 18, 124], ["Ω", 18, 262]],
  },
  milli: { marks: [...PLAIN, ["Ω", null, "Ω", 216], ["V", 0.2, "200m", 264], ["V", null, "V", 316]] },
  shop: {
    marks: [["OFF", null, "OFF", 0], ["AC", 200, "200", 36], ["mA", 20, "20m", 66], ["mA", 200, "200m", 92], ["10A", null, "10A", 118], ["beep", null, "", 152], ["Ω", 200, "200", 186], ["Ω", 2000, "2000", 217], ["Ω", 20000, "20k", 239], ["Ω", 200000, "200k", 261], ["V", 2, "2000m", 283], ["V", 20, "20", 306], ["V", 200, "200", 331]],
    titles: [["V", 14, 112, "dc"], ["V", 158, 112, "ac"], ["A", 182, 242], ["Ω", 18, 262]],
  },
  auto: {
    marks: [["OFF", null, "OFF", 0], ["10A", null, "10A", 60], ["mA", null, "mA", 118], ["Ω", null, "Ω", 236], ["V", null, "V", 282, "dc"], ["AC", null, "V", 324, "ac"]],
    titles: [], button: [100, 262], holes: { "10A": 28, mA: 76, COM: 124, VΩ: 172 },
  },
};
const SIGNS = { dc: "M0 -7H17M0 0H4M6.5 0H10.5M13 0H17", ac: "M0 -3C2 -9 6 -9 8.5 -3.5S15 2 17 -4" }; // a straight line with dashes under it, and a wave

const round = (degrees, wide, high) => [X + wide * Math.sin((degrees * Math.PI) / 180), Y - high * Math.cos((degrees * Math.PI) / 180)];

/** The sign of the beep: a dot and three waves. */
export const beepSign = (x, y, size = 1) => svg("g", { class: "beep-sign", transform: `translate(${x} ${y}) scale(${size})` }, svg("circle", { r: 3.5, cx: -9 }), svg("path", { d: "M-2 -6a9 9 0 0 1 0 12M4 -10a15 15 0 0 1 0 20M10 -14a21 21 0 0 1 0 28" }));

/**
 * The meter, 200 × 350, drawn from its own corner. `turn(name, range)` hears the dial and `plug(name)` a hole: without them it cannot be worked.
 * `large` is for a meter that fills the stage: its letters stay small on a phone too.
 * `holes` and `marks` are the places of its holes and of what stands round its dial, such as marks["V 20"], a mark with the radius of a ring round it, and
 * `middle` is that of the dial.
 */
export function multimeter({ face = "letters", large = false, turn = null, plug = null } = {}) {
  const { marks, titles = [], button = null, holes = HOLES } = FACES[face];
  const called = (name, range) => (range ? `${name} ${range}` : name);
  const hand = svg("path", { class: "knob-hand", d: `M${X} ${Y + 8}V${Y - KNOB + 9}` });
  const [number, over] = [text(174, 66, "", { class: "digits", "text-anchor": "end" }), text(30, 66, "", { class: "digits", "text-anchor": "start" })];
  const live = (node, press) => (press ? pressable(node, press) : node);
  const signed = (x, y, one, sign, name) => svg("g", {}, text(x - 10, y, one, { class: name }), svg("path", { class: "current-sign", d: SIGNS[sign], transform: `translate(${x} ${y - 2})` }));
  const places = {};
  const labels = marks.map(([name, range, printed, degrees, sign]) => {
    const [x, y] = round(degrees, 71, 62);
    const both = face === "auto" && name === "Ω"; // it shares its place with the beep
    places[called(name, range)] = both ? [x - 1, y + 12, 25] : [x, y, sign ? 24 : range ? 9 + 2.3 * printed.length : 19];
    const print = name === "beep" ? beepSign(x, y) : sign ? signed(x, y + 6, printed, sign, "meter-mark") : text(x, y + 6, printed, { class: `meter-mark ${range ? "number" : ""}` });
    const beside = both ? beepSign(x - 3, y + 24, 0.85) : [];
    return live(svg("g", { class: "choice", "data-choice": called(name, range), role: turn ? "button" : "img", "aria-label": called(name, range) }, svg("circle", { class: "hit", cx: x, cy: y, r: 16 }), print, beside), turn && (() => turn(name, range)));
  });
  const ticks = marks.map(([, , , degrees]) => `M${round(degrees, KNOB + 4, KNOB + 4).join(" ")}L${round(degrees, KNOB + 9, KNOB + 9).join(" ")}`).join("");
  const knob = live(svg("g", { role: turn ? "button" : "img", "aria-label": "Dial" }, svg("circle", { class: "knob", cx: X, cy: Y, r: KNOB }), hand), turn && (() => {
    const next = marks[(marks.findIndex(([name, range]) => called(name, range) === node.dataset.stands) + 1) % marks.length]; // a press on the knob itself turns it one place further
    turn(next[0], next[1]);
  }));
  const sockets = Object.entries(holes).map(([name, x]) => {
    const own = svg("g", { "data-hole": name, role: plug && name !== "COM" ? "button" : "img", "aria-label": name }, svg("rect", { class: "hit", x: x - 27, y: FEET - 42, width: 54, height: 62 }), svg("circle", { class: "socket", cx: x, cy: FEET, r: 14 }), text(x, FEET - 26, name, { class: "meter-mark small" }));
    return name === "COM" ? own : live(own, plug && (() => plug(name)));
  });
  const node = svg("g", { class: `multimeter ${face} ${large ? "large" : ""}` },
    svg("rect", { class: "meter-body", width: 200, height: 350, rx: 22 }), svg("rect", { class: "meter-screen", x: 17, y: 17, width: 166, height: 64, rx: 7 }), number, over,
    svg("path", { class: "knob-ticks", d: ticks }), labels, knob, titles.map(([one, x, y, sign]) => (sign ? signed(x + 10, y, one, sign, "meter-mark sector") : text(x, y, one, { class: "meter-mark sector" }))),
    button ? svg("g", {}, svg("rect", { class: "meter-button", x: button[0] - 34, y: button[1] - 13, width: 68, height: 25, rx: 8 }), text(button[0], button[1] + 5, "SELECT", { class: "button-mark" })) : [], sockets);
  return {
    node,
    marks: places,
    middle: [X, Y],
    holes: Object.fromEntries(Object.entries(holes).map(([name, x]) => [name, [x, FEET]])),
    /** Where the dial stands, which hole the red lead is in, and what is on the screen: a `reading` with its text, `over` for a 1 alone at the left, and `lost` for a number that means nothing. */
    show({ dial, range = null, hole, reading: { text: words, over: lone, lost } }) {
      const now = marks.find(([name, one]) => name === dial && (!one || one === range)) ?? marks[0];
      node.dataset.stands = called(now[0], now[1]);
      hand.style.transform = `rotate(${now[3]}deg)`;
      say(number, lost ? "???" : lone ? "" : words);
      say(over, lone && !lost ? (face === "auto" ? "OL" : words) : "");
      labels.forEach((one) => one.classList.toggle("on", one.dataset.choice === node.dataset.stands));
      sockets.forEach((one) => one.classList.toggle("on", one.dataset.hole === hole));
    },
  };
}

/** What stands between the two leads inside the meter, for each question of its dial. 236 × 324, the red lead on top. */
export function inside(words) {
  const [middle, top, bottom] = [66, 82, 270];
  const wire = (d) => svg("path", { class: "inside-wire", d });
  const note = (y, lines) => [lines].flat().map((one, n) => text(middle + 32, y + n * 30, one, { "text-anchor": "start", class: "inside-word" }));
  const box = (y, high) => svg("rect", { class: "inside-body", x: middle - 21, y, width: 42, height: high, rx: 8 });
  const winding = (y, long, high) => svg("path", { class: "inner", d: `M${middle} ${y}${zigzag(long, high, { down: true })}` });
  const views = {
    V: svg("g", {}, wire(`M${middle} ${top}V104M${middle} 246V${bottom}`), box(100, 150), winding(104, 142, 15), note(168, words.million)),
    Ω: svg("g", {}, wire(`M${middle} ${top}V118M${middle} 212V${bottom}`), svg("g", { class: "own-battery" }, svg("rect", { x: middle - 10, y: 126, width: 20, height: 12, rx: 3 }), svg("rect", { x: middle - 26, y: 136, width: 52, height: 80, rx: 8 }), text(middle, 165, "+"), text(middle, 207, "−")), note(168, words.own)),
    mA: svg("g", {}, wire(`M${middle} ${top}V106M${middle} 180V202M${middle} 240V${bottom}`), svg("g", { transform: `translate(${middle} 98) rotate(90)` }, fuse(86, 36)), box(198, 48), winding(202, 40, 11), note(136, words.fuse), note(231, words.milli)),
    "10A": svg("g", {}, svg("path", { class: "inside-bar", d: `M${middle} ${top}V${bottom}` }), note(168, words.bare)),
  };
  const node = svg("g", { class: "inside" }, svg("rect", { class: "inside-box", width: 236, height: 324, rx: 16 }), text(118, 34, words.title, { class: "inside-title" }),
    Object.values(views), svg("circle", { class: "end red", cx: middle, cy: top, r: 12 }), svg("circle", { class: "end black", cx: middle, cy: bottom, r: 12 }),
    text(middle + 24, top + 9, words.red, { "text-anchor": "start", class: "inside-lead" }), text(middle + 24, bottom + 9, words.black, { "text-anchor": "start", class: "inside-lead" }));
  return {
    node,
    /** `melting` goes from 0 to 1 while its fuse gets too much, and `blown` says that it has gone. */
    show(dial, { melting = 0, blown = false } = {}) {
      for (const [name, view] of Object.entries(views)) view.classList.toggle("away", name !== (dial === "beep" ? "Ω" : dial));
      node.style.setProperty("--melting", melting);
      node.classList.toggle("blown", blown);
    },
  };
}

/** A glass fuse lying on y = 0 from x = 0. Inside something of the class "blown" its wire has melted. */
export function fuse(long, high) {
  const cap = high * 0.62;
  const [from, to, middle] = [cap, long - cap, long / 2];
  return svg("g", { class: "fuse" },
    svg("rect", { class: "fuse-glass", x: from - 4, y: -high * 0.42, width: to - from + 8, height: high * 0.84 }),
    svg("path", { class: "fuse-soot", d: `M${middle - long * 0.13} ${-high * 0.38}h${long * 0.26}l${-long * 0.04} ${high * 0.76}h${-long * 0.18}z` }),
    svg("path", { class: "fuse-wire whole", d: `M${from} 0Q${middle} ${high * 0.16} ${to} 0` }),
    svg("path", { class: "fuse-wire molten", d: `M${from} 0q${long * 0.12} ${high * 0.1} ${long * 0.17} ${high * 0.02}M${to} 0q${-long * 0.12} ${high * 0.1} ${-long * 0.17} ${high * 0.02}` }),
    svg("rect", { class: "steel", x: 0, y: -high / 2, width: cap, height: high, rx: 3 }), svg("rect", { class: "steel", x: to, y: -high / 2, width: cap, height: high, rx: 3 }));
}

/** A plug in a wire on y = 0, 92 wide, its two halves meeting at x = 0. Inside something of the class "loose-plug" they are apart. */
export const plug = () => svg("g", { class: "plug" },
  svg("path", { class: "plug-body", d: "M-40 -21H-2V21H-40Q-46 21 -46 15V-15Q-46 -21 -40 -21Z" }), svg("path", { class: "plug-slot", d: "M-20 -9H-4M-20 9H-4" }),
  svg("g", { class: "plug-half" }, svg("path", { class: "plug-pin", d: "M-14 -9H4M-14 9H4" }), svg("path", { class: "plug-body", d: "M2 -21H40Q46 -21 46 -15V15Q46 21 40 21H2Z" })));

let sound = null;

/** The beep itself, soft and short. Only a press lets a page make a sound, so it is always drawn too. */
export function beep(seconds = 0.4) {
  if (!navigator.userActivation?.isActive) return;
  sound ??= new AudioContext();
  const [tone, loud, now] = [sound.createOscillator(), sound.createGain(), sound.currentTime];
  tone.frequency.value = 2000;
  loud.gain.setValueAtTime(0, now);
  loud.gain.linearRampToValueAtTime(0.035, now + 0.01);
  loud.gain.setValueAtTime(0.035, now + seconds - 0.03);
  loud.gain.linearRampToValueAtTime(0, now + seconds);
  tone.connect(loud).connect(sound.destination);
  tone.start(now);
  tone.stop(now + seconds);
}
