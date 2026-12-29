// What the pictures from above share: the things in a room, the places where a sensor looks, and the sensors themselves.

import { svg, text } from "../drawing/draw.js";
import { ahead, ray } from "../drawing/rays.js";

export const line = (kind, d = "") => svg("path", { class: kind, d });
export const said = (words = "", anchor = "middle", kind = "beside-word") => text(0, 0, words, { class: kind, "text-anchor": anchor });
export const seen = (node, on) => (node.style.opacity = on ? 1 : 0);
export const path = (points) => (points.length ? `M${points.map((one) => one.map((n) => n.toFixed(1)).join(" ")).join("L")}` : "");

/** From metres to units: the place [0, 0] of the room stands at `at`, y goes up. */
export const spotter = ([x0, y0], metre) => ([x, y]) => [x0 + x * metre, y0 - y * metre];

const LAYERS = { wall: ["room-wall-edge", "room-wall"], glass: ["room-glass-edge", "room-glass"], mirror: ["room-mirror-edge", "room-mirror"], black: ["room-black"], cloth: ["room-cloth"] };

/** The things of a room as lines. `set(things)` draws others. */
export function drawn(spot, things = []) {
  const layers = Object.values(LAYERS).flat().map((name) => line(name));
  const wavy = (a, b) => { // a curtain
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const count = Math.max(2, Math.round(long / 28));
    const [dx, dy] = [(b[0] - a[0]) / count, (b[1] - a[1]) / count];
    const [ox, oy] = [(-dy / Math.hypot(dx, dy)) * 14, (dx / Math.hypot(dx, dy)) * 14];
    return `M${a.join(" ")}${Array.from({ length: count }, (_, n) => `q${dx / 2 + (n % 2 ? -ox : ox)} ${dy / 2 + (n % 2 ? -oy : oy)} ${dx} ${dy}`).join("")}`;
  };
  const own = {
    node: svg("g", {}, layers),
    set(all) {
      for (const [what, names] of Object.entries(LAYERS)) {
        const d = all.filter((one) => one.what === what).map(({ from, to }) => (what === "cloth" ? wavy(spot(from), spot(to)) : `M${spot(from).join(" ")}L${spot(to).join(" ")}`)).join("");
        for (const one of layers) if (names.includes(one.getAttribute("class"))) one.setAttribute("d", d);
      }
    },
  };
  own.set(things);
  return own;
}

const PALER = [1, 1.35, 1.8]; // a cone is no wall: outside its degrees it only gets paler
/** Where a sensor looks: a cone that fades to its sides, and ends at the `things` of a room. `set(place, looks, degrees, far)` in metres; with 0 degrees it is gone. */
export function cone(spot, things = []) {
  const parts = PALER.map(() => line("looks-at"));
  return {
    node: svg("g", {}, parts),
    set(place, looks, degrees, far) {
      parts.forEach((one, n) => {
        const half = (degrees * PALER[n]) / 2;
        const rim = Array.from({ length: 61 }, (_, k) => looks - half + (k / 60) * 2 * half).map((way) => ahead(place, way, Math.min(far, ray(things, place, way)?.far ?? far)));
        one.setAttribute("d", degrees ? `${path([place, ...rim].map(spot))}Z` : "");
      });
    },
  };
}

/** Dots that a lidar has made, at places in metres. */
export function dots(spot) {
  const node = line("lidar-dots");
  return { node, set: (all) => node.setAttribute("d", all.filter(Boolean).map(({ at }) => `M${spot(at).map((n) => n.toFixed(1)).join(" ")}h0`).join("")) };
}

/** An ultrasonic sensor from the side, its mouth at (0, 0), looking to the right. */
export const eyes = () => svg("g", { class: "module" }, svg("rect", { class: "module-eye", x: -22, y: -15, width: 22, height: 30, rx: 3 }), svg("rect", { class: "module-board", x: -30, y: -24, width: 9, height: 48, rx: 2 }));
/** A small laser sensor on its board, its window at (0, 0), looking to the right. */
export const chip = () => svg("g", { class: "module" }, svg("rect", { class: "module-eye", x: -9, y: -11, width: 9, height: 22, rx: 2 }), svg("rect", { class: "module-board", x: -18, y: -24, width: 9, height: 48, rx: 2 }));
/** The Sharp sensor from above: a housing with two lenses, its front at (0, 0), looking to the right. */
export const twin = () => svg("g", { class: "module" }, svg("rect", { class: "puck-head", x: -34, y: -42, width: 28, height: 84, rx: 5 }), [-26, 26].map((y) => svg("rect", { class: "module-eye", x: -10, y: y - 11, width: 10, height: 22, rx: 4 })));
/** A lidar from the side that stands on (0, 0). Its light leaves 22 units above that. */
export const puck = () => svg("g", { class: "puck" }, svg("rect", { class: "module-board", x: -26, y: -8, width: 52, height: 8, rx: 2 }), svg("rect", { class: "puck-head", x: -21, y: -34, width: 42, height: 26, rx: 6 }), svg("rect", { class: "puck-slit", x: 5, y: -27, width: 16, height: 10 }));
/** The same from above. */
export const puckAbove = (r = 14) => svg("g", {}, svg("circle", { class: "puck-head", r }), svg("circle", { class: "puck-slit", r: r * 0.36 }));
