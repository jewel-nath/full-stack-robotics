// The server of the lessons, for start.js and for the check. It behaves like GitHub Pages: a name with other capitals is not found, so that a
// wrong one shows on every computer and not only online.

import { readdir, readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const LESSONS = fileURLToPath(new URL("../lessons/", import.meta.url));
const CHECK = fileURLToPath(new URL("check/", import.meta.url)); // stands at /check/
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".webp": "image/webp" };

/** The file or folder that an address names, or null. */
async function find(parts) {
  let [at, names] = parts[0] === "check" ? [CHECK, parts.slice(1)] : [LESSONS, parts];
  for (const name of names) {
    const there = await readdir(at).catch(() => []); // a file holds nothing
    if (!there.includes(name)) return null;
    at = join(at, name);
  }
  return at;
}

async function answer(request, response) {
  const { pathname, search } = new URL(request.url, "http://here");
  const parts = decodeURIComponent(pathname).split("/").filter(Boolean);
  const file = await find(pathname.endsWith("/") ? [...parts, "index.html"] : parts);
  if (!file) return response.writeHead(404).end("There is no such page.");
  const body = await readFile(file).catch(() => null);
  if (!body) return response.writeHead(301, { location: `${pathname}/${search}` }).end(); // a folder without its slash
  response.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(body);
}

/** Resolves to the server when it listens, on this computer only. Port 0 is any free one. */
export function serve(port = 0) {
  const server = createServer((request, response) => answer(request, response).catch(() => response.writeHead(400).end()));
  return new Promise((done, fail) => server.on("error", fail).listen(port, "127.0.0.1", () => done(server)));
}
