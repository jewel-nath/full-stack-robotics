// Everything stands on one screen: choose a line of the list, and the picture shows it. There is no next and no back.

import { Lesson, PARTS } from "../h-bridge/lesson.js";
import { switcher, translate } from "../switcher.js";

const $ = (one) => document.querySelector(one);
const lesson = new Lesson({
  picture: $(".picture"),
  look: {
    motor: "part", battery: "part", switches: "rocker", flow: "bead",
    depth: { line: "#16323a", wide: 1.3, shade: 0.46, paper: "#d5eef0", plus: "#d9342b", minus: "#26343d", copper: "#d98a4e", iron: "#93a4ad", steel: "#dfe7ea", magnet: "#56666e", plastic: "#ffffff", gearbox: "#ffc42e", arrow: "#0b7180" },
  },
  opened,
});
const { words } = lesson;

$(".place span").textContent = `${words.course}, ${words.place}`;
$("h1").textContent = words.title;
$(".parts").innerHTML = PARTS.map((part) => `<button type="button" data-go="${part}-0" data-part="${part}">${words.parts[part]}</button>`).join("");
$(".list").addEventListener("click", ({ target }) => {
  const row = target.closest(".row");
  if (row) lesson.go(row.parentElement.dataset.screen);
});
translate($(".other"), lesson);
switcher(lesson);
lesson.go(lesson.asked);
addEventListener("hashchange", () => lesson.go(lesson.asked));

function opened(key) {
  const { part } = lesson;
  const list = $(".list");
  if (list.dataset.part !== part) {
    list.dataset.part = part;
    list.innerHTML = words[part].map((one, n) => `<li data-screen="${part}-${n}"><button type="button" class="row" aria-expanded="false">${one.name}</button><div class="more"></div></li>`).join("");
  }
  for (const one of list.children) {
    const open = one.dataset.screen === key;
    one.classList.toggle("open", open);
    one.firstChild.setAttribute("aria-expanded", open);
    one.lastChild.innerHTML = open ? lesson.html(key) : "";
  }
  document.querySelectorAll(".parts button").forEach((one) => one.toggleAttribute("aria-current", one.dataset.part === part));
}
