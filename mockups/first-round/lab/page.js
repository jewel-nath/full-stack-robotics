import { BATTERY, Motor, ORDER, STALL, STATES, SWITCHES, WORDS, language, speak, stateOf } from "../lesson/h-bridge.js";
import { switcher } from "../lesson/switcher.js";

const $ = (one, from = document) => from.querySelector(one);
const LIMIT = 3; // A, set at the supply
const OWN = {
  bn: { knob: "Supply-র voltage", clamp: "আটকাও", release: "ছাড়ো", scope: "Motor-এর current", limit: "limit 3 A", same: "একই motor, robot-এর ভেতরে",
    turn: "নিজেই দেখো: supply-র knob ঘুরিয়ে voltage কমাও।", hold: "এখানে clamp দিয়ে চাকা আটকাও, supply-র ammeter পড়ো। তারপর আসল motor-এ করো, 6 V আর 2 A limit-এ।",
    limited: "Short! Supply 3 A-তে আটকে দিয়েছে। Battery হলে 7.5 A যেত।", blocked: "চাকা আটকে আছে, current সবচেয়ে বেশি।" },
  en: { knob: "Voltage of the supply", clamp: "Hold", release: "Let go", scope: "Motor current", limit: "limit 3 A", same: "The same motor, inside a robot",
    turn: "See for yourself: turn the supply's knob and lower the voltage.", hold: "Hold the wheel with the clamp here and read the supply's ammeter. Then do it on a real motor, at 6 V with a limit of 2 A.",
    limited: "A short! The supply held it at 3 A. From a battery it would be 7.5 A.", blocked: "The wheel is blocked, and the current is at its highest." },
};
let tongue = language();
let words = { ...WORDS[tongue], ...OWN[tongue] };

// ---- the table ----

// the corners of the circuit, in the units of the drawing
const X = { plus: 240, minus: 286, in: 392, left: 476, right: 656, one: 549, two: 583 };
const Y = { post: 194, top: 112, low: 376, middle: 244 };
const RED = `M${X.plus} ${Y.post}C${X.plus} 268 326 ${Y.top} ${X.in} ${Y.top}`;
const BLACK = `C322 ${Y.low} ${X.minus} 320 ${X.minus} ${Y.post}`; // from the board back to the supply
const OUT = `C600 214 690 217 780 217`; // from the left screw to the motor
const HOME = `L780 271C690 271 640 274 ${X.two} ${Y.middle}`; // through the motor and back to the right screw
const TURNED = `C640 274 690 271 780 271L780 217C690 217 600 214 ${X.one} ${Y.middle}`; // the other way round
const WAYS = {
  forward: () => `${RED}H${X.left}V${Y.middle}H${X.one}${OUT}${HOME}H${X.right}V${Y.low}H${X.in}${BLACK}`,
  back: () => `${RED}H${X.right}V${Y.middle}H${X.two}${TURNED}H${X.left}V${Y.low}H${X.in}${BLACK}`,
  brake: (s) => `M${X.one} ${Y.middle}${OUT}${HOME}H${X.right}V${s[2] ? Y.low : Y.top}H${X.left}V${Y.middle}H${X.one}`,
  short: (s) => `${RED}H${s[0] && s[2] ? X.left : X.right}V${Y.low}H${X.in}${BLACK}`,
};
const PLACES = [[X.left, 170, -1], [X.right, 170, 1], [X.left, 318, -1], [X.right, 318, 1]];

// a digit of seven strips, as on every bench supply
const STRIPS = { a: "M5 0H27L22 6H10Z", b: "M29 2V27L26 30L22 26V8Z", c: "M29 33V58L22 52V34L26 30Z", d: "M5 60H27L22 54H10Z", e: "M3 33V58L10 52V34L6 30Z", f: "M3 2V27L6 30L10 26V8Z", g: "M7 30L11 27H21L25 30L21 33H11Z" };
const DIGITS = ["abcdef", "bc", "abged", "abgcd", "fgbc", "afgcd", "afgedc", "abc", "abcdefg", "abcdfg"];
const reading = (value) => {
  const text = Math.abs(value).toFixed(2);
  let x = 0;
  return [...text].map((one) => {
    if (one === ".") return `<circle class="lit" cx="${x - 1}" cy="58" r="3.6"/>`;
    const digit = `<g transform="translate(${x} 0)">${Object.entries(STRIPS).map(([strip, d]) => `<path class="${DIGITS[one].includes(strip) ? "lit" : "unlit"}" d="${d}"/>`).join("")}</g>`;
    x += 38;
    return digit;
  }).join("");
};

function draw() {
  const supply = `<g class="soft"><rect x="24" y="24" width="306" height="212" rx="13" fill="var(--case)"/><path d="M48 232h26v14H48zM280 232h26v14h-26z" fill="#1a1e24"/></g>
    <rect x="40" y="40" width="274" height="92" rx="7" fill="#14171c"/>
    <g class="volts" style="color:#43e88d" transform="translate(56 57)"></g><text x="173" y="117" font-size="19" fill="#9ba6b4">V</text>
    <g class="amps" style="color:#ff7a55" transform="translate(192 57) scale(.96 1)"></g><text x="300" y="117" font-size="19" fill="#9ba6b4" text-anchor="middle">A</text>
    <g class="knob" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="${BATTERY}" aria-label="${words.knob}"><circle class="ring" cx="78" cy="185" r="41"/>
      ${Array.from({ length: 7 }, (_, n) => { const a = ((n * 45 - 225) * Math.PI) / 180; return `<path d="M${78 + Math.cos(a) * 33} ${185 + Math.sin(a) * 33}L${78 + Math.cos(a) * 38} ${185 + Math.sin(a) * 38}" stroke="#aab4c0" stroke-width="2.4"/>`; }).join("")}
      <g class="turn"><circle cx="78" cy="185" r="27" fill="#4a5462"/><circle cx="78" cy="185" r="19" fill="#5d6878"/><path d="M78 185V163" stroke="var(--yellow)" stroke-width="5.5" stroke-linecap="round"/></g></g>
    <circle class="lamp" cx="146" cy="177" r="6.5"/><text x="134" y="209" font-size="17" fill="#d5dbe3">${words.limit}</text>
    <circle cx="${X.plus}" cy="${Y.post}" r="17" fill="#8d1720"/><circle cx="${X.plus}" cy="${Y.post}" r="11" fill="#e03a44"/><circle cx="${X.minus}" cy="${Y.post}" r="17" fill="#0e1115"/><circle cx="${X.minus}" cy="${Y.post}" r="11" fill="#474f5a"/>`;

  const board = `<g class="soft"><rect x="356" y="40" width="400" height="408" rx="15" fill="var(--board)"/></g>
    ${[[380, 64], [732, 64], [380, 424], [732, 424]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15" fill="var(--gold)"/><circle cx="${x}" cy="${y}" r="9" fill="var(--mat)"/>`).join("")}
    <path class="trace" d="M${X.in} ${Y.top}H${X.right}V${Y.low}H${X.in}M${X.left} ${Y.top}V${Y.low}M${X.left} ${Y.middle}H${X.one}M${X.two} ${Y.middle}H${X.right}"/>
    ${[[X.in, Y.top, "+"], [X.in, Y.low, "−"]].map(([x, y, sign]) => `<rect x="${x - 26}" y="${y - 25}" width="50" height="50" rx="5" fill="#2f9d6c"/><circle cx="${x}" cy="${y}" r="13" fill="var(--gold)"/><path d="M${x - 8} ${y - 8}L${x + 8} ${y + 8}" stroke="#8a6a1c" stroke-width="3.5"/><text class="silk" x="${x - 18}" y="${y + (sign === "+" ? 50 : -32)}" font-size="28" text-anchor="middle">${sign}</text>`).join("")}
    <rect x="522" y="215" width="88" height="58" rx="5" fill="#2f9d6c"/>${[X.one, X.two].map((x) => `<circle cx="${x}" cy="${Y.middle}" r="12.5" fill="var(--gold)"/><path d="M${x - 8} ${Y.middle - 8}L${x + 8} ${Y.middle + 8}" stroke="#8a6a1c" stroke-width="3.5"/>`).join("")}
    <text class="silk" x="566" y="430" font-size="21" text-anchor="middle" style="font-stretch:84%">H-bridge</text>
    ${[[566, 150], [566, 330]].map(([x, y]) => `<rect x="${x - 17}" y="${y - 10}" width="34" height="20" rx="2" fill="#b9854b"/><path d="M${x - 17} ${y - 10}h8v20h-8zM${x + 9} ${y - 10}h8v20h-8z" fill="#d9dee4"/>`).join("")}`;

  const switches = PLACES.map(([x, y, side], n) => `<g class="switch" data-n="${n}" role="switch" tabindex="0" aria-checked="false" aria-label="S${n + 1}">
    <rect class="ring" x="${x - (side < 0 ? 84 : 42)}" y="${y - 45}" width="126" height="90" rx="10"/>
    <rect class="heat" x="${x - 36}" y="${y - 45}" width="72" height="90" rx="14" fill="#ff5a2c"/>
    <rect x="${x - 28}" y="${y - 38}" width="56" height="76" rx="7" fill="#1d2127"/><rect x="${x - 14}" y="${y - 27}" width="28" height="54" rx="5" fill="#0c0e11"/>
    <rect class="nub" x="${x - 11}" y="${y - 1}" width="22" height="25" rx="4" fill="#f3f5f8"/>
    <circle class="led" cx="${x + side * 47}" cy="${y - 21}" r="6"/><text class="silk" x="${x + side * 55}" y="${y + 22}" font-size="25" text-anchor="middle">S${n + 1}</text>
    ${[-9, 9].map((dx) => `<path class="smoke" d="M${x + dx} ${y - 46}q-9 -13 0 -26t0 -26"/>`).join("")}</g>`).join("");

  const wheel = `<g class="soft"><rect x="772" y="203" width="74" height="82" rx="9" fill="#c5ccd5"/><rect x="836" y="180" width="130" height="128" rx="9" fill="#dba50c"/></g>
    <path d="M772 210h-12v14h12zM772 264h-12v14h12z" fill="var(--gold)"/><path d="M792 203v82M806 203v82" stroke="#a5aeb9" stroke-width="3"/>
    <g class="soft"><circle cx="930" cy="${Y.middle}" r="96" fill="#22262d"/></g><circle cx="930" cy="${Y.middle}" r="96" fill="none" stroke="#3d444f" stroke-width="10" stroke-dasharray="13 12.1" class="tread"/>
    <g class="hub"><circle cx="930" cy="${Y.middle}" r="70" fill="var(--yellow)"/>${[0, 72, 144, 216, 288].map((a) => `<path d="M914 ${Y.middle - 22}L908 ${Y.middle - 57}Q930 ${Y.middle - 70} 952 ${Y.middle - 57}L946 ${Y.middle - 22}Q930 ${Y.middle - 31} 914 ${Y.middle - 22}Z" fill="#22262d" transform="rotate(${a} 930 ${Y.middle})"/>`).join("")}
      <circle cx="930" cy="${Y.middle}" r="15" fill="#fff"/><circle cx="930" cy="${Y.middle - 63}" r="5" fill="#d2252f"/></g>
    <g class="clamp" role="switch" tabindex="0" aria-checked="false"><g class="soft"><path d="M922 24h16v38h-16z" fill="#8c96a3"/><rect x="872" y="58" width="116" height="42" rx="6" fill="#d9a066"/><path d="M880 100h100l-9 15h-82z" fill="#3b424d"/></g><path d="M884 70h92M884 89h92" stroke="#c18648" stroke-width="2"/>
      <text class="name" x="930" y="86" font-size="21" font-weight="700" text-anchor="middle" fill="var(--ink)"></text><rect class="ring" x="866" y="18" width="128" height="102" rx="9"/></g>`;

  const scope = `<g class="soft"><rect x="566" y="496" width="450" height="282" rx="15" fill="#eef1f5"/></g><rect x="584" y="514" width="346" height="246" rx="7" fill="#0e2430"/>
    <path d="${Array.from({ length: 7 }, (_, n) => `M584 ${637 + (n - 3) * 35}h346`).join("")}${Array.from({ length: 5 }, (_, n) => `M${642 + n * 57.6} 514v246`).join("")}" stroke="#24465a" stroke-width="1.3"/><path d="M584 637h346" stroke="#4b7a90" stroke-width="2"/>
    <path class="beam" fill="none" stroke="#ffd23c" stroke-width="3.6" stroke-linejoin="round"/>
    <text x="598" y="540" font-size="18" fill="#b6d3df">${words.scope}</text><text x="940" y="541" font-size="16" fill="var(--quiet)">3 A</text><text x="940" y="643" font-size="16" fill="var(--quiet)">0</text><text x="940" y="748" font-size="16" fill="var(--quiet)">−3 A</text>
    <circle cx="975" cy="588" r="17" fill="#bfc8d2"/><path d="M975 588l8 -11" stroke="#6a7480" stroke-width="4" stroke-linecap="round"/><circle cx="975" cy="694" r="17" fill="#bfc8d2"/><path d="M975 694l-10 -8" stroke="#6a7480" stroke-width="4" stroke-linecap="round"/>`;

  const track = `<path d="M34 752H520${Array.from({ length: 25 }, (_, n) => `M${44 + n * 19} 752v${n % 5 ? 9 : 17}`).join("")}" stroke="var(--print)" stroke-width="2.4" fill="none"/>
    <g class="soft"><path d="M498 640h30v112h-30z" fill="#d9a066"/></g><path d="M498 668h30M498 696h30M498 724h30" stroke="#c18648" stroke-width="2"/>
    <text x="34" y="790" font-size="17" fill="#566b7f">${words.same}</text>
    <g class="robot"><path d="M-66 -34V-70Q-66 -84 -52 -84H44Q58 -84 64 -70L72 -46V-34Z" fill="#fbfcfd" stroke="var(--ink)" stroke-width="3"/><path d="M36 -74H50L60 -54H36Z" fill="#27465a"/><rect x="-32" y="-102" width="44" height="18" rx="5" fill="var(--ink)"/><rect x="-32" y="-97" width="44" height="5" fill="#5c6a7a"/>
      ${[-36, 38].map((x) => `<g transform="translate(${x} -24)"><g class="small"><circle r="24" fill="#22262d"/><circle r="14.5" fill="var(--yellow)"/><path d="M0 -14V14M-14 0H14" stroke="#22262d" stroke-width="4"/></g></g>`).join("")}</g>`;

  const bench = $(".bench");
  bench.innerHTML = `${supply}${board}<path class="lead" d="${RED}" stroke="#d2252f"/><path class="lead" d="M${X.in} ${Y.low}${BLACK}" stroke="#23272e"/>${switches}
    <path class="lead" d="M${X.one} ${Y.middle}${OUT}" stroke="#f08a2c"/><path class="lead" d="M${X.two} ${Y.middle}C640 274 690 271 780 271" stroke="#dfe5ec"/><path class="way" fill="none"/><g class="charges"></g>${wheel}${scope}${track}`;
  for (const one of document.querySelectorAll(".switch")) press(one, () => { flip(Number(one.dataset.n)); });
  press($(".clamp"), () => { held = !held; show(); if (held && ORDER[step] === "measure") tasks(); });
  turnable($(".knob"));
  lastRead = [];
  show();
  crop();
}

const crop = () => $(".bench").setAttribute("viewBox", matchMedia("(max-width: 940px)").matches ? "350 14 690 452" : "10 10 1022 792");
matchMedia("(max-width: 940px)").addEventListener("change", crop);

function press(one, act) {
  one.addEventListener("click", act);
  one.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); act(); } });
}

function turnable(knob) {
  let from = null;
  const to = (value) => { motor.volts = Math.max(0, Math.min(BATTERY, Math.round(value * 10) / 10)); show(); };
  knob.addEventListener("pointerdown", (event) => { from = { y: event.clientY, x: event.clientX, volts: motor.volts }; knob.setPointerCapture(event.pointerId); });
  knob.addEventListener("pointermove", (event) => { if (from) to(from.volts + (from.y - event.clientY + event.clientX - from.x) / 22); });
  for (const end of ["pointerup", "pointercancel"]) knob.addEventListener(end, () => { from = null; });
  knob.addEventListener("wheel", (event) => { event.preventDefault(); to(motor.volts - Math.sign(event.deltaY) * 0.3); }, { passive: false });
  knob.addEventListener("keydown", ({ key, preventDefault }) => { const way = { ArrowUp: 0.5, ArrowRight: 0.5, ArrowDown: -0.5, ArrowLeft: -0.5 }[key]; if (way) to(motor.volts + way); });
}

// ---- what happens on it ----

const motor = new Motor();
let on = SWITCHES.coast.map(Boolean);
let held = false;
let place = 424; // of the robot: it stands at the wall
let gone = 0;
let step = 0;
let picked = null;
let solved = false;
let measured = null;
let lastRead = [];
const found = new Set();
const done = new Set();
const beam = Array(240).fill(0);

function flip(n) {
  on = on.map((one, i) => (i === n ? !one : one));
  found.add(stateOf(on));
  show();
  if (ORDER[step] === "move" || ORDER[step] === "see") tasks();
}

function run(state) { on = SWITCHES[state].map(Boolean); found.add(state); show(); }

/** Brings the switches, the clamp, the knob and the words up to date. */
function show() {
  const state = stateOf(on);
  document.querySelectorAll(".switch").forEach((one, n) => {
    one.classList.toggle("on", on[n]);
    const hot = state === "short" && on[n] && on[(n + 2) % 4];
    one.classList.toggle("short", hot);
    one.setAttribute("aria-checked", on[n]);
  });
  const bench = $(".bench");
  bench.classList.toggle("held", held);
  bench.classList.toggle("limited", state === "short");
  $(".clamp").setAttribute("aria-checked", held);
  $(".clamp").setAttribute("aria-label", words.clamp);
  $(".clamp .name").textContent = held ? words.release : words.clamp;
  $(".turn").setAttribute("transform", `rotate(${(motor.volts / BATTERY) * 270 - 135} 78 185)`);
  $(".knob").setAttribute("aria-valuenow", motor.volts);
  $(".way").setAttribute("d", WAYS[state]?.(on) ?? "");
  say();
}

function say() {
  const state = stateOf(on);
  const text = state === "short" ? words.limited : blocked() ? words.blocked : words.notes[state];
  const line = $(".say");
  if (line.textContent !== text) line.textContent = text;
  line.classList.toggle("alarm", state === "short");
}
const blocked = () => { const state = stateOf(on); return motor.volts > 0.5 && ((held && ["forward", "back"].includes(state)) || (state === "forward" && place >= 424) || (state === "back" && place <= 112)); };

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const seconds = Math.min(0.05, (now - last) / 1000);
  last = now;
  const state = stateOf(on);
  const stuck = blocked();
  motor.step(state, seconds, stuck || held);
  if (stuck) motor.speed = 0;
  place = Math.max(112, Math.min(424, place + motor.speed * 0.5 * seconds));
  if (stuck !== frame.stuck) { frame.stuck = stuck; say(); }

  const turned = (motor.angle * 180) / Math.PI;
  $(".hub").setAttribute("transform", `rotate(${turned % 360} 930 ${Y.middle})`);
  $(".tread").setAttribute("transform", `rotate(${turned % 360} 930 ${Y.middle})`);
  $(".robot").setAttribute("transform", `translate(${place} 752)`);
  for (const one of document.querySelectorAll(".small")) one.setAttribute("transform", `rotate(${(place / 24) * 57.3})`);

  // the supply shows what it gives; in a brake the motor's current runs in a circle and never comes back to it
  const amps = state === "short" ? (motor.volts > 0 ? Math.min(LIMIT, motor.volts / 0.2) : 0) : ["forward", "back"].includes(state) ? Math.abs(motor.current) : 0;
  const volts = state === "short" ? Math.min(motor.volts, LIMIT * 0.2) : motor.volts;
  [[".volts", volts], [".amps", amps]].forEach(([where, value], n) => {
    const text = value.toFixed(2);
    if (lastRead[n] !== text) { lastRead[n] = text; $(where).innerHTML = reading(value); if (n) $(".meter").textContent = `${text} A`; }
  });
  if (ORDER[step] === "measure" && held && stuck && measured !== amps.toFixed(2)) { measured = amps.toFixed(2); const cell = $("[data-measured]"); if (cell) cell.value = measured; }

  beam.push(state === "short" ? 0 : motor.current);
  beam.shift();
  $(".beam").setAttribute("d", beam.map((value, n) => `${n ? "L" : "M"}${(584 + (n / 239) * 346).toFixed(1)} ${(637 - Math.max(-3.4, Math.min(3.4, value)) * 35).toFixed(1)}`).join(""));

  const strong = state === "short" ? LIMIT : Math.abs(motor.current);
  const way = $(".way");
  const charges = $(".charges");
  if (!way.getAttribute("d") || strong < 0.02 || !motor.volts) return charges.replaceChildren();
  gone += (state === "brake" ? Math.sign(motor.current) : 1) * 190 * strong ** 0.6 * seconds;
  const long = way.getTotalLength();
  const count = Math.round(long / 38);
  while (charges.childElementCount < count) { const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle"); dot.setAttribute("class", "charge"); dot.setAttribute("r", 5.6); charges.append(dot); }
  while (charges.childElementCount > count) charges.lastChild.remove();
  [...charges.children].forEach((dot, n) => { const { x, y } = way.getPointAtLength(((((n * long) / count + gone) % long) + long) % long); dot.setAttribute("cx", x); dot.setAttribute("cy", y); });
}

// ---- the job card ----

const p = (text) => `<p>${text}</p>`;
const WORK = {
  question: () => p(words.question),
  guess: () => `${p(words.guess)}<div class="choices">${words.options.map((one, n) => `<button type="button" data-pick="${n}" aria-pressed="${picked === n}">${one}</button>`).join("")}</div>${
    picked === null ? "" : `<p class="reply ${picked === 1 ? "" : "no"}">${words.replies[picked]}${picked === 0 ? ` ${words.turn}` : ""}</p>`}`,
  see: () => `${p(words.see)}${p(words.seeForward)}${p(words.seeBack)}<div class="pair">${["forward", "back"].map((one) => `<button type="button" data-run="${one}" aria-pressed="${stateOf(on) === one}">${words.states[one]}</button>`).join("")}</div>`,
  move: () => `${p(words.move)}<ul class="finds">${STATES.map((one) => `<li class="${found.has(one) ? "got" : ""} ${stateOf(on) === one ? "now" : ""}"><span>${words.states[one]}</span></li>`).join("")}</ul>`,
  compute: () => `${p(words.compute)}<div class="sum">I = <input inputmode="decimal" autocomplete="off" aria-label="I" placeholder="?" value="${solved ? STALL : ""}"> A <button type="button" data-check>${words.check}</button></div><p class="reply" aria-live="polite" ${solved ? "" : "hidden"}>${words.computeRight}</p>`,
  build: () => `${p(words.build)}<div class="order">${words.prompt}</div><div class="pair"><button type="button" data-copy>${words.copy}</button></div>`,
  measure: () => `${p(words.hold)}<div class="three">${words.columns.map((one, n) => `<label>${one}<input inputmode="decimal" autocomplete="off" placeholder="A" ${n === 2 ? "data-measured" : ""} value="${n === 1 && solved ? STALL : n === 2 && measured ? measured : ""}"></label>`).join("")}</div>`,
  viva: () => `${p(words.viva)}${words.questions.map(([ask, answer]) => `<details><summary>${ask}</summary>${answer}</details>`).join("")}`,
};

function tasks() {
  $(".tasks").innerHTML = ORDER.map((name, n) => `<li class="${n === step ? "open" : ""} ${done.has(n) ? "done" : ""}"><button class="name" type="button" data-step="${n}" ${n === step ? 'aria-current="step"' : ""}><i>${done.has(n) && n !== step ? "✓" : ""}</i>${words.names[name]}</button>${
    n === step ? `<div class="work">${WORK[name]()}${n < ORDER.length - 1 ? `<button class="next" type="button" data-step="${n + 1}">${words.next}: ${words.names[ORDER[n + 1]]}</button>` : ""}</div>` : ""}</li>`).join("");
}

function open(to) {
  done.add(step);
  step = to;
  const name = ORDER[to];
  held = false;
  if (name === "see") run("back");
  if (name === "move") { found.clear(); found.add(stateOf(on)); }
  if (name === "compute") { motor.volts = BATTERY; run("forward"); }
  if (name === "measure") { motor.volts = BATTERY; run("back"); }
  show();
  tasks();
  history.replaceState(null, "", `#${name}`);
  $(".tasks .open").scrollIntoView({ block: "nearest" });
}

document.addEventListener("click", async ({ target }) => {
  const one = target.closest("button");
  if (!one) return;
  const { pick, run: state, step: to } = one.dataset;
  if (pick) { picked = Number(pick); tasks(); }
  if (state) { run(state); tasks(); }
  if (to && Number(to) !== step) open(Number(to));
  if ("check" in one.dataset) check();
  if ("copy" in one.dataset) { await navigator.clipboard?.writeText(words.prompt).catch(() => {}); one.textContent = words.copied; }
  if (one.classList.contains("language")) { tongue = tongue === "bn" ? "en" : "bn"; speak(tongue); dress(); }
});
document.addEventListener("keydown", ({ key, target }) => { if (key === "Enter" && target.closest(".sum")) check(); });
addEventListener("hashchange", () => { const to = ORDER.indexOf(location.hash.slice(1)); if (to >= 0 && to !== step) open(to); });

function check() {
  const text = $(".sum input").value.trim().replace(",", ".").replace(/[০-৯]/g, (digit) => "০১২৩৪৫৬৭৮৯".indexOf(digit));
  const reply = $(".work .reply");
  solved = text !== "" && Math.abs(Number(text) - STALL) < 0.01;
  reply.hidden = false;
  reply.classList.toggle("no", !solved);
  reply.textContent = text === "" ? words.computeEmpty : solved ? words.computeRight : words.computeWrong;
}

function dress() {
  words = { ...WORDS[tongue], ...OWN[tongue] };
  document.documentElement.lang = tongue;
  switcher(tongue);
  $(".up").textContent = `${words.basics}, 19 / 26`;
  $(".language").textContent = words.other;
  $("h1").textContent = words.title;
  $(".promise").textContent = words.promise;
  draw();
  tasks();
}

dress();
const asked = ORDER.indexOf(location.hash.slice(1));
if (asked > 0) open(asked);
requestAnimationFrame(frame);
