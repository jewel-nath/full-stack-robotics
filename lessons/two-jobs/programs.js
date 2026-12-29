// The programs of this lesson. SHOWN are the few lines that stand in the pictures. BUILD are whole ones, to be copied: for an ESP32 or an Arduino Uno, and in Python for a computer.

export const SHOWN = {
  waits: (ms) => `void loop() {
  if (distance() < 0.3) stop();
  light(true);
  delay(${ms});
  light(false);
  delay(${ms});
}`,
  clock: `uint32_t last = 0;
void loop() {
  uint32_t now = millis();
  if (now - last >= 500) {
    last = now;
    turnLight();
  }
}`,
  both: (a, b) => `void loop() {
  uint32_t now = millis();
  if (now - lastA >= ${a}) turnA();
  if (now - lastB >= ${b}) turnB();
  if (distance() < 0.3) stop();
}`,
  end: `if (now >= next) turnLight();        // A
if (now - last >= 500) turnLight();  // B`,
  drift: `last = now;     // A: from this moment on
last += 500;    // B: from when it was due`,
  round: ({ echo, print }) => `void loop() {
  if (pressed()) motorsOff();
  lights();${echo ? "\n  waitForEcho();" : ""}${print ? "\n  Serial.println(line);" : ""}
}`,
  speed: (measured) => `if (now - last >= 10) {
  speed = way / ${measured ? "(now - last)" : "10"}; // mm per ms
  last = now;
}`,
  pieces: `uint32_t ms = millis() - since;
if (pressed()) motorsOff();
if (state == DRIVE && atWall()) go(WAIT);
if (state == WAIT && ms >= 500) go(SCAN);
if (state == SCAN && ms >= 300) go(TURN);
if (state == TURN && ms >= 800) go(DRIVE);`,
  whole: `if (pressed()) motorsOff();
if (atWall()) {
  brake();  delay(500);
  scan();   delay(300);
  turn();   delay(800);
}`,
  gap: `void loop() {
  uint32_t now = millis();
  if (pressed()) motorsOff();
  if (now - lastA >= 500) turnA();
  if (now - lastH >= 2000) horn();
}`,
  late: `if (now - last >= 1000) {
  last = now;
  turnLight();
}`,
  ever: `digitalWrite(TRIG, HIGH);
delayMicroseconds(10);
digitalWrite(TRIG, LOW);
while (digitalRead(ECHO) == LOW) { }
uint32_t from = micros();`,
  jobs: ([a, b, c]) => `void loop() {
  if (pressed()) motorsOff();
  readMotion();    // ${a} ms
  drawDisplay();   // ${b} ms
  waitForEcho();   // ${c} ms
}`,
};

const HEAD = `const int A = 18, B = 19, C = 21, BUTTON = 23;  // Arduino Uno: 8, 9, 10, 7
uint32_t lastA = 0, lastB = 0, lastLook = 0, longest = 0;

void look() {
  uint32_t now = millis();
  if (now - lastLook > longest) {
    longest = now - lastLook;
    Serial.println(longest);  // the longest wait so far, in ms
  }
  lastLook = now;
  digitalWrite(C, digitalRead(BUTTON) == LOW ? HIGH : LOW);
}

void turn(int light) {
  digitalWrite(light, digitalRead(light) == LOW ? HIGH : LOW);
}

bool due(uint32_t& last, uint32_t every) {
  if (millis() - last < every) return false;
  last += every;
  return true;
}

void setup() {
  Serial.begin(115200);
  pinMode(A, OUTPUT);
  pinMode(B, OUTPUT);
  pinMode(C, OUTPUT);
  pinMode(BUTTON, INPUT_PULLUP);
  lastLook = millis();
}
`;

const LOOPS = {
  waits: `void loop() {
  look();
  turn(A);
  delay(600);
  turn(B);
  delay(600);
}`,
  clock: `void loop() {
  look();
  if (due(lastA, 500)) turn(A);
  if (due(lastB, 300)) turn(B);
}`,
  slow: `void loop() {
  look();
  if (due(lastA, 500)) turn(A);
  if (due(lastB, 300)) turn(B);
  delay(30);
}`,
};

const PYTHON_HEAD = `import time
import tkinter

ON, OFF = "yellow", "white"
window = tkinter.Tk()
window.title("Hold the space bar")
paper = tkinter.Canvas(window, width=420, height=160)
paper.pack()
lights = [paper.create_oval(20 + 130 * n, 20, 140 + 130 * n, 140, fill=OFF) for n in range(3)]
A, B, C = lights
space = False

def key(down):
    global space
    space = down

window.bind("<KeyPress-space>", lambda event: key(True))
window.bind("<KeyRelease-space>", lambda event: key(False))

def millis():
    return int(time.monotonic() * 1000)

def delay(ms):
    window.update_idletasks()  # paints, but hears no key
    time.sleep(ms / 1000)

def turn(light):
    paper.itemconfig(light, fill=ON if paper.itemcget(light, "fill") == OFF else OFF)

window.update()  # the window opens first, then the clock starts
last_a = last_b = last_look = millis()
longest = 0

def look():
    global last_look, longest
    now = millis()
    if now - last_look > longest:
        longest = now - last_look
        print(longest)  # the longest wait so far, in ms
    last_look = now
    window.update()  # here, and only here, it hears the keys
    paper.itemconfig(C, fill=ON if space else OFF)
`;

const PYTHON_LOOPS = {
  waits: `while True:
    look()
    turn(A)
    delay(600)
    turn(B)
    delay(600)`,
  clock: `while True:
    look()
    now = millis()
    if now - last_a >= 500:
        last_a += 500
        turn(A)
    if now - last_b >= 300:
        last_b += 300
        turn(B)`,
  slow: `while True:
    look()
    now = millis()
    if now - last_a >= 500:
        last_a += 500
        turn(A)
    if now - last_b >= 300:
        last_b += 300
        turn(B)
    delay(30)`,
};

/** What Wokwi reads as diagram.json: the board, three LEDs with their resistors, and the button, joined as on the breadboard. */
const light = (id, colour, pin, left) => ({
  parts: [
    { type: "wokwi-resistor", id: `r${id}`, top: 40, left, rotate: 90, attrs: { value: "330" } },
    { type: "wokwi-led", id: `led${id}`, top: 110, left: left + 15, attrs: { color: colour } },
  ],
  connections: [[`esp:${pin}`, `r${id}:1`, "green", []], [`r${id}:2`, `led${id}:A`, "green", []], [`led${id}:C`, "esp:GND.2", "black", []]],
});
const three = [light("A", "red", 18, 80), light("B", "yellow", 19, 140), light("C", "green", 21, 200)];
const PARTS = {
  version: 1, author: "Full Stack Robotics", editor: "wokwi",
  parts: [{ type: "board-esp32-devkit-c-v4", id: "esp", top: 0, left: 0, attrs: {} }, { type: "wokwi-pushbutton", id: "button", top: 180, left: 160, attrs: {} }, ...three.flatMap((one) => one.parts)],
  connections: [["esp:TX", "$serialMonitor:RX", "", []], ["esp:RX", "$serialMonitor:TX", "", []], ["esp:23", "button:1.l", "green", []], ["button:2.l", "esp:GND.2", "black", []], ...three.flatMap((one) => one.connections)],
};

export const BUILD = {
  board: Object.fromEntries(Object.entries(LOOPS).map(([name, loop]) => [name, `${HEAD}\n${loop}\n`])),
  python: Object.fromEntries(Object.entries(PYTHON_LOOPS).map(([name, loop]) => [name, `${PYTHON_HEAD}\n${loop}\n`])),
  loops: LOOPS,
  pythonLoops: PYTHON_LOOPS,
  parts: `${JSON.stringify(PARTS, null, 2)}\n`,
};
