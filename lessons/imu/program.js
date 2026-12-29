// The program of Build for an ESP32 with an MPU-6050, as the page shows it. Its registers and scales are from the maker's register map, RM-MPU-6000A.

export const PROGRAM = `// The tilt of an MPU-6050 in degrees. It counts up when the Y arrow on the board goes up.
#include <Wire.h>

const int SDA_PIN = 21, SCL_PIN = 22;  // on many ESP32 boards. Look at yours
const int CHIP = 0x68;                 // the address of the sensor
const float SHARE = 0.98;              // how much the gyro is trusted
const bool TAKE_AWAY = false;          // true: the gyro's offset is taken away

float along, up, rate;                 // in g, in g, in degrees per second
float zero = 0, offset = 0;            // found while it lies still on the table
float gyro = 0, both = 0;              // angles: the gyro alone, and both together
unsigned long began, last, shown;

void tell(byte place, byte value) {
  Wire.beginTransmission(CHIP);
  Wire.write(place);
  Wire.write(value);
  Wire.endTransmission();
}

int16_t number() {                     // two bytes, the high one first
  byte high = Wire.read();
  byte low = Wire.read();
  return (high << 8) | low;
}

bool look() {
  Wire.beginTransmission(CHIP);
  Wire.write(0x3B);                    // here its readings begin
  Wire.endTransmission(false);
  if (Wire.requestFrom(CHIP, 14) != 14) return false;
  number();                            // push along X, not needed
  along = number() / 16384.0;          // push along Y
  up = number() / 16384.0;             // push along Z
  number();                            // temperature, not needed
  rate = number() / 131.0;             // turning about X
  number();
  number();
  return true;
}

float tilt() { return atan2(along, up) * 180 / PI - zero; }

void setup() {
  Serial.begin(115200);
  Wire.begin(SDA_PIN, SCL_PIN);
  tell(0x6B, 0);                       // wake up
  tell(0x1A, 3);                       // its own low-pass filter, 44 Hz
  delay(1000);
  if (!look()) {
    Serial.println("No answer. Look at the four wires.");
    while (true) delay(1000);
  }
  float angles = 0, rates = 0;
  for (int n = 0; n < 200; n++) {      // two seconds at rest
    look();
    angles += tilt();
    rates += rate;
    delay(10);
  }
  zero = angles / 200;
  Serial.printf("On the table: %.1f degrees. Gyro at rest: %.2f degrees per second\\n", zero, rates / 200);
  if (TAKE_AWAY) offset = rates / 200;
  Serial.println("seconds  tilt  gyro  both");
  began = shown = last = micros();
}

void loop() {
  if (micros() - last < 10000) return; // 100 times a second
  if (!look()) return;
  unsigned long now = micros();
  float dt = (now - last) / 1000000.0; // measured, not assumed
  last = now;
  float turned = (rate - offset) * dt;
  gyro += turned;
  both = SHARE * (both + turned) + (1 - SHARE) * tilt();
  if (now - shown < 500000) return;    // twice a second is enough to read
  shown = now;
  Serial.printf("%.1f  %.1f  %.1f  %.1f\\n", (now - began) / 1000000.0, tilt(), gyro, both);
}
`;
