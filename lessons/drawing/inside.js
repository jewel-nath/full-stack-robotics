// A microcontroller with its lid off, from above: flash and clock beside the chip, and on the chip the processor, RAM and the peripherals. What is spoken of lies on yellow, and a yellow
// ring walks from one to the next. As in an ESP32, whose flash is a chip of its own. Its styles are in inside.css.

import { Finger, svg, text } from "./draw.js";

export const [INSIDE_WIDE, INSIDE_HIGH] = [720, 392];
const LEG = 24; // units that a leg stands out below
const BLOCKS = { // x, y, width, height and the y of its name
  flash: [22, 22, 172, 214, 34], clock: [22, 256, 172, 114, 34], processor: [240, 44, 206, 148, 40], ram: [470, 44, 206, 148, 34],
  pin: [240, 226, 101, 122, 40], timer: [352, 226, 101, 122, 40], uart: [464, 226, 101, 122, 40], adc: [576, 226, 101, 122, 40],
};
const LEGS = Array.from({ length: 9 }, (_, n) => 258 + n * 50);
const JOINS = "M194 128H240M446 118H470M343 192V226M194 313H218"; // flash and processor, processor and RAM, processor and peripherals, clock and chip

/** What is drawn in a block besides its name: lines of a program, a beat, boxes, or an arrow that goes round. */
const signs = {
  flash: ([x, y]) => [0, 1, 2, 3, 4, 5].map((n) => svg("rect", { class: "inside-line", x: x + 24, y: y + 62 + n * 23, width: [96, 124, 80, 110, 124, 64][n], height: 9, rx: 4 })),
  clock: ([x, y]) => [svg("path", { class: "inside-beat", d: `M${x + 24} ${y + 88}h16v-30h20v30h20v-30h20v30h20v-30h20v30h8` })],
  ram: ([x, y]) => [0, 1].flatMap((row) => [0, 1, 2, 3, 4, 5].map((n) => svg("rect", { class: "inside-box", x: x + 22 + n * 27, y: y + 62 + row * 35, width: 27, height: 30 }))),
  processor: ([x, y]) => [svg("path", { class: "inside-round", d: `M${x + 130} ${y + 74}a30 30 0 1 0 3 22M${x + 116} ${y + 78}l16 -2l1 -17` })],
};

/**
 * Its upper left corner at (x, y), INSIDE_WIDE by INSIDE_HIGH, with legs below. `names` has a word for flash, clock, processor and ram, and in `machines` four for the peripherals.
 * light(["flash"]) puts these on yellow. walk(["flash", "processor", "pin"]) sends the ring from one to the next, and move(units) moves it on: it gives back how far it is, from 0 to 1.
 * `leg` is the end of the leg that belongs to the pins, and lid(part) takes the lid off, from 0 to 1.
 */
export function inside(names, { x = 40, y = 60, lid = "" } = {}) {
  const says = { ...names, ...Object.fromEntries(["pin", "timer", "uart", "adc"].map((one, n) => [one, names.machines[n]])) };
  const blocks = Object.fromEntries(Object.entries(BLOCKS).map(([name, place]) => {
    const [left, top, wide, high, down] = place;
    return [name, svg("g", { class: `inside-block ${name}` }, svg("rect", { class: "inside-face", x: left, y: top, width: wide, height: high, rx: 9 }), (signs[name]?.(place) ?? []), text(left + wide / 2, top + down, says[name], { class: "inside-name" }))];
  }));
  const middle = (name) => [BLOCKS[name][0] + BLOCKS[name][2] / 2, BLOCKS[name][1] + BLOCKS[name][3] * 0.64]; // below its name
  const ring = new Finger();
  const cover = svg("g", { class: "inside-lid" }, svg("rect", { x: 8, y: 8, width: INSIDE_WIDE - 16, height: INSIDE_HIGH - 16, rx: 12 }), text(INSIDE_WIDE / 2, INSIDE_HIGH / 2 + 12, lid));
  let gone = 0;
  return {
    node: svg("g", { class: "inside-picture", transform: `translate(${x} ${y})` }, LEGS.map((at) => svg("rect", { class: "leg", x: at - 9, y: INSIDE_HIGH - 6, width: 18, height: LEG + 6, rx: 3 })), svg("rect", { class: "inside-module", width: INSIDE_WIDE, height: INSIDE_HIGH, rx: 14 }),
      svg("rect", { class: "inside-chip", x: 218, y: 22, width: 480, height: 348, rx: 12 }), svg("path", { class: "inside-join", d: JOINS }), Object.values(blocks), ring.node, cover),
    leg: [x + LEGS[1], y + INSIDE_HIGH + LEG],

    light: (all) => Object.entries(blocks).forEach(([name, one]) => one.classList.toggle("lit", all.includes(name))),
    lid: (off) => {
      cover.setAttribute("transform", `translate(0 ${-off * 90})`);
      cover.style.opacity = 1 - off;
    },
    walk(all) {
      const way = all?.length ? `M${all.map((one) => middle(one).join(" ")).join("L")}` : null;
      if (way !== ring.way) gone = 0;
      ring.along(way);
    },
    move(units) {
      if (!ring.way) return 0;
      gone = Math.min(1, gone + units / ring.long);
      const { x: right, y: down } = ring.ruler.getPointAtLength(gone * ring.long);
      ring.node.setAttribute("transform", `translate(${right} ${down})`);
      return gone;
    },
    again: () => (gone = 0),
  };
}
