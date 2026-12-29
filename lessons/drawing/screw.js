// A screw with its thread, its head and a nut, seen from the side. Its thread is drawn as it is: a slope that winds round it.

import { svg } from "./draw.js";

/** The threaded rod, `wide` units thick, whose thread rises by `pitch` units a turn. `set(x, top, foot, from)` puts it there; a tooth lies at y = `from`. */
export function thread(wide, pitch) {
  const [body, lines] = [svg("path", { class: "screw-body" }), svg("path", { class: "screw-lines" })];
  const deep = pitch * 0.5;
  return {
    node: svg("g", {}, body, lines),
    set(x, top, foot, from = top, step = pitch) {
      const edge = (way, shift) => {
        const points = [];
        for (let n = Math.ceil(((top - from - shift) / step) * 2); from + shift + (n * step) / 2 < foot; n++) points.push([x + way * (wide / 2 - (n % 2 ? deep : 0)), from + shift + (n * step) / 2]);
        return [[x + way * (wide / 2 - deep), top], ...points, [x + way * (wide / 2 - deep), foot]];
      };
      const write = (points) => points.map((one) => one.map((n) => n.toFixed(1)).join(" ")).join("L");
      body.setAttribute("d", foot > top ? `M${write(edge(1, 0))}L${write(edge(-1, step / 2).reverse())}Z` : "");
      let d = "";
      for (let n = Math.ceil((top - from) / step); from + (n + 0.5) * step < foot; n++) d += `M${x + wide / 2} ${(from + n * step).toFixed(1)}L${x - wide / 2} ${(from + (n + 0.5) * step).toFixed(1)}`;
      lines.setAttribute("d", d);
    },
  };
}

const seen = (count, turn) => Array.from({ length: count }, (_, n) => turn + (n / count) * 2 * Math.PI).filter((one) => Math.cos(one) > 0).map(Math.sin);

/** What is turned: a head with grooves round it, or with `sides` = 6 a nut. Its middle is at x, its upper edge at y, and `turn` is in radians. One groove is marked. */
export function turned(wide, high, { sides = 0, round = 0 } = {}) {
  const [body, lines, mark] = [svg("rect", { class: "screw-body", height: high, rx: round || 4 }), svg("path", { class: "screw-lines" }), svg("rect", { class: "screw-mark", width: 9, height: high * 0.56, rx: 4 })];
  return {
    node: svg("g", {}, body, lines, mark),
    set(x, y, turn = 0) {
      const edges = seen(sides || 16, turn);
      const half = (wide / 2) * (sides ? 1.1 * Math.max(...edges.map(Math.abs)) : 1);
      for (const [name, value] of Object.entries({ x: x - half, y, width: 2 * half })) body.setAttribute(name, value);
      lines.setAttribute("d", edges.map((one) => x + one * (sides ? 1.1 : 1) * (wide / 2)).filter((at) => Math.abs(at - x) < half - 4).map((at) => `M${at.toFixed(1)} ${y + (sides ? 2 : high * 0.16)}v${sides ? high - 4 : high * 0.68}`).join(""));
      const at = turn + (sides ? Math.PI / 6 : Math.PI / 16);
      mark.style.opacity = Math.cos(at) > 0.15 ? 1 : 0;
      mark.setAttribute("x", (x + (wide / 2) * 0.94 * Math.sin(at) - 4.5).toFixed(1));
      mark.setAttribute("y", y + high * 0.22);
    },
  };
}
