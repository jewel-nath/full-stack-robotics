// Counts how often the lessons and their screens are opened, so that one sees which of them help and at which screen people leave.
// It asks nobody's name, sets no cookie and keeps nothing in the browser: GoatCounter gets the name of a screen and makes numbers of it,
// https://www.goatcounter.com/help/privacy. Only the published lessons are counted, not a copy on somebody's computer or in a fork.

const CODE = "full-stack-robotics"; // the numbers stand at https://full-stack-robotics.goatcounter.com
const HOST = "robotics.jewelnath.dev";
const READ = 3000; // ms that a screen has to stay open, for whoever only leafs through it does not read it

/** What the parameters mean: https://www.goatcounter.com/help/pixel */
function send(name, more) {
  if (location.host !== HOST || self !== top || navigator.webdriver) return; // the check opens the lessons in frames
  const size = [screen.width, screen.height, devicePixelRatio].join();
  navigator.sendBeacon(`https://${CODE}.goatcounter.com/count?${new URLSearchParams({ p: name, s: size, ...more })}`);
}

/** A page was opened, and in which language. `title` is its name in English: the numbers show one name for both languages. */
export function visited(tongue, title) {
  const from = document.referrer.startsWith(location.origin) ? "" : document.referrer;
  send(location.pathname.replace(/index\.html$/, ""), { r: from, t: title });
  send(`language/${tongue}`, { e: true, t: tongue === "bn" ? "Bangla" : "English" });
}

let waiting;

/** A screen was opened, such as "learn-4" of torque. Its name there is torque/learn-05, counted from 1 as on the page. `keys` are all screens of the lesson. */
export function looked(folder, key, keys, title) {
  clearTimeout(waiting);
  waiting = setTimeout(() => {
    const [part, n] = key.split("-");
    send(`${folder}/${part}-${String(Number(n) + 1).padStart(2, "0")}`, { e: true, t: title });
    if (key === keys.at(-1)) send(`${folder}/finished`, { e: true, t: "Read to the end" });
  }, READ);
}
