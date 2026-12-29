// The programs of Build for the three boards, and its circuit for the simulator Wokwi. The learner chooses the board once, and every pin and line follows.

import { BITS, SERVO, pulse } from "./timer.js";

/** `lamp` and `servo` are pins, `full` is the number for always on, `soft` one for 5 % of it, and `hertz` how fast the lamp's pin goes on and off. Pin 4 of an Uno has no PWM. */
export const BOARDS = {
  esp: { name: "ESP32", volts: 3.3, lamp: 4, servo: 18, full: 1024, soft: 51, hertz: 20000, wokwi: "esp32" },
  s3: { name: "ESP32-S3", volts: 3.3, lamp: 4, servo: 18, full: 1024, soft: 51, hertz: 20000, wokwi: "esp32-s3" },
  uno: { name: "Arduino Uno", volts: 5, lamp: 3, servo: 9, full: 255, soft: 13, hertz: 490, wokwi: "arduino-uno" },
};
export const BESIDE = 10; // the Uno's pin that shares its timer with pin 9
export const UNO_MS = 1000; // its library wants µs

const program = (setup, { before = "", loop = "" } = {}) => `${before}void setup() {\n${setup}\n}\n\nvoid loop() {${loop && `\n${loop}\n`}}\n`;
const LIBRARY = "#include <Servo.h>\nServo arm;\n\n";

/** One program for each step of Build. */
export const PROGRAMS = {
  light: (board, number = board.soft) => program(board === BOARDS.uno ? `  analogWrite(3, ${number});  // of 255` : `  ledcAttach(4, 20000, 10);  // pin, Hz, bits\n  ledcWrite(4, ${number});${" ".repeat(Math.max(1, 12 - String(number).length))}// of 1024`, { loop: "  delay(5000);" }),
  shared: (board) => (board === BOARDS.uno ? program(`  analogWrite(${BESIDE}, 64);  // of 255\n  delay(10000);\n  arm.attach(9);`, { before: LIBRARY }) : program(`  Serial.begin(115200);
  delay(2000);
  ledcAttach(SERVO, 50, 14);
  ledcAttach(LAMP, 50, 14);
  ledcWrite(SERVO, 1229);
  ledcWrite(LAMP, 4096);
  show("1 ");
  ledcChangeFrequency(LAMP, 20000, 10);
  show("2 ");
  ledcDetach(SERVO);
  ledcDetach(LAMP);
  ledcAttach(SERVO, 50, 14);
  ledcAttach(LAMP, 20000, 10);
  ledcWrite(SERVO, 1229);
  ledcWrite(LAMP, 256);
  show("3 ");`, { before: `const int SERVO = 18, LAMP = 4;

void show(const char* line) {
  Serial.print(line);
  Serial.print(ledcReadFreq(SERVO));
  Serial.print(" ");
  Serial.println(ledcReadFreq(LAMP));
}

` })),
  arm: (board, ms = SERVO.middle) => (board === BOARDS.uno ? program(`  arm.attach(9);\n  arm.writeMicroseconds(${Math.round(ms * UNO_MS)});`, { before: LIBRARY }) : program(`  ledcAttach(18, 50, 14);  // pin, Hz, bits\n  ledcWrite(18, ${pulse(ms, BITS)});     // ${ms === SERVO.middle ? "1.5 ms" : "of 16384"}`)),
};

const PLACES = { // the board's name there, its kind, and how far right and down LED, resistor and servo stand
  esp: ["esp", "board-esp32-devkit-c-v4", [220, 10], [130, 80], [200, 150]], s3: ["esp", "board-esp32-s3-devkitc-1", [240, 10], [150, 80], [220, 150]], uno: ["uno", "wokwi-arduino-uno", [100, -150], [0, -60], [320, -40]],
};
/** The circuit of Build for Wokwi, as its page diagram.json wants it. There the simulated board feeds the simulated servo. */
export function plan(which) {
  const [id, type, ...places] = PLACES[which];
  const [lamp, ohms, servo] = places.map(([left, top]) => ({ left, top }));
  const { lamp: pin, servo: order } = BOARDS[which];
  const [plus, monitor] = which === "uno" ? ["5V", []] : [which === "s3" ? "5V.1" : "5V", [[`${id}:TX`, "$serialMonitor:RX", "", []], [`${id}:RX`, "$serialMonitor:TX", "", []]]];
  return JSON.stringify({
    version: 1, author: "", editor: "wokwi",
    parts: [{ type, id, top: 0, left: 0, attrs: {} }, { type: "wokwi-led", id: "led", ...lamp, attrs: {} }, { type: "wokwi-resistor", id: "ohms", ...ohms, attrs: { value: "330" } }, { type: "wokwi-servo", id: "servo", ...servo, attrs: {} }],
    connections: [...monitor, [`${id}:${pin}`, "ohms:1", "green", []], ["ohms:2", "led:A", "green", []], ["led:C", `${id}:GND.1`, "black", []], [`${id}:${order}`, "servo:PWM", "green", []], [`${id}:${plus}`, "servo:V+", "red", []], ["servo:GND", `${id}:GND.1`, "black", []]],
  }, null, 2);
}
