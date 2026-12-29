// What lies behind a pin of a microcontroller: two MOSFETs, drawn as switches, one up to the supply and one down to 0 V, and a resistor that pulls up. An output closes one of the two, an
// input none. Its styles are in inside.css.

import { svg, text, tint } from "./draw.js";
import { place } from "./parts.js";
import { switchSign, zigzag } from "./symbols.js";

const [COLUMN, PULL, LONG] = [84, 178, 72]; // x of the two switches and of the resistor, and how long a lever is
const [HIGH, UPPER, NODE, LOWER, LOW] = [40, 98, 162, 226, 284]; // y of the supply, the switches' middles, the wire that leaves, and 0 V
export const [PIN_WIDE, PIN_HIGH] = [236, 324];

/** A switch that stands in a wire, its middle at (x, y). */
function stands(x, y, label) {
  const own = switchSign(LONG, label);
  return { node: place(own, x, y - LONG / 2, 90), close: (on) => own.setAttribute("aria-checked", String(on)) };
}

/**
 * A box with its upper left corner at (x, y), PIN_WIDE by PIN_HIGH. `out` is where its wire leaves, and `up` and `pulled` are the ways of a current from the supply to
 * `out`: through the upper switch, and through the resistor.
 * show({ out, enable, pull, volts }): the bit of the output register, whether the pin is an output, whether the resistor is switched on, and how high the wire is, from 0 to 1, or null.
 */
export function pinInside({ x, y, supply = "3.3 V", label = "" }) {
  const [column, node, edge] = [x + COLUMN, y + NODE, x + PIN_WIDE];
  const line = (d, part) => svg("path", { class: "pin-wire", d, ...(part === undefined ? {} : { style: `stroke: ${tint(part)}` }) });
  const own = line(`M${column} ${y + UPPER + LONG / 2}V${y + LOWER - LONG / 2}M${column} ${node}H${edge}`);
  const [upper, lower] = [stands(column, y + UPPER, label), stands(column, y + LOWER, label)];
  const resistor = svg("path", { class: "pin-pull", d: `M${x + PULL} ${y + HIGH}v24${zigzag(74, 11, { down: true, teeth: 5 })}V${node}` });
  const word = (at, down, words) => text(x + at, y + down, words, { class: "pin-word", "text-anchor": "start" });
  return {
    node: svg("g", { class: "pin-inside" }, svg("rect", { class: "pin-box", x, y, width: PIN_WIDE, height: PIN_HIGH, rx: 14 }), line(`M${column} ${y + HIGH}V${y + UPPER - LONG / 2}M${x + 30} ${y + HIGH}H${x + PULL}`, 1), line(`M${column} ${y + LOWER + LONG / 2}V${y + LOW}M${x + 30} ${y + LOW}H${x + 138}`, 0), own, resistor, upper.node, lower.node,
      word(16, 28, supply), word(16, LOW + 30, "0 V")),
    out: [edge, node],
    up: `M${x + 30} ${y + HIGH}H${column}V${node}H${edge}`,

    pulled: `M${x + 30} ${y + HIGH}H${x + PULL}V${node}H${edge}`,
    show({ out = 0, enable = true, pull = false, volts = out }) {
      upper.close(enable && Boolean(out));
      lower.close(enable && !out);
      resistor.classList.toggle("on", pull);
      own.style.stroke = volts === null ? "var(--loose)" : tint(volts);
    },
  };
}
