// Turns a 3MF file of the Electronic Parts 3D Library into a small file that the lessons can show, and takes the still pictures of all parts:
//
//   node tools/part.js <file.3mf> <name> [without=#1b1c1e]    writes lessons/vendor/parts3d/<name>.part
//   node tools/part.js stills                                 writes a .webp for each part of lessons/drawing/shelf.js
//
// A .part is packed with gzip. In it are the length of its head, the head as JSON, { groups: [{ colour, metal, points, corners }] }, and for each group
// its points (3 × 16 bits, in hundredths of a mm) and its triangles (3 × 32 bits). Before the first use of a new part look at the licence of its folder:
// what is named in lessons/vendor/parts3d/README.md is free with a credit.

import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { gzipSync, inflateRawSync } from "node:zlib";
import { open, pause } from "./browser.js";

const HOME = fileURLToPath(new URL("../lessons/vendor/parts3d/", import.meta.url));
const FINE = 100; // steps in a mm
const METALS = ["#c9ccd0", "#d8d9da", "#cfae62", "#d9b44a", "#d6b054", "#c6c4bc", "#d6d3c8", "#d9d9d6", "#b9bec4", "#cfd2d5", "#d5d7da"]; // of the library: steel, tin and gold
const BETTER = { "#cdc9b8": "#c9ccd0" }; // the can of a crystal is steel too

/** One file out of a zip, which a 3MF is. */
function unzip(bytes, wanted) {
  const end = bytes.lastIndexOf(Buffer.from("PK\x05\x06", "latin1"));
  let at = bytes.readUInt32LE(end + 16);
  for (let n = bytes.readUInt16LE(end + 10); n > 0; n--) {
    const [size, name, extra, note, place] = [bytes.readUInt32LE(at + 20), bytes.readUInt16LE(at + 28), bytes.readUInt16LE(at + 30), bytes.readUInt16LE(at + 32), bytes.readUInt32LE(at + 42)];
    if (bytes.toString("utf8", at + 46, at + 46 + name) === wanted) {
      const from = place + 30 + bytes.readUInt16LE(place + 26) + bytes.readUInt16LE(place + 28);
      const packed = bytes.subarray(from, from + size);
      return (bytes.readUInt16LE(at + 10) ? inflateRawSync(packed) : packed).toString("utf8");
    }
    at += 46 + name + extra + note;
  }
  throw new Error(`There is no ${wanted} in it.`);
}

function convert(model, without) {
  if (/ transform="/.test(model)) throw new Error("A piece of it is moved: this is not read yet.");
  const colours = [...model.matchAll(/displaycolor="(#[\dA-F]{6})/gi)].map(([, one]) => one.toLowerCase());
  const [groups, blocks] = [[], []];
  for (const [, n, mesh] of model.matchAll(/<object [^>]*pindex="(\d+)"[^>]*>\s*<mesh>(.*?)<\/mesh>/gs)) {
    if (without.includes(colours[n])) continue;
    const colour = BETTER[colours[n]] ?? colours[n];
    const points = [...mesh.matchAll(/<vertex x="([^"]+)" y="([^"]+)" z="([^"]+)"/g)].flatMap((one) => one.slice(1).map((mm) => Math.round(mm * FINE)));
    const corners = [...mesh.matchAll(/<triangle v1="(\d+)" v2="(\d+)" v3="(\d+)"/g)].flatMap((one) => one.slice(1).map(Number));
    groups.push({ colour, metal: METALS.includes(colour), points: points.length, corners: corners.length });
    blocks.push(Buffer.from(Int16Array.from(points).buffer), Buffer.alloc((points.length % 2) * 2), Buffer.from(Uint32Array.from(corners).buffer));
  }
  let head = JSON.stringify({ groups });
  head += " ".repeat((4 - (head.length % 4)) % 4); // so that the numbers behind it begin at a multiple of 4
  const long = Buffer.alloc(4);
  long.writeUInt32LE(head.length);
  return gzipSync(Buffer.concat([long, Buffer.from(head), ...blocks]), { level: 9 });
}

async function stills() {
  const page = await open();
  await page.go("distance-sensors/");
  while (!(await page.run("Boolean(document.querySelector('.next')?.textContent)"))) await pause(50);
  const names = await page.run("import('/drawing/shelf.js').then(({ SHELF }) => Object.keys(SHELF))");
  for (const name of names) {
    const data = await page.run(`import("/drawing/real.js").then(({ still }) => still("${name}"))`);
    if (page.errors.length) throw new Error(page.errors.join("\n"));
    await writeFile(`${HOME}${name}.webp`, Buffer.from(data.split(",")[1], "base64"));
    console.log(name);
  }
  await page.close();
}

const [, , from, name, ...more] = process.argv;
if (from === "stills") await stills();
else if (!name) throw new Error("Which file, and what is the part called? node tools/part.js <file.3mf> <name>");
else {
  const packed = convert(unzip(await readFile(from), "3D/3dmodel.model"), more.filter((one) => one.startsWith("without=")).map((one) => one.slice(8)));
  await writeFile(`${HOME}${name}.part`, packed);
  console.log(`${name}: ${Math.round(packed.length / 1024)} KB`);
}
