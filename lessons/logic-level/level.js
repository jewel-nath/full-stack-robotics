// The numbers of this lesson: from which volts a part takes a wire for 1 or for 0, what it promises to give itself, and what becomes of a pin that nothing holds. The limits
// are those of the makers' data sheets; what is computed from them and what is assumed says so.

/** `volts`: its own supply. It takes a 0 up to `low` and a 1 from `high`, bears `bears`, and gives a 1 and a 0 within `one` and `zero`. All in V. */
export const PARTS = {
  brain: { name: "ESP32-S3", volts: 3.3, low: 0.25 * 3.3, high: 0.75 * 3.3, bears: 3.6, one: [0.8 * 3.3, 3.3], zero: [0, 0.1 * 3.3] }, // Espressif v2.2, table 5-4
  guarded: { name: "ATmega328P", volts: 3.3, low: 0.3 * 3.3, high: 0.6 * 3.3, bears: 3.8 }, // Microchip DS40002061B, table 30-1 and 30.1, on 3.3 V
  uno: { name: "ATmega328P", volts: 5, low: 1.5, high: 3 }, // the same on 5 V
  encoder: { name: "AMT102-V", volts: 5, one: [4.2, 5], zero: [0, 0.4] }, // Same Sky: supply − 0.8 V at least, 0.4 V at most
  lights: { name: "WS2812B", volts: 5, low: 1.5, high: 3.5 }, // Worldsemi: 0.3 and 0.7 times the supply
  shifter: { name: "74AHCT125", volts: 5, low: 0.8, high: 2, one: [4.4, 5] }, // Texas Instruments. The 4.4 V: with a supply of only 4.5 V
};

/** What a program reads: 1, 0, or null where nobody promises anything. */
export const reads = ({ low, high }, volts) => (volts >= high ? 1 : volts <= low ? 0 : null);

const TURNS = "1011010010110100110100101101001011"; // invented: what it may read between the two, one after the other
export const FLIP = 0.32; // s for each of them
export const maybe = (time) => Number(TURNS[Math.floor(time / FLIP) % TURNS.length]);

export const STEP = 0.5; // V that a guard diode keeps: Microchip AVR182
export const ADVISED = 0.001; // A at most through it for good: the same
export const INNER = (5 - 4.2) / 0.02; // Ω inside the sender, at the worst: its sheet promises 4.2 of 5 V while it gives 20 mA
/** 5 V behind some Ω on the pin of a part with 3.3 V: the diode opens, and the rest falls on the way. */
export const guard = (ohms) => ({ pin: 3.3 + STEP, amps: (5 - 3.3 - STEP) / (INNER + ohms) });

export const [UPPER, LOWER] = [1000, 2000]; // Ω of the divider
export const divided = (volts, upper = UPPER, lower = LOWER) => (volts * lower) / (upper + lower);

export const HOLDS = 2e-12; // F on a pin of the ESP32-S3: typical
export const GATE = 1700e-12; // F at the gate of an IRLZ44N: typical
/** V on a pin that nothing holds, invented: it drifts by itself, a hand moves it faster, and a cable in the wall swings it, drawn 100 times as slow as its 50 Hz. */
export function wanders(time, near = null) {
  if (near === "cable") return 1.65 - 1.45 * Math.cos(Math.PI * time);
  const pace = near === "hand" ? 3.2 : 1.5;
  return 1.6 + 1.1 * Math.sin(pace * time - 1.2) + 0.45 * Math.sin(2.3 * pace * time);
}

export const LEAK = 1e-6; // A that find another way on a dirty board or in a damp plug: assumed
/** A pull-up at 3.3 V: A while the button is pressed, and V that are left when it is not. */
export const pulled = (ohms, leak = LEAK) => ({ amps: 3.3 / ohms, volts: 3.3 - ohms * leak });
export const INSIDE = 45000; // Ω of the pull-up inside an ESP32-S3: typical

/** Two ordinary outputs on one wire, one at 1 and one at 0: Ω inside each, from the V that they lose at their typical current. */
export const [RISES, FALLS] = [(3.3 - 2.64) / 0.04, 0.495 / 0.028];
export const fight = { amps: 3.3 / (RISES + FALLS), volts: (3.3 * FALLS) / (RISES + FALLS) };

/** Practice 1: a pull-up on a board that was plugged in, against the learner's own pull-down. */
export const AGAINST = { upper: 4700, lower: 10000 };
/** Practice 3: a motor driver on 5 V, assumed. */
export const DRIVER = { volts: 5, low: 0.8, high: 2, one: [4.5, 5], zero: [0, 0.4] };

export const FULL = 6; // V: four AA cells, in Build
export const PULL = 10000; // Ω, in Build and nearly everywhere

/** 1.5, 0.33 or −2: as few digits as it needs. */
export const show = (value, digits = 2) => String(Number((value + Math.sign(value) * 1e-9).toFixed(digits)) || 0).replace("-", "−"); // 0.75 × 3.3 is a hair less than 2.475 in a computer

const kinds = (rows) => (value) => rows.find(([, from, to]) => value >= from && value <= to)?.[0] ?? "wrong";
export const judgeAgainst = kinds([["right", 2.2, 2.3], ["turned", 1, 1.1], ["all", 3.3, 3.3], ["half", 1.6, 1.7], ["sum", 14.6, 14.8]]);
/** Build, in V, with the learner's own battery of 4.8 to 6.4 V. A minus sign only means that the probes have changed places. */
const measured = (rows) => (value) => kinds(rows)(Math.abs(value));
export const judgeDown = measured([["right", 0, 0.1], ["part", 0.1, 4], ["up", 4, 6.9]]);
export const judgeUp = measured([["down", 0, 0.3], ["part", 0.3, 4.6], ["right", 4.6, 6.9]]);
export const judgeOwn = measured([["low", 0, 0.8], ["right", 0.8, 4.6], ["high", 4.6, 6.9]]);
