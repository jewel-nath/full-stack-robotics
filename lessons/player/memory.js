// What the page remembers for the learner: the language, and how far they have come. It stays in their own browser and is sent nowhere.
// Where a browser forbids that, the page works all the same and begins anew each time.

const read = (name) => {
  try {
    return localStorage.getItem(name);
  } catch {
    return null;
  }
};
const write = (name, value) => {
  try {
    localStorage.setItem(name, value);
  } catch {} // forbidden, or full
};

export const language = () => read("language");
export const speak = (tongue) => write("language", tongue);

/** Of one lesson: `at` is the screen that was open last, such as "learn-4", and null before the second one. `done` says whether its last screen was seen. */
export const progress = (folder) => ({ at: read(`at:${folder}`), done: read(`done:${folder}`) === "yes" });

/** A screen has opened. `keys` are all screens of the lesson. */
export function opened(folder, key, keys) {
  if (self !== top) return; // the check opens the lessons in frames, and is no learner
  write("latest", folder);
  if (key !== keys[0]) write(`at:${folder}`, key); // whoever comes by a plain link and leaves again keeps their place
  if (key === keys.at(-1)) write(`done:${folder}`, "yes");
}

/**
 * The lesson to open next, out of `all` that are ready, and `way`, those of them that are learned one after the other: the one that was open last, until it is finished.
 * Then the first on the way that is new. A lesson whose Build part is left is not in the way of the next: not everybody has the parts at hand.
 */
export function next(all, way) {
  const left = (one) => !progress(one.folder).done;
  const begun = all.find((one) => one.folder === read("latest") && left(one) && progress(one.folder).at);
  return begun ?? way.find((one) => left(one) && !progress(one.folder).at?.startsWith("build")) ?? way.find(left) ?? all.find(left) ?? way[0];
}
