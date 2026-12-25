// One idea on each screen. The only bar shows how much is left, in three parts.

import { Lesson, PARTS } from "../h-bridge/lesson.js";
import { switcher, translate } from "../switcher.js";

const $ = (one) => document.querySelector(one);
const lesson = new Lesson({
  picture: $(".picture"),
  look: {
    motor: "wheel", battery: "symbol", switches: "lever", flow: "bead",
    depth: { line: "#142031", wide: 2, shade: 0.34, paper: "#e9f0f7", plus: "#e2560b", minus: "#1d62c4", brush: "#e2560b", copper: "#cf8250", iron: "#8493a3", steel: "#d3dbe4", magnet: "#4b5b6d", plastic: "#ffffff", gearbox: "#ffc42e", arrow: "#142031" },
  },
  opened,
});
const { words, keys } = lesson;

$("h1").textContent = words.title;
$(".place").textContent = `${words.course}, ${words.place}`;
$(".parts").innerHTML = PARTS.map((part) => `<div data-part="${part}"><button type="button" data-go="${part}-0">${words.parts[part]}</button>
  <span>${words[part].map((one, n) => `<button type="button" data-go="${part}-${n}" title="${one.name}" aria-label="${words.parts[part]} ${n + 1}: ${one.name}"></button>`).join("")}</span></div>`).join("");
$(".before").textContent = words.before;
$(".before").addEventListener("click", () => lesson.step(-1));
$(".next").addEventListener("click", () => lesson.go(lesson.neighbour(1) ?? keys[0]));
translate($(".other"), lesson);
switcher(lesson);
lesson.go(lesson.asked);
addEventListener("hashchange", () => lesson.go(lesson.asked));

function opened(key) {
  const { part, index } = lesson;
  $(".words").dataset.screen = key;
  $(".text").innerHTML = lesson.html(key);
  $(".words").scrollTop = 0;
  const after = lesson.neighbour(1);
  $(".next").textContent = !after ? words.again : after.endsWith("-0") ? words.begin[after.split("-")[0]] : words.next;
  $(".before").hidden = !lesson.neighbour(-1);
  document.querySelectorAll(".parts span button").forEach((one, n) => {
    one.classList.toggle("seen", n < keys.indexOf(key));
    one.toggleAttribute("aria-current", n === keys.indexOf(key));
  });
  document.querySelectorAll(".parts > div").forEach((one) => one.classList.toggle("open", one.dataset.part === part));
  document.body.dataset.part = part;
  document.body.dataset.index = index;
}
