// The first page: where to begin, the steps, the projects that one can build with them, and what each step holds.

import { svg, tint } from "./drawing/draw.js";
import { ROBOT_WHEEL, robot } from "./drawing/robot.js";
import * as list from "./list.js";
import { path } from "./needs.js";
import { visited } from "./player/count.js";
import { together, tongue, translate } from "./player/language.js";
import { next as nextOf, progress } from "./player/memory.js";
import { COMMON } from "./player/words.js";
import { picture } from "./projects.js";

const { PARTS, PROJECTS, STEPS, WAY } = together({ ...list });
const words = together({
  bn: {
    path: "প্রথম তার থেকে নিজের robot পর্যন্ত, ছবি নেড়ে শেখা", other: "English", first: "এখান থেকে শুরু", next: "এরপর এটা", stopped: "এখানে থেমেছিলে: {place}", open: "শুরু করো", goOn: "চালিয়ে যাও", done: "শেষ করেছো", begun: "{place} পর্যন্ত",
    sofar: "{ready}টা তৈরি lesson-এর {done}টা শেষ করেছো।", all: "যে {ready}টা lesson তৈরি, সব কটা শেষ করেছো!",
    what: {
      "voltage-current-resistance": "একটা LED পুড়ে যায়, আরেকটা বাঁচে। কেন, সেটা ছবি নেড়ে বোঝো। শেষে নিজের meter দিয়ে মিলিয়ে দেখো।",
      multimeter: "একটা মরা robot-এ meter ছুঁইয়ে দোষটা খুঁজে বের করো। আর একটা fuse উড়িয়ে দেখো, এখানে যার দাম লাগে না।",
      "power-and-heat": "নড়ছে না, তবু robot-এর motor গরম। তাপটা কোথা থেকে আসে দেখো, তারপর নিজের motor-এ মেপে নাও।",
      "h-bridge": "চারটা switch দিয়ে একটা robot-কে সামনে নাও, পেছনে নাও, আর থামাও। শেষে আসল breadboard-এ বানিয়ে মাপো।",
      "dc-motor": "ঢালে উঠলে robot ধীর হয়, অথচ motor বেশি current নেয়। কেন, সেটা চাকা ঘুরিয়ে বোঝো, তারপর নিজের motor-এর রেখা আঁকো।",
      units: "800 mA আর 1.2 A, কোনটা বেশি? একক কী, সেটা মাপার কাঠি দিয়ে দেখো, তারপর সাধারণ একটা ruler দিয়ে মাপো এক পাতা কাগজ কত পুরু।",
      proportion: "Speed দ্বিগুণ হলে robot থামতে কত জায়গা নেয়? আন্দাজ করো, তারপর দেখো কেন। শেষে একটা মার্বেল গড়িয়ে নিজেই মেপে নাও।",
      "turning-a-formula": "একটা robot-এর হাতে 4 second সময়। কোন speed-এ চলবে? পাল্লা সোজা রেখে সূত্র ঘোরাও, তারপর না খুলেই বলো প্যাকেটে কয়টা coin।",
      "reading-a-graph": "একটা রেখা দেখে বলো robot-টা কী করেছিল। তারপর নিজে robot চালিয়ে রেখা আঁকো, আর শেষে বোতলের পানি কতদূর উঠবে, মাপার আগেই বলে দাও।",
      "series-and-parallel": "Robot-এর একটা আলো নষ্ট হলে অন্যটাও কি নিভবে? আন্দাজ করো, ছবিতে দেখো কেন, তারপর breadboard-এ দুভাবেই বানিয়ে মাপো।",
      "kcl-and-kvl": "Robot-এর 0.3 A হারিয়ে গেছে, আরেকটার 1.5 V। দুটো নিয়ম দিয়ে খুঁজে বের করো, তারপর breadboard-এ মেপে মেলাও।",
      "voltage-divider": "5 V থেকে 3.3 V বানাও দুটো resistor দিয়ে, দেখো কেন সেখান থেকে motor চলে না, তারপর একটা knob ঘুরিয়ে meter-এর সংখ্যা ওঠাও-নামাও।",
      torque: "হাত বাড়ালেই robot-এর motor হাঁপায় কেন? হিসাবটা চোখে দেখো, তারপর নিজের robot-এর motor বেছে নাও।",
    },
    goal: ["Idea থেকে শেষ robot পর্যন্ত,", "পুরোটা নিজে বুঝে"], method: "প্রতিটা বিষয় ছবি নেড়ে দেখবে, নিজে হিসাব করবে, তারপর হাতে বানিয়ে মাপবে। গণিতে দুর্বল হলেও চলবে: ছবি আগে, সূত্র পরে।",
    whole: "ষোলো ধাপে পুরো robot", way: "প্রতিটা ধাপে আগে শিখবে, তারপর নিজে কিছু একটা বানাবে। মোট {n}টা lesson, {ready}টা তৈরি।",
    learn: "শিখবে", build: "বানাবে",
    projects: "এগুলো নিজে বানাতে পারবে", links: "আগে নিজে চলা, তারপর হাত, তারপর দুটো এক robot-এ, তারপর ওড়া আর হাঁটা। নকশাগুলো open source হলে link এখানেই বসবে।", after: "ধাপ {n}-এর পরে",
    inside: "কোন ধাপে কী শিখবে", order: "ধাপ 1, 2 আর 3 পাশাপাশি চলে, বাকিগুলো একটার পর একটা। হলুদ নামগুলো এখনই খোলা যায়।", topics: "সব বিষয়",
    count: "{n}টা lesson", some: "{n}টা lesson, {ready}টা তৈরি",
    everybody: "এই course সবার", free: "এটা open source: যে কেউ পড়তে পারে, বদলাতে পারে, নতুন lesson যোগ করতে পারে।",
    tell: "কোথাও বুঝতে না পারলে বা ভুল পেলে জানাও। প্রতিটা screen-এর নিজের link আছে, সেটা copy করে সাথে দাও।",
    stays: "কোনো login নেই, আর তুমি কতদূর গেছো, সেটা শুধু এই browser মনে রাখে। কোন screen কতবার খোলা হলো, সেটা আমরা গুনি, কে খুলেছে সেটা না।", counter: "কীভাবে গোনা হয়", report: "GitHub-এ জানাও", source: "সব code আর পুরো course",
  },
  en: {
    path: "From the first wire to a robot of your own, in pictures that you can move", other: "বাংলা", first: "Start here", next: "This one next", stopped: "You stopped here: {place}", open: "Begin", goOn: "Go on", done: "You have finished it", begun: "up to {place}",
    sofar: "You have finished {done} of the {ready} lessons that are ready.", all: "You have finished all {ready} lessons that are ready!",
    what: {
      "voltage-current-resistance": "One LED burns out, another one lives. Find out why by moving the picture. Then check it with a meter of your own.",
      multimeter: "Find the fault in a dead robot with a meter. And blow a fuse, here where it costs nothing.",
      "power-and-heat": "A robot's motor stands still and yet gets hot. See where the heat comes from, then measure it on a motor of your own.",
      "h-bridge": "Drive a robot forward and back and stop it with four switches. Then build it on a real breadboard and measure.",
      "dc-motor": "Up a slope a robot slows down, and yet its motor takes more current. Turn a wheel to see why, then draw the line of your own motor.",
      units: "800 mA or 1.2 A: which is more? See with sticks what a unit is, then measure with an ordinary ruler how thick a sheet of paper is.",
      proportion: "Twice the speed: how much room does a robot need to stop? Guess, then see why. In the end you roll a marble and measure it yourself.",
      "turning-a-formula": "A robot has 4 seconds to get there. How fast must it drive? Turn a formula round on a balance that stays level, then say how many coins are in a closed packet.",
      "reading-a-graph": "Look at a line and say what the robot did. Then drive a robot yourself to draw one, and in the end say how high the water in a bottle will get before you measure it.",
      "series-and-parallel": "When one light of a robot breaks, does the other go out too? Guess, see why, then build it both ways on a breadboard and measure.",
      "kcl-and-kvl": "One robot misses 0.3 A, another one 1.5 V. Find both with two laws, then check the laws on a breadboard with your meter.",
      "voltage-divider": "Make 3.3 V out of 5 V with two resistors, see why no motor runs from there, then turn a knob and move the number on your meter.",
      torque: "Why does a robot's motor strain as soon as the arm stretches? See the sum before your eyes, then choose the motor for a robot of your own.",
    },
    goal: ["From an idea to the finished robot,", "and you understand all of it"], method: "You see each topic in a picture that you can move, work it out yourself, then build it and measure. Weak at mathematics? No matter: pictures first, formulas later.",
    whole: "A whole robot in sixteen steps", way: "In each step you first learn, and then build something yourself. {n} lessons in all, {ready} of them ready.",
    learn: "You learn", build: "You build",
    projects: "You can build these yourself", links: "First driving itself, then an arm, then both in one robot, then flying and walking. The links come here when the designs are open source.", after: "After step {n}",
    inside: "What you learn in each step", order: "Steps 1, 2 and 3 go side by side, the others one after the other. The yellow names can be opened now.", topics: "All topics",
    count: "{n} lessons", some: "{n} lessons, {ready} ready",
    everybody: "This course is everybody's", free: "It is open source: anybody can read it, change it and add lessons to it.",
    tell: "Is something hard to understand, or wrong? Tell us. Each screen has a link of its own: copy it and send it along.",
    stays: "There is no login, and only this browser remembers how far you have come. We count how often a screen is opened, and not by whom.", counter: "How it is counted", report: "Tell us on GitHub", source: "All of the code and the course",
  },
}[tongue]);

const $ = (one) => document.querySelector(one);
const fill = (words, values) => words.replace(/\{(\w+)\}/g, (_, name) => values[name]);
const all = (step) => step.groups.flatMap((group) => group.lessons);
const begun = (one) => (progress(one.folder).done ? null : progress(one.folder).at); // the screen where somebody stopped
const link = (one) => `${one.folder}/?${tongue}${begun(one) ? `#${begun(one)}` : ""}`;
const place = (key) => `${COMMON[tongue].parts[key.split("-")[0]]} ${Number(key.split("-")[1]) + 1}`; // "learn-4" is Learn 5
const lessons = STEPS.flatMap(all);
const ready = lessons.filter((one) => one.folder);
const MATHEMATICS = 3; // this step is learned beside the others, whenever one of them needs it. So nobody is sent there from here
const way = path(list.STEPS).filter((one) => one.folder && one.step !== MATHEMATICS);
const { folder } = nextOf(ready, way);
const next = ready.find((one) => one.folder === folder);
const done = ready.filter((one) => progress(one.folder).done).length;

$(".path").textContent = words.path;
translate($(".other"), words.other);
$(".now").textContent = begun(next) ? fill(words.stopped, { place: place(begun(next)) }) : next === ready[0] ? words.first : words.next;
$(".lead h3").textContent = next[tongue];
$(".what").textContent = words.what[next.folder];
Object.assign($(".go"), { textContent: begun(next) ? words.goOn : words.open, href: link(next) });
if (done) $(".sofar").textContent = fill(done < ready.length ? words.sofar : words.all, { done, ready: ready.length });
$(".goal h2").innerHTML = words.goal.map((half) => `<span>${half}</span>`).join(" ");
$(".goal p").textContent = words.method;
$(".places").innerHTML = WAY.map(({ [tongue]: [name, question] }) => `<li><b>${name}</b> <span>${question}</span></li>`).join("");

// The way is a wire: its colour rises from the first step to the last, as a voltage does.
const colour = (n) => tint((n - 1) / STEPS.length);
const stop = (n) => `<span class="stop" style="--own: ${colour(n)}">${n}</span>`;
$(".twelve h2").textContent = words.whole;
$(".twelve .under").textContent = fill(words.way, { n: lessons.length, ready: ready.length });
const stage = ({ n, [tongue]: { name, learn, build } }) => `<li style="--from: ${colour(n)}; --to: ${colour(n + 1)}">
  <a href="#step-${n}">${stop(n)}<b>${name}</b></a><p><b>${words.learn}</b> ${learn}</p><p><b>${words.build}</b> ${build}</p></li>`;
$(".way").innerHTML = PARTS.map(({ [tongue]: name, steps }) => `<h3 style="--from: ${colour(steps[0])}">${name}</h3><ol>${steps.map((n) => stage(STEPS[n - 1])).join("")}</ol>`).join("");

$(".projects h2").textContent = words.projects;
$(".projects .under").textContent = words.links;
$(".family").append(...PROJECTS.map(({ name, after, [tongue]: what }) => {
  const one = document.createElement("li");
  one.innerHTML = `<div class="stand"></div><h3>${name}</h3><p class="after"><a href="#step-${after}">${fill(words.after, { n: after })}</a></p><p>${what}</p>`;
  one.firstChild.append(picture(name));
  return one;
}));

const count = (some) => {
  const open = some.filter((one) => one.folder).length;
  return fill(open ? words.some : words.count, { n: some.length, ready: open }).replace(/^1 lessons/, "1 lesson");
};
const lesson = (one) => {
  if (!one.folder) return `<li>${one[tongue]}</li>`;
  const mark = progress(one.folder).done ? `<span class="done">${words.done}</span>` : begun(one) ? `<span class="begun">${fill(words.begun, { place: place(begun(one)) })}</span>` : "";
  return `<li><a href="${link(one)}">${one[tongue]}</a> ${mark}</li>`;
};
$(".inside h2").textContent = words.inside;
$(".inside .under").textContent = words.order;
$(".index").innerHTML = STEPS.map((step) => `<section id="step-${step.n}">
  <h3>${stop(step.n)}${step[tongue].name}</h3>
  <div><p class="count">${count(all(step))}</p>${step.groups.map((group) => `${group[tongue] && `<h4>${group[tongue]}</h4>`}<ol start="${group.lessons[0].n}">${group.lessons.map(lesson).join("")}</ol>`).join("")}</div>
  ${step.topics.length ? `<div><h4>${words.topics}</h4><dl>${step.topics.map(({ [tongue]: [name, about] }) => `<div><dt>${name}</dt> <dd>${about}</dd></div>`).join("")}</dl></div>` : ""}</section>`).join("");

const HOME = "https://github.com/jewel-nath/full-stack-robotics";
$(".everybody").innerHTML = `<h2>${words.everybody}</h2><p>${words.free}</p><p>${words.tell}</p><p>${words.stays} <a href="https://www.goatcounter.com/help/privacy">${words.counter}</a></p>
  <p class="links"><a href="${HOME}/issues/new?template=stuck.yml">${words.report}</a> <a href="${HOME}">${words.source}</a></p>`;
if (location.hash) $(location.hash)?.scrollIntoView(); // the parts were not there when the page was opened

// The robot drives once along the way of a project, from the idea to the finished robot, and stays there.
const TRIP = 7; // s
const long = matchMedia("(min-width: 941px)").matches ? 1800 : 760; // units: on a narrow page the robot is larger
const [from, to] = [92, long - 100];
const places = [...$(".places").children];
const car = robot();
const rider = svg("g", {}, car.node);
$(".road").append(svg("svg", { viewBox: `0 0 ${long} 124` }, svg("path", { class: "floor", d: "M-3000 122H5000" }), rider));
visited(tongue, "First page");
let start;
const beat = (now) => {
  start ??= now + 600;
  const part = Math.max(0, Math.min(1, (now - start) / 1000 / TRIP));
  const at = from + (to - from) * part * part * (3 - 2 * part); // it sets off and stops gently
  car.turn(at / ROBOT_WHEEL);
  rider.setAttribute("transform", `translate(${at.toFixed(1)} 122)`);
  places.forEach((one, n) => one.classList.toggle("reached", at + 92 >= (n * long) / places.length));
  if (part < 1) requestAnimationFrame(beat);
};
requestAnimationFrame(beat);
