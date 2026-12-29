// The screens on messages: their names, who may go on when several begin at once, what stands in one, and the game with two cards.

import { button } from "../drawing/button.js";
import { say, svg } from "../drawing/draw.js";
import { track } from "../drawing/frames.js";
import { finger } from "../drawing/hand.js";
import { led, place } from "../drawing/parts.js";
import { CARD, HEARS, MESSAGES, ONE, PLACES, THREE, TWO, ZERO, bitsOf, crc, fields, race } from "./can.js";
import { colour, seen, words } from "./pair.js";

const wire = (d) => svg("path", { class: "wire thin", d });
const hex = (id) => `0x${id.toString(16).toUpperCase().padStart(3, "0")}`;
const edgesOf = (bits) => [[-9, 1], ...bits.map((bit, n) => [n, bit]), [bits.length, 1]];

// ---- 5: names, not addresses ----

const PLACES_OF = [[60, 70], [440, 70], [60, 440], [440, 440]]; // corners of the brain, the motor, the battery and the screen
const FROM_WHO = { stop: 0, wheel: 1, charge: 2 };
const [WIDE, HIGH] = [300, 170];
const PAIR_AT = [318, 362]; // y of the two wires

function named(names) {
  const pairOf = PAIR_AT.map((y) => wire(`M40 ${y}H760`));
  const parts = PLACES_OF.map(([x, y], n) => {
    const above = y < 300;
    const [plate, reads] = [svg("rect", { class: "chip-plate", x: x + 20, y: y + 62, width: WIDE - 40, height: 88, rx: 9 }), [words(x + WIDE / 2, y + 100, "", "on-dark"), words(x + WIDE / 2, y + 134, "", "on-dark small")]];
    const drops = PAIR_AT.map((wireY, k) => svg("path", { class: "drop-line", d: `M${x + 120 + k * 60} ${above ? y + HIGH : y}V${wireY}` }));
    return { reads, middle: x + 150, node: svg("g", { class: "talker" }, drops, svg("rect", { class: "part-body", x, y, width: WIDE, height: HIGH, rx: 14 }), plate, words(x + WIDE / 2, y + 42, names.four[n], "on-dark"), reads) };
  });
  const capsules = [0, 1].map(() => svg("g", {}, svg("rect", { class: "capsule", x: -52, y: -23, width: 104, height: 46, rx: 23 }), words(0, 9, "", "")));
  return {
    long: 2.6,
    node: [pairOf, parts.map((one) => one.node), capsules],
    update(time, { message }) {
      const from = FROM_WHO[message];
      const id = hex(MESSAGES[message]);
      const gone = Math.max(0, time - 0.5) * 620;
      const start = parts[from].middle;
      capsules.forEach((one, n) => {
        const x = start + (n ? gone : -gone);
        seen(one, time > 0.3 && x > 20 && x < 780);
        one.setAttribute("transform", `translate(${x} 340)`);
        say(one.lastChild, id);
      });
      const busy = time > 0.3 && gone < 740;
      pairOf.forEach((one, n) => (one.style.stroke = colour((busy ? ZERO : ONE)[n])));
      parts.forEach(({ node, reads, middle }, n) => {
        const there = n === from || gone > Math.abs(middle - start) + 60;
        const takes = HEARS[message].includes(n);
        node.classList.toggle("takes", n !== from && there && takes);
        node.classList.toggle("speaks", n === from);
        say(reads[0], n === from ? `${id}: ${names.said[message]}` : there ? id : "…");
        say(reads[1], n === from ? names.speaks : !there ? "" : takes ? names.forMe : names.notForMe);
      });
    },
  };
}

// ---- 6, 7 and Practice 2: several begin at once ----

const LANE = { left: 128, bit: 57, from: 0, to: PLACES + 0.35, most: PLACES };

/** Lanes above each other, one for each who speaks, and the last one for the wire. */
function lanes(count, { top, step, high }) {
  const all = Array.from({ length: count + 1 }, (_, n) => track({ ...LANE, foot: top + n * step, high }));
  const outs = Array.from({ length: count }, (_, n) => words(LANE.left + PLACES * LANE.bit, top + n * step - high / 2 + 8, "", "small on-stage", "end"));
  return {
    all,
    node: svg("g", {}, svg("rect", { class: "wire-ground", x: 0, y: top + count * step - high - 62, width: 800, height: high + 84 }), all.map((one) => one.node), outs),
    call: (names) => all.forEach((one, n) => one.call(names[n])),
    /** `at`: how many bits are over. `known` false keeps back what is still asked, and `until` is where each one lets go. */
    show(ids, at, { known = true, own = null, says = "" } = {}) {
      const { all: bits, wire: heard, stops } = race(ids);
      bits.forEach((one, n) => {
        const stop = known ? stops[n] : null;
        const out = own && n === own.who ? own.out : stop !== null && at >= stop + 1;
        const spoken = out ? one.map((bit, k) => (k > stop ? 1 : bit)) : one;
        const cells = one.map((bit, k) => ({ at: k, over: out && k > stop ? "" : bit, frame: Boolean(out && k > stop) }));
        all[n].show(edgesOf(spoken), cells, { until: known ? at : PLACES, lit: known && stop !== null && at >= stop + 1 && (own?.who !== n || own.told) ? stop : -1 });
        say(outs[n], out ? says : "");
        seen(outs[n], out && stop < PLACES - 4);
      });
      all[ids.length].show(known ? edgesOf(heard) : [[-9, 1]], heard.map((bit, k) => ({ at: k, over: known ? bit : "?" })), { until: known ? at : 0 });
      if (!known) all[ids.length].show([[-9, 1]], heard.map((_, k) => ({ at: k, over: "?" })), { until: PLACES });
    },
  };
}

const PACE = 3.6; // bits a second
function atOnce(names) {
  const own = lanes(2, { top: 170, step: 190, high: 72 });
  const [result, note] = [words(400, 664, "", "large"), words(400, 664, "", "small")];
  let gone = 0;
  return {
    node: [own.node, result, note],
    open: () => (gone = 0),
    update(_, { tried }, passed) { // it stays at its end, so that one can read it
      own.call([names.four[0], names.four[2], names.bus]);
      gone += tried ? passed * PACE : 0;
      const at = tried ? gone : PLACES;
      own.show(TWO, at, { known: tried, says: names.letGo });
      say(result, at >= PLACES && tried ? names.stopWins : "");
      say(note, tried && at >= PLACES ? "" : names.drawn);
    },
  };
}

function oneOfThree(names) {
  const own = lanes(3, { top: 122, step: 156, high: 50 });
  const says = words(400, 676, "", "large");
  return {
    node: [own.node, says],
    update(_, { ids, bit, fate, warned }, passed) {
      this.shown = Math.min(bit + 1, (this.shown ?? 0) + passed * 6);
      if (this.shown > bit + 1 || this.ids !== ids) Object.assign(this, { shown: 0, ids });
      own.call(["A", names.you, "C", names.bus]);
      own.show(ids, this.shown, { own: { who: 1, out: fate === "lost", told: fate || warned }, says: names.letGo });
      const { all, wire: heard } = race(ids);
      const [mine, theirs] = [all[1][bit], heard[bit]];
      say(says, fate === "lost" ? names.lost : fate === "won" ? names.won : warned === "early" ? names.early : warned ? names.warned : names.compare.replace("{a}", mine).replace("{b}", theirs));
    },
  };
}

function whoFirst(names) {
  const own = lanes(3, { top: 122, step: 156, high: 50 });
  let gone = 0;
  return {
    node: own.node,
    open: () => (gone = 0),
    update(_, { tried }, passed) {
      own.call(["A", "B", "C", names.bus]);
      gone += tried ? passed * PACE : 0;
      own.show(THREE, tried ? gone : PLACES, { known: tried, says: names.letGo });
    },
  };
}

// ---- 8: what stands in a message ----

const [SIDE, WIDTH] = [43, 16]; // units of a square, and how many stand in a row
const HIT = 40; // the bit that a jolt turns round
const PRESSED = { id: ["id"], len: ["length"], data: ["data"], crc: ["check"], ack: ["ack"] };

function inside(names) {
  const squares = Array.from({ length: 112 }, (_, n) => svg("rect", { class: "bit-square", x: 56 + (n % WIDTH) * SIDE, y: 74 + Math.floor(n / WIDTH) * SIDE, width: SIDE - 5, height: SIDE - 5, rx: 5 }));
  const cross = svg("path", { class: "jolt", d: `M${56 + (HIT % WIDTH) * SIDE + 22} ${74 + Math.floor(HIT / WIDTH) * SIDE - 6}l-9 24h15l-9 24` });
  const [title, first, second, third] = [[words(56, 48, names.squares, "small", "start"), words(56, 402, names.kinds, "small", "start")], words(56, 466, "", "large", "start"), words(56, 512, "", "", "start"), words(56, 550, "", "", "start")];
  const sums = [words(56, 616, "", "", "start"), words(56, 660, "", "", "start")];
  return {
    node: [title, squares, cross, first, second, third, sums],
    update(_, { bytes, part, hit }) {
      const all = fields(bytes).flatMap(([name, bits]) => Array(bits).fill(name));
      squares.forEach((one, n) => {
        seen(one, all[n]);
        one.dataset.kind = { id: "own", data: "own", pause: "pause" }[all[n]] ?? "frame";
        one.classList.toggle("lit", Boolean(PRESSED[part]?.includes(all[n])));
      });
      const broken = hit && bytes * 8 + 19 > HIT;
      seen(cross, broken);
      const [name, what, more] = names.fields[part];
      const count = all.filter((one) => PRESSED[part].includes(one)).length;
      say(first, `${name}: ${names.bits.replace("{v}", count)}`);
      say(second, what);
      say(third, more);
      const sent = [0, ...bitsOf(MESSAGES.wheel), 0, 0, 0, ...bitsOf(bytes, 4), ...Array.from({ length: bytes * 8 }, (__, n) => (n * n + 3 * n) % 5 & 1)];
      const heard = sent.map((bit, n) => (broken && n === HIT ? 1 - bit : bit));
      say(sums[0], `${names.reckons[0]}: ${crc(sent)}`);
      say(sums[1], `${names.reckons[1]}: ${crc(heard)}${broken ? `, ${names.unlike}` : `, ${names.alike}`}`);
    },
  };
}

// ---- Build: the game with two cards ----

const [CARD_X, CARD_W, CARD_Y] = [[70, 440], 58, 300];

function game(names) {
  const sides = CARD_X.map((x, n) => {
    const cells = Array.from({ length: CARD }, (_, k) => {
      const [face, bit] = [svg("rect", { class: "beat-box", x: x + k * CARD_W, y: CARD_Y, width: CARD_W, height: 66 }), words(x + (k + 0.5) * CARD_W, CARD_Y + 45, "", "large")];
      return { face, bit, node: svg("g", {}, face, bit) };
    });
    const [key, hand] = [button(13, 5), svg("g", {}, svg("g", { transform: "rotate(180) scale(0.7)" }, finger()))];
    hand.setAttribute("transform", `translate(${x + 145} 152)`);
    return { cells, key, hand, out: words(x + 145, CARD_Y + 104, "", ""), node: svg("g", {}, words(x + 145, CARD_Y - 18, names.cards[n]), cells.map((one) => one.node), place(key.node, x + 145, 140)) };
  });
  const lamp = led();
  const line = svg("path", { class: "wire thin", d: "M215 140H585M400 140V168" });
  const result = Array.from({ length: CARD }, (_, k) => {
    const [face, bit] = [svg("rect", { class: "beat-box", x: 255 + k * CARD_W, y: 520, width: CARD_W, height: 66 }), words(255 + (k + 0.5) * CARD_W, 565, "", "large")];
    return { face, bit, node: svg("g", {}, face, bit) };
  });
  const pointer = svg("path", { class: "beat-now", d: "M-13 0H13L0 18z" });
  const says = words(400, 660, "", "large");
  return {
    node: [line, svg("g", { transform: "translate(367 290) rotate(-90) scale(1.1)" }, lamp.node), svg("g", { "clip-path": "url(#over-cards)" }, svg("clipPath", { id: "over-cards" }, svg("rect", { x: 0, y: 0, width: 800, height: 250 })), sides.map((one) => one.hand)), sides.map((one) => [one.node, one.out]), words(243, 565, names.wireWas, "", "end"), result.map((one) => one.node), pointer, says],
    update(_, { cards, step, tried }) {
      const { all, wire: heard, stops, wins } = race(cards, CARD);
      const running = step >= 0 && step < CARD;
      sides.forEach(({ cells, key, hand, out }, n) => {
        const gone = stops[n] !== null && step > stops[n];
        cells.forEach(({ face, bit }, k) => {
          face.dataset.level = k === step ? "now" : "";
          say(bit, String(all[n][k]));
          bit.classList.toggle("pale", gone && k > stops[n]);
        });
        const pressed = running && !gone && all[n][step] === 0;
        key.press(pressed);
        seen(hand, pressed);
        say(out, gone ? names.letGo : "");
      });
      const level = running ? heard[step] : 1;
      lamp.shine(level ? 0.7 : 0);
      line.style.stroke = colour(level * 5);
      result.forEach(({ face, bit }, k) => {
        face.dataset.level = k < step ? heard[k] : "";
        say(bit, k < step ? String(heard[k]) : "?");
      });
      seen(pointer, running);
      pointer.setAttribute("transform", `translate(${255 + (Math.min(Math.max(step, 0), CARD - 1) + 0.5) * CARD_W} 494)`);
      say(says, step >= CARD && tried ? names.through.replace("{v}", all[wins].join("")) : "");
    },
  };
}

export const TALK = { "learn-4": named, "learn-5": atOnce, "learn-6": oneOfThree, "learn-7": inside, "practice-1": whoFirst, "build-5": game };
