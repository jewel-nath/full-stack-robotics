// The way through the lessons: the two basics side by side, as in the plan. A lesson that is finished can be opened.

import { svg } from "./drawing/draw.js";
import { ROBOT_WHEEL, robot } from "./drawing/robot.js";
import { COURSES } from "./list.js";
import { tongue, translate } from "./player/language.js";

const words = {
  bn: {
    title: "Robotics শেখা", other: "English", now: "প্রথম তৈরি lesson", open: "শুরু করো", done: "শেষ করেছো",
    what: "চারটা switch দিয়ে একটা robot-কে সামনে নাও, পেছনে নাও, আর থামাও। শেষে আসল breadboard-এ বানিয়ে মাপো।",
    count: "{n}টা lesson, {ready}টা তৈরি",
  },
  en: {
    title: "Learn robotics", other: "বাংলা", now: "The first lesson that is ready", open: "Begin", done: "You have finished it",
    what: "Drive a robot forward and back and stop it with four switches. Then build it on a real breadboard and measure.",
    count: "{n} lessons, {ready} ready",
  },
}[tongue];

const $ = (one) => document.querySelector(one);
const all = (course) => course.groups.flatMap((group) => group.lessons);
const link = (folder) => `${folder}/index.html?${tongue}`;
const [first] = Object.values(COURSES).flatMap(all).filter((one) => one.folder);

document.title = words.title;
$("h1").textContent = words.title;
translate($(".other"), words.other);
$(".now").textContent = words.now;
$("h2").textContent = first[tongue];
$(".what").textContent = words.what;
Object.assign($(".go"), { textContent: words.open, href: link(first.folder) });
$(".courses").innerHTML = Object.values(COURSES).map((course) => {
  const lessons = all(course);
  return `<section class="course"><h2>${course.name[tongue]}</h2><p class="count">${words.count.replace("{n}", lessons.length).replace("{ready}", lessons.filter((one) => one.folder).length)}</p>${course.groups.map((group) =>
    `<h3>${group[tongue]}</h3><ol start="${group.lessons[0].n}">${group.lessons.map((one) => {
      const done = one.folder && localStorage.getItem(`done:${one.folder}`);
      return `<li>${one.folder ? `<a href="${link(one.folder)}">${one[tongue]}</a>${done ? ` <span class="done">${words.done}</span>` : ""}` : one[tongue]}</li>`;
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
