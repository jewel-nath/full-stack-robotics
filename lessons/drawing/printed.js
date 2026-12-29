// The letters that are printed on a circuit board: each is a few strokes, as KiCad draws them. Only those that a board of ours needs.

const GLYPHS = { // strokes on a field 4 wide and 6 high, from its upper left corner
  A: ["0 6 2 0 4 6", "0.7 4 3.3 4"], B: ["0 6 0 0 3 0 3.8 0.7 3.8 2.2 3 3 0 3", "3 3 4 3.8 4 5.2 3 6 0 6"], C: ["4 1 3 0 1 0 0 1 0 5 1 6 3 6 4 5"], D: ["0 0 0 6 2.6 6 4 4.6 4 1.4 2.6 0 0 0"], E: ["4 0 0 0 0 6 4 6", "0 3 3 3"],
  G: ["4 1 3 0 1 0 0 1 0 5 1 6 3 6 4 5 4 3 2.4 3"], H: ["0 0 0 6", "4 0 4 6", "0 3 4 3"], I: ["2 0 2 6"], L: ["0 0 0 6 4 6"], M: ["0 6 0 0 2 3 4 0 4 6"], N: ["0 6 0 0 4 6 4 0"], O: ["1 0 3 0 4 1 4 5 3 6 1 6 0 5 0 1 1 0"],
  Q: ["1 0 3 0 4 1 4 5 3 6 1 6 0 5 0 1 1 0", "2.4 4.4 4 6.4"], R: ["0 6 0 0 3 0 4 0.9 4 2.3 3 3.2 0 3.2", "2 3.2 4 6"], S: ["4 0.9 3 0 1 0 0 0.9 0 2.1 1 3 3 3 4 3.9 4 5.1 3 6 1 6 0 5.1"], T: ["0 0 4 0", "2 0 2 6"], W: ["0 0 1 6 2 2.5 3 6 4 0"], Y: ["0 0 2 3 4 0", "2 3 2 6"],
  1: ["0.8 1.2 2 0 2 6"], 2: ["0 1 1 0 3 0 4 1 4 2.4 0 6 4 6"], 3: ["0 0.6 1 0 3 0 4 1 4 2.2 3 3 1.6 3", "3 3 4 3.8 4 5 3 6 1 6 0 5.4"], "+": ["0 3 4 3", "2 1 2 5"], "-": ["0 3 4 3"], " ": [],
};
const STEP = 5.6; // from one letter to the next

/** The strokes of some words round (x, y), as lists of places in mm. `high` is the height of a letter, and `mirrored` is how the underside looks from above. */
export function strokes([words, x, y, high], mirrored = false) {
  const unit = high / 6;
  const long = (words.length - 1) * STEP + 4;
  return [...words].flatMap((letter, n) => GLYPHS[letter].map((line) => {
    const numbers = line.split(" ").map(Number);
    return Array.from({ length: numbers.length / 2 }, (_, i) => {
      const across = (n * STEP + numbers[2 * i] - long / 2) * unit;
      return [x + (mirrored ? -across : across), y + (numbers[2 * i + 1] - 3) * unit];
    });
  }));
}
/** The frame of a part, [x, y, wide, high] in mm, a little outside of it. */
export const frame = ([x, y, wide, high], out = 0.15) => [[x - out, y - out], [x + wide + out, y - out], [x + wide + out, y + high + out], [x - out, y + high + out], [x - out, y - out]];
export const LINE = 0.18; // mm: how wide a line is printed
