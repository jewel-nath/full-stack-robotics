// What one can build with the course, drawn small for the first page. Each picture stands on y = 0 round x = 0, about 200 units wide.
// The robots are drawn after their own designs, simpler than they are. Nobody has designed the drone and the dog yet.

import { arm, SHOULDER } from "./drawing/arm.js";
import { svg } from "./drawing/draw.js";
import { wheel } from "./drawing/robot.js";

const box = (name, x, y, width, height, rx = 0) => svg("rect", { class: name, x, y, width, height, rx });
const dot = (name, cx, cy, r) => svg("circle", { class: name, cx, cy, r });
const oval = (name, cx, cy, rx, ry) => svg("ellipse", { class: name, cx, cy, rx, ry });
const line = (name, d) => svg("path", { class: name, d });
const place = (x, y, size, ...nodes) => svg("g", { transform: `translate(${x} ${y}) scale(${size})` }, nodes);
const eye = (x, y, r) => [dot("robot-eye", x, y, r), dot("robot-pupil", x + r * 0.35, y, r * 0.45)];
const rolling = (x, r) => place(x, -r, 1, wheel(r).node);

/** A robot arm that stands on (x, y). */
function standing(x, y, size, angles, { name = "", holds = true } = {}) {
  const one = arm([11, 12, 13]);
  one.pose(angles);
  one.holds(holds);
  return svg("g", { class: name }, place(x, y - SHOULDER * size, size, one.node));
}

const playKit = () => [
  box("dark-part", -17, -113, 34, 14, 3), box("metal-part", -13, -104, 26, 14, 2),
  line("white-part", "M-96 -84Q-96 -100 -78 -100H78Q96 -100 96 -84V-24Q96 0 74 0Q60 0 50 -7H-50Q-60 0 -74 0Q-96 0 -96 -24Z"),
  box("metal-part", -13, -98, 26, 13, 2),
  box("dark-part", -40, -83, 80, 55, 5), box("robot-body", -33, -77, 66, 43, 2), dot("sun", 12, -58, 9), line("dark-part", "M-33 -52H33V-34H-33Z"), line("road-line", "M0 -51L-9 -34M0 -51L9 -34"),
  dot("dark-part", -66, -77, 13), dot("metal-part", -66, -77, 4),
  dot("dark-part", -68, -40, 17), dot("stick", -68, -40, 9),
  dot("dark-part", 62, -78, 12), line("mark", "M62 -78V-87"),
  dot("robot-body", 78, -50, 9.5), dot("sun", 58, -36, 9.5),
  [-24, -12, 0, 12, 24].map((x) => dot("sun", x, -16, 4)),
];

const micro = () => [
  line("plumb", "M34 -97H112M-34 -97H-112"),
  dot("caster", -70, -7, 7), box("dark-part", -78, -20, 16, 8, 2),
  line("dark-part", "M-94 -34H94V-26Q94 -14 82 -14H-82Q-94 -14 -94 -26Z"),
  line("white-part", "M-95 -56V-68Q-95 -80 -80 -80H80Q95 -80 95 -68V-56Z"), box("belt", -97, -60, 194, 26, 5), eye(82, -47, 8.5),
  box("dark-part", -27, -104, 54, 20, 6), box("metal-part", -31, -87, 62, 7, 3),
  rolling(4, 34),
];

const arms = () => [
  standing(-70, 0, 0.37, [60, -34, -85], { name: "leader", holds: false }),
  standing(36, 0, 0.37, [60, -34, -85]),
];

const reach = () => [
  dot("caster", -72, -7, 7), box("dark-part", -81, -21, 18, 9, 2),
  box("white-part", -102, -98, 168, 82, 14), box("belt", -104, -36, 172, 18, 5),
  box("sun", -88, -103, 28, 6, 2), box("stop-button", -84, -113, 20, 11, 3),
  box("dark-part", 34, -110, 26, 13, 4),
  standing(-22, -98, 0.27, [58, -4, -66]),
  rolling(26, 27),
];

const drone = () => {
  const rotor = (x, y, size) => place(x, y, size, box("dark-part", -8, -2, 16, 18, 3), box("dark-part", -2, -9, 4, 9), oval("rotor", 0, -10, 42, 4.5));
  return [
    oval("shade", 0, -2, 66, 4),
    line("plumb", "M-84 -74V-44M-68 -74V-52M84 -74V-44M68 -74V-52"),
    line("far-bone", "M-20 -112L-52 -116M20 -112L52 -116"), rotor(-52, -122, 0.72), rotor(52, -122, 0.72),
    line("bone", "M-28 -104L-76 -102M28 -104L76 -102"), rotor(-76, -112, 1), rotor(76, -112, 1),
    line("skid", "M-24 -88L-32 -68M24 -88L32 -68M-42 -68H-22M22 -68H42"),
    box("robot-body", -40, -120, 80, 36, 14), line("robot-band", "M-38 -98H38"), eye(24, -108, 8),
  ];
};

const dog = () => {
  const leg = (x, knee, foot, name) => [
    line(name, `M${x} -74L${knee.join(" ")}L${foot.join(" ")}`), dot("dark-part", ...foot, 6), dot("joint", ...knee, 6.5), dot("joint", x, -74, 9), dot("hub", x, -74, 3)];
  return [
    leg(-50, [-74, -46], [-60, -16], "far-bone"), leg(36, [18, -44], [38, -6], "far-bone"),
    line("tail", "M-62 -92L-84 -112"),
    line("robot-body", "M44 -96L56 -122H84L72 -88Z"), box("robot-body", 50, -134, 48, 32, 10), box("dark-part", 90, -118, 12, 11, 4), line("dark-part", "M56 -132L60 -146L70 -133Z"), eye(80, -120, 7),
    box("robot-body", -68, -104, 124, 36, 14), line("robot-band", "M-62 -88H50"),
    leg(-46, [-62, -42], [-44, -6], "bone"), leg(40, [26, -48], [48, -20], "bone"),
  ];
};

const PICTURES = { "PlayKit": playKit, "EduBot Micro": micro, "EduBot Arm": arms, "EduBot Reach": reach, "EduBot Drone": drone, "EduBot Dog": dog };

/** The picture of a project by its name on the page of the course. */
export const picture = (name) => svg("svg", { viewBox: "-112 -172 224 172", "aria-hidden": "true" }, PICTURES[name]());
