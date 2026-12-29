// The program of Build for an ESP32 with an MPU-6050, as the page shows it. Its registers and scales are from the maker's register map, RM-MPU-6000A.

export const PROGRAM = `// Finds zero and scale of the accelerometer in an MPU-6050. Hold it still on each of its six sides.
#include <Wire.h>

const int SDA_PIN = 21, SCL_PIN = 22;  // on many ESP32 boards. Look at yours
const int CHIP = 0x68;                 // the address of the sensor

float seen[3][2];                      // what X, Y and Z said, in g: arrow up, arrow down
bool has[3][2];
int missing = 6;
float zero[3], scale[3];

void tell(byte place, byte value) {
  Wire.beginTransmission(CHIP);
  Wire.write(place);
  Wire.write(value);
  Wire.endTransmission();
}

bool look(float g[3]) {
  Wire.beginTransmission(CHIP);
  Wire.write(0x3B);                    // here its readings begin
  Wire.endTransmission(false);
  if (Wire.requestFrom(CHIP, 6) != 6) return false;
  for (int axis = 0; axis < 3; axis++) {
    byte high = Wire.read();           // two bytes, the high one first
    byte low = Wire.read();
    g[axis] = (int16_t)((high << 8) | low) / 16384.0;
  }
  return true;
}

bool still(float mean[3]) {            // the mean of one second, and whether it lay still
  float low[3], high[3], sum[3] = {0, 0, 0}, g[3];
  for (int n = 0; n < 100; n++) {
    if (!look(g)) return false;
    for (int axis = 0; axis < 3; axis++) {
      sum[axis] += g[axis];
      if (n == 0 || g[axis] < low[axis]) low[axis] = g[axis];
      if (n == 0 || g[axis] > high[axis]) high[axis] = g[axis];
    }
    delay(10);
  }
  bool calm = true;
  for (int axis = 0; axis < 3; axis++) {
    mean[axis] = sum[axis] / 100;
    if (high[axis] - low[axis] > 0.08) calm = false;
  }
  return calm;
}

void keep(const float mean[3]) {       // is one arrow upright, and the other two level?
  for (int axis = 0; axis < 3; axis++) {
    if (fabs(mean[(axis + 1) % 3]) > 0.2 || fabs(mean[(axis + 2) % 3]) > 0.2) continue;
    int down = mean[axis] < 0;
    if (has[axis][down]) return;
    has[axis][down] = true;
    seen[axis][down] = mean[axis];
    missing--;
    Serial.printf("%c %s: %.3f g. Still missing: %d\\n", 'X' + axis, down ? "down" : "up", mean[axis], missing);
  }
}

void work_out() {
  for (int axis = 0; axis < 3; axis++) {
    float up = seen[axis][0], down = seen[axis][1];
    zero[axis] = (up + down) / 2;
    scale[axis] = (up - down) / 2;
    Serial.printf("%c: zero %.3f g, scale %.3f\\n", 'X' + axis, zero[axis], scale[axis]);
  }
  Serial.println("Now hold it at a slant, and still.");
}

void setup() {
  Serial.begin(115200);
  Wire.begin(SDA_PIN, SCL_PIN);
  tell(0x6B, 0);                       // wake up
  tell(0x1A, 3);                       // its own low-pass filter, 44 Hz
  delay(1000);
  float g[3];
  while (!look(g)) {
    Serial.println("No answer. Look at the four wires.");
    delay(1000);
  }
  Serial.println("Hold it still, one arrow upright.");
}

void loop() {
  float mean[3];
  if (!still(mean)) return;            // somebody is turning it
  if (missing > 0) {
    keep(mean);
    if (missing == 0) work_out();
    return;
  }
  float raw = 0, mended = 0;           // the three squares, added up
  for (int axis = 0; axis < 3; axis++) {
    float g = (mean[axis] - zero[axis]) / scale[axis];
    raw += mean[axis] * mean[axis];
    mended += g * g;
  }
  Serial.printf("together: %.3f g as it says, %.3f g calibrated\\n", sqrt(raw), sqrt(mended));
}
`;
