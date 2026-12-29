// How a 555 keeps time: a capacitor fills through the left part of a knob and empties through the right one, between two marks. White beads are the current, and the colour of a wire
// is its voltage. The volts are computed; the picture runs three times faster than the clock of Build.

import { diodeSign } from "../drawing/diode.js";
import { Flow, say, svg, text, tint } from "../drawing/draw.js";
import { led, resistor } from "../drawing/parts.js";
import { BATTERY, KIT, QUARTER, clock, currents, show } from "./pwm.js";
import { HOW, TURN } from "./table.js";

const FASTER = 3;
const [HIGH, LOW] = [64, 600]; // y of the wires of + and of 0 V
const [SEVEN, KNOB, LONG, UPPER, LOWER, BAR] = [150, 400, 260, 120, 196, 276]; // x of leg 7, the knob's left end and its length, y of the two diodes and of the knob
const [CAN, PLATE, TURNS] = [500, 470, 336]; // x of the capacitor, y of its upper plate, and y where the wire from the finger turns to it
const BOX = { x: 40, y: 330, width: 230, height: 200 };
const [MARKS, SCALE] = [[BATTERY / 3, (2 * BATTERY) / 3], { x: 690, foot: 590, volt: 34 }]; // V, and the column that says how full it is
const [PAST, BAND] = [8, { x: 40, y: 652, width: 700, height: 26 }]; // s that the band below remembers

const said = (x, y, words = "", kind = "row-word", anchor = "middle") => text(x, y, words, { class: kind, "text-anchor": anchor });
const wire = (d = "") => svg("path", { class: "wire", d });
const paint = (one, volts) => (one.style.stroke = tint(volts / BATTERY));

/**
 * The way that is open just now lies on a yellow band. `phase` "fills" or "empties" holds it at that, again and again. With `past` the band below shows when the output was on, and the
 * finger of the knob follows `turned`, in %; without it the knob stands at a quarter.
 */
function timer(names, past) {
  const [finger, watched, open] = [wire(), wire(), svg("path", { class: "open-way" })];
  const high = wire(`M${SEVEN} ${HIGH}H740M${SEVEN} ${HIGH}v10`);
  const zero = wire(`M${SEVEN} ${LOW}H740M${CAN} ${PLATE + 30}V${LOW}`);
  const seven = wire(`M${SEVEN} ${LOWER - 42}V${BOX.y + 30}M${SEVEN} ${LOWER}H290M${SEVEN} ${LOWER - 42}V${UPPER}H500`);
  const left = wire(`M290 ${LOWER}H${KNOB}V${BAR}`);
  const right = wire(`M500 ${UPPER}H${KNOB + LONG}V${BAR}`);
  const [full, says] = [svg("rect", { class: "volt-block", x: SCALE.x - 22, width: 44 }), said(SCALE.x - 34, 0, "", "row-volts", "end")];
  const y = (volts) => SCALE.foot - volts * SCALE.volt;
  const marks = MARKS.map((volts) => [svg("path", { class: "goal-line", d: `M${SCALE.x - 34} ${y(volts)}H${SCALE.x + 34}` }), said(SCALE.x + 42, y(volts) + 9, `${volts} V`, "chart-word", "start")]);
  const [fills, empties] = [new Flow(), new Flow()];
  const lamp = led();
  const [part, does] = [svg("path", { class: "knob-part" }), said(520, 38, "", "row-word", "middle")];
  const upright = (ohms, x, from, to) => svg("g", { transform: `translate(${x} ${from}) rotate(90)` }, resistor(ohms, 56, (to - from - 56) / 2).node);
  const band = Array.from({ length: 24 }, () => svg("rect", { y: BAND.y, height: BAND.height }));
  const now = { volts: MARKS[0], on: true, time: 0, turns: [[0, true]], share: null };
  const node = svg("g", {}, open, high, zero, seven, left, right, finger, watched, svg("path", { class: "led-leg", d: `M${BOX.x + BOX.width} 474H300M300 501H286V${LOW - 6}` }),
    upright(KIT.first, SEVEN, HIGH, LOWER - 42), svg("g", { transform: `translate(290 ${LOWER})` }, diodeSign(20)), svg("g", { transform: `translate(500 ${UPPER}) rotate(180)` }, diodeSign(20)),
    svg("rect", { class: "knob-bar", x: KNOB - 12, y: BAR - 17, width: LONG + 24, height: 34, rx: 8 }), fills.node, empties.node, part, said(KNOB + LONG / 2, BAR - 34, names.knob, "row-word"), upright(KIT.wiper, CAN, TURNS, 404),
    svg("path", { class: "can-plates", d: `M${CAN - 38} ${PLATE}h76M${CAN - 38} ${PLATE + 22}h76` }),
    svg("rect", { class: "timer-box", ...BOX, rx: 14 }), said(BOX.x + 74, BOX.y + 118, "555", "timer-name"), said(SEVEN + 20, BOX.y + 34, "7", "timer-leg", "start"), said(BOX.x + BOX.width - 14, 418, "2, 6", "timer-leg", "end"), said(BOX.x + BOX.width - 14, 502, "3", "timer-leg", "end"),
    svg("g", { transform: "translate(296 474) scale(0.62)" }, lamp.node), said(300, 572, names.output, "row-word", "start"),
    svg("rect", { class: "glass-tube", x: SCALE.x - 26, y: y(BATTERY) - 4, width: 52, height: SCALE.foot - y(BATTERY) + 8, rx: 6 }), full, marks, says, does, past ? [band, said(BAND.x, BAND.y - 14, names.outputPast, "row-word", "start")] : [], said(SEVEN - 28, HIGH + 12, "+", "row-volts"), said(752, LOW + 11, "0 V", "row-word", "start"));

  /** The ways for the present place of the finger. */
  const lay = (share) => {
    const x = KNOB + LONG * share;
    const down = `V${TURNS}H${CAN}V${PLATE - 8}`;
    finger.setAttribute("d", `M${x} ${BAR + 20}${down}`);
    watched.setAttribute("d", `M${CAN} 410H${BOX.x + BOX.width}`);
    part.setAttribute("d", `M${x} ${BAR - 24}V${BAR + 30}`);
    now.ways = { fills: `M${SEVEN} ${HIGH}V${LOWER}H${KNOB}V${BAR}H${x}${down}`, empties: `M${CAN} ${PLATE - 8}V${TURNS}H${x}V${BAR}H${KNOB + LONG}V${UPPER}H${SEVEN}V${BOX.y + 40}` };
    fills.along(now.ways.fills);
    empties.along(now.ways.empties);
    now.share = share;
  };
  return {
    node,
    open: () => Object.assign(now, { volts: MARKS[0], on: true, time: 0, turns: [[0, true]], share: null }),
    update(_, { turned, phase }, passed) {
      const share = past ? turned / 100 : QUARTER;
      if (share !== now.share) lay(share);
      const pace = clock(share);
      if (phase && now.on !== (phase === "fills")) Object.assign(now, { on: !now.on, volts: MARKS[now.on ? 1 : 0] });
      now.time += passed;
      now.volts += (MARKS[1] - MARKS[0]) * (now.on ? 1 / pace.on : -1 / pace.off) * passed * FASTER;
      if (now.on ? now.volts >= MARKS[1] : now.volts <= MARKS[0]) {
        if (!phase) now.on = !now.on;
        now.volts = MARKS[now.on ? 0 : 1];
        now.turns.push([now.time, now.on]);
      }
      const { amps, at } = currents(share, now.volts, now.on);
      paint(high, BATTERY);
      paint(zero, 0);
      paint(seven, at.seven);
      paint(left, at.left);
      paint(right, at.right);
      paint(finger, at.finger);
      paint(watched, now.volts);
      for (const [flow, runs] of [[fills, now.on], [empties, !now.on]]) {
        flow.node.style.display = runs ? "" : "none";
        flow.move((60 + amps * 60000) * passed);
      }
      open.setAttribute("d", now.ways[now.on ? "fills" : "empties"]);
      lamp.shine(now.on ? 0.95 : 0);
      say(does, now.on ? names.fills : names.empties);
      full.setAttribute("y", y(now.volts));
      full.setAttribute("height", now.volts * SCALE.volt);
      full.style.fill = tint(now.volts / BATTERY);
      says.setAttribute("y", Math.min(SCALE.foot - 40, y(now.volts) + 12));
      say(says, `${show(now.volts, 1)} V`);
      while (now.turns.length > 1 && now.turns[1][0] < now.time - PAST) now.turns.shift();
      const place = (time) => BAND.x + BAND.width * Math.max(0, 1 - (now.time - time) / PAST);
      band.forEach((one, n) => {
        const own = now.turns[n];
        const from = own ? place(own[0]) : 0;
        one.setAttribute("x", from);
        one.setAttribute("width", own ? place(now.turns[n + 1]?.[0] ?? now.time) - from : 0);
        if (own) one.style.fill = tint(own[1] ? 1 : 0);
      });
    },
  };
}

export const TIMERS = { [`build-${HOW}`]: (names) => timer(names, false), [`build-${TURN}`]: (names) => timer(names, true) };
