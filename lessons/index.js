// The way through the lessons: the two basics side by side, as in the plan. A lesson that is finished can be opened.

import { svg } from "./drawing/draw.js";
import { ROBOT_WHEEL, robot } from "./drawing/robot.js";
import { COURSES } from "./list.js";
import { tongue, translate } from "./player/language.js";

const words = {
  bn: {
    title: "Robotics শেখা", other: "English", first: "এখান থেকে শুরু", next: "এরপর এটা", open: "শুরু করো", done: "শেষ করেছো",
    what: {
      "voltage-current-resistance": "একটা LED পুড়ে যায়, আরেকটা বাঁচে। কেন, সেটা ছবি নেড়ে বোঝো। শেষে নিজের meter দিয়ে মিলিয়ে দেখো।",
      "power-and-heat": "নড়ছে না, তবু robot-এর motor গরম। তাপটা কোথা থেকে আসে দেখো, তারপর নিজের motor-এ মেপে নাও।",
      "h-bridge": "চারটা switch দিয়ে একটা robot-কে সামনে নাও, পেছনে নাও, আর থামাও। শেষে আসল breadboard-এ বানিয়ে মাপো।",
      "dc-motor": "ঢালে উঠলে robot ধীর হয়, অথচ motor বেশি current নেয়। কেন, সেটা চাকা ঘুরিয়ে বোঝো, তারপর নিজের motor-এর রেখা আঁকো।",
      torque: "হাত বাড়ালেই robot-এর motor হাঁপায় কেন? হিসাবটা চোখে দেখো, তারপর নিজের robot-এর motor বেছে নাও।",
    },
    count: "{n}টা lesson, {ready}টা তৈরি",
  },
  en: {
    title: "Learn robotics", other: "বাংলা", first: "Start here", next: "This one next", open: "Begin", done: "You have finished it",
    what: {
      "voltage-current-resistance": "One LED burns out, another one lives. Find out why by moving the picture. Then check it with a meter of your own.",
      "power-and-heat": "A robot's motor stands still and yet gets hot. See where the heat comes from, then measure it on a motor of your own.",
      "h-bridge": "Drive a robot forward and back and stop it with four switches. Then build it on a real breadboard and measure.",
      "dc-motor": "Up a slope a robot slows down, and yet its motor takes more current. Turn a wheel to see why, then draw the line of your own motor.",
      torque: "Why does a robot's motor strain as soon as the arm stretches? See the sum before your eyes, then choose the motor for a robot of your own.",
    },
    count: "{n} lessons, {ready} ready",
  },
}[tongue];

const $ = (one) => document.querySelector(one);
const all = (course) => course.groups.flatMap((group) => group.lessons);
const link = (folder) => `${folder}/index.html?${tongue}`;
const finished = (one) => localStorage.getItem(`done:${one.folder}`);
const ready = Object.values(COURSES).flatMap(all).filter((one) => one.folder);
const next = ready.find((one) => !finished(one)) ?? ready[0]; // the first that has not been finished yet

document.title = words.title;
$("h1").textContent = words.title;
translate($(".other"), words.other);
$(".now").textContent = next === ready[0] ? words.first : words.next;
$("h2").textContent = next[tongue];
$(".what").textContent = words.what[next.folder];
Object.assign($(".go"), { textContent: words.open, href: link(next.folder) });
$(".courses").innerHTML = Object.values(COURSES).map((course) => {
  const lessons = all(course);
  return `<section class="course"><h2>${course.name[tongue]}</h2><p class="count">${words.count.replace("{n}", lessons.length).replace("{ready}", lessons.filter((one) => one.folder).length)}</p>${course.groups.map((group) =>
    `<h3>${group[tongue]}</h3><ol start="${group.lessons[0].n}">${group.lessons.map((one) => {
      const mark = one.folder && finished(one) ? ` <span class="done">${words.done}</span>` : "";
      return `<li>${one.folder ? `<a href="${link(one.folder)}">${one[tongue]}</a>${mark}` : one[tongue]}</li>`;
    }).join("")}</ol>`).join("")}</section>`;
}).join("");

// The robot drives along the top, back and forth.
const one = robot();
const rider = svg("g", {}, one.node);
$(".road").append(svg("svg", { viewBox: "0 0 760 190" }, svg("path", { class: "floor", d: "M-2000 172H3000" }), rider));
let [place, way, last] = [170, 1, performance.now()];
const beat = (now) => {
  requestAnimationFrame(beat);
  place += way * 95 * Math.min(0.1, (now - last) / 1000);
  last = now;
  if (place > 610) way = -1;
  if (place < 150) way = 1;
  one.turn(place / ROBOT_WHEEL);
  rider.setAttribute("transform", `translate(${place} 172)`);
};
requestAnimationFrame(beat);
