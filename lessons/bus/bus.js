// The numbers of this lesson, without any drawing: which levels a byte makes on the wires of UART, I2C and SPI, what a reader makes of them, how long it takes, and how fast a pull-up fills
// a wire. The unit of time is one bit. Levels are written as edges, [time, level], each holding until the next. What is assumed says so.

/** The level that these edges have left at a time. */
export const levelAt = (edges, time) => edges.reduce((now, [from, level]) => (from <= time ? level : now), edges[0][1]);
/** Edges from the levels of bits that follow each other, the first one beginning at `from`. */
const following = (levels, from = 0) => levels.map((level, n) => [from + n, level]);

export const LOWEST = [1, 2, 4, 8, 16, 32, 64, 128]; // what each place of a byte counts, in the order of UART
export const HIGHEST = LOWEST.toReversed(); // and in that of I2C and SPI
export const bitsOf = (byte, places = LOWEST) => places.map((place) => (byte & place ? 1 : 0));
export const valueOf = (bits, places = LOWEST) => bits.reduce((sum, bit, n) => sum + bit * places[n], 0);
/** The places that make a number: "1 + 64". */
export const placesOf = (byte, places = LOWEST) => places.filter((place) => byte & place).join(" + ") || "0";
/** The letter that ASCII gives a number, or "" where there is none that can be seen. */
export const letterOf = (byte) => (byte > 32 && byte < 127 ? String.fromCharCode(byte) : "");
export const codeOf = (letter) => letter.charCodeAt(0);
export const hex = (byte) => `0x${byte.toString(16).toUpperCase().padStart(2, "0")}`;

// ---- UART ----

export const FRAME = 10; // bits for one byte: start, eight of data, stop
/** The ten levels of one byte: start 0, the lowest bit first, stop 1. */
export const uart = (byte) => [0, ...bitsOf(byte), 1];
/** The same as edges, from the time 0 on. Before it and after it the wire rests at 1. */
export const uartEdges = (byte) => [[-9, 1], ...following(uart(byte)), [FRAME, 1]];

/** What a reader makes of a line whose first falling edge is at 0. `pace` is how many bits of the sender pass while the reader counts one. It looks in the middle of each bit that it expects. */
export function read(edges, pace = 1) {
  const looks = Array.from({ length: FRAME }, (_, n) => (n + 0.5) * pace).map((time) => ({ time, level: levelAt(edges, time) }));
  return { looks, byte: valueOf(looks.slice(1, 9).map((one) => one.level)), whole: looks[9].level === 1 };
}

export const [BAUD, WRONG] = [9600, 19200];
/** One bit and one byte in µs, as words. */
export const lasts = (baud) => ({ bit: show(1e6 / baud, baud > 1e5 ? 2 : 1), whole: show(uartTime(1, baud) * 1e6, baud > 1e5 ? 1 : 0) });
/** Seconds for so many bytes by UART. */
export const uartTime = (bytes, baud) => (bytes * FRAME) / baud;

// ---- I2C ----

export const [CLOCKED, STOPS] = [0.5, 0.95]; // within one bit: SCL is high between them
const MOVES = 0.14; // within one bit: SDA goes to its new level, while SCL is low
/** SDA and SCL for start, nine bits and stop. Start takes the first bit, 0 to 1, and stop the last. `ack` is the level of the ninth bit: 0 when somebody answers. */
export function i2c(byte, ack = 0) {
  const nine = [...bitsOf(byte, HIGHEST), ack];
  const sda = [[-9, 1], [0.45, 0], ...nine.map((level, n) => [n + 1 + MOVES, level]), [10 + MOVES, 0], [10.75, 1]];
  const scl = [[-9, 1], [0.8, 0], ...nine.flatMap((_, n) => [[n + 1 + CLOCKED, 1], [n + 1 + STOPS, 0]]), [10.45, 1]];
  return { sda, scl };
}
/** The byte that comes first on I2C: seven bits of address, and then 0 to write or 1 to read. */
export const called = (address, reads = 0) => address * 2 + reads;
export const [MOTION, SECOND, NOBODY] = [0x68, 0x69, 0x42]; // the address of an MPU-6050 with AD0 low and with AD0 high (InvenSense PS-MPU-6000A), and one that nobody has here
/** Seconds to read so many bytes out of a sensor: address, register, address once more, each byte with its ACK, two starts and a stop. */
export const i2cTime = (bytes, rate) => ((bytes + 3) * 9 + 3) / rate;

// ---- what a pull-up does: NXP UM10204, Rev. 7, tables 9 and 10 and section 7.1 ----

export const VOLTS = 3.3;
export const [LOW, HIGH] = [0.3, 0.7]; // shares of the supply: up to the lower one it is a 0, from the upper one a 1
export const CLOCKS = { slow: { rate: 1e5, rise: 1000 }, fast: { rate: 4e5, rise: 300 } }; // bit/s, and ns that the way from the lower line to the upper one may take
export const WIRE = 100; // pF of the wire with all that hangs on it: assumed
export const SINKS = 0.003; // A that every part can surely pull down, and then at most 0.4 V are left
export const INSIDE = 45; // kΩ of the pull-up inside an ESP32-S3: typical, data sheet v2.2, table 5-4
export const tau = (kilo, pico = WIRE) => kilo * pico; // kΩ × pF = ns
export const SHARE = 0.85; // of τ, from the lower line to the upper one: ln(0.7 ÷ 0.3) = 0.847, rounded
export const rise = (kilo, pico = WIRE) => SHARE * tau(kilo, pico); // ns
export const least = (VOLTS - 0.4) / SINKS; // Ω
/** V on a clock wire that is pulled down for the first half of each period and let go for the second one. `time` in ns. */
export function clocked(time, kilo, rate) {
  const half = 1e9 / rate / 2;
  const since = (time % (2 * half)) - half;
  if (since >= 0) return VOLTS * (1 - Math.exp(-since / tau(kilo)));
  const top = time < half ? VOLTS : VOLTS * (1 - Math.exp(-half / tau(kilo)));
  return top * Math.exp(-(since + half) / FALLS);
}
const FALLS = 25; // ns: a part pulls down far faster than the resistor pulls up. Assumed

// ---- SPI ----

/** The four wires while eight bits go out and eight come in: the select, the clock, and both ways. The first bit begins at 1, and the clock rises in its middle. */
export function spi(out, back) {
  const lay = (byte) => [[-9, 0], ...following(bitsOf(byte, HIGHEST), 1), [9, 0]];
  return { cs: [[-9, 1], [0.5, 0], [9.5, 1]], sck: [[-9, 0], ...Array.from({ length: 8 }, (_, n) => [[n + 1.5, 1], [n + 2, 0]]).flat()], mosi: lay(out), miso: lay(back) };
}
/** Seconds to read so many bytes: one more goes before them and says which. */
export const spiTime = (bytes, rate) => ((bytes + 1) * 8) / rate;

// ---- 100 bytes ----

export const LOAD = 100;
export const RACE = [ // ms. The 1 and 20 MHz are what an MPU-6000 can do, its sheet says
  { bus: "UART", rate: "115,200 baud", milli: uartTime(LOAD, 115200) * 1000 }, { bus: "I2C", rate: "100 kbit/s", milli: i2cTime(LOAD, 1e5) * 1000 }, { bus: "I2C", rate: "400 kbit/s", milli: i2cTime(LOAD, 4e5) * 1000 },
  { bus: "SPI", rate: "1 Mbit/s", milli: spiTime(LOAD, 1e6) * 1000 }, { bus: "SPI", rate: "20 Mbit/s", milli: spiTime(LOAD, 2e7) * 1000 },
];

// ---- Practice and Build ----

export const ASKED = codeOf("S"); // Practice 1
export const [BYTES, SPEED] = [48, 57600]; // Practice 2
export const OWN = ["H", "M", "W"]; // letters to send by hand
export const SECRET = ["E", "T", "F", "J", "Q"]; // letters that the picture sends
export const TWICE = codeOf("C"); // sent with two seconds for a bit, read every second

/** 0.47, 8.7 or 104: as few digits as it needs. */
export const show = (value, digits = 2) => String(Number((value + 1e-9).toFixed(digits)));

const kinds = (rows) => (value) => rows.find(([, from, to = from]) => value >= from && value <= to)?.[0] ?? "wrong";
export const judgeTrace = (byte) => kinds([["right", byte], ["turned", valueOf(bitsOf(byte), HIGHEST)], ["shifted", valueOf(uart(byte).slice(0, 8))], ["swapped", 255 - byte]]);
export const judgeTime = kinds([["right", 8.2, 8.4], ["eight", 6.6, 6.7], ["seconds", 0.0083, 0.0084], ["bytes", 0.82, 0.84], ["micro", 8200, 8400]]);
export const judgeTwice = kinds([["right", read(uartEdges(TWICE), 0.5).byte], ["same", TWICE], ["start", 15]]);
