// An oscilloscope that can be worked: volts and time of a square, level and edge of its trigger, and Single. What it looks at are functions of the time,
// so any lesson can hand in its own signals. When a picture begins is decided in trigger.js. Its styles are in scope.css.

import { Fade, pressable, say, svg, text } from "./draw.js";
import { BEFORE, HIGH, Sweep, WIDE } from "./trigger.js";

const [LEFT, TOP, SQUARE] = [34, 34, 56]; // its screen
const [RIGHT, FOOT] = [LEFT + WIDE * SQUARE, TOP + HIGH * SQUARE];
const POINTS = 1100; // of a line, from the left edge to the right one
const KNOBS = { volts: 88, time: 194, level: 300 }; // y of their middles
const PANEL = 687; // x of the middle of all that one can press
const FIRED = LEFT + BEFORE * SQUARE; // x where the trigger has fired
export const SCOPE = { wide: 772, high: 560, plug: [640, 560] }; // its size, and where the lead of its probe comes out

let made = 0;

/** 0.0005 as "0.5 ms", and 0.5 as "0.5 s". */
export const lasts = (seconds) => (seconds < 0.1 ? `${Number((seconds * 1000).toPrecision(3))} ms` : `${seconds} s`);

/**
 * The scope, drawn from its own corner. `turn(name, way)` hears its knobs "volts", "time" and "level" with a way of 1 or −1, and its buttons "edge", "auto"
 * and "single": without it, it cannot be worked. `height` is what stands over the first knob, for a scope that shows no volts.
 */
export function scope({ turn = null, height = "VOLTS" } = {}) {
  const id = `scope-${(made += 1)}`;
  const live = (node, press) => (turn ? pressable(node, press) : node);
  const knob = (name, y) => {
    const hand = svg("path", { class: "scope-hand", d: "M0 -6V-20" });
    const arrow = (way) => live(svg("g", { class: "scope-arrow", role: turn ? "button" : "img", "aria-label": `${name} ${way < 0 ? "−" : "+"}` }, svg("rect", { class: "hit", x: way < 0 ? PANEL - 88 : PANEL + 30, y: y - 36, width: 58, height: 72 }),
      svg("path", { d: `M${PANEL + way * 48} ${y - 13}l${way * 20} 13l${-way * 20} 13z` })), () => turn(name, way));
    return { name, hand, node: svg("g", { class: "scope-knob", "data-knob": name }, text(PANEL, y - 38, name === "volts" ? height : name.toUpperCase(), { class: "scope-label" }), svg("circle", { class: "scope-round", cx: PANEL, cy: y, r: 28 }), svg("g", { transform: `translate(${PANEL} ${y})` }, hand), arrow(-1), arrow(1)) };
  };
  const button = (name, y, inside) => live(svg("g", { class: "scope-button", "data-knob": name, role: turn ? "button" : "img", "aria-label": name }, svg("rect", { class: "scope-key hit-key", x: PANEL - 66, y, width: 132, height: 48, rx: 10 }), inside), () => turn(name));
  const step = svg("path", { class: "scope-step", d: "M0 11H14V-11H28" });
  const [knobs, edge] = [Object.entries(KNOBS).map(([name, y]) => knob(name, y)), button("edge", 346, [text(PANEL - 16, 378, "EDGE", { class: "scope-label" }), svg("g", { transform: `translate(${PANEL + 24} 370)` }, step)])];
  const [auto, single] = [button("auto", 404, text(PANEL, 436, "AUTO", { class: "scope-label" })), button("single", 462, text(PANEL, 494, "SINGLE", { class: "scope-label" }))];
  const lines = svg("g", { "clip-path": `url(#${id})` });
  const [zero, zeroWord] = [svg("path", { class: "scope-zero" }), text(LEFT + 8, 0, "0 V", { class: "scope-note", "text-anchor": "start" })];
  const [level, flag] = [svg("path", { class: "scope-level" }), svg("path", { class: "scope-flag" })];
  const [scale, trigger, state] = [text(LEFT + 2, FOOT + 30, "", { class: "scope-bar", "text-anchor": "start" }), text(LEFT + 2, FOOT + 64, "", { class: "scope-bar", "text-anchor": "start" }), text(RIGHT, FOOT + 64, "", { class: "scope-bar scope-state", "text-anchor": "end" })];
  const squares = [...Array.from({ length: WIDE - 1 }, (_, n) => `M${LEFT + (n + 1) * SQUARE} ${TOP}V${FOOT}`), ...Array.from({ length: HIGH - 1 }, (_, n) => `M${LEFT} ${TOP + (n + 1) * SQUARE}H${RIGHT}`)].join("");
  const node = svg("g", { class: "scope" }, svg("clipPath", { id }, svg("rect", { x: LEFT, y: TOP, width: WIDE * SQUARE, height: HIGH * SQUARE })),
    svg("rect", { class: "scope-body", width: SCOPE.wide, height: SCOPE.high, rx: 22 }), svg("rect", { class: "scope-screen", x: LEFT, y: TOP, width: WIDE * SQUARE, height: HIGH * SQUARE }), svg("path", { class: "scope-squares", d: squares }),
    zero, lines, level, flag, svg("path", { class: "scope-fired", d: `M${FIRED - 10} ${TOP}h20l-10 15z` }), zeroWord, scale, trigger, state, knobs.map((one) => one.node), edge, auto, single, svg("circle", { class: "socket", cx: SCOPE.plug[0], cy: SCOPE.plug[1] - 16, r: 13 }));
  const drawn = [];
  const line = (n) => (drawn[n] ??= (() => {
    const fade = new Fade([0, FOOT], [0, TOP]);
    const path = svg("path", { class: "scope-line", stroke: fade.paint });
    lines.append(fade.node, path);
    return { fade, path };
  })());
  const sweep = new Sweep();
  let last = "";

  return {
    node, sweep,
    /**
     * Looks at the signals at the time `now`. Each is { at(time), full }: volts, and the volts that are orange. Without `full` its line is in ink, for what has no volts.
     * `set` is how the scope stands: `volts` and `seconds` of a square, `level` in volts, `rising`, `single`, `zero`, how many squares 0 V is above the
     * bottom, and `lit`, the knob that is spoken of. `bare` leaves the trigger out, and `plain` the volts. The first signal is the one that fires the trigger.
     */
    look(signals, now, set) {
      const { volts, seconds, level: high, rising, single: once, zero: base = 1, lit = "", bare = false, plain = false, finest } = set;
      sweep.look(signals[0].at, now, { seconds, level: high, rising, single: once, finest });
      const y = (value) => FOOT - (base + value / volts) * SQUARE;
      const { start, until } = sweep;
      const view = [start, until, volts, seconds, base, signals.length].join();
      if (view !== last) {
        last = view;
        signals.forEach(({ at, full }, n) => {
          const { fade, path } = line(n);
          const count = start === null ? 0 : Math.round((POINTS * (until - start)) / (seconds * WIDE));
          const points = Array.from({ length: count + 1 }, (_, i) => `${(LEFT + (i * WIDE * SQUARE) / POINTS).toFixed(1)} ${Math.max(-2000, Math.min(3000, y(at(start + (i * seconds * WIDE) / POINTS)))).toFixed(1)}`);
          path.setAttribute("d", start === null ? "" : `M${points.join("L")}`);
          path.classList.toggle("no-volts", !full);
          if (!full) return;
          fade.set(0, 1);
          for (const [name, value] of Object.entries({ y1: y(0), y2: y(full) })) fade.node.setAttribute(name, value);
        });
        drawn.slice(signals.length).forEach(({ path }) => path.setAttribute("d", ""));
      }
      const at = Math.max(TOP + 2, Math.min(FOOT - 2, y(high)));
      zero.setAttribute("d", `M${LEFT} ${y(0)}H${RIGHT}`);
      zeroWord.setAttribute("y", y(0) + 26);
      level.setAttribute("d", `M${LEFT} ${at}H${RIGHT}`);
      flag.setAttribute("d", `M${RIGHT + 1} ${at}l14 -11v22z`);
      say(zeroWord, plain ? "" : "0 V");
      say(scale, plain ? `1 square = ${lasts(seconds)} wide` : `1 square = ${volts} V high, ${lasts(seconds)} wide`);
      say(trigger, bare ? "" : `trigger: ${plain ? "" : `${Number(high.toFixed(2))} V, `}${rising ? "rising" : "falling"}`);
      say(state, bare ? "" : { stopped: "caught", waiting: "waiting", steady: "", free: "" }[sweep.state]);
      node.classList.toggle("bare", bare);
      node.classList.toggle("waits", once && sweep.state === "waiting");
      step.style.transform = rising ? "" : "scaleY(-1)";
      const turns = { volts: Math.log2(volts) * 34, time: Math.log2(seconds * 1000) * 24, level: (high / volts) * 24 };
      for (const { name, hand } of knobs) hand.style.transform = `rotate(${turns[name].toFixed(1)}deg)`;
      for (const [one, on] of [[auto, !once], [single, once]]) one.classList.toggle("on", on);
      for (const one of node.querySelectorAll("[data-knob]")) one.classList.toggle("spoken", one.dataset.knob === lit);
    },
    /** Looks out anew from the time `now`, as when Single is pressed. */
    arm(now) {
      last = "";
      sweep.arm(now);
      for (const { path } of drawn) path.setAttribute("d", "");
    },
  };
}
