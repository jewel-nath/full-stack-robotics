// What lies on the breadboard of Build, hole by hole, and on which pins of the board it hangs. Rows F to J and the rail "-" above them are used.

/** The lower edge of an ESP32-DevKitC V4 that lies with its USB socket to the left, from the right: its header J3 in Espressif's user guide. */
export const EDGE = ["GND", "23", "22", "TX", "RX", "21", "GND2", "19", "18", "5", "17", "16", "4", "0", "2", "15", "D1", "D0", "CLK"];
export const PINS = { A: "18", B: "19", C: "21", button: "23" };
export const STRAPPING = ["0", "2", "5", "12", "15"]; // the chip looks at these when it starts, so nothing hangs on them: Espressif's data sheet

export const RESISTORS = { saverA: ["H2", "H6"], saverB: ["H10", "H14"], saverC: ["H18", "H22"] };
export const LEDS = { ledA: ["F6", "F8"], ledB: ["F14", "F16"], ledC: ["F22", "F24"] }; // the long leg first
export const KEY = ["E26", "E28", "F26", "F28"];
/** From a pin of the board or from a hole to a hole. */
export const WIRES = { ground: ["GND2", "-15"], minusA: ["J8", "-8"], minusB: ["J16", "-16"], minusC: ["J24", "-24"], minusKey: ["J28", "-28"], pinA: ["18", "J2"], pinB: ["19", "J10"], pinC: ["21", "J18"], pinKey: ["23", "J26"] };

/** What each line of the list adds. The first one takes the USB cable out, the last one puts it in. */
export const LINES = [[], ["ground"], Object.keys(RESISTORS), Object.keys(LEDS), ["minusA", "minusB", "minusC"], ["key", "minusKey"], ["pinA", "pinB", "pinC", "pinKey"], []];
export const lies = (ticked) => new Set(LINES.filter((_, n) => ticked.has(n)).flat());
/** The holes and pins that a thing sticks in. */
export const endsOf = (name) => (name === "key" ? KEY : RESISTORS[name] ?? LEDS[name] ?? WIRES[name]);
