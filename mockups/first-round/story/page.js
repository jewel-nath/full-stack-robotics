import { BATTERY, MOTOR_OHMS, Motor, ORDER, SHORT, STALL, STATES, SWITCHES, WORDS, language, speak, stateOf } from "../lesson/h-bridge.js";
import { switcher } from "../lesson/switcher.js";

const $ = (one, from = document) => from.querySelector(one);
const OWN = {
  bn: {
    titles: { question: "Robot পেছনে যায় কীভাবে?", guess: "আগে আন্দাজ করো", see: "চারটা switch, H অক্ষরের মতো", move: "এবার switch তোমার হাতে", compute: "চাকা আটকে গেলে কী হয়?", build: "সেই সংখ্যা দিয়েই driver বাছো", measure: "আসল motor-এ মাপো", viva: "এবার মুখে বলো" },
    scroll: "নিচে নামতে থাকো, আর তলার robot-টা দেখো।",
    reveal: "খেয়াল করেছো? এতক্ষণ switch টিপছিলে তুমি। নিচে নামলে S2 আর S3 চালু হয়, robot পেছনে যায়। ওপরে উঠলে S1 আর S4, robot সামনে। একটু ওপর-নিচ করে দেখো।",
    press: "ছবির S1 থেকে S4-এ চাপ দাও। পাঁচটা অবস্থা খুঁজে বের করো:",
    sentence: ["Battery ", " V আর motor ", " Ω হলে আটকে থাকা motor নেয় ", " A।"],
    pull: "নীল সংখ্যা দুটো পাশে টেনে দেখো।",
    end: "Robot charger-এ পৌঁছে গেছে। আর তুমি জানো, কীভাবে।",
    volts: "Battery-র voltage", ohms: "Motor-এর resistance", blocked: "আটকে আছে",
  },
  en: {
    titles: { question: "How does a robot drive backwards?", guess: "Guess first", see: "Four switches in the shape of an H", move: "Now the switches are yours", compute: "What if the wheel is blocked?", build: "Choose a driver with that number", measure: "Measure a real motor", viva: "Now say it aloud" },
    scroll: "Keep scrolling down, and watch the robot below.",
    reveal: "Did you notice? All this time it was you who pressed the switches. Scrolling down turns S2 and S3 on, and the robot goes back. Scrolling up is S1 and S4, and it goes forward. Try it, up and down.",
    press: "Press S1 to S4 in the picture. Find all five states:",
    sentence: ["With a battery of ", " V and a motor of ", " Ω, a blocked motor takes ", " A."],
    pull: "Pull the two blue numbers to the side.",
    end: "The robot has reached its charger. And you know how.",
    volts: "Voltage of the battery", ohms: "Resistance of the motor", blocked: "Blocked",
  },
};
let tongue = language();
let words = { ...WORDS[tongue], ...OWN[tongue] };

// ---- the picture ----

const [LEFT, RIGHT, MIDDLE] = [112, 448, 310];
const PLACES = [[LEFT, 196, 110, -1], [RIGHT, 196, 110, 1], [LEFT, 424, 510, -1], [RIGHT, 424, 510, 1]]; // where each blade turns, where it ends, its side
const FAR = 700; // the wires run on to the bars above and below
const WAYS = {
  forward: `M${LEFT} ${-FAR}V${MIDDLE}H${RIGHT}V${MIDDLE + FAR + 200}`,
  back: `M${RIGHT} ${-FAR}V${MIDDLE}H${LEFT}V${MIDDLE + FAR + 200}`,
  low: `M${LEFT} ${MIDDLE}H${RIGHT}V640H${LEFT}Z`,
  high: `M${LEFT} ${MIDDLE}H${RIGHT}V-30H${LEFT}Z`,
};

function draw() {
  const spoke = `M262 288L255 246Q280 232 305 246L298 288Q280 279 262 288Z`;
  $(".figure").innerHTML = `
    <path class="hot"/>
    <g class="legs">
      <path class="wire up-wire" d="M${LEFT} ${-FAR}V110M${RIGHT} ${-FAR}V110"/><path class="wire down-wire" d="M${LEFT} 510V${MIDDLE + FAR + 200}M${RIGHT} 510V${MIDDLE + FAR + 200}"/>
      <path class="wire node left" d="M${LEFT} 196V424M${LEFT} ${MIDDLE}H280"/><path class="wire node right" d="M${RIGHT} 196V424M${RIGHT} ${MIDDLE}H280"/>
      ${PLACES.map(([x, from, to, side], n) => `<g class="switch ${n > 1 ? "lower" : ""}" data-n="${n}" role="switch" tabindex="0" aria-checked="false" aria-label="S${n + 1}">
        <rect class="ring" x="${x - 74}" y="${Math.min(from, to) - 14}" width="148" height="114" rx="20"/>
        <path class="blade" d="M${x} ${from}V${to}" style="transform-origin:${x}px ${from}px"/><text x="${x + side * 53}" y="${(from + to) / 2 + 11}" text-anchor="middle">S${n + 1}</text></g>`).join("")}
    </g>
    <path class="way" fill="none"/><g class="charges"></g>
    <g class="wheel"><circle cx="280" cy="${MIDDLE}" r="112" fill="var(--ink)"/><circle cx="280" cy="${MIDDLE}" r="112" fill="none" stroke="#33415f" stroke-width="11" stroke-dasharray="17 18.2"/>
      <circle cx="280" cy="${MIDDLE}" r="83" fill="var(--wheel)"/>${[0, 72, 144, 216, 288].map((a) => `<path d="${spoke}" fill="var(--ink)" transform="rotate(${a} 280 ${MIDDLE})"/>`).join("")}
      <circle cx="280" cy="${MIDDLE}" r="17" fill="#fff"/><circle cx="280" cy="${MIDDLE - 74}" r="6.5" fill="var(--plus)"/></g>
    <path class="chock" d="M330 426L424 426L398 330Q384 392 330 426Z" fill="#c81e2b"/>
    <text class="amps" x="280" y="492" text-anchor="middle"></text><text class="now-state" x="280" y="526" text-anchor="middle"></text>`;
  for (const one of document.querySelectorAll(".switch")) {
    const act = () => { if (here() === "move") flip(Number(one.dataset.n)); };
    one.addEventListener("click", act);
    one.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); act(); } });
  }
  $(".floor").innerHTML = `<g class="wall"><path d="M0 -14H26V96H0Z" fill="var(--ink)"/><path d="M0 14H26M0 42H26M0 70H26M13 -14V14M8 14V42M17 42V70M9 70V96" stroke="#46557a" stroke-width="2.5"/></g>
    <g class="dock"><path d="M-34 96V34Q-34 24 -24 24H0V96Z" fill="var(--ink)"/><path d="M-15 36L-26 62H-17L-21 84L-8 56H-17Z" fill="var(--wheel)"/></g>
    <g class="robot"><path d="M-54 -28V-52Q-50 -70 -36 -70H42Q54 -70 54 -58V-28Z" fill="var(--ink)"/><path d="M-45 -46Q-42 -60 -32 -60H-20V-46Z" fill="#a9c1ff"/><rect x="-8" y="-84" width="36" height="15" rx="5" fill="var(--ink)"/><rect x="-8" y="-80" width="36" height="4" fill="var(--plus)"/>
      ${[-30, 31].map((x) => `<g transform="translate(${x} -20)"><g class="small"><circle r="20" fill="var(--ink)" stroke="#fff" stroke-width="3"/><circle r="11.5" fill="var(--wheel)"/><path d="M0 -11V11M-11 0H11" stroke="var(--ink)" stroke-width="3.4"/></g></g>`).join("")}</g>`;
  show();
}

// ---- what drives it: the reader's scrolling, or in the middle of the story the four switches ----

const motor = new Motor();
let on = SWITCHES.coast.map(Boolean);
let step = 0;
let picked = null;
let solved = false;
let ohms = MOTOR_OHMS;
let volts = BATTERY;
let gone = 0;
let strayed = 0; // how far the switches took the robot away from the place that the scrolling gives it
let scrolled = { y: scrollY, at: 0, way: 0 };
const found = new Set();
const here = () => ORDER[step];
const asked = () => (volts / ohms).toFixed(2).replace(/0$/, ""); // the same in the sentence and in the picture

addEventListener("scroll", () => {
  const way = Math.sign(scrollY - scrolled.y);
  scrolled = { y: scrollY, at: performance.now(), way: way || scrolled.way };
  const line = innerHeight * (matchMedia("(max-width: 940px)").matches ? 0.66 : 0.5);
  const now = [...document.querySelectorAll(".text section")].findLastIndex((one) => one.getBoundingClientRect().top < line);
  if (now >= 0 && now !== step) enter(now);
}, { passive: true });

function enter(to) {
  step = to;
  $(".figure").classList.toggle("bridge", step >= 2);
  $(".figure").classList.toggle("blocked", here() === "compute");
  if (here() === "move") { found.clear(); set(SWITCHES.coast); }
  if (here() === "compute") set(SWITCHES.back);
  show();
}

function set(to) { on = to.map(Boolean); show(); }
function flip(n) { set(on.map((one, i) => (i === n ? !one : one))); found.add(stateOf(on)); finds(); }

function show() {
  document.querySelectorAll(".switch").forEach((one, n) => {
    one.classList.toggle("on", on[n]);
    one.setAttribute("aria-checked", on[n]);
    $(".blade", one).style.transform = on[n] ? "none" : `rotate(${PLACES[n][3] * (n > 1 ? 1 : -1) * 38}deg)`;
  });
  [[".left", on[0], on[2]], [".right", on[1], on[3]]].forEach(([one, high, low]) => { $(`.node${one}`).classList.toggle("high", high && !low); $(`.node${one}`).classList.toggle("low", low && !high); });
  const state = stateOf(on);
  const bridge = step >= 2;
  $(".figure").classList.toggle("short", state === "short" && bridge);
  const x = on[0] && on[2] ? LEFT : RIGHT;
  $(".hot").setAttribute("d", `M${x} ${-FAR}V${MIDDLE + FAR + 200}`);
  $(".way").setAttribute("d", !bridge ? "" : state === "short" ? `M${x} ${-FAR}V${MIDDLE + FAR + 200}` : state === "brake" ? WAYS[on[2] ? "low" : "high"] : WAYS[state] ?? "");
  $(".now-state").textContent = !bridge ? "" : here() === "compute" ? words.blocked : words.states[state];
  $(".plus b").textContent = `${here() === "compute" ? volts : BATTERY} V`; // the bar above is the battery
}

let last = performance.now();
let shown = "";
function frame(now) {
  requestAnimationFrame(frame);
  const seconds = Math.min(0.05, (now - last) / 1000);
  last = now;
  const byHand = here() === "move" || here() === "compute";
  if (!byHand) {
    const state = now - scrolled.at < 170 ? (scrolled.way > 0 ? "back" : "forward") : "coast";
    if (state !== stateOf(on)) set(SWITCHES[state]);
  }
  const state = stateOf(on);
  const blocked = here() === "compute";
  motor.step(state, seconds, blocked);
  if (blocked) motor.speed = 0;
  $(".wheel").setAttribute("transform", `rotate(${((-motor.angle * 180) / Math.PI) % 360} 280 ${MIDDLE})`);

  // the robot looks to the left, where the wall is: back is to the right
  const wide = innerWidth;
  const small = wide <= 940;
  const size = small ? 0.62 : 1;
  const share = Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));
  strayed = here() === "move" ? Math.max(-150, Math.min(150, strayed - motor.speed * 0.6 * seconds)) : strayed * 0.94;
  const from = 26 * size + 56 * size + 3;
  const to = wide - (small ? 96 : 140);
  const x = Math.max(from, Math.min(to, from + (to - from) * share + strayed));
  const ground = small ? 62 : 96;
  $(".robot").setAttribute("transform", `translate(${x} ${ground}) scale(${size})`);
  $(".wall").setAttribute("transform", `translate(0 ${ground - 96 * size}) scale(${size})`);
  $(".dock").setAttribute("transform", `translate(${to + 96 * size} ${ground - 96 * size}) scale(${size})`);
  for (const one of document.querySelectorAll(".small")) one.setAttribute("transform", `rotate(${(x / (20 * size)) * 57.3})`);

  const amps = state === "short" ? SHORT : blocked ? volts / ohms : Math.abs(motor.current);
  const text = step < 2 ? "" : `${blocked ? asked() : amps < 0.005 ? "0" : amps.toFixed(amps < 1 ? 2 : 1)} A`;
  if (text !== shown) $(".amps").textContent = shown = text;

  const way = $(".way");
  const charges = $(".charges");
  if (!way.getAttribute("d") || amps < 0.02) return charges.replaceChildren();
  gone += (state === "brake" ? Math.sign(motor.current) : 1) * 175 * amps ** 0.6 * seconds;
  const long = way.getTotalLength();
  const count = Math.round(long / 34);
  while (charges.childElementCount < count) { const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle"); dot.setAttribute("class", "charge"); dot.setAttribute("r", 5.4); charges.append(dot); }
  while (charges.childElementCount > count) charges.lastChild.remove();
  [...charges.children].forEach((dot, n) => { const { x: a, y: b } = way.getPointAtLength(((((n * long) / count + gone) % long) + long) % long); dot.setAttribute("cx", a); dot.setAttribute("cy", b); });
}

// ---- the text ----

const p = (text, more = "") => `<p ${more}>${text}</p>`;
const PARTS = {
  question: () => p(words.question) + p(words.scroll, 'class="quiet"'),
  guess: () => `${p(words.guess)}<ul class="choices">${words.options.map((one, n) => `<li><button type="button" data-pick="${n}" class="${n === 1 ? "right" : ""}" aria-pressed="${picked === n}">${one}</button></li>`).join("")}</ul>${p(picked === null ? "" : words.replies[picked], 'class="reply" aria-live="polite"')}`,
  see: () => p(words.see) + p(words.seeForward) + p(words.seeBack) + p(words.reveal),
  move: () => `${p(words.press)}${p("", 'class="finds"')}${p("", 'class="note" aria-live="polite"')}`,
  compute: () => `${p(words.compute)}<p>I = <input class="fill" inputmode="decimal" autocomplete="off" aria-label="I" placeholder="?" value="${solved ? STALL : ""}"> A &nbsp;<button class="go" type="button" data-check>${words.check}</button></p>${p("", 'class="reply" aria-live="polite"')}<div class="after"></div>`,
  build: () => `${p(words.build)}<blockquote>${words.prompt}</blockquote><p><button class="go" type="button" data-copy>${words.copy}</button></p>`,
  measure: () => `${p(words.measure)}<p class="three">${words.columns.map((one, n) => `<label>${one}<input class="fill" inputmode="decimal" autocomplete="off" placeholder="A" value="${n === 1 && solved ? STALL : ""}"></label>`).join("")}</p>`,
  viva: () => `${p(words.viva)}${words.questions.map(([ask, answer]) => `<details><summary>${ask}</summary>${p(answer)}</details>`).join("")}${p(words.end, 'style="margin-top:1.2em"')}`,
};

function finds() {
  $(".finds").innerHTML = STATES.map((one) => `<span class="${found.has(one) ? "got" : ""} ${found.size && stateOf(on) === one ? "now" : ""}">${words.states[one]}</span>`).join(" ");
  const state = stateOf(on);
  $(".note").className = `note ${found.size ? state : ""}`;
  $(".note").textContent = found.size ? words.notes[state] : "";
}

function sentence() {
  const [a, b, c, d] = words.sentence;
  const number = (kind, value, low, high) => `<span class="drag" role="slider" tabindex="0" data-kind="${kind}" aria-label="${words[kind]}" aria-valuemin="${low}" aria-valuemax="${high}" aria-valuenow="${value}">${value}</span>`;
  $(".after").innerHTML = solved ? `${p(a + number("volts", volts, 1, 12) + b + number("ohms", ohms, 1, 12) + c + `<span class="result">${asked()}</span>` + d)}${p(words.pull, 'class="quiet"')}` : "";
}

const LIMITS = { low: 1, high: 12 };
function pull(kind, value) {
  const to = Math.max(LIMITS.low, Math.min(LIMITS.high, Math.round(value)));
  if (kind === "volts") volts = to; else ohms = to;
  const one = $(`.drag[data-kind="${kind}"]`);
  one.textContent = to;
  one.setAttribute("aria-valuenow", to);
  $(".result").textContent = asked();
  show();
}
let grip = null;
addEventListener("pointerdown", (event) => {
  const one = event.target.closest?.(".drag");
  if (!one) return;
  grip = { kind: one.dataset.kind, x: event.clientX, from: one.dataset.kind === "volts" ? volts : ohms };
  one.classList.add("held");
  one.setPointerCapture(event.pointerId);
});
addEventListener("pointermove", (event) => { if (grip) pull(grip.kind, grip.from + (event.clientX - grip.x) / 16); });
addEventListener("pointerup", () => { grip = null; $(".drag.held")?.classList.remove("held"); });

function check() {
  const text = $('[data-part="compute"] .fill').value.trim().replace(",", ".").replace(/[০-৯]/g, (digit) => "০১২৩৪৫৬৭৮৯".indexOf(digit));
  solved = text !== "" && Math.abs(Number(text) - STALL) < 0.01;
  $('[data-part="compute"] .reply').textContent = text === "" ? words.computeEmpty : solved ? words.computeRight : words.computeWrong;
  sentence();
}

document.addEventListener("click", async ({ target }) => {
  const one = target.closest("button");
  if (!one) return;
  if (one.dataset.pick) {
    picked = Number(one.dataset.pick);
    document.querySelectorAll("[data-pick]").forEach((other, n) => other.setAttribute("aria-pressed", n === picked));
    $('[data-part="guess"] .reply').textContent = words.replies[picked];
  }
  if ("check" in one.dataset) check();
  if ("copy" in one.dataset) { await navigator.clipboard?.writeText(words.prompt).catch(() => {}); one.textContent = words.copied; }
  if (one.classList.contains("language")) { tongue = tongue === "bn" ? "en" : "bn"; speak(tongue); dress(); }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && event.target.closest('[data-part="compute"] .fill')) check();
  const one = event.target.closest(".drag");
  const way = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
  if (one && way) { event.preventDefault(); pull(one.dataset.kind, (one.dataset.kind === "volts" ? volts : ohms) + way); }
});

function dress() {
  words = { ...WORDS[tongue], ...OWN[tongue] };
  document.documentElement.lang = tongue;
  switcher(tongue);
  $(".up").textContent = words.basics;
  $(".count").textContent = `${words.part}, 19 / 26`;
  $(".language").textContent = words.other;
  $(".text").innerHTML = ORDER.map((name, n) => `<section id="${name}" data-part="${name}">${n ? `<h2>${words.titles[name]}</h2>` : `<h1>${words.titles[name]}</h1>`}${PARTS[name]()}</section>`).join("");
  // on a phone the picture stands above the words, so it comes first in the page
  if (matchMedia("(max-width: 940px)").matches) $(".story").prepend($(".picture"));
  draw();
  finds();
  sentence();
  $(".figure").classList.toggle("bridge", step >= 2);
}

dress();
if (location.hash) $(location.hash)?.scrollIntoView();
requestAnimationFrame(frame);
