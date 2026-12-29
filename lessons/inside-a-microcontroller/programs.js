// The programs of Build for the three boards, and where each board keeps its registers. The learner chooses the board once, and every address, pin and line follows.
// Addresses: ESP32 Technical Reference Manual 5.9, tables 6.12; for the S3 gpio_reg.h and reg_base.h of ESP-IDF; for the Uno the ATmega328P's data sheet, 13.4.

/** `set`, `clear` and `read` are addresses. The ESP32s have a register that only sets and one that only clears. The Uno has one for both, so there a line reads, changes and writes. */
export const BOARDS = {
  esp: { name: "ESP32", volts: 3.3, box: "uint32_t", set: "0x3FF44008", clear: "0x3FF4400C", read: "0x3FF4403C", button: 18, rounds: 1000000, wokwi: "esp32" },
  s3: { name: "ESP32-S3", volts: 3.3, box: "uint32_t", set: "0x60004008", clear: "0x6000400C", read: "0x6000403C", button: 18, rounds: 1000000, wokwi: "esp32-s3" },
  uno: { name: "Arduino Uno", volts: 5, box: "uint8_t", set: "0x2B", clear: "0x2B", read: "0x29", button: 7, rounds: 10000, wokwi: "arduino-uno" },
};
export const LAMP = 4; // the pin of the LED, on every board

const at = (board, address) => `*(volatile ${board.box}*)${address}`;
/** The line that makes a pin a 1, or a 0. */
export const on = (board, bit = LAMP) => `${at(board, board.set)} ${board === BOARDS.uno ? "|=" : "="} 1 << ${bit};`;
export const off = (board, bit = LAMP) => (board === BOARDS.uno ? `${at(board, board.clear)} &= ~(1 << ${bit});` : `${at(board, board.clear)} = 1 << ${bit};`);

const program = (setup, loop = "") => `void setup() {\n${setup}\n}\n\nvoid loop() {\n${loop}${loop && "\n"}}\n`;

/** One program for each step of Build, by the name of what it does. */
export const PROGRAMS = {
  blink: (board, bit = LAMP) => program(`  pinMode(${LAMP}, OUTPUT);`, `  ${on(board, bit)}\n  delay(500);\n  ${off(board, bit)}\n  delay(500);`),
  wrong: (board) => PROGRAMS.blink(board, LAMP + 1),
  button: (board) => program(`  Serial.begin(115200);\n  pinMode(${board.button}, INPUT_PULLUP);`, `  ${board.box} all = ${at(board, board.read)};\n  Serial.println((all & (1 << ${board.button})) != 0);\n  delay(300);`),
  race: (board) => program(`  Serial.begin(115200);
  delay(1000);
  pinMode(${LAMP}, OUTPUT);
  uint32_t a = micros();
  for (uint32_t i = 0; i < ${board.rounds}; i++) {
    digitalWrite(${LAMP}, HIGH);
    digitalWrite(${LAMP}, LOW);
  }
  uint32_t b = micros();
  for (uint32_t i = 0; i < ${board.rounds}; i++) {
    ${on(board)}
    ${off(board)}
  }
  uint32_t c = micros();
  Serial.println(b - a);
  Serial.println(c - b);`),
  steady: (board) => program(`  pinMode(${LAMP}, OUTPUT);\n  ${on(board)}`),
  beats: (board) => program(`  pinMode(${LAMP}, OUTPUT);${board === BOARDS.uno ? "\n  noInterrupts();" : ""}\n  while (true) {\n    ${on(board)}\n    ${off(board)}\n  }`),
};

const WOKWI = { // the board's name there, its kind, and how far right and down LED, resistor and button stand
  esp: ["esp", "board-esp32-devkit-c-v4", [220, 10], [130, 80], [200, 150]], s3: ["esp", "board-esp32-s3-devkitc-1", [240, 10], [150, 80], [220, 150]], uno: ["uno", "wokwi-arduino-uno", [100, -150], [0, -60], [180, -100]],
};
/** The circuit of Build for Wokwi, as its page diagram.json wants it. */
export function plan(which) {
  const [id, type, ...places] = WOKWI[which];
  const [lamp, ohms, key] = places.map(([left, top]) => ({ left, top }));
  const { button } = BOARDS[which];
  const monitor = which === "uno" ? [] : [[`${id}:TX`, "$serialMonitor:RX", "", []], [`${id}:RX`, "$serialMonitor:TX", "", []]];
  return JSON.stringify({
    version: 1, author: "", editor: "wokwi",
    parts: [{ type, id, top: 0, left: 0, attrs: {} }, { type: "wokwi-led", id: "led", ...lamp, attrs: {} }, { type: "wokwi-resistor", id: "ohms", ...ohms, attrs: { value: "330" } }, { type: "wokwi-pushbutton", id: "button", ...key, attrs: {} }],
    connections: [...monitor, [`${id}:4`, "ohms:1", "green", []], ["ohms:2", "led:A", "green", []], ["led:C", `${id}:GND.1`, "black", []], [`${id}:${button}`, "button:1.l", "green", []], ["button:2.l", `${id}:GND.1`, "black", []]],
  }, null, 2);
}
