// Bangla or English: as the address says (?bn, ?en), else as chosen last time.

const asked = new URLSearchParams(location.search);
export const tongue = asked.has("en") ? "en" : asked.has("bn") ? "bn" : (localStorage.getItem("language") ?? "bn");
document.documentElement.lang = tongue;

/** Makes a link lead to the same place in the other language. */
export function translate(link, words) {
  const other = tongue === "bn" ? "en" : "bn";
  Object.assign(link, { textContent: words, lang: other, href: `?${other}` });
  link.addEventListener("click", (event) => {
    event.preventDefault();
    localStorage.setItem("language", other);
    location.assign(`${location.pathname}?${other}${location.hash}`);
  });
}
