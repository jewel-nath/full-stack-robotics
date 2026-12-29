// What a program does, over the time: one lane for each job, side by side on one scale. A block is as wide as something lasts, a tick is a moment, such as one look at a sensor.
// Where a lane is empty, nobody does this job. Its styles are in jobs.css.

import { say, svg, text } from "./draw.js";

const LETTER = 0.56; // of a letter, as part of its height
const SIZE = 24; // of the words in a block

/**
 * Lanes between `left` and `right`, the first one's upper edge at `top`. `names` stand before them, each a line or two. The scale goes from `from` to `to`, with a number at each of `marks`
 * as `show` writes it, and `name` below. `show(blocks, until)` draws what has happened up to a time:
 *   { lane, from, to, kind, words }   a block. `kind` is "on" (it shines, or it is done now), "job", "robot", "waits" (the program stands still) or "late" (somebody waits for it)
 *   { lane, at: [times] }             ticks. `tall` lets them stand out above and below
 * With `now` a line stands at `until`.
 */
export function jobs({ left = 190, right = 760, top, names, high = 46, gap = 14, from = 0, to, marks = [], show = String, name = "", now = true }) {
  const x = (time) => left + ((Math.min(to, Math.max(from, time)) - from) / (to - from)) * (right - left);
  const y = (lane) => top + lane * (high + gap);
  const foot = y(names.length) - gap;
  const [blocks, words, line] = [svg("g"), svg("g"), svg("path", { class: "jobs-now" })];
  const labels = names.map((one, lane) => {
    const rows = [one].flat();
    return rows.map((row, n) => text(left - 14, y(lane) + high / 2 + 8 + (n - (rows.length - 1) / 2) * 25, row, { class: "jobs-name", "text-anchor": "end" }));
  });
  const beds = names.map((_, lane) => svg("rect", { class: "jobs-bed", x: left, y: y(lane), width: right - left, height: high }));
  const scale = [svg("path", { class: "jobs-marks", d: marks.map((time) => `M${x(time)} ${foot + 4}v10`).join("") }), marks.map((time) => text(x(time), foot + 38, show(time), { class: "jobs-mark" })), text((left + right) / 2, foot + (marks.length ? 70 : 36), name, { class: "jobs-scale" })];
  const [boxes, says] = [[], []]; // made once, and used again in each picture
  const spare = (all, n, make, home) => (all[n] ??= home.appendChild(make()));

  return {
    x, y, high, foot,
    node: svg("g", { class: "jobs" }, beds, blocks, line, words, labels, scale),
    show(all, until = to) {
      let [shapes, spoken] = [0, 0];
      for (const one of all) {
        if (one.at) {
          const [over, times] = [one.tall ? 7 : 0, one.at.filter((time) => time <= until && time >= from && time <= to)];
          const tick = spare(boxes, shapes, () => svg("path"), blocks);
          shapes += 1;
          tick.setAttribute("class", `jobs-ticks ${one.kind ?? ""}`);
          tick.setAttribute("d", times.map((time) => `M${x(time).toFixed(1)} ${y(one.lane) - over}v${high + 2 * over}`).join(""));
          continue;
        }
        const [begin, end] = [Math.max(from, one.from), Math.min(to, one.to, until)];
        if (end <= begin) continue;
        const [a, b] = [x(begin), x(end)];
        const box = spare(boxes, shapes, () => svg("path"), blocks);
        shapes += 1;
        box.setAttribute("class", `jobs-block ${one.kind ?? "job"}`);
        box.setAttribute("d", `M${a.toFixed(1)} ${y(one.lane) + 2}H${b.toFixed(1)}V${y(one.lane) + high - 2}H${a.toFixed(1)}Z`);
        if (!one.words || b - a < one.words.length * SIZE * LETTER + 8) continue; // the words come when they have room
        const label = spare(says, spoken, () => text(0, 0, ""), words);
        spoken += 1;
        label.setAttribute("class", `jobs-words ${one.kind ?? "job"}`);
        label.setAttribute("x", ((a + b) / 2).toFixed(1));
        label.setAttribute("y", y(one.lane) + high / 2 + 8);
        say(label, one.words);
      }
      for (const one of boxes.slice(shapes)) one.setAttribute("d", "");
      for (const one of says.slice(spoken)) say(one, "");
      line.setAttribute("d", now && until < to ? `M${x(until).toFixed(1)} ${top - 8}V${foot + 8}` : "");
    },
  };
}

/** The blocks of a light that turns round at these moments, dark at first. */
export const shining = (lane, turns, until, kind = "on") => turns.flatMap((from, n) => (n % 2 ? [] : [{ lane, from, to: turns[n + 1] ?? until, kind }]));
