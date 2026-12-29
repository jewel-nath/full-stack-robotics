// How warm the ground of a board is, as a map in six steps from white to nearly black, and red with stripes where it is more than the board bears. plate.js works it
// out after the page was drawn, and what it has found once is kept.

import { svg } from "../drawing/draw.js";
import { said } from "./pieces.js";
import { heated } from "./plate.js";
import { BEARS, layout, ROOM } from "./vias.js";

const DOTS = 600; // of the picture, on each side
const TONES = 6;
const found = new Map(); // what was drawn, by its name

/** The colours of the steps as the page has them, each as one number. */
function colours(node) {
  const paint = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  const read = (name) => {
    node.style.color = `var(${name})`;
    paint.fillStyle = getComputedStyle(node).color;
    paint.fillRect(0, 0, 1, 1);
    return new Uint32Array(paint.getImageData(0, 0, 1, 1).data.buffer)[0];
  };
  const all = [...Array.from({ length: TONES }, (_, n) => read(`--step-${n}`)), read("--danger"), read("--paper"), read("--mask")];
  node.style.color = "";
  return all;
}

function drawn(setup, node) {
  const own = layout(setup);
  const board = heated(own);
  const mm = own.size[0] / DOTS;
  const canvas = Object.assign(document.createElement("canvas"), { width: DOTS, height: DOTS });
  const paint = canvas.getContext("2d");
  const image = paint.createImageData(DOTS, DOTS);
  const dots = new Uint32Array(image.data.buffer); // a whole dot at a time, for there are many
  const all = colours(node);
  const [red, white, bare] = all.slice(TONES);
  const columns = Array.from({ length: DOTS }, (_, n) => board.column((n + 0.5) * mm));
  for (let j = 0; j < DOTS; j++) {
    const { warm, copper } = board.row((j + 0.5) * mm);
    for (let i = 0; i < DOTS; i++) {
      const { n, share, cell } = columns[i];
      const part = (warm[n] + (warm[n + 1] - warm[n]) * share) / (BEARS - ROOM);
      dots[j * DOTS + i] = !copper[cell] ? bare : part < 1 ? all[Math.floor(part * TONES)] : (i + j) % 20 < 7 ? white : red;
    }
  }
  paint.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

/** A board of `long` units with its upper left corner at (x, y). `show(name, setup)` draws it; a board that is new comes a moment later. */
export function map(x, y, long) {
  const [image, node] = [svg("image", { x, y, width: long, height: long, preserveAspectRatio: "none" }), svg("g", { class: "map" })];
  node.append(svg("rect", { class: "map-board", x, y, width: long, height: long }), image);
  let now;
  const put = (name) => name === now && image.setAttribute("href", found.get(name));
  return {
    node,
    show(name, setup) {
      if (name === now) return;
      now = name;
      if (found.has(name)) return put(name);
      setTimeout(() => {
        if (name !== now) return; // the hand has gone on in the meantime
        found.set(name, drawn(setup, node));
        put(name);
      }, 30);
    },
  };
}

/** Its scale, `wide` units long. */
export function legend(x, y, wide, name) {
  const each = wide / TONES;
  return svg("g", {}, Array.from({ length: TONES }, (_, n) => svg("rect", { class: `step-${n}`, x: x + n * each, y, width: each, height: 24 })), svg("rect", { class: "step-edge", x, y, width: wide, height: 24 }),
    said(`${ROOM}`, x, y + 54, "start", "note-word"), said(`${BEARS} °C`, x + wide, y + 54, "end", "note-word"), said(name, x + wide / 2, y + 54, "middle", "note-word"));
}
