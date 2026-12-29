// Which picture belongs to which screen.

import { beat, late, map, shortTimes, triangle } from "./light.js";
import { askers, coldBars, cone, fiveMetres, tenMs, tooNear, tooSoon, warmBars, ways } from "./sound.js";

export const SLANTED = 25; // degrees, of the wall in Practice 4

export const SCENES = {
  "learn-0": askers,
  "learn-1": ways,
  "learn-2": warmBars,
  "learn-3": shortTimes,
  "learn-4": tooNear,
  "learn-5": tooSoon,
  "learn-6": (names) => cone(names, ({ tilt, soft }) => ({ tilt, soft })),
  "learn-7": late,
  "learn-8": beat,
  "learn-9": (names) => triangle(names),
  "learn-10": (names) => triangle(names, true),
  "learn-11": map,
  "practice-0": tenMs,
  "practice-1": fiveMetres,
  "practice-2": coldBars,
  "practice-3": (names) => cone(names, () => ({ tilt: SLANTED, soft: false })),
};

/** What starts such a picture anew when it changes. */
export const mark = ({ wall, storm, warm, call, gap, tilt, soft, told, tried }) => [wall, storm, warm, call, gap, tilt, soft, told, tried].join();
