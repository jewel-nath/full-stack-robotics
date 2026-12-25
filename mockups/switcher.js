// The thin bar for the review: from one design to the next, on the same screen of the lesson. It is no part of a design.

const DESIGNS = { colour: ["রঙিন তার", "Coloured wires"], book: ["বই", "Book"], film: ["নিজে চলে", "Plays by itself"], "one-screen": ["এক screen", "One screen"] };

export function switcher(lesson) {
  const bangla = lesson.tongue === "bn";
  const here = location.pathname.split("/").at(-2);
  const bar = document.createElement("nav");
  bar.className = "switcher";
  bar.setAttribute("aria-label", bangla ? "নকশা" : "Designs");
  bar.innerHTML = `<style>
    .switcher { position: relative; z-index: 9; display: flex; flex: none; justify-content: center; align-items: center; gap: 2px; height: 34px; overflow-x: auto; background: #dbe1e8; font: 500 14px/1 "Hind Siliguri", system-ui, sans-serif; }
    .switcher a { padding: 8px 12px 6px; border-radius: 5px; color: #3a4552; text-decoration: none; white-space: nowrap; }
    .switcher a:hover, .switcher a:focus-visible { outline: none; background: #c9d2dc; }
    .switcher a[aria-current] { background: #fff; color: #14202c; }
    @media (max-width: 480px) { .switcher { justify-content: start; } .switcher a { padding-inline: 9px; } }
  </style><a href="../index.html?${lesson.tongue}">${bangla ? "সব নকশা" : "All designs"}</a>${Object.entries(DESIGNS).map(([folder, names], n) =>
    `<a data-design="${folder}" ${folder === here ? 'aria-current="page"' : ""}>${n + 1}. ${names[bangla ? 0 : 1]}</a>`).join("")}`;
  document.body.prepend(bar);
  const aim = () => bar.querySelectorAll("[data-design]").forEach((one) => (one.href = `../${one.dataset.design}/index.html?${lesson.tongue}#${lesson.key ?? ""}`));
  aim();
  bar.addEventListener("pointerover", aim);
  bar.addEventListener("focusin", aim);
}

/** The link to the other language, on the same screen. */
export function translate(link, lesson) {
  const other = lesson.tongue === "bn" ? "en" : "bn";
  Object.assign(link, { textContent: lesson.words.other, lang: other });
  link.href = `?${other}`;
  link.addEventListener("click", (event) => {
    event.preventDefault();
    localStorage.setItem("language", other);
    location.assign(`${location.pathname}?${other}#${lesson.key}`);
  });
}
