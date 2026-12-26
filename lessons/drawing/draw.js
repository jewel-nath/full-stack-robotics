// What every flat picture is made of: SVG parts, words, things to press, and beads that flow along a line.

const SPACE = "http://www.w3.org/2000/svg";

/** An SVG element: svg("circle", { r: 5 }), with what is inside it after the attributes. */
export function svg(name, attributes = {}, ...inside) {
  const one = document.createElementNS(SPACE, name);
  for (const [key, value] of Object.entries(attributes)) one.setAttribute(key, value);
  one.append(...inside.flat(Infinity));
  return one;
}

/** Shapes that together are one thing, with one thin line round all of them. */
export const lined = (name, ...shapes) => svg("g", { class: name }, svg("g", { class: "outline" }, shapes.map((one) => one.cloneNode())), shapes);

/** Words in a picture, centred on x. */
export const text = (x, y, words, attributes = {}) => svg("text", { x, y, "text-anchor": "middle", ...attributes }, words);

/** A value on its way to another: the nearer it is, the slower it goes. `share` is how much of the way it takes now, such as seconds × 6. */
export const follow = (now, goal, share) => now + (goal - now) * Math.min(1, share);

/** Changes the words of a node, and touches the page only when they differ. */
export function say(node, words) {
  if (node.textContent !== words) node.textContent = words;
}

/** Puts words at a place. `anchor` says which end of them stands there. */
export function put(node, x, y, words, anchor = "middle") {
  for (const [name, value] of Object.entries({ x, y, "text-anchor": anchor })) node.setAttribute(name, value);
  say(node, words);
}

/** Makes a part of a picture work by a press, by Enter and by Space. Give it a transparent .hit shape to press on. */
export function pressable(node, press) {
  node.setAttribute("tabindex", "0");
  node.addEventListener("click", press);
  node.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    press();
  });
  return node;
}

export const RAMP = ["--cool", "--violet", "--rose", "--warm"]; // the colours of a voltage, from 0 V up to the battery's full one

/** The colour of a voltage: 0 is 0 V and 1 the battery's full voltage. White beads and words can be read on every step between. For `words` on the stage it is a little darker. */
export function tint(part, words = false) {
  const at = Math.max(0, Math.min(1, part)) * (RAMP.length - 1);
  const colour = `color-mix(in srgb, var(${RAMP[Math.ceil(at)]}) ${((at % 1) * 100).toFixed(1)}%, var(${RAMP[Math.floor(at)]}))`;
  return words ? `color-mix(in srgb, ${colour} 88%, var(--ink))` : colour;
}

/** A line whose colour changes on the way, because voltage is lost there. Use `paint` as its stroke. */
export class Fade {
  static made = 0;

  constructor([x1, y1], [x2, y2]) {
    const id = `fade-${(Fade.made += 1)}`;
    this.stops = Array.from({ length: 7 }, (_, n) => svg("stop", { offset: n / 6 }));
    this.node = svg("linearGradient", { id, gradientUnits: "userSpaceOnUse", x1, y1, x2, y2 }, this.stops);
    this.paint = `url(#${id})`;
  }

  /** From one voltage to another, both as parts of the full one. */
  set(from, to) {
    this.stops.forEach((one, n) => (one.style.stopColor = tint(from + ((to - from) * n) / 6)));
  }
}

/** White beads that run along a line: whatever flows, such as current. */
export class Flow {
  static GAP = 36; // units between two beads
  static STEP = 3; // the way is measured once, a point every 3 units
  node = svg("g", { class: "flow" });
  gone = 0;
  hole = null; // [from, to] along the way: where the way is open, no bead is seen
  bend = (x, y) => [x, y]; // where a bead of the way really is, for a way whose shape changes all the time

  /** The way they take, as the d of a path, or null for none. */
  along(way) {
    if (way === this.way) return;
    this.way = way;
    this.node.replaceChildren();
    if (!way) return;
    const ruler = svg("path", { d: way });
    this.long = ruler.getTotalLength();
    this.points = Array.from({ length: Math.ceil(this.long / Flow.STEP) + 1 }, (_, n) => ruler.getPointAtLength(Math.min(this.long, n * Flow.STEP)));
    const count = Math.max(1, Math.round(this.long / Flow.GAP));
    this.node.append(...Array.from({ length: count }, () => svg("circle", { r: 5 })));
  }

  /** How many beads have passed the place that is so many units along the way. */
  passed(units) {
    return Math.floor((this.gone - units) / (this.long / this.node.children.length));
  }

  /** Moves them on by so many units; a negative number turns them round. */
  move(units) {
    if (!this.way) return;
    this.gone += units;
    const beads = [...this.node.children];
    beads.forEach((bead, n) => {
      const along = ((((n / beads.length) * this.long + this.gone) % this.long) + this.long) % this.long;
      const place = Math.min(this.points.length - 1.001, along / Flow.STEP);
      const [a, b, part] = [this.points[Math.floor(place)], this.points[Math.floor(place) + 1], place % 1];
      const [x, y] = this.bend(a.x + (b.x - a.x) * part, a.y + (b.y - a.y) * part);
      bead.setAttribute("transform", `translate(${x} ${y})`);
      bead.style.opacity = this.hole && along > this.hole[0] && along < this.hole[1] ? 0 : "";
    });
  }
}

/** A yellow ring that goes along a way, rests at its end and begins again: follow it with a finger. */
export class Finger {
  node = svg("g", { class: "guide-ring" }, svg("circle", { class: "guide-edge", r: 19 }), svg("circle", { r: 19 }));
  gone = 0;

  /** The way it takes, as the d of a path, or null for none. */
  along(way) {
    if (way === this.way) return;
    Object.assign(this, { way, gone: 0, ruler: way && svg("path", { d: way }) });
    this.long = way ? this.ruler.getTotalLength() : 0;
    this.node.classList.toggle("away", !way);
  }

  /** Moves it on by so many units. At the end it rests as long as `rest` units take. */
  move(units, rest = 200) {
    if (!this.way) return;
    this.gone = (this.gone + units) % (this.long + rest);
    const { x, y } = this.ruler.getPointAtLength(Math.min(this.long, this.gone));
    this.node.setAttribute("transform", `translate(${x} ${y})`);
  }
}

/** Units per second for a current in A: a stronger one runs faster, but stays visible. */
export const pace = (amps) => 165 * Math.abs(amps) ** 0.6;

/** 1.5, 0.16 or 2.25: as few digits as the number needs, at most two after the point. */
export const short = (number) => String(Math.round(number * 100) / 100);

/** The same with as many digits as one can use: 12.9, 4.1, 0.42 and 0.036. */
export const plain = (number) => String(Number(number.toPrecision(number >= 10 ? 3 : 2)));
