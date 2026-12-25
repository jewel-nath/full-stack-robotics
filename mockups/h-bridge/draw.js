// Small drawings that several pictures share. Colours come from each design's own CSS.

const SPACE = "http://www.w3.org/2000/svg";

/** An SVG element: svg("circle", { r: 5 }), with what is inside it after the attributes. */
export function svg(name, attributes = {}, ...inside) {
  const one = document.createElementNS(SPACE, name);
  for (const [key, value] of Object.entries(attributes)) one.setAttribute(key, value);
  one.append(...inside.flat());
  return one;
}

export const text = (x, y, words, attributes = {}) => svg("text", { x, y, "text-anchor": "middle", ...attributes }, words);

/** What a press, Enter or Space does to a part of a picture. */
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

/** Current that can be seen: beads, arrowheads or a running dash along a path. */
export class Flow {
  static GAP = { bead: 36, arrow: 78, dash: 30 };
  static STEP = 3; // the way is measured once, a point every 3 units
  gone = 0;

  constructor(kind) {
    this.kind = kind;
    this.node = svg("g", { class: `flow ${kind}` });
    this.ruler = svg("path");
  }

  /** The way it takes, as the d of a path, or null for none. */
  along(way) {
    if (way === this.way) return;
    this.way = way;
    this.node.replaceChildren();
    if (!way) return;
    this.ruler.setAttribute("d", way);
    this.long = this.ruler.getTotalLength();
    if (this.kind === "dash") return this.node.append(svg("path", { d: way }));
    this.points = Array.from({ length: Math.ceil(this.long / Flow.STEP) + 1 }, (_, n) => this.ruler.getPointAtLength(Math.min(this.long, n * Flow.STEP)));
    const count = Math.max(1, Math.round(this.long / Flow.GAP[this.kind]));
    const shape = () => (this.kind === "bead" ? svg("circle", { r: 5 }) : svg("path", { d: "M-9 -8.5L9 0L-9 8.5Z" }));
    this.node.append(...Array.from({ length: count }, shape));
  }

  /** The place so far along the way. */
  at(units) {
    const place = Math.max(0, Math.min(this.points.length - 1.001, units / Flow.STEP));
    const [a, b, part] = [this.points[Math.floor(place)], this.points[Math.floor(place) + 1], place % 1];
    return { x: a.x + (b.x - a.x) * part, y: a.y + (b.y - a.y) * part };
  }

  /** Moves everything on by so many units; a negative number turns it round. */
  move(units) {
    if (!this.way) return;
    this.gone += units;
    this.facing = Math.sign(units) || this.facing || 1;
    if (this.kind === "dash") return this.node.firstChild.setAttribute("stroke-dashoffset", -this.gone);
    const each = [...this.node.children];
    each.forEach((one, n) => {
      const along = ((((n / each.length) * this.long + this.gone) % this.long) + this.long) % this.long;
      const { x, y } = this.at(along);
      if (this.kind === "bead") return one.setAttribute("transform", `translate(${x} ${y})`);
      const [a, b] = [this.at(along - 10), this.at(along + 10)];
      const bent = Math.abs((x - a.x) * (b.y - y) - (y - a.y) * (b.x - x)) > 12; // no arrowhead round a corner
      const turned = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + (this.facing < 0 ? 180 : 0);
      one.setAttribute("transform", `translate(${x} ${y}) rotate(${turned})`);
      one.setAttribute("opacity", bent ? 0 : 1);
    });
  }
}

/** Units per second for a current: a stronger one runs faster, but stays visible. */
export const pace = (amps) => 165 * Math.abs(amps) ** 0.6;

const polar = (radius, degrees) => [radius * Math.sin((degrees * Math.PI) / 180), -radius * Math.cos((degrees * Math.PI) / 180)].map((n) => n.toFixed(2)).join(" ");

/** The yellow wheel of a robot kit, seen from the side. `turn(radians)` rolls it. */
export function wheel(radius) {
  const hole = (n) => {
    const at = n * 72;
    const [inner, outer] = [radius * 0.29, radius * 0.57];
    return svg("path", {
      class: "wheel-hole",
      "stroke-width": radius * 0.07,
      d: `M${polar(inner, at - 17)}L${polar(outer, at - 21)}A${outer} ${outer} 0 0 1 ${polar(outer, at + 21)}L${polar(inner, at + 17)}Z`,
    });
  };
  const tread = (n) => svg("rect", { class: "tyre", x: -radius * 0.085, y: -radius * 1.045, width: radius * 0.17, height: radius * 0.14, transform: `rotate(${n * 18})` });
  const turning = svg("g", {},
    ...Array.from({ length: 20 }, (_, n) => tread(n)),
    svg("circle", { class: "tyre", r: radius * 0.97 }),
    svg("circle", { class: "rim", r: radius * 0.7 }),
    ...Array.from({ length: 5 }, (_, n) => hole(n)),
    svg("circle", { class: "wheel-mark", cy: -radius * 0.835, r: radius * 0.06 }),
    svg("circle", { class: "hub", r: radius * 0.16 }));
  return { node: svg("g", { class: "wheel" }, turning), turn: (angle) => turning.setAttribute("transform", `rotate(${((angle * 180) / Math.PI) % 360})`) };
}

/** The robot that the motor drives, from the side, facing right. It stands on y = 0. */
export function robot() {
  const wheels = [-54, 50].map((x) => {
    const one = wheel(ROBOT_WHEEL);
    one.node.setAttribute("transform", `translate(${x} ${-ROBOT_WHEEL})`);
    return one;
  });
  const node = svg("g", { class: "robot" },
    svg("path", { class: "robot-body", d: "M-84 -54V-92Q-84 -106 -70 -106H12Q22 -106 28 -98L36 -88H76Q92 -88 92 -72V-54Q92 -44 82 -44H-74Q-84 -44 -84 -54Z" }),
    svg("path", { class: "robot-band", d: "M-84 -70H92" }),
    svg("rect", { class: "robot-top", x: -62, y: -120, width: 52, height: 15, rx: 4 }),
    svg("circle", { class: "robot-eye", cx: 66, cy: -66, r: 11 }),
    svg("circle", { class: "robot-pupil", cx: 70, cy: -66, r: 5 }),
    ...wheels.map((one) => one.node));
  return { node, turn: (angle) => wheels.forEach((one) => one.turn(angle)) };
}
export const ROBOT_WHEEL = 30;
