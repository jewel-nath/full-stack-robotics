// The first page: where to begin, the lessons that are ready, the steps, the projects that one can build with them, and what each step holds.

import { svg, tint } from "./drawing/draw.js";
import { ROBOT_WHEEL, robot } from "./drawing/robot.js";
import * as list from "./list.js";
import { path } from "./needs.js";
import { visited } from "./player/count.js";
import { together, tongue, translate } from "./player/language.js";
import { next as nextOf, progress } from "./player/memory.js";
import { tell } from "./player/tell.js";
import { COMMON, ENTER } from "./player/words.js";
import { picture } from "./projects.js";

const { PARTS, PROJECTS, STEPS, WAY } = together({ ...list });
const words = together({
  bn: {
    path: "প্রথম তার থেকে নিজের robot পর্যন্ত, ছবি নেড়ে শেখা", other: "English", first: "এখান থেকে শুরু", next: "এরপর এটা", stopped: "এখানে থেমেছিলে: {place}", done: "শেষ করেছো", begun: "{place} পর্যন্ত",
    sofar: "{ready}টা তৈরি lesson-এর {done}টা শেষ করেছো।", all: "যে {ready}টা lesson তৈরি, সব কটা শেষ করেছো!",
    what: {
      "voltage-current-resistance": "একটা LED পুড়ে যায়, আরেকটা বাঁচে। কেন, সেটা ছবি নেড়ে বোঝো। শেষে নিজের meter দিয়ে মিলিয়ে দেখো।",
      multimeter: "একটা মরা robot-এ meter ছুঁইয়ে দোষটা খুঁজে বের করো। আর একটা fuse উড়িয়ে দেখো, এখানে যার দাম লাগে না।",
      "power-and-heat": "নড়ছে না, তবু robot-এর motor গরম। Heat-টা কোথা থেকে আসে দেখো, তারপর নিজের motor-এ মেপে নাও।",
      "h-bridge": "চারটা switch দিয়ে একটা robot-কে সামনে নাও, পেছনে নাও, আর থামাও। শেষে আসল breadboard-এ বানিয়ে মাপো।",
      "dc-motor": "ঢালে উঠলে robot ধীর হয়, অথচ motor বেশি current নেয়। কেন, সেটা চাকা ঘুরিয়ে বোঝো, তারপর নিজের motor-এর রেখা আঁকো।",
      units: "800 mA আর 1.2 A, কোনটা বেশি? Unit কী, সেটা মাপার কাঠি দিয়ে দেখো, তারপর সাধারণ একটা ruler দিয়ে মাপো এক পাতা কাগজ কত পুরু।",
      proportion: "Speed দ্বিগুণ হলে robot থামতে কত জায়গা নেয়? আন্দাজ করো, তারপর দেখো কেন। শেষে একটা মার্বেল গড়িয়ে নিজেই মেপে নাও।",
      "turning-a-formula": "একটা robot-এর হাতে 4 second সময়। কোন speed-এ চলবে? পাল্লা সোজা রেখে formula ঘোরাও, তারপর না খুলেই বলো প্যাকেটে কয়টা coin।",
      "reading-a-graph": "একটা রেখা দেখে বলো robot-টা কী করেছিল। তারপর নিজে robot চালিয়ে রেখা আঁকো, আর শেষে বোতলের পানি কতদূর উঠবে, মাপার আগেই বলে দাও।",
      "angle-sine-cosine": "Motor জানে শুধু angle, কিন্তু robot-কে জানতে হবে হাত কোথায়। দুইটা বাতি জ্বালিয়ে arm-এর দুই ছায়া দেখো, তারপর কাগজ ভাঁজ করে মেপে নাও।",
      "places-and-frames": "“বলটা 2 m সামনে।” কার সামনে? একই বল robot দেখে সামনে, তুমি দেখো বাঁয়ে। Robot ঘুরিয়ে দেখো সংখ্যাগুলো কীভাবে বদলায়, আর শেষে কাগজে একটা ঘর এঁকে ruler দিয়ে মিলিয়ে নাও।",
      matrix: "চারটা সংখ্যা বদলাও, আর একটা F ঘোরে, চওড়া হয়, উল্টে যায়। কোন সংখ্যার কী কাজ দেখো, camera থেকে ঘর পর্যন্ত সব এক matrix-এ আনো, আর শেষে একই সংখ্যা দিয়ে কাগজে একটা F আর browser-এ একটা web page ঘোরাও।",
      "rate-of-change": "গড়ে 1 m/s, কিন্তু দেয়ালে লাগার মুহূর্তে speed কত? একটা বাঁকা দাগ থেকে speed আর acceleration বের করো, শেষে phone-এর video দিয়ে একটা marble-এর acceleration মাপো।",
      "adding-up": "Robot জানে শুধু তার speed, তাহলে কত দূর গেল? ফালি করে জমা করো, দেখো দাঁড়িয়ে থাকা robot কীভাবে নিজের হিসাবে সরে যায়, আর শেষে bus-এ বসে শুধু speed লিখে বলো এক minute-এ কত দূর গেলে।",
      "comes-to-rest": "চা ঠান্ডা হয় আর robot speed পায় একই বাঁকা রেখায়। দেখো কেন, একটা সংখ্যা τ দিয়ে সব আগে থেকে বলে দাও, আর শেষে এক কাপ গরম পানিতে 20 minute পরের temperature আগেই হিসাব করে মেলাও।",
      "waves-and-frequency": "একটা robot কাঁপে, আর রেখাটা এলোমেলো। Wave যোগ করো, আবার খুলে ফেলো, আর frequency দেখে বলো দোষ চাকার না motor-এর। শেষে সুতায় বাঁধা একটা nut কত তালে দুলবে, সেটা আগেই হিসাব করে মেলাও।",
      "series-and-parallel": "Robot-এর একটা আলো নষ্ট হলে অন্যটাও কি নিভবে? আন্দাজ করো, ছবিতে দেখো কেন, তারপর breadboard-এ দুভাবেই বানিয়ে মাপো।",
      "kcl-and-kvl": "Robot-এর 0.3 A হারিয়ে গেছে, আরেকটার 1.5 V। দুটো নিয়ম দিয়ে খুঁজে বের করো, তারপর breadboard-এ মেপে মেলাও।",
      "voltage-divider": "5 V থেকে 3.3 V বানাও দুটো resistor দিয়ে, দেখো কেন সেখান থেকে motor চলে না, তারপর একটা knob ঘুরিয়ে meter-এর সংখ্যা ওঠাও-নামাও।",
      ground: "তার ঠিকই লাগানো, তবু motor নড়ে না। কেন, সেটা দেখো উঁচু-নিচু ছবিতে, তারপর জানো motor চালু হলেই sensor কেন ভুল বলে।",
      capacitor: "Battery কেটে দিলেও LED জ্বলতে থাকে। Capacitor-কে একটা tank হিসেবে দেখো, কত দ্রুত ভরে আর খালি হয় হিসাব করো, brain-কে জাগিয়ে রাখো, আর শেষে ঘড়ি আর meter দিয়ে নিজেরটার µF মাপো।",
      "force-and-vectors": "দুই robot 10 করে টানে, তবু একসাথে 20 হয় না। কেন, সেটা তীর দিয়ে দেখো, তারপর ঢাল আর দড়ির হিসাব করো, শেষে তিনটা rubber band-এ মিলিয়ে নাও।",
      torque: "হাত বাড়ালেই robot-এর motor হাঁপায় কেন? হিসাবটা চোখে দেখো, তারপর নিজের robot-এর motor বেছে নাও।",
      "free-body-diagram": "Motor চাকা ঘোরায়, কিন্তু robot-কে সামনে ঠেলে মেঝে। Robot-টাকে ছবি থেকে কেটে আলাদা করে প্রতিটা ঠেলা আর টান বের করো, শেষে একটা kitchen scale-এ মেপে নাও।",
      "centre-of-mass": "একই robot, একই weight, তবু একটা ঢালে পড়ে যায়, অন্যটা দাঁড়িয়ে থাকে। Battery ওপরে-নিচে সরিয়ে দেখো কখন robot উল্টে যায়, শেষে cardboard কেটে centre of mass নিজে খুঁজে বের করো।",
      friction: "Motor শক্তিশালী, চাকা বনবন করে ঘোরে, তবু robot নড়ে না। চাকা কখন পিছলায় আর gripper-কে কত জোরে চাপতে হয়, সেটা হিসাব করো, শেষে একটা তক্তা আর ruler দিয়ে নিজেই µ মাপো।",
      motion: "একই speed, একই brake, তবু ভারী robot দ্বিগুণ দূর গড়ায়। Force আসলে কী করে, সেটা ঠেলে দেখো, F = m·a দিয়ে থামার পথ আর motor-এর জোর হিসাব করো, শেষে কয়েকটা coin দিয়ে একটা খেলনা গাড়ি টেনে নিজেই মিলিয়ে নাও।",
      "moment-of-inertia": "একই weight, শুধু দ্বিগুণ দূরে, আর ঘোরানো 4 গুণ কঠিন। কেন, সেটা কাঠি ঘুরিয়ে দেখো, জানো robot-এর হাত ঘোরার আগে গোটায় কেন, শেষে একটা কাঠি আর দুটো battery সুতায় ঝুলিয়ে নিজেই মাপো।",
      "energy-and-power": "খাড়া পথে উঠলে, না লম্বা পথে, battery-র বেশি energy যায় কোনটায়? ঢাল বদলে দেখো, হিসাব করো motor-এর কত watt লাগে আর পথে কতটা heat হয়ে হারায়, শেষে সিঁড়ি বেয়ে উঠে নিজের watt মাপো।",
      "heat-and-heat-sink": "Motor-এর heat কোন পথে বের হয়, আর কোথায় আটকায়? দেখো heat বয় current-এর মতো, হিসাব করো ভেতরটা কত গরম আর কতক্ষণে, আর শেষে দুই টুকরো বরফ দিয়ে মাপো ধাতু কত watt নিয়ে যায়।",
      "springs-and-vibration": "Robot-এর হাত থামে, তবু কাঁপে। Spring আর mass থেকে তার নিজের তাল বের করো, resonance খোঁজো, camera-কে নরম পায়ে বসাও, আর শেষে একটা ruler কতটা নামে দেখেই বলে দাও সে কত দ্রুত কাঁপবে।",
      "stress-and-strain": "দুটো ফিতা, একটা লম্বা, একটা ছোট: কোনটা আগে ছেঁড়ে? প্রতি mm² কত টান বহন করে দেখো, কোন সীমা পার হলে জিনিস আর ফেরে না খোঁজো, আর শেষে plastic-এর ব্যাগের এক ফালি টেনে নিজে সেই সীমা মাপো।",
      bending: "একই ruler শুইয়ে ধরলে বাঁকে, কাত করে ধরলে প্রায় নড়েই না। ভেতরে কোথায় টান আর কোথায় চাপ দেখো, একটা হাত কতটা নামবে হিসাব করো, আর শেষে এক পাতা কাগজে দশটা coin ধরে রাখো।",
      "torsion-shear-buckling": "Bolt কাটে, shaft মোচড়ায়, আর সরু খুঁটি এক মুহূর্তে বেঁকে যায়। দেখো কেন, কত ওজনে সেটা হবে আগেই বলো, আর শেষে একটা spaghetti-কে scale-এর ওপর চেপে নিজে মাপো।",
    },
    goal: ["Idea থেকে শেষ robot পর্যন্ত,", "পুরোটা নিজে বুঝে"], method: "প্রতিটা বিষয় ছবি নেড়ে দেখবে, নিজে হিসাব করবে, তারপর হাতে বানিয়ে মাপবে। Math-এ দুর্বল হলেও চলবে: ছবি আগে, formula পরে।",
    ready: "{n}টা lesson তৈরি", shelf: "প্রথমটা থেকে শুরু করো, বা যেটা জানতে চাও সেটা নাও। কোনো lesson-এ অঙ্ক লাগলে Math-এর lesson-গুলো আছে।",
    whole: "ষোলো ধাপে পুরো robot", way: "প্রতিটা ধাপে আগে শিখবে, তারপর নিজে কিছু একটা বানাবে। মোট {n}টা lesson, {ready}টা তৈরি।",
    learn: "শিখবে", build: "বানাবে",
    projects: "এগুলো নিজে বানাতে পারবে", links: "আগে নিজে চলা, তারপর হাত, তারপর দুটো এক robot-এ, তারপর ওড়া আর হাঁটা। Design-গুলো open source হলে link এখানেই বসবে।", after: "ধাপ {n}-এর পরে",
    inside: "কোন ধাপে কী শিখবে", order: "ধাপ 1, 2 আর 3 পাশাপাশি চলে, বাকিগুলো একটার পর একটা। হলুদ নামগুলো এখনই খোলা যায়।", topics: "সব বিষয়",
    count: "{n}টা lesson", some: "{n}টা lesson, {ready}টা তৈরি",
  },
  en: {
    path: "From the first wire to a robot of your own, in pictures that you can move", other: "বাংলা", first: "First lesson", next: "This one next", stopped: "You stopped here: {place}", done: "You have finished it", begun: "up to {place}",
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
      "angle-sine-cosine": "A motor knows only its angle, but a robot has to know where its hand is. Light two lamps and see the two shadows of an arm, then fold paper and measure.",
      "places-and-frames": "“The ball is 2 m ahead.” Ahead of whom? The same ball is in front for the robot and to the left for you. Turn the robot and see how the numbers change, and in the end draw a room on paper and check your sum with a ruler.",
      matrix: "Change four numbers, and an F turns, gets wide or flips over. See which number does what, put the whole way from a camera to the room into one matrix, and in the end turn an F on paper and a web page in your browser with the same numbers.",
      "rate-of-change": "1 m/s on average, but how fast was the robot when it hit the wall? Find speed and acceleration in a bent line, and in the end measure the acceleration of a marble with your phone.",
      "adding-up": "A robot knows only its speed. How far did it get? Add it up strip by strip, see how a robot that stands still moves away in its own count, and in the end sit in a bus, write down the speed, and say how far you got in a minute.",
      "comes-to-rest": "Tea cools and a robot gets up to speed along the same bent line. See why, foretell it all with one number, τ, and in the end say how warm a cup of water will be in 20 minutes, then wait and compare.",
      "waves-and-frequency": "A robot shakes, and the line is a mess. Add waves, take them apart again, and tell by the frequency whether it is the wheel or the motor. In the end foretell the beat of a nut on a string, and check it with a clock.",
      "series-and-parallel": "When one light of a robot breaks, does the other go out too? Guess, see why, then build it both ways on a breadboard and measure.",
      "kcl-and-kvl": "One robot misses 0.3 A, another one 1.5 V. Find both with two laws, then check the laws on a breadboard with your meter.",
      "voltage-divider": "Make 3.3 V out of 5 V with two resistors, see why no motor runs from there, then turn a knob and move the number on your meter.",
      ground: "The wire is in, and yet the motor does not move. See why in a picture of heights, then find out why a sensor is wrong whenever the motors start.",
      capacitor: "An LED goes on shining when its battery is cut off. See the capacitor as a tank, work out how fast it fills and empties, keep a brain awake with it, and in the end measure the µF of your own with a clock and a meter.",
      "force-and-vectors": "Two robots pull with 10 each, and yet it is not 20. See why with arrows, work out slopes and ropes, and in the end try it with three rubber bands.",
      torque: "Why does a robot's motor strain as soon as the arm stretches? See the sum before your eyes, then choose the motor for a robot of your own.",
      "free-body-diagram": "The motor turns the wheels, but it is the floor that pushes a robot forwards. Cut the robot free, find every push and pull on it, and in the end measure one with a kitchen scale.",
      "centre-of-mass": "Two robots with the same weight, and yet one falls over on a slope where the other still stands. Move the battery up and down to see when a robot falls, and in the end find a centre of mass yourself with a piece of cardboard.",
      friction: "A strong motor, wheels that spin fast, and yet the robot stays where it is. Work out when a wheel slips and how hard a gripper must squeeze, and in the end measure µ yourself with a board and a ruler.",
      motion: "The same speed and the same brake, and yet the heavy robot rolls twice as far. Push things to see what a force really does, work out stopping ways and the push of a motor with F = m·a, and in the end check it with a toy car pulled by a few coins.",
      "moment-of-inertia": "The same weights, only twice as far out, and they are 4 times as hard to turn. Spin sticks to see why, find out why a robot folds its arm before it swings, and in the end measure it with a skewer and two batteries on threads.",
      "energy-and-power": "The steep way up or the long one: which takes more from the battery? Change the ramp and see, work out how many watts a motor needs and how much is lost as heat, and in the end walk up some stairs and measure your own watts.",
      "heat-and-heat-sink": "Which way does the heat of a motor leave, and where is it held up? See that heat flows like a current, work out how hot the inside gets and how soon, and in the end measure with two pieces of ice how many watts metal carries.",
      "springs-and-vibration": "A robot's arm stops and still trembles. Find the beat of its own from its stiffness and mass, look for resonance, put a camera on soft feet, and in the end say how fast a ruler will shake only from how far it sinks.",
      "stress-and-strain": "Two strips, one long and one short: which tears first? See how much each square millimetre carries, find the limit after which a thing does not come back, and in the end pull a strip of a plastic bag and measure that limit yourself.",
      bending: "The same ruler bends when it lies flat and hardly moves on its edge. See where it is pulled and where it is pressed inside, work out how far an arm sinks, and in the end carry ten coins on one sheet of paper.",
      "torsion-shear-buckling": "A bolt is cut, a shaft twists, and a thin post folds in a moment. See why, say beforehand at which weight it happens, and in the end press a piece of spaghetti on a kitchen scale and measure it yourself.",
    },
    goal: ["From an idea to the finished robot,", "and you understand all of it"], method: "You see each topic in a picture that you can move, work it out yourself, then build it and measure. Weak at mathematics? No matter: pictures first, formulas later.",
    ready: "{n} lessons are ready", shelf: "Begin with the first one, or take what you want to know. Mathematics is there for when a lesson needs it.",
    whole: "A whole robot in sixteen steps", way: "In each step you first learn, and then build something yourself. {n} lessons in all, {ready} of them ready.",
    learn: "You learn", build: "You build",
    projects: "You can build these yourself", links: "First driving itself, then an arm, then both in one robot, then flying and walking. The links come here when the designs are open source.", after: "After step {n}",
    inside: "What you learn in each step", order: "Steps 1, 2 and 3 go side by side, the others one after the other. The yellow names can be opened now.", topics: "All topics",
    count: "{n} lessons", some: "{n} lessons, {ready} ready",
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
Object.assign($(".go"), { textContent: begun(next) ? ENTER.again : ENTER.first, href: link(next) });
if (done) $(".sofar").textContent = fill(done < ready.length ? words.sofar : words.all, { done, ready: ready.length });
$(".goal h2").innerHTML = words.goal.map((half) => `<span>${half}</span>`).join(" ");
$(".goal p").textContent = words.method;
$(".places").innerHTML = WAY.map(({ [tongue]: [name, question] }) => `<li><b>${name}</b> <span>${question}</span></li>`).join("");

// The way is a wire: its colour rises from the first step to the last, as a voltage does.
const colour = (n) => tint((n - 1) / STEPS.length);
const stop = (n) => `<span class="stop" style="--own: ${colour(n)}">${n}</span>`;
// The lessons that are ready, each with a picture of itself: tools/cards.js takes it.
const state = (one) => (progress(one.folder).done ? `<span class="done">${words.done}</span>` : begun(one) ? `<span class="begun">${fill(words.begun, { place: place(begun(one)) })}</span>` : "");
$(".ready h2").textContent = fill(words.ready, { n: ready.length });
$(".ready .under").textContent = words.shelf;
$(".shelf").innerHTML = STEPS.map((step) => [step, all(step).filter((one) => one.folder)]).filter(([, some]) => some.length).map(([{ n, short }, some]) => `<h3>${stop(n)}${short[tongue]}</h3>
  <ul>${some.map((one) => `<li><a href="${link(one)}"><img src="${one.folder}/card.webp" width="640" height="448" alt="" loading="lazy"><span><b>${one[tongue]}</b> ${state(one)}<span class="about">${words.what[one.folder]}</span></span></a></li>`).join("")}</ul>`).join("");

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
  return `<li><a href="${link(one)}">${one[tongue]}</a> ${state(one)}</li>`;
};
$(".inside h2").textContent = words.inside;
$(".inside .under").textContent = words.order;
$(".index").innerHTML = STEPS.map((step) => `<details id="step-${step.n}">
  <summary><h3>${stop(step.n)}${step[tongue].name}</h3><span class="count">${count(all(step))}</span></summary>
  <div class="holds"><div>${step.groups.map((group) => `${group[tongue] && `<h4>${group[tongue]}</h4>`}<ol start="${group.lessons[0].n}">${group.lessons.map(lesson).join("")}</ol>`).join("")}</div>
  ${step.topics.length ? `<div><h4>${words.topics}</h4><dl>${step.topics.map(({ [tongue]: [name, about] }) => `<div><dt>${name}</dt> <dd>${about}</dd></div>`).join("")}</dl></div>` : ""}</div></details>`).join("");

const HOME = "https://github.com/jewel-nath/full-stack-robotics";
$("footer").innerHTML = `<a href="${HOME}">GitHub</a>`;
const { button, box } = tell(COMMON[tongue].tell, () => "First page");
$("footer").prepend(button, box);
/** Opens the step that the address names, and goes there: at the start too, for the parts were not there when the page was opened. */
function unfold() {
  const one = /^#step-\d+$/.test(location.hash) && $(location.hash);
  if (!one) return;
  one.open = true;
  one.scrollIntoView();
}
addEventListener("hashchange", unfold);
document.addEventListener("click", ({ target }) => target.closest?.(`a[href="${location.hash || "#"}"]`) && unfold()); // the address stays the same then
unfold();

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
