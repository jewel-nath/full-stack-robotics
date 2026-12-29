// Asks a real compiler what a program does, to compare our small machine with it: lessons/drawing/machine.js.
// It takes g++ on Linux and on a Mac. On Windows say where it is: GPP_SHELL="wsl --exec bash" npm test

import { spawnSync } from "node:child_process";

const SHELL = process.env.GPP_SHELL ?? (process.platform === "win32" ? "" : "bash");

function ask(script, input) {
  const [shell, ...rest] = SHELL.split(" ");
  const { status, stdout } = shell ? spawnSync(shell, [...rest, "-c", script], { input, encoding: "utf8" }) : { status: 1 };
  return status === 0 ? stdout : null;
}

export const hasGpp = ask("command -v g++") !== null;

/** A program of a screen as one that can be compiled: its structs and functions stay outside, the rest becomes a function that prints what `names` hold in the end. */
function whole(source, names, n) {
  const [outside, inside] = [[], []];
  let open = false;
  for (const line of source.split("\n")) {
    if (/^(struct \w+|[\w*&]+ \w+\(.*\)) \{$/.test(line) && !/^(if|for|while)/.test(line)) open = true;
    (open ? outside : inside).push(line);
    if (/^\};?$/.test(line)) open = false;
  }
  return `namespace p${n} {\n${outside.join("\n")}\nvoid run() {\n${inside.join("\n")}\n${names.map((name) => `std::cout << +${name} << " ";`).join("\n")}\nstd::cout << "\\n";\n}\n}`;
}

/** What g++ says that the variables hold at the end of each program. `programs` are { source, names }. */
export function askGpp(programs) {
  const text = `#include <cstdint>\n#include <iostream>\n${programs.map(({ source, names }, n) => whole(source, names, n)).join("\n")}\nint main() {\n${programs.map((_, n) => `p${n}::run();`).join("\n")}\n}\n`;
  const said = ask("d=$(mktemp -d); g++ -std=c++17 -w -x c++ - -o $d/a && $d/a; s=$?; rm -r $d; exit $s", text) ?? "";
  return said.trimEnd().split("\n").map((line) => line.trim().split(" ").map(Number));
}
