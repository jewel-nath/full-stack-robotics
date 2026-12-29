// The programs of this lesson. SHOWN are the few lines that stand in the pictures. BUILD are whole ones, to be copied, for an ESP32 or an Arduino Uno: the circuit is that of "Two jobs at once".

export const SHOWN = {
  polling: `bool before = false;
void loop() {
  bool high = digitalRead(4) == HIGH;
  if (high && !before) count = count + 1;
  before = high;
}`,
  doorbell: `void onPulse() {
  count = count + 1;
}
void loop() {
  speed = way / time;
  drive(speed);
}`,
  edge: (mode) => `void setup() {
  attachInterrupt(
    digitalPinToInterrupt(23),
    onCall, ${mode});
}`,
  inside: { // what somebody puts into the ISR
    count: "void onPulse() {\n  count = count + 1;\n}",
    wait: "void onPulse() {\n  count = count + 1;\n  delay(10);\n}",
    print: "void onPulse() {\n  count = count + 1;\n  Serial.println(count);\n}",
    sum: "void onPulse() {\n  count = count + 1;\n  findTheWay();   // 3 ms\n}",
  },
  flag: (volatile) => `${volatile ? "volatile " : ""}bool pressed = false;
void onPress() { pressed = true; }
void waitForStart() {
  while (!pressed) { }
}`,
  copy: "uint32_t copy = count;",
  cured: "noInterrupts();\nuint32_t copy = count;\ninterrupts();",
  bounce: {
    bare: "void onPress() {         // FALLING\n  count = count + 1;\n}",
    quiet: "void onPress() {         // FALLING\n  uint32_t now = millis();\n  if (now - last >= 20) count = count + 1;\n  last = now;\n}",
    half: "void onPress() {         // CHANGE\n  uint32_t now = millis();\n  if (now - last >= 20) {\n    down = !down;\n    if (down) count = count + 1;\n  }\n  last = now;\n}",
  },
  beat: { // where the pulses are read
    loop: "void loop() {\n  if (millis() - last >= 10) {\n    last = millis();\n    way = count;\n  }\n}",
    timer: "volatile uint32_t way; volatile bool ready;\nvoid onTimer() {         // every 10 ms\n  way = count;\n  ready = true;\n}\nvoid loop() {\n  if (ready) { ready = false; control(); }\n}",
  },
  look: `void look() {
  bool low = digitalRead(BUTTON) == LOW;
  if (low && !before) looked = looked + 1;
  before = low;
}`,
  echo: `void onEcho() {
  echoAt = micros();
  Serial.println(echoAt);
  heard = true;
}`,
  missed: `void loop() {      // one round: 20 ms
  bool high = digitalRead(4) == HIGH;
  if (high && !before) count = count + 1;
  before = high;
  otherJobs();
}`,
};

const HEAD = `#ifndef ESP32
#define IRAM_ATTR  // only an ESP32 knows this word
#endif
// Arduino Uno: 8, 9, 10, 2
const int A = 18, B = 19, C = 21, BUTTON = 23;
uint32_t looked = 0;  // presses that loop() has seen
bool before = false;

void turn(int light) {
  digitalWrite(light, digitalRead(light) == LOW ? HIGH : LOW);
}

void look() {
  bool low = digitalRead(BUTTON) == LOW;
  if (low && !before) looked = looked + 1;
  before = low;
}
`;

const CALLED = { // the ISR of each program, and for which edge
  many: ["FALLING", `volatile uint32_t called = 0;

void IRAM_ATTR onPress() {
  called = called + 1;
  turn(C);
}
`],
  quiet: ["FALLING", `volatile uint32_t called = 0, last = 0;

void IRAM_ATTR onPress() {
  uint32_t now = millis();
  if (now - last >= 20) {
    called = called + 1;
    turn(C);
  }
  last = now;
}
`],
  half: ["CHANGE", `volatile uint32_t called = 0, last = 0;
volatile bool down = false;

void IRAM_ATTR onPress() {
  uint32_t now = millis();
  if (now - last >= 20) {
    down = !down;
    if (down) {
      called = called + 1;
      turn(C);
    }
  }
  last = now;
}
`],
};

const setup = (edge) => `void setup() {
  Serial.begin(115200);
  pinMode(A, OUTPUT);
  pinMode(B, OUTPUT);
  pinMode(C, OUTPUT);
  pinMode(BUTTON, INPUT_PULLUP);${edge ? `\n  attachInterrupt(digitalPinToInterrupt(BUTTON), onPress, ${edge});` : ""}
}
`;

/** With CHANGE, loop() also sets `down` to what the pin says in a quiet moment, in case a call was lost. */
const loop = (edge) => `void loop() {
  look();
  turn(A);
  delay(600);
  turn(B);
  delay(600);
${edge ? `  noInterrupts();
${edge === "CHANGE" ? "  if (millis() - last >= 20) down = digitalRead(BUTTON) == LOW;\n" : ""}  uint32_t copy = called;
  interrupts();
` : ""}  Serial.print("looked: ");
  Serial.${edge ? "print" : "println"}(looked);
${edge ? `  Serial.print("  called: ");
  Serial.println(copy);
` : ""}}
`;

/** `looks` only looks once in each round. The other three have an interrupt too, and both count. */
export const BUILD = {
  looks: [HEAD, setup(), loop()].join("\n"),
  ...Object.fromEntries(Object.entries(CALLED).map(([name, [edge, isr]]) => [name, [HEAD, isr, setup(edge), loop(edge)].join("\n")])),
};
/** What stands on the stage in Build: the ISR alone. */
export const ISR = Object.fromEntries(Object.entries(CALLED).map(([name, [, isr]]) => [name, isr.slice(isr.indexOf("void")).trimEnd()]));
