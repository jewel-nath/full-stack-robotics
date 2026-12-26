// A Chrome of its own, without a window, and a small server for the lessons: for check.mjs and pictures.mjs.
// Needs Node 22 and Chrome or Edge; CHROME names another place to look for it.

import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const LESSONS = fileURLToPath(new URL(".", import.meta.url));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
const BROWSERS = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium",
];
export const pause = (ms) => new Promise((done) => setTimeout(done, ms));

/** Serves the lessons on a free port. */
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
  return server;
}

/** Starts the program with a profile of its own. Resolves to it and to the port where it takes commands. */
async function start(profile) {
  const program = BROWSERS.find((one) => one && existsSync(one));
  if (!program) throw new Error("No Chrome found. Say where it is: CHROME=/path/to/chrome");
  const browser = spawn(program, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--window-size=1400,900", "--enable-unsafe-swiftshader", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const port = await new Promise((done, fail) => {
    let said = "";
    browser.stderr.on("data", (more) => {
      said += more;
      const [, found] = /ws:\/\/[^:]+:(\d+)/.exec(said) ?? [];
      if (found) done(found);
    });
    browser.on("exit", () => fail(new Error(`The browser stopped: ${said}`)));
  });
  return { browser, port };
}

/**
 * Opens an empty page. Resolves to
 *   ask(method, params)   one command of Chrome's DevTools protocol, and its result
 *   run(expression)       JavaScript in the page, and what it gives. A promise is waited for
 *   go(path)              a page of the lessons, such as "torque/index.html?bn"
 *   errors                what went wrong in the page
 *   close()
 */
export async function open() {
  const profile = await mkdtemp(join(tmpdir(), "lessons-"));
  const server = await serve();
  const { browser, port } = await start(profile);
  let page;
  while (!page) page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((one) => one.type === "page");
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((done) => (socket.onopen = done));

  const waiting = new Map();
  const errors = [];
  const wrong = (details) => errors.push(details.exception?.description ?? details.text);
  socket.onmessage = ({ data }) => {
    const { id, result, method, params } = JSON.parse(data);
    waiting.get(id)?.(result);
    waiting.delete(id);
    if (method === "Runtime.exceptionThrown") wrong(params.exceptionDetails);
  };
  let count = 0;
  const ask = (method, params = {}) => new Promise((done) => {
    waiting.set((count += 1), done);
    socket.send(JSON.stringify({ id: count, method, params }));
  });
  await ask("Runtime.enable");
  await ask("Page.enable");
  return {
    ask, errors,
    async run(expression) {
      const answer = await ask("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
      if (answer?.exceptionDetails) wrong(answer.exceptionDetails);
      return answer?.result?.value;
    },
    go: (path) => ask("Page.navigate", { url: `http://127.0.0.1:${server.address().port}/${path}` }),
    async close() {
      browser.removeAllListeners("exit");
      browser.kill();
      server.close();
      server.closeAllConnections();
      await pause(500); // until the browser has let go of its files
      await rm(profile, { recursive: true, force: true, maxRetries: 5 }).catch(() => {});
    },
  };
}
