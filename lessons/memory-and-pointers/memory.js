// The numbers of this lesson. What a program does is not here: ../drawing/machine.js runs it.

import { run } from "../drawing/machine.js";
import { BUILD, PROGRAMS, READINGS, array, lineOf } from "./programs.js";

export const START = 1000; // the number of the first box in the pictures: assumed. Real ones are larger

/** The smallest and the largest number in so many boxes of 8 bits, with a sign or without. */
export const range = (boxes, signed = true) => (signed ? [-(2 ** (8 * boxes - 1)), 2 ** (8 * boxes - 1) - 1] : [0, 2 ** (8 * boxes) - 1]);
export const INT = { esp32: 4, uno: 2 }; // boxes of an int: Espressif's migration guide 5.0 and Arduino's reference, and both compilers agree (2026-12-29)

// ---- a wheel that is counted ----

export const TURN = 1320; // counts for one turn of the wheel: 4 × 11 × a gear of 30, Robotics Wiki, "DC gear motor"
/** What stands in an int16_t after so many turns: a number that is too large keeps its last 16 bits. */
export const counted = (turns) => run(`int16_t count = ${Math.round(turns * TURN)};`).steps.at(-1).cells[0].value;
export const fullAfter = (boxes, turn = TURN) => (range(boxes)[1] + 1) / turn; // turns

// ---- an array ----

export const LENGTH = READINGS.length;
export const element = (type, i) => {
  const { cells } = run(array(type, i)).steps.at(-1);
  return { size: cells[i].size, address: cells[i].at, value: cells[i].value };
};

// ---- the memory of an ESP32, Espressif, "Memory Types" ----

export const KB = 1024;
export const RAM = { all: 520 * KB, data: 320 * KB, fixed: 160 * KB }; // fixed: at most so much for variables outside all functions
export const STACK = 8192; // bytes for loop() and the functions that it calls, where nobody has changed it: arduino-esp32, main.cpp
export const PICTURE = 320 * 240 * 2; // bytes of a small camera picture with 2 bytes for each dot

// ---- Practice and Build ----

export const FAR = { type: "int32_t", count: 10, start: 2000, asked: 6 };
export const SCAN = { count: 3000, boxes: 3000 * INT.esp32 };
export const NAMED = lineOf(BUILD.past, "readings[i] ="); // the line that the sanitizer names
export const APART = 3 * 4; // boxes from element 0 to element 3 of an int, in Build
const [last] = run(PROGRAMS.follow).steps.at(-1).cells;

export const show = (value) => String(value).replace("-", "−").replace(/\B(?=(\d{3})+(?!\d))/g, ",");

const kinds = (rows) => (value) => rows.find(([, one]) => value === one)?.[0] ?? "wrong";
export const judgeFar = kinds([["right", FAR.start + FAR.asked * 4], ["plain", FAR.start + FAR.asked], ["short", FAR.start + FAR.asked * 2], ["fromOne", FAR.start + (FAR.asked - 1) * 4]]);
export const judgeFollow = kinds([["right", last.value], ["last", 3], ["first", 5], ["address", START], ["address", START + 4]]);
export const judgeScan = kinds([["right", SCAN.boxes], ["count", SCAN.count], ["uno", SCAN.count * INT.uno], ["bits", SCAN.boxes * 8]]);
export const judgeApart = kinds([["right", APART], ["count", 3], ["four", 16], ["one", 4]]);
export const judgeNamed = kinds([["right", NAMED], ["cause", NAMED - 1], ["prints", lineOf(BUILD.past, "cout")]]);
