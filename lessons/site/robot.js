// The robot of the first page: it comes apart, and each of its parts says where in the course it is learned.
// The parts are drawn in the place that they have in the robot of all lessons. A new robot needs only another list PARTS.

import { STEPS } from "../list.js";
import { follow, pressable, svg, text } from "../drawing/draw.js";
import { ROBOT_WHEEL, wheel } from "../drawing/robot.js";
import { fill, of, ready, stop, to, words } from "./frame.js";
import { tongue } from "../player/language.js";

const OPENS = 900; // ms, then it opens by itself, once
const rect = (name, x, y, width, height, rx = 0) => svg("rect", { class: name, x, y, width, height, rx });
const path = (name, d) => svg("path", { class: name, d });
const dot = (name, cx, cy, r) => svg("circle", { class: name, cx, cy, r });

const cells = () => [rect("tray", -78, -101, 66, 24, 4), [0, 1, 2, 3].map((n) => [rect("cell-own", -75 + n * 15.4, -97, 13, 16, 2.5)].map((one) => {
  one.style.fill = `var(${["--cool", "--violet", "--rose", "--warm"][n]})`;
  return one;
}))];
const motor = (x) => [rect("steel", x - 5, -39, 27, 17, 2.5), rect("gearbox", x - 14, -41, 24, 21, 4), dot("hub", x, -30, 3)];
const rolling = (x) => {
  const one = wheel(ROBOT_WHEEL).node;
  one.setAttribute("transform", `translate(${x} ${-ROBOT_WHEEL})`);
  return one;
};

/**
 * `key` names it in the words, `step` is where it is learned and `lesson` one that shows it. `move` is how far it goes when the robot opens. `label` leads from
 * the part to its name, before it has moved: [x, y, x, y], or a `line` of its own. `side` puts the name beside the end of that line.
 */
const PARTS = [
  { key: "chassis", step: 2, lesson: "bending", move: [0, 0], label: [4, -54, 4, -60], draw: () => rect("robot-dark", -84, -54, 176, 10, 5) },
  { key: "motor", step: 6, lesson: "dc-motor", move: [0, 0], label: [-2, -31, 3, 22], line: "M-46 -21L-4 22M52 -21L10 22", draw: () => [motor(-54), motor(50)] },
  { key: "wheel", step: 10, lesson: "friction", move: [58, 0], label: [58, -8, 64, 22], draw: () => rolling(50) },
  { twin: "wheel", move: [-58, 0], draw: () => rolling(-54) },
  { key: "battery", step: 1, lesson: "battery", move: [-10, -30], label: [-45, -101, -45, -114], draw: cells },
  { key: "board", step: 7, lesson: "inside-a-board", move: [14, -20], label: [48, -76, 82, -66], side: "start", draw: () => [rect("pcb", -4, -82, 78, 7, 1.5), rect("steel", 44, -91, 12, 9, 1.5), rect("steel", 60, -89, 9, 7, 1.5)] },
  { key: "brain", step: 5, lesson: "inside-a-microcontroller", move: [14, -46], label: [19, -95, 19, -106], draw: () => [[4, 11, 18, 25, 32].map((x) => rect("brain-leg", x, -84, 3, 5)), rect("brain-chip", 0, -95, 38, 12, 2)] },
  { key: "body", step: 2, lesson: "choosing-a-material", move: [0, -134], label: [-40, -96, -98, -96], side: "end", draw: () => [path("robot-body", "M-84 -54V-92Q-84 -106 -70 -106H12Q22 -106 28 -98L36 -88H76Q92 -88 92 -72V-54Q92 -44 82 -44H-74Q-84 -44 -84 -54Z"), path("robot-band", "M-84 -70H92")] },
  { key: "sensor", step: 5, lesson: "distance-sensors", move: [62, -104], label: [66, -77, 66, -86], draw: () => [dot("robot-eye", 66, -66, 11), dot("robot-pupil", 70, -66, 5)] },
  { key: "computer", step: 12, move: [0, -172], label: [-36, -120, -36, -128], draw: () => rect("robot-top", -62, -120, 52, 15, 4) },
];

/** The name of a part and the line that leads to it. */
function named({ key, label: [x1, y1, x2, y2], line, side }) {
  const [x, y] = side ? [x2 + (side === "start" ? 4 : -4), y2 + 4] : [x2, y2 > y1 ? y2 + 11 : y2 - 4];
  return svg("g", { class: "part-name", "aria-hidden": "true" }, path("leader-line", line ?? `M${x1} ${y1}L${x2} ${y2}`), text(x, y, words.robot.parts[key][0], { "text-anchor": side ?? "middle" }));
}

/** Builds it into `show`, and what is said of a part into `card`. */
export function openRobot(show, card) {
  const own = words.robot;
  show.innerHTML = `<div class="picture"></div><label class="opener"><span>${own.closed}</span><input type="range" min="0" max="100" value="0" aria-label="${own.how}"><span>${own.open}</span></label>`;
  card.innerHTML = `<p class="part-ask">${own.ask}</p>`;
  const nodes = PARTS.map(({ key, twin, draw }) => {
    const node = svg("g", { class: "part" }, draw());
    if (twin) node.addEventListener("click", () => pick(twin));
    else {
      node.setAttribute("role", "button");
      node.setAttribute("aria-label", own.parts[key][0]);
      pressable(node, () => pick(key));
    }
    return node;
  });
  const names = PARTS.map((part) => part.key && named(part));
  names.forEach((one, n) => one?.addEventListener("click", () => pick(PARTS[n].key)));
  show.querySelector(".picture").append(svg("svg", { viewBox: "-160 -320 330 362", role: "group", "aria-label": own.name }, path("floor", "M-150 0H900"), nodes, names.filter(Boolean)));

  function pick(key) {
    PARTS.forEach((one, n) => [nodes[n], names[n]].forEach((node) => node?.classList.toggle("picked", one.key === key || one.twin === key)));
    if (goal < 0.6) go(1);
    const part = PARTS.find((one) => one.key === key);
    const [name, says] = own.parts[key];
    const step = STEPS[part.step - 1];
    const open = of(step).filter((one) => one.folder).length;
    const lesson = ready.find((one) => one.folder === part.lesson);
    card.innerHTML = `<h2>${name}</h2><p>${says}</p>
      <p class="part-where"><a href="${to.syllabus(step.n)}">${stop(step.n)}<u>${fill(own.step, { n: step.n, name: step.short[tongue] })}</u></a><span>${open ? fill(own.ready, { n: open }) : own.coming}</span></p>
      ${lesson ? `<p class="part-now">${own.now} <a href="${to.lesson(lesson)}">${lesson[tongue]}</a></p>` : ""}`;
  }

  const slider = show.querySelector("input");
  let [goal, now, drawn, last] = [0, 0, -1, 0]; // how far it is open, from 0 to 1
  const go = (value) => {
    goal = value;
    slider.value = value * 100;
    slider.style.setProperty("--at", `${value * 100}%`);
  };
  const first = setTimeout(() => go(1), OPENS);
  slider.addEventListener("input", () => {
    clearTimeout(first);
    go(slider.value / 100);
  });
  const beat = (time) => {
    requestAnimationFrame(beat);
    const seconds = Math.min(0.05, (time - (last || time)) / 1000);
    last = time;
    now = Math.abs(goal - now) < 0.0004 ? goal : follow(now, goal, seconds * 4.5);
    if (now === drawn) return;
    drawn = now;
    PARTS.forEach(({ move: [x, y] }, n) => {
      for (const node of [nodes[n], names[n]]) node?.setAttribute("transform", `translate(${x * now} ${y * now})`);
      if (names[n]) Object.assign(names[n].style, { opacity: Math.max(0, (now - 0.72) / 0.28), pointerEvents: now > 0.8 ? "" : "none" });
    });
  };
  requestAnimationFrame(beat);
}
