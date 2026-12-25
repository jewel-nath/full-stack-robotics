// Runs check.html in a Chrome of its own, without a window: node lessons/check.mjs [lesson, such as h-bridge]
// Prints what it finds, and ends with 1 if that is anything. Needs Node 22 and Chrome or Edge; CHROME names another place to look for it.

import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const LESSONS = fileURLToPath(new URL(".", import.meta.url));
const PATIENCE = 180; // s
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
const BROWSERS = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium",
];

/** Serves the lessons on a free port. Resolves to its address. */
async function serve() {
  const server = createServer(async (request, response) => {
    const path = normalize(decodeURIComponent(new URL(request.url, "http://here").pathname));
    try {
      const body = await readFile(join(LESSONS, path));
      response.writeHead(200, { "content-type": `${TYPES[extname(path)] ?? "application/octet-stream"}; charset=utf-8` }).end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  return { server, address: `http://127.0.0.1:${server.address().port}` };
}

/** Starts the browser with a profile of its own. Resolves to a function that runs JavaScript in its page. */
async function browse(url, profile) {
  const program = BROWSERS.find((one) => one && existsSync(one));
  if (!program) throw new Error("No Chrome found. Say where it is: CHROME=/path/to/chrome");
  const browser = spawn(program, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--window-size=1400,900", "--enable-unsafe-swiftshader", url], { stdio: ["ignore", "ignore", "pipe"] });
  const port = await new Promise((done, fail) => {
    let said = "";
    browser.stderr.on("data", (more) => {
      said += more;
      const [, found] = /ws:\/\/[^:]+:(\d+)/.exec(said) ?? [];
      if (found) done(found);
    });
    browser.on("exit", () => fail(new Error(`The browser stopped: ${said}`)));
  });
  let page;
  while (!page) page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((one) => one.type === "page");
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((done) => (socket.onopen = done));
  const waiting = new Map();
  socket.onmessage = ({ data }) => {
    const { id, result } = JSON.parse(data);
    waiting.get(id)?.(result?.result?.value);
    waiting.delete(id);
  };
  let count = 0;
  const run = (expression) => new Promise((done) => {
    waiting.set((count += 1), done);
    socket.send(JSON.stringify({ id: count, method: "Runtime.evaluate", params: { expression, returnByValue: true } }));
  });
  return { browser, run };
}

const lesson = process.argv[2];
const profile = await mkdtemp(join(tmpdir(), "lessons-"));
const { server, address } = await serve();
const { browser, run } = await browse(`${address}/check.html${lesson ? `?lesson=${lesson}` : ""}`, profile);
const pause = (ms) => new Promise((done) => setTimeout(done, ms));
const end = Date.now() + PATIENCE * 1000;
while (Date.now() < end && !(await run("document.documentElement.dataset.done === 'yes'"))) await pause(400);
console.log(await run("document.querySelector('#state').textContent"));
const faults = await run("document.querySelector('#report').textContent");
if (faults) console.log(faults);
const good = !faults && (await run("document.documentElement.dataset.done === 'yes'"));

browser.removeAllListeners("exit");
browser.kill();
server.close();
server.closeAllConnections();
await pause(500); // until the browser has let go of its files
await rm(profile, { recursive: true, force: true, maxRetries: 5 }).catch(() => {});
process.exitCode = good ? 0 : 1;
