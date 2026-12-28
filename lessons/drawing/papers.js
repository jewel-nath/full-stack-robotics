// Papers above each other with lines on them, and the picture that shows one scene for each screen. A lesson says in its scenes what stands on them.

import { svg } from "./draw.js";
import { sheet } from "./sheet.js";

const [LEFT, RIGHT, AT] = [130, 740, 40];
const REST = 1.6; // s at the end, before it begins again
export const ONE = [{ top: 74, foot: 594 }];
export const TWO = [{ top: 74, foot: 262 }, { top: 368, foot: 594 }];
export const THREE = [{ top: 62, foot: 178 }, { top: 258, foot: 374 }, { top: 454, foot: 594 }];
export const span = (from, to, count = 60) => Array.from({ length: count + 1 }, (_, n) => from + ((to - from) * n) / count);

/** Papers above each other with one scale below. `ups` are the scales at the side, from above to below. */
export function papers(places, across, ups) {
  return places.map((place, n) => {
    const last = n === places.length - 1;
    const own = sheet({ left: LEFT, right: RIGHT, ...place, across: last ? across : { ...across, name: "", show: () => "" }, up: { at: AT, ...ups[n] } });
    const zero = ups[n].from ? svg("path", { class: "zero-line", d: `M${LEFT} ${own.y(0)}H${RIGHT}` }) : svg("g");
    return { ...own, node: svg("g", {}, own.node, zero) };
  });
}

/** A line on a paper with what lies between it and 0: teal above, slate below 0. `to(time)` draws it so far. */
export function graph(paper, points, { filled = false, kind = "drawn" } = {}) {
  const [plus, minus, line] = [svg("path", { class: "below-line" }), svg("path", { class: "minus-area" }), svg("path", { class: kind })];
  const value = (t) => {
    const n = Math.max(1, points.findIndex(([at]) => at >= t));
    const [[t0, v0], [t1, v1]] = [points[n - 1], points[n]];
    return t1 === t0 ? v1 : v0 + ((t - t0) / (t1 - t0)) * (v1 - v0);
  };
  const node = svg("g", {}, plus, minus, line);
  return {
    node, value,
    to(time) {
      const sofar = [...points.filter(([t]) => t <= time), ...(time < points.at(-1)[0] ? [[time, value(time)]] : [])];
      line.setAttribute("d", sofar.length > 1 ? paper.line(sofar) : "");
      if (!filled) return;
      const last = sofar.at(-1)[0];
      const shape = (clip) => (sofar.length > 1 ? `${paper.line([[sofar[0][0], 0], ...sofar.map(([t, v]) => [t, clip(v)]), [last, 0]])}Z` : "");
      plus.setAttribute("d", shape((v) => Math.max(0, v)));
      minus.setAttribute("d", shape((v) => Math.min(0, v)));
    },
  };
}

/**
 * One scene for each screen. `scenes[key](names)` makes it: its `node`, how many seconds it plays (`long`), and `update(time, state, passed)`, where
 * `passed` are the seconds since the last time. It begins anew as soon as `mark(state)` says something else.
 */
export class Scenes {
  now = { time: 0 };
  made = {};

  constructor({ names }, state, scenes, mark = () => "") {
    Object.assign(this, { names, state, scenes, mark });
    this.node = svg("svg", { class: "stack-picture", viewBox: "0 0 800 700", role: "group" });
  }

  open(key) {
    this.scene = this.made[key] ??= this.scenes[key](this.names);
    this.node.replaceChildren(...[this.scene.node].flat(Infinity));
    this.now = { time: 0, mark: this.mark(this.state) };
  }

  update(seconds) {
    const { now, scene, state } = this;
    const mark = this.mark(state);
    if (now.mark !== mark) Object.assign(now, { mark, time: 0 });
    now.time += seconds;
    if (scene.long && now.time > scene.long + REST) now.time = 0;
    scene.update(Math.min(scene.long ?? 0, now.time), state, seconds);
  }
}
