// Real parts, as one holds them in the hand: which there are, how each lies, and what its names point at. Their shapes are in vendor/parts3d.
// A Build shows still pictures of them, and a press opens the part itself, to be turned with a finger. The 3D is loaded only then: real.js

import { pressable, svg } from "./draw.js";

/**
 * `title` is what it is called, `size` its mm, as it is sold. `lies` is false for a part that stands on its pins, as in a breadboard. `from` is where it is seen from: degrees to the
 * side and upward. `names`: where each points, and from there to its word, both in mm of the model: x to the right, y up on its face, z out of it.
 * A name that is not in the words of the lesson, such as VCC, is written as it is.
 */
export const SHELF = {
  "hc-sr04": { // its pins: the photograph in the maker's manual, V-2020, seen from its eyes. The library has them the other way round
    title: "HC-SR04", size: "45 × 20 × 15", from: [-24, 16],
    names: { VCC: [[-3.81, -18, -1.3], [-13, -5, 0]], Trig: [[-1.27, -18.6, -1.3], [-4.5, -9, 0]], Echo: [[1.27, -18.6, -1.3], [4.5, -9, 0]], GND: [[3.81, -18, -1.3], [13, -5, 0]], sends: [[-13, 6, 13], [0, 10, 0]], hears: [[13, 6, 13], [0, 10, 0]] },
  },
  "esp32-devkitc": { // its pins: Espressif, ESP32-DevKitC V4, headers J2 and J3
    title: "ESP32-DevKitC", size: "55 × 28 × 13", lies: true, from: [-20, 52],
    names: { "5V": [[-12.7, -22.86, 3], [-8, 0, 0]], GND: [[12.7, 22.86, 3], [8, 0, 0]], 18: [[12.7, 2.54, 3], [8, 0, 0]], 4: [[12.7, -7.62, 3], [8, 0, 0]], antenna: [[-6, 27, 2.5], [-10, 5, 0]], USB: [[3, -24.5, 4], [5, -8, 0]] },
  },
  vl53l0x: { title: "VL53L0X board", size: "30 × 21 × 6", lies: true, from: [-24, 46], names: { eye: [[0.2, 0.1, 2.8], [4, -4, 9]] } },
  breadboard: { title: "Breadboard", size: "165 × 55 × 9", lies: true, from: [-18, 44], names: { "− rail": [[-60, 13.6, 9.7], [0, 14, 0]], "+ rail": [[-30, 7, 9.7], [0, 20, 0]] } },
  "resistor-1k": { ohms: 1000, title: "1 kΩ resistor", size: "6 × 2.5", lies: true, from: [-20, 34], names: { "1": [[-2.1, 0.4, 1.1], [-2, 4.5, 0]], "0": [[-0.8, 0.4, 0.9], [-0.7, 4.5, 0]], "× 100": [[0.5, 0.4, 0.9], [1.2, 4.5, 0]], "± 5 %": [[2.1, 0.4, 1.1], [4.5, 4.5, 0]] } },
};
const STILLS = new URL("../vendor/parts3d/", import.meta.url).href;

/** A part among the things that one needs: a still picture round (0, 0) that opens the real one. `name` is one of SHELF. */
export function onShelf(name, press, wide = 170) {
  const high = (wide * 3) / 4;
  return pressable(svg("g", { class: "on-shelf", role: "button", "aria-label": SHELF[name].title },
    svg("rect", { class: "shelf-card", x: -wide / 2 - 6, y: -high / 2 - 4, width: wide + 12, height: high + 8, rx: 16 }),
    svg("image", { href: `${STILLS}${name}.webp`, x: -wide / 2, y: -high / 2, width: wide, height: high }),
    svg("g", { class: "turn-sign", transform: `translate(${wide / 2 - 14} ${-high / 2 + 16})` }, svg("circle", { r: 15 }), svg("path", { d: "M-7.5 -1.5A8 8 0 1 0 -4 -7M-4.5 -12L-4 -6.6L-9 -5.6" }))), press);
}

/** The table on which one part lies and can be turned. `back()` is called when the learner has seen enough. */
export class Table {
  constructor(page, back) {
    Object.assign(this, { page, back });
    this.node = Object.assign(document.createElement("div"), { className: "real" });
    this.node.innerHTML = `<div class="real-stage"></div><div class="real-head"><button type="button"></button><p><b></b><span></span></p></div><p class="real-foot"><span></span> <a href="https://github.com/sin1n24/electronic-parts-3d" target="_blank" rel="noopener">3D: sin1's studio, CC BY 4.0</a></p>`;
    const button = this.node.querySelector("button");
    button.textContent = page.words.shelf;
    button.addEventListener("click", back);
    this.node.addEventListener("keydown", ({ key }) => key === "Escape" && back());
    page.add(this.node, "real");
  }

  async open(name) {
    const { node, page } = this;
    this.name = name;
    const [head, size, turn] = ["b", ".real-head span", ".real-foot span"].map((one) => node.querySelector(one));
    head.textContent = SHELF[name].title;
    size.textContent = `${SHELF[name].size} mm`;
    turn.textContent = page.words.wait;
    node.classList.toggle("own", "ohms" in SHELF[name]); // our own drawing needs no credit
    page.show("real");
    node.querySelector("button").focus({ preventScroll: true });
    try {
      const { Real } = await import("./real.js");
      this.real ??= new Real(node.querySelector(".real-stage"));
      if (this.name === name) await this.real.open(name, page.words.real); // the names in the language of the reader
      turn.textContent = page.words.turn;
    } catch (error) {
      console.warn(error);
      turn.textContent = page.words.noDepth;
    }
  }
  update(seconds) {
    this.real?.update(seconds);
  }
}
