// What lies on the breadboard in each step of Build, hole by hole, without any drawing: bench.js draws it, and micro.test.js follows its wires. The microcontroller's board lies beside it.

import { HOLD, SAVER } from "./micro.js";

export const [KIT, LIGHT, WRONG, BUTTON, RACE, STEADY, SHARE] = [0, 1, 2, 3, 4, 5, 6]; // the steps: what one needs, the LED, the wrong bit, the button, the race, a steady 1, and the meter that counts beats

/** Everything with legs, each in its hole. The LED's long leg comes first, and the resistors' end at the pin. */
export const THINGS = {
  ohms: { kind: "ohms", ohms: SAVER, legs: ["B17", "B12"] }, led: { kind: "led", legs: ["D12", "D7"] }, button: { kind: "button", legs: ["E2", "E4", "F2", "F4"] },
  filter: { kind: "ohms", ohms: HOLD, legs: ["C17", "C22"] }, tank: { kind: "ceramic", legs: ["B22", "N22"] },
};
/** "pin key" is the one that reads the button: 18 on an ESP32, 7 on an Uno. */
export const WIRES = { signal: ["pin 4", "A17"], ground: ["pin GND", "N5"], down: ["A7", "N8"], key: ["pin key", "A4"], keyDown: ["A2", "N2"] };
const LAMP = ["signal", "ohms", "led", "down", "ground"];
const PRESSED = ["button", "key", "keyDown"];

/** For each step what lies there when it begins, and what each of its lines changes: `add`, `take`, whether the `usb` is in, the meter's `dial`, where its `probes` are, the red one first, and whether the button is `pressed`. */
export const STEPS = {
  [LIGHT]: { begins: [], usb: true, lines: [{ usb: false }, { add: ["signal", "ohms"] }, { add: ["led"] }, { add: ["down", "ground"] }, { usb: true, runs: true }] },
  [BUTTON]: { begins: LAMP, usb: true, lines: [{ usb: false, add: ["button"] }, { add: ["key", "keyDown"] }, { usb: true, runs: true }, { pressed: true }] },
  [STEADY]: { begins: [...LAMP, ...PRESSED], usb: true, lines: [{ usb: false, take: ["ohms", "led", "down"] }, { add: ["filter"] }, { add: ["tank"] }, { usb: true, runs: true }, { dial: "V", probes: ["C22", "N14"] }] },
  [SHARE]: { begins: ["signal", "ground", "filter", "tank", ...PRESSED], usb: true, dial: "V", probes: ["C22", "N14"], lines: [{}, { runs: true }] },
};

/** What lies there after these lines were ticked off, and whether the program of this step `runs`. */
export function table(step, ticked) {
  const { begins, lines, usb = false, dial = "OFF", probes = null } = STEPS[step];
  const now = { lies: new Set(begins), usb, dial, probes, pressed: false, runs: false };
  lines.forEach((line, n) => {
    if (!ticked.has(n)) return;
    for (const one of line.take ?? []) now.lies.delete(one);
    for (const one of line.add ?? []) now.lies.add(one);
    for (const name of ["usb", "dial", "probes", "pressed", "runs"]) if (name in line) now[name] = line[name];
  });
  return now;
}
