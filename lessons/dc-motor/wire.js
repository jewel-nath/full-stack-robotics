// Why a coil that turns makes a voltage, and why always against the battery: one of its wires from very near, in front of a magnet. The wire lies
// across two others and can slide on them, down or up. There is one law, a magnet pushes moving charge to the side, a quarter turn clockwise, and it
// is seen twice:
//   a hand moves the wire, and the charge with it, so the magnet pushes it along the wire. That makes one end + and the other −
//   a battery sends the charge along the wire, so the magnet pushes it down or up, and the wire with it. That is a motor
// On the third screen both happen at once: because the wire of a motor moves, it has the first case too. There two long arrows show what pushes along the
// wire: the battery, and the wire itself against it. The small clock shows the law for the case that the screen is about.
// The magnet's N looks at us, as at the ring in the corner: so in front of it a coil that turns anticlockwise moves its wires down.

import { coil } from "../drawing/coil.js";
import { Fade, follow, svg, text, tint } from "../drawing/draw.js";
import { arrow } from "../drawing/force.js";
import { pushed } from "./motor.js";

const [LEFT, RIGHT, FOOT] = [168, 632, 612]; // the two upright wires, and the level one below that joins them
const [TOP, LOW] = [276, 474]; // y of the sliding wire, from where to where
const HEAD = 236; // where the upright wires begin
const SPOTS = [290, 400, 510]; // x where the two arrows are drawn
const GAP = 34; // between two beads
const SMALL = 0.22; // of its voltage when a hand moves it, as a part of the battery's: only so much that one sees it
const GIVES = 15; // units that the charge gives way when it is pushed and a meter closes the loop: it lets hardly any through
const MODES = { // `way` is 1 where the wire goes down and −1 where it goes up
  pull: { by: "hand", way: 1, lasts: 2.9 },
  lift: { by: "hand", way: -1, lasts: 2.9 },
  drive: { by: "battery", way: 1, lasts: 2.3 },
  swap: { by: "battery", way: -1, lasts: 2.3 },
};
const [REST, HIDDEN] = [0.8, 0.35]; // s that the wire then stays at its end, and that it is away before the next one comes
const CORNER = { x: 334, y: 100, size: 0.32 }; // the whole coil, small

export class Wire {
  mode = null; // one of MODES, or null
  clock = 0;
  gone = 0; // units that the beads have moved
  given = 0; // units that they have given way
  needle = 0; // of the meter, in degrees
  angle = 0; // of the whole coil in the corner

  constructor(words) {
    this.fade = new Fade([LEFT, 0], [RIGHT, 0]);
    this.rails = [LEFT, RIGHT].map((x) => svg("path", { class: "wire", d: `M${x} ${HEAD}V${FOOT}` }));
    this.below = [LEFT, RIGHT].map((x) => svg("path", { class: "wire", d: `M${x} ${FOOT}H400` }));
    this.ends = [LEFT - 40, RIGHT + 40].map((x) => ({ sign: text(x, 11, "", { class: "end-sign" }), x }));
    this.signs = svg("g", {}, this.ends.map(({ sign, x }) => [svg("circle", { class: "end-face", cx: x, r: 20 }), sign]));
    this.slider = svg("g", {}, svg("path", { class: "sliding", d: `M${LEFT} 0H${RIGHT}` }), svg("path", { class: "sliding-colour", d: `M${LEFT} 0H${RIGHT}`, stroke: this.fade.paint }), this.signs);
    this.moves = SPOTS.map(() => arrow("by-hand"));
    this.pushes = SPOTS.map(() => arrow("hold"));
    this.both = ["by-battery", "hold"].map((kind, n) => ({ one: arrow(kind), name: text(0, 0, words.two[n], { class: "both-word" }) })); // what pushes along the wire
    this.beads = Array.from({ length: 46 }, () => svg("circle", { r: 5 }));
    this.batteries = { drive: battery(1), swap: battery(-1) };
    this.meter = meter(words.volts);
    this.hand = svg("g", {}, (this.handWord = text(70, 0, words.hand)), (this.pulls = arrow("by-hand")).node);
    this.whole = coil();
    this.rule = clock(words.turn);
    const legend = (y, kind, name) => {
      const one = arrow(kind);
      one.set(516, y, 46, 0);
      return [one.node, text(574, y + 9, name, { class: "wire-word", "text-anchor": "start" })];
    };
    const ring = CORNER.x - 44; // where a wire of the coil passes the N
    this.node = svg("svg", { class: "wire-picture", viewBox: "0 0 800 700", role: "img" }, this.fade.node,
      svg("g", { transform: `translate(${CORNER.x} ${CORNER.y}) scale(${CORNER.size})` }, this.whole.node), words.near.map((one, n) => text(20, 70 + n * 40, one, { class: "wire-word", "text-anchor": "start" })),
      svg("circle", { class: "near-ring", cx: ring, cy: CORNER.y, r: 16 }), svg("path", { class: "near-line", d: `M${ring - 12} ${CORNER.y + 11}L${ring - 42} ${CORNER.y + 31}` }),
      legend(110, "by-hand", words.moves), legend(158, "hold", words.pushed), svg("g", { transform: "translate(742 236) scale(0.62)" }, this.rule.node), // below the button that holds the picture
      svg("rect", { class: "magnet-face", x: 222, y: 240, width: 356, height: 300, rx: 12 }), text(400, 520, words.magnet, { class: "magnet-name" }),
      this.rails, this.below, this.slider, svg("g", { class: "flow" }, this.beads), this.moves.map((one) => one.node), this.pushes.map((one) => one.node), this.both.map(({ one, name }) => [one.node, name]), Object.values(this.batteries), this.meter.node, this.hand);
  }

  open(key) {
    this.metered = key === "learn-3"; // there a hand moves the wire, and a meter shows what that does
    this.meets = key === "learn-5"; // there one sees the two pushes against each other
    this.set(null);
  }

  set(mode) {
    this.mode = mode;
    this.clock = 0;
  }

  /** How far the wire is on its way, from 0 to 1, and whether it moves at this moment. */
  get trip() {
    if (!this.mode) return { part: 0, moving: false, seen: true };
    const { by, lasts } = MODES[this.mode];
    const time = this.clock % (lasts + REST + HIDDEN);
    const part = Math.min(1, time / lasts);
    return { part: by === "battery" ? part ** 1.6 : part, moving: part < 1, seen: time < lasts + REST };
  }

  update(seconds) {
    this.clock += seconds;
    const { by, way = 1 } = MODES[this.mode] ?? {};
    const { part, moving, seen } = this.trip;
    const y = way > 0 ? TOP + (LOW - TOP) * part : LOW - (LOW - TOP) * part;
    const [driven, pulled] = [by === "battery", by === "hand" && moving];
    const full = driven ? 1 : pulled ? SMALL : 0; // the voltage at the end that is +, as a part of the battery's
    const [left, right] = way > 0 ? [full, 0] : [0, full];
    const colour = (share) => (driven || by === "hand" ? tint(share) : "var(--loose)");
    this.slider.setAttribute("transform", `translate(0 ${y.toFixed(1)})`);
    this.slider.style.opacity = seen ? 1 : 0;
    this.slider.classList.toggle("loose-wire", !by);
    this.fade.set(left, right);
    [left, right].forEach((share, n) => (this.rails[n].style.stroke = this.below[n].style.stroke = colour(share)));
    for (const [name, one] of Object.entries(this.batteries)) one.style.opacity = name === this.mode ? 1 : 0;
    this.meter.node.style.opacity = this.metered ? 1 : 0;
    this.needle = follow(this.needle, pulled ? -42 * way : 0, seconds * 9);
    this.meter.turn(this.needle);

    // the law, for the way that the charge goes along the wire, or with the wire
    const goes = driven && !this.meets ? [way, 0] : [0, way];
    const push = pushed(goes);
    const own = pushed([0, way]); // along the wire: what makes one of its ends +
    const shown = (driven && seen) || pulled;
    this.moves.forEach((one, n) => this.point(one, n, y, goes, shown, way));
    this.pushes.forEach((one, n) => this.point(one, n, y, push, shown && !this.meets, way));
    this.face(y, way, shown && this.meets, own[0]);
    this.rule.show(...(by ? [goes, push] : [[1, 0], pushed([1, 0])])); // at rest one case of the law
    this.signs.style.opacity = (driven && seen && part > 0.03 && moving) || pulled ? 1 : 0;
    this.ends.forEach(({ sign }, n) => (sign.textContent = (n === 0) === own[0] < 0 ? "+" : "−"));

    this.given = follow(this.given, pulled ? own[0] * GIVES : 0, seconds * 7);
    if (driven && seen) this.gone += way * 105 * seconds;
    this.lay(y, seen);
    this.hand.style.opacity = pulled ? 1 : 0;
    this.hand.setAttribute("transform", `translate(0 ${y.toFixed(1)})`);
    this.handWord.setAttribute("y", way > 0 ? -42 : 64);
    this.pulls.set(70, -26 * way, 0, 66 * way);
    this.angle -= (driven ? 80 : by === "hand" ? 50 : 0) * way * seconds;
    this.whole.show(this.angle, 0, 0); // only which wire it is, and that it turns: its own poles and current are for the lesson on the H-bridge
  }

  /** One of the arrows at the wire: along it on the side that it leaves, or away from it on the side to which it goes. */
  point(one, n, y, [dx, dy], shown, way) {
    if (!shown) one.set(0, 0, 0, 0);
    else if (dx) one.set(SPOTS[n] - 28 * dx, y - 36 * way, 62 * dx, 0);
    else one.set(SPOTS[n], y + 18 * dy, 0, 58 * dy);
  }

  /** Two long arrows on the side that the wire leaves: the battery's push, and against it the wire's own. */
  face(y, way, shown, own) {
    this.both.forEach(({ one, name }, n) => {
      const [side, to] = [y - way * (n ? 34 : 78), n ? own : -own];
      one.set(400 - to * 176, side, shown ? to * 160 : 0, 0);
      name.style.opacity = shown ? 1 : 0;
      name.setAttribute("x", 400 - to * 2);
      name.setAttribute("text-anchor", to > 0 ? "start" : "end");
      name.setAttribute("y", side + 9);
    });
  }

  /** The beads stand all round the loop, at even distances, and the way of the loop changes with the wire. */
  lay(y, seen) {
    const corners = [[LEFT, FOOT], [LEFT, y], [RIGHT, y], [RIGHT, FOOT], [LEFT, FOOT]];
    const legs = corners.slice(1).map(([x2, y2], n) => ({ from: corners[n], to: [x2, y2], long: Math.hypot(x2 - corners[n][0], y2 - corners[n][1]) }));
    const long = legs.reduce((all, one) => all + one.long, 0);
    const many = Math.floor(long / GAP);
    this.beads.forEach((bead, n) => {
      let left = (((n * long) / many + this.gone + this.given) % long + long) % long;
      const leg = legs.find((one) => (left <= one.long ? true : ((left -= one.long), false))) ?? legs[0];
      const share = left / leg.long;
      const [x, up] = [0, 1].map((axis) => leg.from[axis] + (leg.to[axis] - leg.from[axis]) * share);
      bead.setAttribute("transform", `translate(${x.toFixed(1)} ${up.toFixed(1)})`);
      const covered = up > FOOT - 2 && Math.abs(x - 400) < 86 && (this.metered || this.mode); // behind the battery or the meter
      bead.style.opacity = n < many && !covered && (seen || leg !== legs[1]) ? 1 : 0;
    });
  }
}

/** The law on the face of a clock: which way the charge goes, and a quarter turn on the push of the magnet. `name` is the word for a turn. */
function clock(name) {
  const [FACE, HAND, ROUND] = [62, 52, 79];
  const marks = Array.from({ length: 12 }, (_, n) => svg("path", { class: "clock-mark", d: `M0 ${-FACE + 3}v9`, transform: `rotate(${n * 30})` }));
  const hands = [arrow("hold"), arrow("by-hand")];
  const at = (degrees, radius) => [Math.cos, Math.sin].map((one) => (one((degrees * Math.PI) / 180) * radius).toFixed(1)).join(" ");
  const [round, tip] = [svg("path"), svg("path", { class: "quarter-tip" })];
  return {
    node: svg("g", {}, svg("circle", { class: "clock-face", r: FACE }), marks, svg("g", { class: "quarter-turn" }, round, tip), hands.map((one) => one.node), text(0, 138, `¼ ${name}`, { class: "turn-word" })),
    show(goes, push) {
      [push, goes].forEach((way, n) => hands[n].set(0, 0, ...way.map((one) => one * HAND)));
      const from = (Math.atan2(goes[1], goes[0]) * 180) / Math.PI;
      round.setAttribute("d", `M${at(from + 14, ROUND)}A${ROUND} ${ROUND} 0 0 1 ${at(from + 62, ROUND)}`);
      tip.setAttribute("d", `M${at(from + 80, ROUND)}L${at(from + 58, ROUND + 11)}L${at(from + 58, ROUND - 11)}Z`);
    },
  };
}

/** Four cells in a row on the lower wire, their + to the left, or to the right with −1. */
function battery(way) {
  const [from, to] = [318, 482];
  const at = (x) => 400 + way * (x - 400);
  const fade = new Fade([at(from), 0], [at(to), 0]);
  fade.set(1, 0);
  return svg("g", { class: "lift" }, fade.node, svg("rect", { x: way > 0 ? from : to - 16, y: FOOT - 11, width: 16, height: 22, rx: 3, fill: tint(1) }), svg("rect", { x: way > 0 ? from + 10 : from, y: FOOT - 24, width: to - from - 10, height: 48, rx: 9, fill: fade.paint }),
    text(at(from + 28), FOOT + 8, "+"), text(at((from + to) / 2 + 4), FOOT + 8, "6 V"), text(at(to - 16), FOOT + 8, "−"));
}

/** A meter with a needle: it only has to show that there is a voltage, and which way round. */
function meter(name) {
  const hand = svg("path", { class: "needle", d: "M0 14V-40" });
  return {
    node: svg("g", { transform: `translate(400 ${FOOT})` }, svg("circle", { class: "dial-face", r: 56 }), hand, text(76, 48, name, { "text-anchor": "start" })),
    turn: (degrees) => hand.setAttribute("transform", `rotate(${degrees.toFixed(1)})`),
  };
}
