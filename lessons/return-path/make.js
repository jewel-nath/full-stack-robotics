// node lessons/return-path/make.js: works out every board and the foil of cases.js and writes them into returns.js. About ten seconds.

import { writeFileSync } from "node:fs";
import { HERTZ, SLOT, curved, foil, lifted, slotted } from "./cases.js";

const short = ({ lines, ...rest }) => ({ ...Object.fromEntries(Object.entries(rest).map(([name, value]) => [name, typeof value === "number" ? Number(value.toFixed(3)) : value])), lines });
const every = Array.from({ length: SLOT.longest / SLOT.step + 1 }, (_, n) => n * SLOT.step);
const all = {
  CURVED: HERTZ.map((one) => short(curved(one))),
  SLOTTED: every.map((one) => short(slotted(one))),
  BRIDGED: short(slotted(60, [25, 35])),
  LIFTED: lifted(1.5),
  FOILS: Object.fromEntries(["whole", "bridge", "through"].map((one) => [one, foil(one)])),
};
const said = (one) => (Array.isArray(one) && typeof one[0] !== "number" ? `[\n${one.map((row) => `  ${JSON.stringify(row)},\n`).join("")}]` : JSON.stringify(one));
writeFileSync(new URL("returns.js", import.meta.url), `// Written by make.js from cases.js, and not by hand. Computed, not measured. Lines are in tenths of a mm, those of the foil in mm.\n\n${Object.entries(all).map(([name, one]) => `export const ${name} = ${said(one)};\n`).join("")}`);
