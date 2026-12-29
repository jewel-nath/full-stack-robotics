// The four ways of noise on one robot: battery, brain, a sensor, and a motor with its driver. The way that is spoken of lies on yellow. First the robot is wired badly, then the cure goes in.

import { svg, text, tint } from "../drawing/draw.js";
import { cells, gearMotor } from "../drawing/parts.js";

const [LONG, CURED] = [6, 1.6]; // s of the picture, and when the cure goes in
const SPOKEN = { // where each noise travels
  supply: "M172 280H212V100H330", ground: "M172 396H252V145H330M252 396V545H330", air: "M515 165H595M500 140H610", brush: "M561 513H470M561 534H470",
};

const wire = (d, part) => {
  const one = svg("path", { class: "wire thin-wire", d });
  one.style.stroke = tint(part);
  return one;
};
const box = (x, y, wide, high, name) => svg("g", {}, svg("rect", { class: "chip-body", x, y, width: wide, height: high, rx: 14 }), text(x + wide / 2, y + high / 2 + 9, name, { class: "box-word" }));
/** A capacitor between two wires at the heights y1 and y2. */
const can = (x, y1, y2) => svg("g", {}, svg("path", { class: "can-wire", d: `M${x} ${y1}V${(y1 + y2) / 2 - 7}` }), svg("path", { class: "can-wire low", d: `M${x} ${(y1 + y2) / 2 + 7}V${y2}` }), svg("path", { class: "can-plate", d: `M${x - 20} ${(y1 + y2) / 2 - 7}H${x + 20}M${x - 20} ${(y1 + y2) / 2 + 7}H${x + 20}` }));
/** Two wires that wind round each other, from x1 to x2, at the heights y1 and y2. */
function winding(x1, x2, y1, y2, turns) {
  const step = (x2 - x1) / turns;
  const one = (from, to) => `M${x1} ${from}${Array.from({ length: turns }, (_, n) => {
    const [a, b] = n % 2 ? [to, from] : [from, to];
    return `C${x1 + (n + 0.5) * step} ${a} ${x1 + (n + 0.5) * step} ${b} ${x1 + (n + 1) * step} ${b}`;
  }).join("")}`;
  return [one(y1, y2), one(y2, y1)];
}

export function ways(names) {
  const spoken = svg("path", { class: "spoken-way" });
  const [sensorA, sensorB] = winding(500, 610, 100, 140, 4);
  const [motorA, motorB] = winding(470, 561, 513, 534, 4);
  const parts = {
    plus: wire("M172 280H212V100H330M212 280V500H330", 1), shared: wire("M172 396H252V145H330M252 396V545H330", 0), star: svg("g", {}, wire("M172 390H252V145H330", 0), wire("M172 402H190V562H330", 0)),
    signal: svg("g", {}, wire("M500 100H610", 0.4), wire("M500 140H610", 0)), signalTwisted: svg("g", {}, wire(sensorA, 0.4), wire(sensorB, 0)),
    strays: svg("g", {}, wire("M470 500H515V165H595V440H540V513H561", 1), wire("M470 534H561", 0)), motorTwisted: svg("g", {}, wire(motorA, 1), wire(motorB, 0)), motor: svg("g", {}, wire("M470 513H561", 1), wire("M470 534H561", 0)),
    beside: can(290, 100, 145), legs: can(545, 513, 534),
  };
  const cure = text(400, 660, "", { class: "cure-word" });
  return {
    node: svg("g", {}, spoken, Object.values(parts), svg("g", { transform: "translate(20 250) scale(0.8)" }, cells().node), box(330, 70, 170, 100, names.brain), box(610, 70, 160, 100, names.sensor), box(330, 470, 140, 110, names.driver), svg("g", { transform: "translate(560 460) scale(0.6)" }, gearMotor().node), cure),
    long: LONG,
    update(time, { fault }) {
      const cured = time > CURED;
      const has = (name) => cured && fault === name;
      const shown = { plus: true, shared: !has("ground"), star: has("ground"), signal: !has("air"), signalTwisted: has("air"), strays: fault === "air" && !cured, motorTwisted: has("air"), motor: fault !== "air", beside: has("supply"), legs: has("brush") };
      for (const [name, one] of Object.entries(parts)) one.classList.toggle("away", !shown[name]);
      spoken.setAttribute("d", SPOKEN[fault]);
      spoken.style.opacity = cured ? 0.35 : 1;
      cure.textContent = cured ? names.cures[fault] : "";
    },
  };
}
