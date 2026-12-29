// The two programs of Build, as the page shows them. Both were run with a stand-in for board and sensor, not on a real one: see goals.md.

export const SONAR_PROGRAM = `// How far away is it? HC-SR04 on an ESP32, the middle one of three readings.
const int TRIG_PIN = 18, ECHO_PIN = 4;  // the echo comes through the divider
const float UNKNOWN = -1;               // no answer is no distance
float last[3] = {UNKNOWN, UNKNOWN, UNKNOWN};
int next = 0;

float readCm() {
  digitalWrite(TRIG_PIN, HIGH);         // 10 µs: call now
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  unsigned long us = pulseIn(ECHO_PIN, HIGH, 30000);  // 0 if nothing came
  float cm = us * 0.0343 / 2;
  return (cm < 2 || cm > 400) ? UNKNOWN : cm;
}

float middleOfThree() {
  float a = last[0], b = last[1], c = last[2];
  return max(min(a, b), min(max(a, b), c));
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
}

void loop() {
  last[next] = readCm();
  next = (next + 1) % 3;
  float cm = middleOfThree();
  if (cm == UNKNOWN) Serial.println("I do not know");
  else Serial.println(cm, 1);
  delay(60);                            // let old echoes die away
}
`;

export const LASER_PROGRAM = `// How far away is it? VL53L0X on an ESP32, with Pololu's library "VL53L0X".
#include <Wire.h>
#include <VL53L0X.h>
const int SDA_PIN = 21, SCL_PIN = 22;   // on many ESP32 boards. Look at yours
const int MOST = 1200;                  // mm: its maker promises no more
VL53L0X eye;

void setup() {
  Serial.begin(115200);
  Wire.begin(SDA_PIN, SCL_PIN);
  eye.setTimeout(500);
  if (!eye.init()) {
    Serial.println("No sensor. Look at the four wires.");
    while (true) delay(1000);
  }
  eye.startContinuous();
}

void loop() {
  int mm = eye.readRangeContinuousMillimeters();
  if (mm > MOST) Serial.println("I do not know");  // 8190, 8191, 65535
  else Serial.println(mm / 10.0, 1);
  delay(60);
}
`;
