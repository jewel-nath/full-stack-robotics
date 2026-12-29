// Bangla or English: as the address says (?bn, ?en), else as chosen last time.

import { language, speak } from "./memory.js";

const asked = new URLSearchParams(location.search);
export const tongue = asked.has("en") ? "en" : asked.has("bn") ? "bn" : (language() ?? "bn");
document.documentElement.lang = tongue;

const OTHER = { bn: { to: "en", name: "English" }, en: { to: "bn", name: "বাংলা" } }[tongue];
const GLOBE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M3 12H21M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18"/></svg>';

/** The button that leads to the same place in the other language. It names only that language, so that whoever cannot read this page finds it at once. */
export function switcher() {
  const link = Object.assign(document.createElement("a"), { className: "tongue", lang: OTHER.to, href: `?${OTHER.to}`, innerHTML: `${GLOBE}<span>${OTHER.name}</span>` });
  link.addEventListener("click", (event) => {
    event.preventDefault();
    speak(OTHER.to);
    location.assign(`${location.pathname}?${OTHER.to}${location.hash}`);
  });
  return link;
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
