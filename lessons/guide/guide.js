// How to learn with the course: where to start, how to work through a lesson, what one needs, and what to do when stuck.

import { STEPS } from "../list.js";
import { tongue } from "../player/language.js";
import { arrive, fill, frame, order, stop, to, words } from "../site/frame.js";

const own = words.guide;
const LATER = { code: [3, 4], wires: [1, 3], fresh: [] }; // for whom which steps have none of the first lessons
const FIRST = 6; // lessons
const USED = [1, 2, 5, 7, 9, 12]; // the step in which each of the tools is needed first
const main = document.querySelector("main");

main.innerHTML = `<section class="page-top"><h1>${own.title}</h1><p class="under">${own.under}</p></section>
  <section class="ask-one"><h2>${own.where}</h2><div class="starts" role="group">${Object.entries(own.starts).map(([key, [name, says]]) => `<button type="button" data-start="${key}"><b>${name}</b><span>${says}</span></button>`).join("")}</div>
    <p class="advice" aria-live="polite"></p><h3>${own.six}</h3><ol class="first-six"></ol></section>
  <section class="one-lesson"><h2>${own.how}</h2><ol>${own.ways.map(([name, says]) => `<li><h3>${name}</h3><p>${says}</p></li>`).join("")}</ol></section>
  <section class="two-cols"><div><h2>${own.need}</h2><p class="under">${own.once}</p><ol class="tools">${own.tools.map(([name, why], n) => `<li><a href="${to.syllabus(USED[n])}" aria-label="${fill(own.step, { n: USED[n] })}">${stop(USED[n])}</a><div><b>${name}</b><span>${why}</span></div></li>`).join("")}</ol></div>
    <div><h2>${own.stuck}</h2><ol class="stuck-list">${own.ideas.map(([name, says]) => `<li><b>${name}</b> ${says}</li>`).join("")}</ol></div></section>`;

function draw(start) {
  for (const one of main.querySelectorAll("[data-start]")) one.setAttribute("aria-pressed", one.dataset.start === start);
  main.querySelector(".advice").textContent = own.starts[start][2];
  main.querySelector(".first-six").innerHTML = order.filter((one) => !LATER[start].includes(one.step)).slice(0, FIRST)
    .map((one, n) => `<li><a href="${to.lesson(one)}"><img src="${to.file(`${one.folder}/card.webp`)}" width="640" height="448" alt="" loading="lazy"><b><i>${n + 1}</i>${one[tongue]}</b><span>${STEPS[one.step - 1].short[tongue]}</span></a></li>`).join("");
}
main.addEventListener("click", ({ target }) => target.closest("[data-start]") && draw(target.closest("[data-start]").dataset.start));
draw("code");
frame("guide", "How to learn");
arrive();
