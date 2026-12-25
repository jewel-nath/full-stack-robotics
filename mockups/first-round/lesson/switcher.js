// The bar above each design, only for choosing between them. It is no part of a design.
const DESIGNS = [["notebook", "খাতা", "Notebook"], ["lab", "Lab", "Lab"], ["story", "গল্প", "Story"]];

export function switcher(language) {
  const here = location.pathname.split("/").at(-2);
  const bar = document.querySelector(".switcher") ?? document.body.insertAdjacentElement("afterbegin", document.createElement("nav"));
  bar.className = "switcher";
  bar.setAttribute("aria-label", language === "bn" ? "নকশা বাছো" : "Choose a design");
  bar.innerHTML = `<a href="../index.html?${language}">${language === "bn" ? "তিনটা নকশা" : "Three designs"}</a>${DESIGNS.map(
    ([folder, bn, en], i) => `<a href="../${folder}/index.html?${language}"${folder === here ? ' aria-current="page"' : ""}>${i + 1}. ${language === "bn" ? bn : en}</a>`).join("")}`;
}

document.head.insertAdjacentHTML("beforeend", `<style>
.switcher { display: flex; align-items: center; justify-content: center; gap: 4px; height: 36px; padding: 0 12px; background: #fff; border-bottom: 1px solid #d5d9e0; font: 500 14px/1 "Nirmala UI", "Noto Sans Bengali", system-ui, sans-serif; }
.switcher a { padding: 7px 12px; border-radius: 6px; color: #3c4350; text-decoration: none; white-space: nowrap; }
.switcher a:hover { background: #eef0f4; } .switcher a[aria-current] { background: #20242c; color: #fff; }
.switcher a:first-child { margin-right: 6px; text-decoration: underline; text-underline-offset: 3px; }
.switcher a:focus-visible { outline: 3px solid #1463ff; outline-offset: 1px; }
</style>`);
