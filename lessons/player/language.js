// Bangla or English: as the address says (?bn, ?en), else as chosen last time.

import { language, speak } from "./memory.js";

const asked = new URLSearchParams(location.search);
export const tongue = asked.has("en") ? "en" : asked.has("bn") ? "bn" : (language() ?? "bn");
document.documentElement.lang = tongue;

/** Makes a link lead to the same place in the other language. */
export function translate(link, words) {
  const other = tongue === "bn" ? "en" : "bn";
  Object.assign(link, { textContent: words, lang: other, href: `?${other}` });
  link.addEventListener("click", (event) => {
    event.preventDefault();
    speak(other);
    location.assign(`${location.pathname}?${other}${location.hash}`);
  });
}

/**
 * Keeps on one line what belongs together: "12 V", "4.7 kΩ", "500 000", "0.5 × 40", "V = I × R", "4 = 6 ÷ v", "+ rail", "back-EMF" and an English word with its Bangla ending, as in "robot-er". And it
 * keeps a "।" a little away from a number or a unit before it, or "20 mA।" would look like 20 mAI. After I itself nothing helps: put a word between.
 */
export function together(words) {
  if (typeof words === "string") words = words.replace(/\b(kg|cm|g|m|N)(?=।)/g, "$1\u202f"); // "12 kg·cm।" would look like kg·cml
  if (typeof words === "string") {
    return words.replace(/([\w%Ω”])-(?=[\u0980-\u09ff]|EMF)/g, "$1-\u2060").replace(/([\d}]) (?=(°C|[Mkmµ]?[VAΩWmgLs]|[Mk]?B|N|cm|rpm|\d{3}(?!\d))(?![\w]))/g, "$1\u00a0").replace(/(\d|\b[A-Za-z]) ([×÷=−+]) (?=\d|[A-Za-z]\b)/g, "$1\u00a0$2\u00a0").replace(/([+−]) (?=rail)/g, "$1\u00a0").replace(/([\dAVRΩW]|\d[km])(?=।)/g, "$1\u202f");
  }
  if (Array.isArray(words)) return words.map(together);
  return words && typeof words === "object" ? Object.fromEntries(Object.entries(words).map(([name, one]) => [name, together(one)])) : words;
}
