import { BATTERY, MOTOR_OHMS, Motor, ORDER, SHORT, STALL, STATES, SWITCHES, WORDS, calm, language, route, speak, stateOf } from "../lesson/h-bridge.js";
import { switcher } from "../lesson/switcher.js";

const $ = (one, from = document) => from.querySelector(one);
const OWN = {
  bn: { number: "পরীক্ষণ নং 19", date: "তারিখ", figure: "চিত্র", given: "দেওয়া আছে:", wanted: "বের করতে হবে:", letters: ["ক", "খ", "গ"], first: "আগে পাশের পাতায় একটা উত্তর বাছো।", wall: "চাকা আটকে গেছে, দেয়ালে।", state: "অবস্থা" },
  en: { number: "Experiment no. 19", date: "Date", figure: "Figure", given: "Given:", wanted: "Wanted:", letters: ["a", "b", "c"], first: "First choose an answer on the other page.", wall: "The wheel is blocked, at the wall.", state: "State" },
};
let tongue = language();
let words = { ...WORDS[tongue], ...OWN[tongue] };

// ---- the pen: lines that shake a little, the same way each time ----

let seed = 7;
const chance = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 2;
function line(points, shake = 1.3) {
  const all = [points[0]];
  points.slice(1).forEach(([x, y], i) => {
    const [a, b] = points[i];
    const steps = Math.max(1, Math.round(Math.hypot(x - a, y - b) / 38));
    for (let n = 1; n <= steps; n++) all.push([a + ((x - a) * n) / steps + chance() * shake, b + ((y - b) * n) / steps + chance() * shake]);
  });
  return smooth(all);
}
function round(x, y, r, shake = 1.4) {
  const from = chance();
  return smooth(Array.from({ length: 17 }, (_, n) => { const a = from + (n / 15) * 2 * Math.PI; return [x + Math.cos(a) * r + chance() * shake, y + Math.sin(a) * r + chance() * shake]; }));
}
function smooth(points) {
  let d = `M${points[0].map((n) => n.toFixed(1))}`;
  for (let i = 1; i < points.length - 1; i++) d += `Q${points[i].map((n) => n.toFixed(1))} ${[0, 1].map((k) => ((points[i][k] + points[i + 1][k]) / 2).toFixed(1))}`;
  return `${d}L${points.at(-1).map((n) => n.toFixed(1))}`;
}
const ink = (d, more = "") => `<path class="ink ${more}" d="${d}"/>`;

// ---- the figure ----

const [PLUS, MINUS, LEFT, RIGHT, CELLS, TOP, LOW, MIDDLE] = [118, 452, 262, 508, 92, 238, 332, 285];
const WAYS = {
  forward: [[CELLS, TOP], [CELLS, PLUS], [LEFT, PLUS], [LEFT, MIDDLE], [RIGHT, MIDDLE], [RIGHT, MINUS], [CELLS, MINUS], [CELLS, LOW]],
  back: [[CELLS, TOP], [CELLS, PLUS], [RIGHT, PLUS], [RIGHT, MIDDLE], [LEFT, MIDDLE], [LEFT, MINUS], [CELLS, MINUS], [CELLS, LOW]],
  brake: (s) => { const y = s[2] ? MINUS : PLUS; return [[LEFT, MIDDLE], [RIGHT, MIDDLE], [RIGHT, y], [LEFT, y], [LEFT, MIDDLE]]; },
  short: (s) => { const x = s[0] && s[2] ? LEFT : RIGHT; return [[CELLS, TOP], [CELLS, PLUS], [x, PLUS], [x, MINUS], [CELLS, MINUS], [CELLS, LOW]]; },
  simple: [[CELLS, TOP], [CELLS, PLUS], [385, PLUS], [385, MINUS], [CELLS, MINUS], [CELLS, LOW]],
};
const PLACES = [[LEFT, 200, -1], [RIGHT, 200, 1], [LEFT, 370, -1], [RIGHT, 370, 1]]; // the middle of each switch, and the side of its name

function draw() {
  seed = 7;
  const floor = 640;
  const battery = [0, 1, 2, 3].map((n) => ink(line([[CELLS - 27, 246 + n * 22], [CELLS + 27, 246 + n * 22]])) + ink(line([[CELLS - 13, 257 + n * 22], [CELLS + 13, 257 + n * 22]]), "thick")).join("");
  const rails = ink(line([[CELLS, TOP], [CELLS, PLUS]])) + ink(line([[CELLS, LOW + 6], [CELLS, MINUS]]));
  const simple = ink(line([[CELLS, PLUS], [385, PLUS], [385, 233]])) + ink(line([[385, 337], [385, MINUS], [CELLS, MINUS]]));
  const legs = [ink(line([[CELLS, PLUS], [RIGHT, PLUS]])), ink(line([[CELLS, MINUS], [RIGHT, MINUS]])),
    ...[LEFT, RIGHT].flatMap((x) => [ink(line([[x, PLUS], [x, 166]])), ink(line([[x, 234], [x, 336]])), ink(line([[x, 404], [x, MINUS]]))]),
    ink(line([[LEFT, MIDDLE], [333, MIDDLE]])), ink(line([[437, MIDDLE], [RIGHT, MIDDLE]]))].join("");
  const switches = PLACES.map(([x, y, side], n) => `<g class="switch" data-n="${n}" role="switch" tabindex="0" aria-checked="false" aria-label="S${n + 1}">
    <rect class="hit" x="${x - 62}" y="${y - 47}" width="124" height="94" rx="14"/>
    <path class="ink lever" d="M${x} ${y + 34}L${x} ${y - 32}" style="transform-origin:${x}px ${y + 34}px"/>
    <path class="ink fill" d="${round(x, y + 34, 5.5, 0.4)}"/><path class="ink fill" d="${round(x, y - 34, 5.5, 0.4)}"/>
    <text x="${x + side * 48}" y="${y + 9}" text-anchor="middle">S${n + 1}</text></g>`).join("");
  const wall = (x, to) => ink(line([[x, floor - 104], [x, floor + 3]])) + Array.from({ length: 7 }, (_, n) => ink(line([[x, floor - 88 + n * 15], [x + to * 17, floor - 103 + n * 15]], 0.7), "thin grey")).join("");
  $(".figure").innerHTML = `
    <g class="sketch">${rails}${battery}<g class="old">${simple}</g></g>
    <g class="sketch new" hidden>${legs}</g>
    <path class="ink hot"/>
    <text x="${CELLS + 40}" y="${MIDDLE + 9}">${BATTERY} V</text><text x="${CELLS - 48}" y="${TOP - 8}">+</text><text x="${CELLS - 46}" y="${LOW + 30}">−</text>
    <g class="charges"></g>
    <g class="new" hidden>${switches}</g>
    <path class="ink fill" d="${round(385, MIDDLE, 51)}"/>
    <g class="rotor">${ink(line([[385, MIDDLE - 36], [385, MIDDLE + 36]]), "thin grey")}${ink(line([[349, MIDDLE], [421, MIDDLE]]), "thin grey")}${ink(line([[385, MIDDLE - 36], [377, MIDDLE - 25]]), "thin grey")}</g>
    <circle cx="385" cy="${MIDDLE}" r="19" fill="var(--paper)"/><text x="385" y="${MIDDLE + 10}" text-anchor="middle" style="font-weight:700;font-size:28px">M</text>
    <text class="amps" x="385" y="${PLUS + 52}" text-anchor="middle"></text>
    ${ink(line([[26, floor], [596, floor]]))}${wall(582, 1)}${wall(40, -1)}
    <g class="robot">
      ${ink(line([[-58, -30], [-58, -66], [52, -66], [58, -30], [-58, -30]], 0.9), "fill")}
      ${ink(line([[-22, -66], [-22, -80], [18, -80], [18, -66]], 0.7), "fill")}
      ${ink(line([[36, -53], [46, -53]], 0.5))}
      ${[-33, 33].map((x) => `<g class="wheel" transform="translate(${x} -20)"><g>${ink(round(0, 0, 20, 0.8), "fill")}${ink("M0-13V13M-13 0H13", "thin")}</g></g>`).join("")}
    </g>`;
  for (const path of document.querySelectorAll(".sketch path")) path.style.setProperty("--long", Math.ceil(path.getTotalLength()));
  document.querySelectorAll(".sketch").forEach((group) => [...group.querySelectorAll("path")].forEach((path, i) => path.style.setProperty("--i", i)));
  for (const one of document.querySelectorAll(".switch")) {
    one.addEventListener("click", () => flip(Number(one.dataset.n)));
    one.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); flip(Number(one.dataset.n)); } });
  }
  set(on);
  bridge($(".book").dataset.bridge === "true");
}

// ---- what happens in it ----

const motor = new Motor();
let on = SWITCHES.forward.map(Boolean);
let place = 505; // of the robot: it stands at the wall
let gone = 0; // how far the charges have come
let step = 0;
let picked = null;
let solved = false;
const found = new Set();
const done = new Set();

function bridge(shown) {
  $(".book").dataset.bridge = shown;
  for (const part of document.querySelectorAll(".new")) part.toggleAttribute("hidden", !shown);
  $(".old").toggleAttribute("hidden", shown);
}

function set(to) {
  on = to.map(Boolean);
  document.querySelectorAll(".switch").forEach((one, n) => {
    one.classList.toggle("on", on[n]);
    one.setAttribute("aria-checked", on[n]);
    $(".lever", one).style.transform = on[n] ? "none" : `rotate(${PLACES[n][2] * 27}deg)`;
  });
  const state = stateOf(on);
  const x = on[0] && on[2] ? LEFT : RIGHT;
  $(".figure").classList.toggle("short", state === "short" && $(".book").dataset.bridge === "true");
  $(".hot").setAttribute("d", `M${CELLS} ${TOP}V${PLUS}H${x}V${MINUS}H${CELLS}V${LOW}`);
}

function flip(n) {
  set(on.map((one, i) => (i === n ? !one : one)));
  if (ORDER[step] === "move") {
    found.add(stateOf(on));
    notes(false);
  } else tell();
}

function tell(text) {
  const state = stateOf(on);
  const say = $(".say");
  say.textContent = text ?? (step < 2 ? "" : words.notes[state]);
  say.classList.toggle("alarm", !text && state === "short" && step > 1);
}

let last = performance.now();
let shown = "";
function frame(now) {
  requestAnimationFrame(frame);
  const seconds = Math.min(0.05, (now - last) / 1000);
  last = now;
  const simple = $(".book").dataset.bridge !== "true";
  const state = simple ? "forward" : stateOf(on);
  const blocked = (place >= 505 && state === "forward") || (place <= 117 && state === "back");
  motor.step(state, seconds, blocked);
  if (blocked) motor.speed = 0;
  place = Math.max(117, Math.min(505, place + motor.speed * 0.55 * seconds));
  if ((place === 505 && motor.speed > 0) || (place === 117 && motor.speed < 0)) motor.speed = 0;

  $(".robot").setAttribute("transform", `translate(${place} 640)`);
  const turned = (motor.angle * 180) / Math.PI;
  for (const wheel of document.querySelectorAll(".wheel > g")) wheel.setAttribute("transform", `rotate(${(place / 20) * 57.3})`);
  $(".rotor").setAttribute("transform", `rotate(${turned % 360} 385 ${MIDDLE})`);

  const amps = state === "short" ? SHORT : motor.current;
  const strong = Math.abs(amps);
  const along = state === "brake" ? Math.sign(amps) : 1; // forward and back have ways of their own
  gone += along * 165 * strong ** 0.6 * seconds;
  const way = simple ? WAYS.simple : typeof WAYS[state] === "function" ? WAYS[state](on) : WAYS[state];
  const charges = $(".charges");
  if (!way || strong < 0.02) charges.replaceChildren();
  else {
    const path = route(way);
    const count = Math.round(path.long / 36);
    while (charges.childElementCount < count) charges.append(Object.assign(document.createElementNS("http://www.w3.org/2000/svg", "circle")));
    while (charges.childElementCount > count) charges.lastChild.remove();
    [...charges.children].forEach((dot, n) => {
      const [x, y] = path.at(n / count + gone / path.long);
      dot.setAttribute("class", "charge");
      dot.setAttribute("r", 5);
      dot.setAttribute("cx", x);
      dot.setAttribute("cy", y);
    });
  }
  const text = `${strong < 0.005 ? "0" : strong.toFixed(strong < 1 ? 2 : 1)} A`;
  if (text !== shown) $(".amps").textContent = shown = text;
  $(".amps").setAttribute("x", simple ? 450 : 385); // beside the wire, while there is one where it stands
}

// ---- the ruled page ----

const paragraph = (text) => `<p>${text}</p>`;
const yes = '<svg class="mark" viewBox="0 0 30 26" aria-hidden="true"><path d="M3 14L11 23L28 2"/></svg>';
const no = '<svg class="mark" viewBox="0 0 30 26" aria-hidden="true"><path d="M5 3L25 23M25 3L5 23"/></svg>';

const PAGES = {
  question: () => `<h1>${words.title}</h1>${paragraph(words.question)}`,
  guess: () => `${paragraph(`<b style="color:var(--gel);font-weight:600">${words.guess}</b>`)}<ul class="choices">${words.options.map((one, n) =>
    `<li><button type="button" data-pick="${n}" aria-pressed="${picked === n}"><b>${words.letters[n]}</b>${one}</button></li>`).join("")}</ul>${
    picked === null ? "" : `<p class="teacher">${picked === 1 ? yes : no}${words.replies[picked]}</p>`}`,
  see: () => `${paragraph(words.see)}${["forward", "back"].map((one) => `<p>${words[one === "forward" ? "seeForward" : "seeBack"]}</p><div class="pair"><button class="try" type="button" data-run="${one}" aria-pressed="${stateOf(on) === one}">${words.states[one]}</button></div>`).join("")}`,
  move: () => `${paragraph(words.move)}<table><thead><tr><th>${words.state}</th><th>S1</th><th>S2</th><th>S3</th><th>S4</th></tr></thead><tbody>${STATES.map((one) => {
    const known = found.has(one);
    return `<tr class="${stateOf(on) === one ? "now" : ""} ${known ? "" : "hidden"}"><th>${words.states[one]}</th>${[0, 1, 2, 3].map((n) => `<td>${known ? (SWITCHES[one][n] ? "✓" : "–") : "?"}</td>`).join("")}</tr>`;
  }).join("")}</tbody></table>${found.size === 5 ? `<p class="teacher">${yes}5 / 5</p>` : `<p>${found.size} / 5 ${words.found}</p>`}`,
  compute: () => `${paragraph(words.compute)}<p>${words.given} V = ${BATTERY} V, R = ${MOTOR_OHMS} Ω<br>${words.wanted} I = <input class="blank" inputmode="decimal" autocomplete="off" aria-label="I" placeholder="?" value="${solved ? STALL : ""}"> A
    <button class="try" type="button" data-check style="margin-left:12px">${words.check}</button></p><p class="teacher" aria-live="polite">${solved ? yes + words.computeRight : ""}</p>`,
  build: () => `${paragraph(words.build)}<div class="slip"><span>${words.prompt}</span><button type="button" data-copy>${words.copy}</button></div>`,
  measure: () => `${paragraph(words.measure)}<table class="cells"><thead><tr>${words.columns.map((one) => `<th style="text-align:center">${one}</th>`).join("")}</tr></thead><tbody><tr>${
    words.columns.map((one, n) => `<td style="text-align:center"><input class="blank" inputmode="decimal" autocomplete="off" aria-label="${one}" placeholder="A" value="${n === 1 && solved ? STALL : ""}"></td>`).join("")}</tr></tbody></table>`,
  viva: () => `${paragraph(words.viva)}<div>${words.questions.map(([ask, answer]) => `<details><summary>${ask}<span>${words.answer}</span></summary>${answer}</details>`).join("")}</div>`,
};

function notes(fresh = true) {
  const name = ORDER[step];
  const page = $(".notes");
  page.classList.remove("write");
  page.innerHTML = PAGES[name]();
  [...page.children].forEach((one, i) => one.style.setProperty("--i", i));
  if (fresh) { void page.offsetWidth; page.classList.add("write"); page.scrollTop = 0; }
  $(".turn").innerHTML = `<button type="button" data-go="-1" ${step ? "" : "hidden"}>${words.before}</button><span></span>${
    step < ORDER.length - 1 ? `<button class="try" type="button" data-go="1">${words.next}: ${words.names[ORDER[step + 1]]}</button>` : `<b style="font-weight:600">${words.done}</b>`}`;
  $(".tabs").innerHTML = ORDER.map((one, n) => `<button type="button" data-step="${n}" class="${done.has(n) && n !== step ? "done" : ""}" ${n === step ? 'aria-current="step"' : ""}>${words.names[one]}</button>`).join("");
  $(".tabs [aria-current]").scrollIntoView?.({ block: "nearest", inline: "center" });
  tell();
}

function open(to) {
  done.add(step);
  step = to;
  const name = ORDER[step];
  bridge(step > 1);
  if (name === "see") set(SWITCHES.back);
  if (name === "move") { found.clear(); found.add(stateOf(on)); }
  if (name === "compute" || name === "measure") set(SWITCHES.forward);
  history.replaceState(null, "", `#${name}`);
  notes();
}

document.addEventListener("click", async ({ target }) => {
  const one = target.closest("button");
  if (!one) return;
  const { pick, run, go, step: to } = one.dataset;
  if (pick) { picked = Number(pick); notes(false); }
  if (run) { set(SWITCHES[run]); notes(false); }
  if (go) open(step + Number(go));
  if (to) open(Number(to));
  if ("check" in one.dataset) check();
  if ("copy" in one.dataset) { await navigator.clipboard?.writeText(words.prompt).catch(() => {}); one.textContent = words.copied; }
  if (one.classList.contains("language")) { tongue = tongue === "bn" ? "en" : "bn"; speak(tongue); dress(); }
});
document.addEventListener("keydown", ({ key, target }) => { if (key === "Enter" && target.closest(".blank") && ORDER[step] === "compute") check(); });

function check() {
  const text = $(".notes .blank").value.trim().replace(",", ".").replace(/[০-৯]/g, (digit) => "০১২৩৪৫৬৭৮৯".indexOf(digit));
  const reply = $(".notes .teacher");
  solved = text !== "" && Math.abs(Number(text) - STALL) < 0.01;
  reply.innerHTML = text === "" ? words.computeEmpty : solved ? yes + words.computeRight : no + words.computeWrong;
}

function dress() {
  words = { ...WORDS[tongue], ...OWN[tongue] };
  document.documentElement.lang = tongue;
  switcher(tongue);
  $(".up").textContent = words.basics;
  $(".count").textContent = `${words.part}, 19 / 26`;
  $(".language").textContent = words.other;
  $(".number").textContent = words.number;
  $(".date").textContent = `${words.date}: ${new Date().toLocaleDateString("en-GB")}`;
  $("#figure-title").textContent = `${words.figure}: ${words.title}`;
  notes(false);
}

addEventListener("hashchange", () => { const to = ORDER.indexOf(location.hash.slice(1)); if (to >= 0 && to !== step) open(to); });
const asked = ORDER.indexOf(location.hash.slice(1));
draw();
dress();
if (asked > 0) open(asked);
else { bridge(false); notes(); }
if (calm()) document.documentElement.classList.add("calm");
requestAnimationFrame(frame);
