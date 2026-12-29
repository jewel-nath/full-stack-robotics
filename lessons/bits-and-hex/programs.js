// What people type or paste in Build. Every line and every answer was run in Python 3.14, on Windows and in Pyodide's console in a browser.

import { ONE_OFF, TWO_OFF, written } from "./bits.js";

/** A line, and what Python says to it. */
export const PYTHON = [["0x1F", "31"], ["bin(6)", "'0b110'"], ["0x41 & 0x40", "64"], ["0x41 & ~0x40", "1"], ["0.1 + 0.2", "0.30000000000000004"]];

export const call = (frame) => `read("${written(frame)}")`;
export const PROGRAM = `def two(b, n):
    value = b[n + 1] * 256 + b[n]
    if value >= 32768:
        value = value - 65536
    return value

def read(text):
    b = bytes.fromhex(text)
    print("heading", two(b, 3) / 100)
    print("pitch", two(b, 5) / 100)
    print("roll", two(b, 7) / 100)
    print("up", two(b, 13))
    print("sum", hex(sum(b[2:18]) & 0xFF))
    print("sent", hex(b[18]))

read("AA AA DE 01 00 92 FF 25 08 8D"
     " FE EC FF D1 03 00 00 00 E7")`;
export const ANSWERS = { 8: "0.01", 9: "-1.1", 10: "20.85", 11: "977", 12: "0xe7", 13: "0xe7" }; // what each line of the program prints behind its word, by its number from 0
export const COPIES = { program: PROGRAM, one: call(ONE_OFF), two: call(TWO_OFF) };
