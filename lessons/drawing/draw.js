// What every flat picture is made of: SVG parts, words, things to press, and beads that flow along a line.

const SPACE = "http://www.w3.org/2000/svg";

/** An SVG element: svg("circle", { r: 5 }), with what is inside it after the attributes. */
export function svg(name, attributes = {}, ...inside) {
  const one = document.createElementNS(SPACE, name);
  for (const [key, value] of Object.entries(attributes)) one.setAttribute(key, value);
  one.append(...inside.flat(Infinity));
  return one;
}

/** Words in a picture, centred on x. */
export const text = (x, y, words, attributes = {}) => svg("text", { x, y, "text-anchor": "middle", ...attributes }, words);

/** Changes the words of a node, and touches the page only when they differ. */
export function say(node, words) {
  if (node.textContent !== words) node.textContent = words;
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

/** White beads that run along a line: whatever flows, such as current. */
export class Flow {
  static GAP = 36; // units between two beads
  static STEP = 3; // the way is measured once, a point every 3 units
  node = svg("g", { class: "flow" });
  gone = 0;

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

  /** Moves them on by so many units; a negative number turns them round. */
  move(units) {
    if (!this.way) return;
    this.gone += units;
    const beads = [...this.node.children];
    beads.forEach((bead, n) => {
      const along = ((((n / beads.length) * this.long + this.gone) % this.long) + this.long) % this.long;
      const place = Math.min(this.points.length - 1.001, along / Flow.STEP);
      const [a, b, part] = [this.points[Math.floor(place)], this.points[Math.floor(place) + 1], place % 1];
      bead.setAttribute("transform", `translate(${a.x + (b.x - a.x) * part} ${a.y + (b.y - a.y) * part})`);
    });
  }
}

/** Units per second for a current in A: a stronger one runs faster, but stays visible. */
export const pace = (amps) => 165 * Math.abs(amps) ** 0.6;

/** 1.5, 0.16 or 2.25: as few digits as the number needs, at most two after the point. */
export const short = (number) => String(Math.round(number * 100) / 100);
