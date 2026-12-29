// The programs of this lesson. SHOWN are the few lines that stand in the pictures. BUILD are the whole ones for an ESP32, to be copied: `plain`, and `watched` with a watchdog.

export const SHOWN = {
  flags: `void drive() { isMoving = true; }
void stop()  { isMoving = false;
               isStopped = true; }
void fault() { hasError = true; }`,
  go: `void go(State next) {
  if (state == DRIVE) motorOff();
  state = next;
  if (state == DRIVE) motorOn();
}
if (state == DRIVE) holdSpeed();`,
  hangs: `void loop() {
  if (silence() > 500) motorOff();
  while (!answer()) { }
}`,
  feeds: (place) => `void loop() {
${place === "first" ? "  feedDog();\n" : ""}  readWheels();
  readDistance();
  drive();
${place === "end" ? "  if (allReported()) feedDog();\n" : ""}}${place === "timer" ? "\nvoid onTimer() { feedDog(); }" : ""}`,
  useless: `void loop() {
  readWheels();
  callSensor();
  while (!answer()) feedDog();
  drive();
  feedDog();
}`,
};

export const [LIMIT, SHORT, EACH, DOG] = [500, 400, 100, 2000]; // ms: without a command, the shorter limit of the last screen, between two commands, and of the watchdog

const LOOP = `  switch (state) {
    case READY:
      if (forward) go(DRIVE, "forward");
      if (key == 'f') go(LOCKED, "fault");
      break;
    case DRIVE:
      if (now - lastCommand >= LIMIT) {
        go(READY, "silence");
        Serial.printf("%lu ms after the finger\\n", now - letGo);
      }
      if (key == 'f') go(LOCKED, "fault");
      break;
    case LOCKED:
      if (key == 'g') go(READY, "go");
      break;
  }`;

const whole = (watched) => `${watched ? "#include <esp_system.h>\n#include <esp_task_wdt.h>\n\n" : ""}const int RED = 18, YELLOW = 19, GREEN = 21, BUTTON = 23;
const uint32_t LIMIT = ${LIMIT};  // ms without a command, then stop
enum State { READY, DRIVE, LOCKED };
const char* NAMES[] = { "READY", "DRIVE", "LOCKED" };
State state;
uint32_t lastCommand = 0, lastSent = 0, lastTurn = 0, letGo = 0;

void go(State next, const char* why) {
  digitalWrite(GREEN, LOW);  // on leaving: the motor is off
  state = next;
  digitalWrite(YELLOW, state == READY ? HIGH : LOW);
  digitalWrite(RED, state == LOCKED ? HIGH : LOW);
  Serial.printf("%s: %s\\n", NAMES[state], why);
}

void setup() {
  Serial.begin(115200);
  pinMode(RED, OUTPUT);
  pinMode(YELLOW, OUTPUT);
  pinMode(GREEN, OUTPUT);
  pinMode(BUTTON, INPUT_PULLUP);
${watched ? `  bool bitten = esp_reset_reason() == ESP_RST_TASK_WDT;
  go(LOCKED, bitten ? "the watchdog" : "power on");
  esp_task_wdt_config_t dog = { .timeout_ms = ${DOG}, .idle_core_mask = 1, .trigger_panic = true };
  esp_task_wdt_reconfigure(&dog);
  esp_task_wdt_add(NULL);  // from now on this loop has to feed it` : `  go(LOCKED, "power on");`}
}

void loop() {
  uint32_t now = millis();
  bool forward = false;
  if (digitalRead(BUTTON) == LOW) {  // the held button is the remote
    letGo = now;
    if (now - lastSent >= ${EACH}) {
      lastSent = lastCommand = now;
      forward = true;
    }
  }
  int key = Serial.read();  // a letter from the Serial Monitor, or -1
  if (key == 'h') {
    Serial.println("hangs");
    while (true) { }
  }

${LOOP}
  if (state == DRIVE && now - lastTurn >= 150) {  // while in DRIVE: green blinks
    lastTurn = now;
    digitalWrite(GREEN, digitalRead(GREEN) == LOW ? HIGH : LOW);
  }
${watched ? "  esp_task_wdt_reset();  // all is done, so feed the watchdog\n" : ""}}
`;

export const BUILD = { plain: whole(false), watched: whole(true) };
/** The lines of them that the pictures of Build show. */
export const PARTS = {
  silence: `if (now - lastCommand >= LIMIT) {
  go(READY, "silence");`,
  locked: `case LOCKED:
  if (key == 'g') go(READY, "go");
  break;`,
  hang: `if (key == 'h') {
  Serial.println("hangs");
  while (true) { }
}`,
  short: `const uint32_t LIMIT = ${SHORT};`,
};
