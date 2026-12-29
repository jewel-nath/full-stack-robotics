// The programs of this lesson. Those of Learn and Practice are run by ../drawing/machine.js as they stand here, and those of Build by whoever builds, on Compiler Explorer.

/** The same function in three ways: it gets copies, addresses, or a second name. */
const encoders = (sign, star, and) => `void readBoth(int${sign} left, int${sign} right) {
  ${star}left = 640;
  ${star}right = 655;
}
int left = 0;
int right = 0;
readBoth(${and}left, ${and}right);`;

export const PROGRAMS = {
  row: `int left = 120;  // the left motor
int right = 80;
left = 130;`,
  copy: `int left = 120;
int old = left;
left = 130;`,
  address: `int left = 120;
int right = 80;
int* p = &left;
p = &right;`,
  there: `int left = 120;
int* p = &left;
int copy = *p;
*p = 99;`,
  copies: encoders("", "", ""),
  pointers: encoders("*", "*", "&"),
  names: encoders("&", "", ""),
  loop: `int16_t readings[4];
for (int i = 0; i < 4; i++) {
  readings[i] = 200 + i;
}`,
  past: `struct Robot {
  int16_t readings[4];
  int16_t speed;
};
Robot robot = {{0, 0, 0, 0}, 50};
for (int i = 0; i <= 4; i++) {
  robot.readings[i] = 200 + i;
}`,
  gone: `int* measure() {
  int value = 42;
  return &value;
}
void other() {
  int noise = 7;
}
int* p = measure();
other();
int got = *p;`,
  nowhere: `int* p = nullptr;
int got = *p;`,

  // Practice
  follow: `int a = 5;
int b = 8;
int* p = &a;
*p = b;
p = &b;
*p = 3;`,
  crash: `int distance = 300;
bool found = false;
int* nearest = nullptr;
if (found) {
  nearest = &distance;
}
int way = *nearest;`,
};

/** The robot whose index is one too large, and one more line that writes its speed out. What came of it was seen with g++ 13.3 on 2026-12-29: as it stands, and with -O2. */
export const TOLD = { source: `${PROGRAMS.past}\nstd::cout << robot.speed;`, plain: "204", fast: "50" };

/** What a type does with its boxes: a number in it, and the line that puts it there. */
export const TYPES = {
  tiny: { type: "uint8_t", value: "200" }, two: { type: "int16_t", value: "1500" }, int: { type: "int", value: "1500" }, float: { type: "float", value: "7.4" },
};
export const declared = (which) => `${TYPES[which].type} x = ${TYPES[which].value};`;

export const READINGS = [310, 305, 298, 402]; // cm, assumed
/** An array, and the line that takes one element out of it. */
export const array = (type, i) => `${type} dist[4] = {${READINGS.join(", ")}};\n${type} one = dist[${i}];`;

const whole = (inside, before = "") => `#include <iostream>

${before}int main() {
${inside}
}
`;
const swapped = (name) => `  ${name};
  std::cout << left << " " << right << "\\n";`;

export const BUILD = {
  first: whole(`  int left = 120;
  std::cout << left << "\\n";`),
  boxes: whole(`  int ticks[4] = {10, 20, 30, 40};
  std::cout << (long)&ticks[0] << "\\n";
  std::cout << (long)&ticks[1] << "\\n";
  std::cout << (long)&ticks[3] << "\\n";`),
  swap: whole(`  int left = 120, right = 80;
${swapped("swapCopies(left, right)")}
${swapped("swapThere(&left, &right)")}
${swapped("swapNames(left, right)")}`, `void swapCopies(int a, int b) {
  int kept = a;  a = b;  b = kept;
}
void swapThere(int* a, int* b) {
  int kept = *a;  *a = *b;  *b = kept;
}
void swapNames(int& a, int& b) {
  int kept = a;  a = b;  b = kept;
}

`),
  past: `#include <cstdint>
#include <iostream>

struct Robot {
  int16_t readings[4];
  int16_t speed;
};

int main() {
  Robot robot = {{0, 0, 0, 0}, 50};
  for (int i = 0; i <= 4; i++) {
    robot.readings[i] = 200 + i;
  }
  std::cout << robot.speed << "\\n";
}
`,
  nowhere: `void setup() {
  Serial.begin(115200);
  delay(1000);
  int* volatile p = nullptr;
  Serial.println("before");
  Serial.println(*p);
  Serial.println("after");
}

void loop() {
}
`,
};
/** The line of a program in which these words stand, counted from 1. */
export const lineOf = (source, words) => source.split("\n").findIndex((one) => one.includes(words)) + 1;
