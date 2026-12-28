// Several parts and the one place where they are together: two things on a rod that a finger carries, and the heights of the parts of a robot.

import { follow, put, svg, text } from "../drawing/draw.js";
import { centre, distance } from "../drawing/force.js";
import { finger } from "../drawing/hand.js";
import { place } from "../drawing/parts.js";
import { FRAME, PARTS, ROD, average, centreOf, show } from "./mass.js";
import { CM, tower } from "./tower.js";

const [LEFT, LONG, ROD_Y] = [130, 520, 300]; // the rod: x of the motors, units to the battery, y
const [X, FLOOR, SIZE] = [420, 620, 1.2]; // the robot

export class Mix {
  now = { kg: 1, up: 24 };

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    const { names } = words;
    this.battery = svg("g", {}, (this.block = svg("rect", { class: "holder", rx: 8 })), (this.nub = svg("rect", { class: "copper", width: 24, height: 9, rx: 2, x: -12 })));
    this.kg = text(0, 0, "", { class: "block-word" });
    this.finger = finger();
    this.mark = centre();
    this.whole = distance();
    this.part = distance();
    this.far = text(0, 0, "", { class: "pull-name" });
    this.rod = svg("g", {}, svg("rect", { class: "steel", x: LEFT, y: ROD_Y - 6, width: LONG, height: 12, rx: 5 }), svg("rect", { class: "gearbox", x: LEFT - 40, y: ROD_Y - 80, width: 80, height: 74, rx: 8 }), text(LEFT, ROD_Y - 34, `${FRAME.mass} kg`, { class: "block-word dark" }), text(LEFT, ROD_Y - 98, names.motors, { class: "pull-name" }),
      this.battery, this.kg, place(text(0, 0, names.battery, { class: "pull-name" }), LEFT + LONG, ROD_Y - 178), this.finger, this.mark, this.whole.node, this.part.node, this.far);
    this.tower = tower();
    this.dots = [0, 1].map(() => svg("circle", { class: "part-dot", r: 9 }));
    this.leads = svg("path", { class: "plumb" });
    this.says = [0, 1, 2].map(() => text(0, 0, "", { class: "pull-name" }));
    this.robot = svg("g", {}, svg("rect", { class: "wood", x: -900, y: FLOOR, width: 2600, height: 22 }), svg("g", { class: "faint-tower", transform: `translate(${X} ${FLOOR}) scale(${SIZE})` }, this.tower.node), this.leads, this.dots, this.says);
    this.node = svg("svg", { class: "mix-picture", viewBox: "0 0 800 700", role: "group" }, this.rod, this.robot);
  }

  open(key) {
    this.key = key;
    this.rod.style.display = key === "learn-1" ? "" : "none";
    this.robot.style.display = key === "learn-1" ? "none" : "";
    Object.assign(this.now, { kg: this.state.kg, up: this.state.up, place: undefined });
  }

  update(seconds) {
    const { now, state } = this;
    now.kg = follow(now.kg, state.kg, seconds * 7);
    now.up = follow(now.up, state.up, seconds * 7);
    if (this.key === "learn-1") this.balance();
    else this.heights();
  }

  balance() {
    const { now, state } = this;
    const [wide, high] = [84 + now.kg * 8, 26 + now.kg * 28];
    for (const [name, value] of Object.entries({ x: LEFT + LONG - wide / 2, y: ROD_Y - 6 - high, width: wide, height: high })) this.block.setAttribute(name, value);
    this.nub.setAttribute("transform", `translate(${LEFT + LONG} ${ROD_Y - 15 - high})`);
    put(this.kg, LEFT + LONG, ROD_Y - high / 2 + 4, `${state.kg} kg`);
    const x = LEFT + (LONG / ROD) * average([[FRAME.mass, 0], [now.kg, ROD]]);
    this.finger.setAttribute("transform", `translate(${x} ${ROD_Y + 8})`);
    this.mark.setAttribute("transform", `translate(${x} ${ROD_Y}) scale(1.3)`);
    this.whole.set(LEFT, LEFT + LONG, ROD_Y - 236, `${ROD} cm`);
    this.part.set(LEFT, x, ROD_Y + 62, "");
    put(this.far, (LEFT + x) / 2, ROD_Y + 112, `${show(average([[FRAME.mass, 0], [state.kg, ROD]]))} cm`);
  }

  heights() {
    const { now, state, words } = this;
    const asks = this.key !== "learn-2";
    const [low, up] = asks ? [PARTS.frame[1], PARTS.battery[1]] : [FRAME.high, now.up];
    this.tower.set({ up });
    const high = asks ? average(Object.values(PARTS)) : centreOf(0, now.up).high;
    const goal = asks ? high : centreOf(0, state.up).high;
    const y = (cm) => FLOOR - cm * CM * SIZE;
    this.tower.node.lastChild.style.display = "none"; // its sign stands here, where the sum puts it
    const known = !asks || state.told;
    this.sign ??= this.robot.insertBefore(svg("g", {}, centre()), this.says[0]);
    this.sign.setAttribute("transform", `translate(${X} ${y(high)}) scale(1.6)`);
    this.sign.style.opacity = known ? 1 : 0;
    [low, up].forEach((one, n) => this.dots[n].setAttribute("transform", `translate(${X} ${y(one)})`));
    this.leads.setAttribute("d", `M${X} ${y(low)}H232M${X} ${y(up)}H232${known ? `M${X} ${y(high)}H592` : ""}`);
    const mass = (n) => (asks ? Object.values(PARTS)[n][0] : 1);
    put(this.says[0], 222, y(low) + 14, `${mass(0)} kg, ${low} cm`, "end");
    put(this.says[1], 222, y(up) + 6, `${mass(1)} kg, ${asks ? up : state.up} cm`, "end");
    put(this.says[2], 602, y(high) + 10, known ? `${show(goal)} cm` : "", "start");
  }
}
