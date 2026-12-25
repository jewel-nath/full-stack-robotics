// The lesson as one page of a book: the text runs on, and the figure beside it follows the paragraph that is being read.

import { Lesson, PARTS } from "../h-bridge/lesson.js";
import { switcher, translate } from "../switcher.js";

const $ = (one) => document.querySelector(one);
const lesson = new Lesson({
  picture: $(".picture"),
  look: {
    motor: "symbol", battery: "symbol", switches: "lever", flow: "arrow", tags: true,
    depth: { line: "#1b1d22", wide: 1.7, shade: 0.12, paper: "#ffffff", picked: "#ffe04a", plus: "#ffe04a", minus: "#ffffff", copper: "#f1f1ee", iron: "#e3e3df", steel: "#ffffff", magnet: "#c9cac6", plastic: "#ffffff", gearbox: "#f6f6f3", arrow: "#d2281e" },
  },
  opened, changed,
});
const { words, keys } = lesson;

$(".place").textContent = `${words.course}, ${words.place}`;
$(".parts").innerHTML = PARTS.map((part) => `<a href="#${part}-0" data-part="${part}">${words.parts[part]}</a>`).join("");
$("article").innerHTML = `<h1>${words.question}</h1>${PARTS.map((part) => `<div class="chapter" data-chapter="${part}">${part === "learn" ? "" : `<h2>${words.parts[part]}</h2>`}
  ${words[part].map((_, n) => `<section data-screen="${part}-${n}">${lesson.html(`${part}-${n}`, 3)}</section>`).join("")}</div>`).join("")}`;
translate($(".other"), lesson);
switcher(lesson);

const sections = [...document.querySelectorAll("section")];
const scroller = () => (matchMedia("(max-width: 940px)").matches ? $("article") : document.scrollingElement);
const line = () => {
  const { top, height } = $("figure").getBoundingClientRect();
  return matchMedia("(max-width: 940px)").matches ? top + height + innerHeight * 0.2 : innerHeight * 0.42;
};
let aim = null; // the section that the page is on its way to
/** The section being read is the last one that has crossed the reading line. */
function read() {
  if (aim) return;
  const at = line();
  const reached = sections.filter((one) => one.getBoundingClientRect().top < at);
  lesson.go((reached.at(-1) ?? sections[0]).dataset.screen);
}
function turnTo(key, behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth") {
  const section = sections.find((one) => one.dataset.screen === key);
  aim = key;
  lesson.go(key);
  setTimeout(() => (aim = null), behavior === "instant" ? 100 : 900);
  const { top } = section.getBoundingClientRect();
  scroller().scrollBy({ top: top - line() + 60, behavior });
}
lesson.step = (by) => lesson.neighbour(by) && turnTo(lesson.neighbour(by));
if (lesson.asked === keys[0]) lesson.go(keys[0]);
else turnTo(lesson.asked, "instant");
for (const one of [document, $("article")]) one.addEventListener("scroll", read, { passive: true });
addEventListener("hashchange", () => lesson.asked !== lesson.key && turnTo(lesson.asked, "instant"));
$(".parts").addEventListener("click", (event) => {
  if (!event.target.dataset.part) return;
  event.preventDefault();
  turnTo(`${event.target.dataset.part}-0`);
});

function opened(key) {
  for (const one of document.querySelectorAll("section")) one.classList.toggle("reading", one.dataset.screen === key);
  for (const one of document.querySelectorAll(".parts a")) one.toggleAttribute("aria-current", one.dataset.part === lesson.part);
}

function changed() {
  const { caption, figure, build } = words;
  const { circuit, key, part, index } = lesson;
  const on = circuit.on.flatMap((one, n) => (one ? [`S${n + 1}`] : []));
  const what = part === "build" ? `${caption.bench}: ${build[index].name}` : key === "learn-1" ? caption.inside
    : !circuit.bridge ? caption[circuit.flipped ? "turned" : "straight"] : on.length ? caption.on.replace("{n}", on.join(caption.and)) : caption.off;
  $("figcaption").textContent = `${figure} ${keys.indexOf(key) + 1}. ${what}`;
}
