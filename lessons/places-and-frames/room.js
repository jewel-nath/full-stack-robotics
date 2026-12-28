// A room from above, 5 m by 4 m, with a robot, a ball or a charger, and a person. The same place is counted from the room's corner, in ink, and from the robot, in teal.

import { follow, lined, put, svg, text } from "../drawing/draw.js";
import { axes, plan, standing } from "../drawing/frame.js";
import { distance } from "../drawing/force.js";
import { plate } from "../drawing/sheet.js";
import { BALL, CAMERA, CARRIER, CHARGER, COMING, P1, P2, QUARTER, SEEN, SLANTED, SPOTTED, TURNER, goTo, show, toRoom } from "./places.js";

const FLOOR = { at: [88, 604], step: 128, across: [0, 5], up: [0, 4] };
const [LONG, HIGH] = [5.22, 4.2]; // m: how far the room's axes reach
const WALK = { ball: [1, 1.7], robot: { x: 3, y: 1.7, looks: 180 }, own: { x: 4.2, y: 0.8, looks: 90 } }; // the first screen
const WALKS = [WALK.own, { ...WALK.robot, looks: 90 }, WALK.robot]; // where the person stands for each answer
const WRONG = [[4, 2], [1, 3], [3, 3]]; // the places of the question, in the order of its options
const REST = 1.2; // s before a walk begins again

/** What each screen shows, from what the learner has set. `own` draws the robot's axes, `room` the way down to the room's, `legs` so many ahead, then so many to the left. */
const SCENES = {
  "learn-0": () => ({ robot: WALK.robot, ball: WALK.ball, person: true, bare: true }),
  "learn-1": ({ px, py }) => ({ ball: [px, py], room: true }),
  "learn-2": ({ turn }) => ({ robot: { ...TURNER, looks: turn }, ball: BALL, own: true, legs: true, room: true }),
  "learn-3": ({ far, aim }) => ({ robot: { x: 1, y: 1.2, looks: 0 }, sees: [far, aim], own: true, legs: true, bare: true }),
  "learn-4": ({ rx, ry }) => ({ robot: { x: rx, y: ry, looks: 0 }, seen: SEEN, own: true, legs: true, room: true }),
  "learn-5": ({ tried, picked }) => ({ robot: QUARTER, seen: tried ? SEEN : null, own: true, legs: tried, room: tried, ghost: tried && picked !== 1 ? WRONG[picked] : null }),
  "learn-7": ({ bend, ahead, left }) => ({ robot: { ...SLANTED, looks: bend }, seen: [ahead, left], own: true, legs: true, room: true }),
  "learn-8": ({ face }) => ({ robot: { ...COMING, looks: face }, charger: CHARGER, way: true }),
  "learn-10": ({ whose }) => ({ robot: CARRIER, big: true, seen: [SPOTTED[0] + CAMERA, SPOTTED[1]], eye: whose === "camera", own: whose === "robot", legs: whose !== "room", room: whose === "room" }),
  "learn-11": ({ off, dist }) => ({ robot: { x: 0.6, y: 1, looks: 0 }, seen: [dist, 0], astray: off, dist }),
  "practice-0": ({ told }) => ({ robot: P1, seen: told ? P1.seen : null, own: true, legs: told, room: told }),
  "practice-1": ({ told }) => ({ robot: P2, seen: told ? P2.seen : null, own: true, legs: told, room: told }),
  "practice-2": () => ({ robot: { x: 2.5, y: 1.5, looks: 90 }, seen: [1.5, 0], ghost: [4, 1.5] }),
};

/** A person from above who looks upwards: head, shoulders and the tips of the shoes. */
const person = () => svg("g", { class: "person" }, svg("path", { class: "shoes", d: "M-18 -14V-34M18 -14V-34" }), lined("hand", svg("rect", { x: -44, y: -17, width: 88, height: 34, rx: 17 })), lined("hand head", svg("circle", { r: 21 }), svg("path", { d: "M-7 -18L0 -30L7 -18Z" })));
/** The place where a robot charges: a post with a lightning on it. */
const charger = () => svg("g", {}, svg("rect", { class: "charger", x: -27, y: -27, width: 54, height: 54, rx: 9 }), svg("path", { class: "lightning", d: "M5 -20L-13 4H-2L-6 20L13 -5H2Z" }));

export class Room {
  now = { x: 0, y: 0, looks: 0, walk: 0 };

  constructor(words, state) {
    Object.assign(this, { names: words.names, state });
    this.floor = plan({ ...FLOOR, numbers: true });
    this.bare = plan(FLOOR);
    this.room = axes("room");
    this.own = axes("body");
    this.sector = svg("path", { class: "sector" });
    this.legs = svg("path", { class: "legs" });
    this.second = svg("path", { class: "legs second" });
    this.drops = svg("path", { class: "drops" });
    this.sight = svg("path", { class: "sight" });
    this.believes = svg("path", { class: "sight believed" });
    this.robot = standing(1.05);
    this.camera = svg("g", {}, svg("rect", { class: "camera", x: -15, y: -11, width: 30, height: 20, rx: 5 }), svg("circle", { class: "robot-eye", cy: -12, r: 7 }));
    this.robot.node.append(this.camera);
    this.person = person();
    this.ball = svg("circle", { class: "ball", r: 17 });
    this.ghost = svg("g", {}, svg("circle", { class: "ghost-ball", r: 17 }), text(0, 10, "?", { class: "ghost-word" }));
    this.charger = charger();
    this.gap = distance();
    this.words = Array.from({ length: 3 }, () => text(0, 0, "", { class: "leg-word" }));
    this.plates = [plate(), plate()];
    this.node = svg("svg", { class: "room-picture", viewBox: "0 0 800 700", role: "group" }, this.floor.node, this.bare.node, this.room.node, this.drops, this.sector, this.sight, this.believes, this.legs, this.second, this.own.node, this.robot.node, this.charger, this.ball, this.ghost, this.person, this.gap.node, this.words, this.plates.map((one) => one.node));
  }

  open(key) {
    this.scene = SCENES[key];
    const { robot, ball } = this.scene(this.state);
    Object.assign(this.now, { ...(robot ?? {}), walk: 0, bx: ball?.[0], by: ball?.[1] });
  }

  update(seconds) {
    const { now, state, floor: { spot } } = this;
    const scene = this.scene(state);
    const { robot, bare, room, own, legs, eye, big } = scene;
    if (robot) for (const name of ["x", "y", "looks"]) now[name] = follow(now[name], robot[name], seconds * 6);
    const seen = scene.sees ? [scene.sees[0] * Math.cos((scene.sees[1] * Math.PI) / 180), scene.sees[0] * Math.sin((scene.sees[1] * Math.PI) / 180)] : scene.seen;
    const ball = scene.ball ?? (seen ? toRoom(now, seen) : null);
    if (scene.ball) [now.bx, now.by] = [now.bx, now.by].map((one, n) => follow(one, ball[n], seconds * 8));
    const lies = scene.ball ? [now.bx, now.by] : ball;

    this.floor.node.style.display = bare ? "none" : "";
    this.bare.node.style.display = bare ? "" : "none";
    this.room.node.style.display = bare ? "none" : "";
    this.room.set(spot([0, 0]), 0, LONG * FLOOR.step, HIGH * FLOOR.step);
    this.show(this.robot.node, robot);
    if (robot) this.robot.set(spot([now.x, now.y]), now.looks);
    this.robot.node.firstChild.setAttribute("transform", `scale(${big ? 1.94 : 1.05}) translate(0 -33)`);
    this.show(this.camera, big);
    this.camera.setAttribute("transform", `translate(0 ${-CAMERA * FLOOR.step})`);
    this.show(this.ball, lies);
    if (lies) this.move(this.ball, spot(lies));
    this.show(this.ghost, scene.ghost);
    if (scene.ghost) this.move(this.ghost, spot(scene.ghost));
    this.show(this.charger, scene.charger);
    if (scene.charger) this.move(this.charger, spot(scene.charger));

    const zero = eye ? toRoom(now, [CAMERA, 0]) : [now.x, now.y]; // where the frame begins from which one counts
    this.show(this.own.node, own || eye);
    const left = this.walked(legs && lies ? { zero, lies } : null, scene.sees);
    if (own || eye) this.own.set(spot(zero), now.looks, 92, 92, left === null ? 0 : left < 0 ? -30 : 30);
    this.dropped(room && lies ? lies : null);
    this.turned(scene);
    this.strayed(scene);
    this.stroll(scene, seconds);
  }

  show = (node, on) => (node.style.opacity = on ? 1 : 0);
  move = (node, [x, y]) => node.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);

  /** So many m along the robot's nose, then so many to its left. Gives back how many to the left, or null. */
  walked(both, sees) {
    const { now, floor: { spot }, words: [first, second, third] } = this;
    for (const one of [this.legs, this.second, this.sight]) one.setAttribute("d", "");
    for (const one of this.words) put(one, 0, 0, "");
    if (!both) return null;
    const [c, s] = [Math.cos((now.looks * Math.PI) / 180), Math.sin((now.looks * Math.PI) / 180)];
    const [dx, dy] = [both.lies[0] - both.zero[0], both.lies[1] - both.zero[1]];
    const [ahead, left] = [dx * c + dy * s, dy * c - dx * s];
    const turn = [both.zero[0] + ahead * c, both.zero[1] + ahead * s];
    const [a, b, d] = [both.zero, turn, both.lies].map(spot);
    const line = ([x1, y1], [x2, y2]) => `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`;
    this.legs.setAttribute("d", line(a, b));
    this.second.setAttribute("d", line(b, d));
    const away = left < 0 ? 1 : -1; // the words of the first leg stand on the side where the second one is not
    const aside = 34;
    if (Math.abs(ahead) > 0.3) put(first, (a[0] + b[0]) / 2 - s * aside * away, (a[1] + b[1]) / 2 - c * aside * away + 10, show(ahead));
    if (Math.abs(left) > 0.3) put(second, (b[0] + d[0]) / 2 + c * aside, (b[1] + d[1]) / 2 - s * aside + 10, ahead < 1.1 && !sees ? "" : show(left)); // near the robot it would stand on its axes
    if (!sees) return left;
    this.sight.setAttribute("d", line(a, d));
    put(third, (a[0] + d[0]) / 2 - 8, (a[1] + d[1]) / 2 + (sees[1] < 0 ? 44 : -22), sees[1] ? `${show(sees[0])} m` : "", "end");
    return left;
  }

  /** From the thing straight down and straight to the side: its two numbers in the room. */
  dropped(lies) {
    const { floor: { spot }, plates: [below, beside] } = this;
    this.floor.clear(lies);
    if (!lies) return this.drops.setAttribute("d", ""), below.to(), beside.to();
    const [[x, y], [x0, y0]] = [spot(lies), spot([0, 0])];
    this.drops.setAttribute("d", `M${x} ${y}V${y0}M${x} ${y}H${x0}`);
    below.to(x, y0 + 30, show(lies[0]));
    beside.to(x0 - 42, y, show(lies[1]));
  }

  /** The way to the charger, and the angle between where the robot looks and where the charger lies. */
  turned({ way, charger: place }) {
    const { now, floor: { spot }, words: [first, second] } = this;
    if (!way) return this.sector.setAttribute("d", "");
    const { turn, far } = goTo(now, place);
    const [[x, y], [px, py]] = [spot([now.x, now.y]), spot(place)];
    const at = (angle, r) => `${(x + r * Math.cos((angle * Math.PI) / 180)).toFixed(1)} ${(y - r * Math.sin((angle * Math.PI) / 180)).toFixed(1)}`;
    this.sector.setAttribute("d", Math.abs(turn) < 1 ? "" : `M${x} ${y}L${at(now.looks, 170)}A170 170 0 0 ${turn > 0 ? 0 : 1} ${at(now.looks + turn, 170)}Z`);
    this.sight.setAttribute("d", `M${x} ${y}L${px} ${py}M${x} ${y}L${at(now.looks, 215)}`);
    put(first, (x + px) / 2 + 62, (y + py) / 2 + 46, `${show(far)} m`);
    const middle = ((now.looks + turn / 2) * Math.PI) / 180;
    put(second, Math.abs(turn) < 7 ? 0 : x + 122 * Math.cos(middle), y - 122 * Math.sin(middle) + 10, Math.abs(turn) < 7 ? "" : `${show(turn, 0)}°`);
  }

  /** A robot that is wrong about where it looks believes the ball to be somewhere else. */
  strayed({ astray, dist, robot }) {
    const { now, floor: { spot } } = this;
    this.believes.setAttribute("d", "");
    this.gap.set(0, 0, 0, "");
    if (astray === undefined) return;
    const other = { ...robot, looks: astray };
    const [a, b, c] = [[robot.x, robot.y], toRoom(other, [dist, 0]), toRoom(now, [dist, 0])].map(spot);
    this.sight.setAttribute("d", `M${a.join(" ")}L${c.join(" ")}`);
    this.believes.setAttribute("d", `M${a.join(" ")}L${b.join(" ")}`);
    this.show(this.ghost, astray);
    this.move(this.ghost, b);
  }

  /** The first screen: the person goes to where the answer puts them, and walks 2 m ahead. */
  stroll({ person: walks }, seconds) {
    const { now, state, floor: { spot } } = this;
    this.show(this.person, walks);
    if (!walks) return;
    const from = state.tried ? WALKS[state.picked] : WALK.own;
    if (now.from !== from) Object.assign(now, { from, walk: 0 });
    now.walk = state.tried ? now.walk + seconds : 0;
    const [there, ahead] = [Math.min(1, now.walk / 1.1), Math.min(1, Math.max(0, (now.walk - 1.7) / 1.8))];
    if (now.walk > 3.5 + REST) now.walk = 0;
    const middle = [WALK.own.x + (from.x - WALK.own.x) * there, WALK.own.y + (from.y - WALK.own.y) * there];
    const looks = WALK.own.looks + (from.looks - WALK.own.looks) * there;
    const [x, y] = toRoom({ x: middle[0], y: middle[1], looks }, [2 * ahead, 0]);
    const [px, py] = spot([x, y]);
    this.person.setAttribute("transform", `translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${(90 - looks).toFixed(1)})`);
    const [a, b] = [spot(middle), [px, py]];
    this.sight.setAttribute("d", ahead ? `M${a.join(" ")}L${b.join(" ")}` : "");
  }
}
