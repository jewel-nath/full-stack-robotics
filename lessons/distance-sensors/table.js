// What lies where in Build: the HC-SR04 on a breadboard, the three resistors of its divider, and the wires to an ESP32. Which line of the list puts each there.

export const PINS = { feed: "5V", ground: "GND", trig: "18", echo: "4" }; // of the ESP32. None of the two numbers is a strapping pin, on an ESP32 or an ESP32-S3

export const SENSOR = { VCC: "J18", Trig: "J17", Echo: "J16", GND: "J15" }; // its eyes look away from the reader
export const KILO = 1; // kΩ, of each resistor
export const RESISTORS = { above: ["H16", "H11"], below: ["G11", "G6"], under: ["F6", "C6"] };
export const WIRES = { down: ["A6", "-5"], sensor: ["F15", "-14"], ground: ["GND", "-2"], feed: ["5V", "F18"], trig: ["18", "F17"], echo: ["4", "F11"] }; // "-" is the lower − rail here
/** Each line of the list, and what it puts on the table. */
export const LINES = [[], ["sensor-board"], ["above", "below"], ["under", "down"], ["sensor", "ground"], ["feed", "trig"], ["echo"], ["usb"]];

/** The volts between the two parts of the divider, when the sensor says 5 V. */
export const divided = (volts = 5) => (volts * 2 * KILO) / (3 * KILO);
