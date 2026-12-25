// The lesson plays by itself, like a film whose words run along beside it. Whoever touches something stops it and tries it out.

import { PAIRS } from "../h-bridge/circuit.js";
import { Lesson, PARTS } from "../h-bridge/lesson.js";
import { switcher, translate } from "../switcher.js";

const $ = (one) => document.querySelector(one);
const { forward, back, brake, coast, short } = PAIRS;
const on = (switches) => ({ on: switches, held: false });
// What happens during each line: [seconds after it begins, what]. A name points at a part of the motor.
const SCRIPT = [
  [[], [[0.8, { flipped: true }]], [[0, { flipped: false }]]],
  [[[0.4, "magnets"], [3, "coil"]], [[0, "brushes"], [2.6, "commutator"], [5, "coil"], [8.4, null]], [[0.8, { flipped: true }]]],
  [[[0, on(coast)]], [[1, on(forward)]], [[1, on(back)]]],
  [[[0, on(forward)], [1.8, on(coast)]], [[0, on(forward)], [1.8, on(brake)]]],
  [[[0, on(coast)], [1.2, on(short)]], [], [[0, on(forward)], [3, on(coast)], [3.8, on(back)]]],
  [[[0, on(forward)], [4.2, { held: true }]], [[0, { held: true }]], []],
];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches; // then the page jumps to a line and does not glide

const lesson = new Lesson({
  picture: $(".picture"),
  look: {
    pause: false, motor: "wheel", battery: "symbol", switches: "lever", flow: "dash",
    depth: { line: "#ffffff", wide: 1.7, shade: 0.34, paper: "#2549b8", plus: "#ffd23c", minus: "#8ec5ff", copper: "#f0a04b", iron: "#5f86ea", steel: "#7c9cf0", magnet: "#1c3691", plastic: "#a9c1fb", gearbox: "#ffd23c", arrow: "#ffffff" },
  },
  opened,
});
const { words } = lesson;
const plain = (line) => line.replace(/\[\w+:([^\]]+)\]/g, "$1").replace(/\{\w+\}/g, "").trim();
const lines = words.learn.flatMap((scene, n) => scene.lines.map((line, i) => ({ key: `learn-${n}`, i, does: SCRIPT[n][i], long: 1.8 + plain(line).length / 15 })));
const total = lines.reduce((sum, one) => sum + one.long, 0);
const before = (n) => lines.slice(0, n).reduce((sum, one) => sum + one.long, 0);
const film = { at: 0, clock: 0, done: 0, playing: false };

$("h1").textContent = words.title;
$(".parts").innerHTML = PARTS.map((part) => `<button type="button" data-part="${part}">${words.parts[part]}</button>`).join("");
$(".line-of-time").innerHTML = words.learn.map((scene, n) => `<button type="button" data-scene="${n}" title="${scene.name}" aria-label="${scene.name}" style="flex-grow:${lines.filter((one) => one.key === `learn-${n}`).reduce((sum, one) => sum + one.long, 0)}"><i></i></button>`).join("");
$(".before").textContent = words.before;
translate($(".other"), lesson);
switcher(lesson);

$(".parts").addEventListener("click", ({ target }) => target.dataset.part && start(`${target.dataset.part}-0`));
$(".line-of-time").addEventListener("click", ({ target }) => {
  const scene = target.closest("[data-scene]")?.dataset.scene;
  if (scene) show(lines.findIndex((one) => one.key === `learn-${scene}`));
});
$(".play").addEventListener("click", () => {
  if (film.at === lines.length - 1 && film.clock >= lines.at(-1).long) show(0);
  play(!film.playing);
});
$(".before").addEventListener("click", () => start(lesson.neighbour(-1)));
$(".next").addEventListener("click", () => start(lesson.neighbour(1) ?? lesson.keys[0]));
$(".script").addEventListener("click", (event) => {
  const line = event.target.closest(".line");
  if (lesson.part !== "learn" || !line) return;
  const n = lines.findIndex((one) => one.key === line.closest("[data-screen]").dataset.screen && one.i === Number(line.dataset.line));
  if (event.target.closest("button")) Object.assign(film, { at: n, clock: 0, done: lines[n].does.length });
  else show(n);
  mark();
});
document.addEventListener("keydown", (event) => {
  if (event.key !== " " || event.target.closest?.("button, input, a, [tabindex]") || lesson.part !== "learn") return;
  event.preventDefault();
  play(!film.playing);
});
lesson.step = (by) => (lesson.part === "learn" && lines[film.at + by] ? show(film.at + by) : start(lesson.neighbour(by)));
lesson.touched = () => play(false);
lesson.ticking = tick;
addEventListener("hashchange", () => lesson.asked !== lesson.key && start(lesson.asked));
start(lesson.asked);

/** Opens a screen; those of the first part play. */
function start(key) {
  if (!key) return;
  if (!key.startsWith("learn")) return lesson.go(key);
  show(lines.findIndex((one) => one.key === key));
  play(true);
}

function play(on) {
  film.playing = on && lesson.part === "learn";
  document.body.classList.toggle("playing", film.playing);
  $(".play").setAttribute("aria-label", film.playing ? words.pause : words.play);
}

function act(what) {
  if (what === null || typeof what === "string") lesson.point(what);
  else lesson.circuit.set(what);
}

/** Goes to a line. What the lines before it did in the same scene is done at once. */
function show(n) {
  const { key, i } = lines[n];
  lesson.go(key, true);
  for (const one of lines.filter((other) => other.key === key && other.i < i)) one.does.forEach(([, what]) => act(what));
  Object.assign(film, { at: n, clock: 0, done: 0 });
  mark();
}

function tick(seconds) {
  if (lesson.part !== "learn") return;
  if (film.playing) {
    const line = lines[film.at];
    film.clock += seconds;
    while (film.done < line.does.length && line.does[film.done][0] <= film.clock) act(line.does[film.done++][1]);
    if (film.clock >= line.long) {
      const next = lines[film.at + 1];
      if (!next) return finish();
      if (next.key !== line.key) lesson.go(next.key);
      Object.assign(film, { at: film.at + 1, clock: 0, done: 0 });
      mark();
    }
  }
  clock();
}

function finish() {
  film.clock = lines.at(-1).long;
  play(false);
  document.body.classList.add("finished");
  clock();
}

function clock() {
  const now = before(film.at) + Math.min(film.clock, lines[film.at].long);
  const minutes = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
  const text = `${minutes(now)} / ${minutes(total)}`;
  if ($(".time").textContent !== text) $(".time").textContent = text;
  let from = 0;
  document.querySelectorAll(".line-of-time button").forEach((one, n) => {
    const long = Number(one.style.flexGrow);
    one.firstChild.style.width = `${Math.max(0, Math.min(1, (now - from) / long)) * 100}%`;
    one.toggleAttribute("aria-current", lines[film.at].key === `learn-${n}`);
    from += long;
  });
}

/** The line that is being said stands out and stays in the middle. */
function mark() {
  const { key, i } = lines[film.at];
  let current;
  document.querySelectorAll(".script .line").forEach((one) => {
    const now = one.closest("[data-screen]").dataset.screen === key && Number(one.dataset.line) === i;
    one.classList.toggle("now", now);
    if (now) current = one;
  });
  document.querySelectorAll(".script [data-screen]").forEach((one) => one.classList.toggle("now", one.dataset.screen === key));
  if (!current) return;
  const script = $(".script");
  const above = current.getBoundingClientRect().top - script.getBoundingClientRect().top + script.scrollTop;
  script.scrollTo({ top: above - script.clientHeight * 0.4, behavior: still ? "instant" : "smooth" });
}

function opened(key) {
  const { part } = lesson;
  const script = $(".script");
  document.body.dataset.part = part;
  document.body.classList.remove("finished");
  if (part === "learn") {
    if (script.dataset.part !== part) script.innerHTML = words.learn.map((_, n) => `<section data-screen="learn-${n}">${lesson.html(`learn-${n}`)}</section>`).join("");
  } else {
    play(false);
    script.innerHTML = `<section class="now" data-screen="${key}">${lesson.html(key)}</section>`;
    script.scrollTop = 0;
  }
  script.dataset.part = part;
  const after = lesson.neighbour(1);
  $(".next").textContent = part === "learn" ? words.begin.practice : !after ? words.again : after.endsWith("-0") ? words.begin[after.split("-")[0]] : words.next;
  if (part === "learn") $(".next").onclick = null;
  document.querySelectorAll(".parts button").forEach((one) => one.toggleAttribute("aria-current", one.dataset.part === part));
}
