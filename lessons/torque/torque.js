// The sums of this lesson. Lengths are in cm, masses in kg and torques in kg·cm, as in the shops that sell servos.

export const GRAVITY = 9.80665; // N that the earth pulls on 1 kg
export const MOON = 1.62; // N that the moon pulls on 1 kg, says NASA
export const PER_NEWTON_METRE = 100 / GRAVITY; // kg·cm in one N·m: a little more than 10
export const RESERVE = 1.5; // a rated torque half as large again as what is needed: the rule of the wiki's page on arm joints
export const RULER = 30; // cm between the two pencils of the experiment
export const CELL = { mass: 0.1, far: 10 }; // one cell of the areas: 0.1 kg, 10 cm out, is 1 kg·cm

/** Where the door of the first screen is pushed, in cm from its hinge: at its handle, and near the hinge. Assumed, for a door of 88 cm. */
export const DOOR = { wide: 88, handle: 80, hinge: 10 };
/** How many times as hard one has to push there as at the handle, to turn the door equally. */
export const harder = (far) => DOOR.handle / far;

/** The SO-101 beyond its shoulder, added up from its own robot file: length and mass of each part, and how far behind its joint its middle is. */
export const ARM = [{ long: 11.6, mass: 0.103, middle: 8.9 }, { long: 13.5, mass: 0.104, middle: 9.8 }, { long: 15.9, mass: 0.178, middle: 6.7 }];
export const ARM_MASS = ARM.reduce((all, part) => all + part.mass, 0);
export const POSES = { near: [115, -5, -70], far: [0, 0, 0], down: [-30, -17, 0] }; // how each part leans, in degrees above the level
export const BOX = 0.1;

/** Servos of Feetech's STS and SM families, with the maker's figures at 12 V: what they hold all day, and what they give for a moment when blocked. */
export const SERVOS = {
  usual: { name: "STS3215", rated: 10, stall: 30 },
  strong: { name: "STS3250", rated: 16, stall: 50 },
  large: { name: "STS3095", rated: 22.5, stall: 95 },
  heavy: { name: "SM8512BL", rated: 28, stall: 85 },
};

/** How much of a length is left to the side when it is raised by so many degrees. Straight up it is nothing, and not the 0.00000000000000006 of a computer. */
const level = (degrees) => {
  const part = Math.cos((degrees * Math.PI) / 180);
  return Math.abs(part) < 1e-9 ? 0 : part;
};

/** The torque of a weight on a lever that is raised by so many degrees. */
export const torque = (mass, far, raised = 0) => mass * far * level(raised);

/** What the arm in a pose, and the box in its hand, ask of the shoulder. `middle` is how far beside the shoulder the arm's own weight sits. */
export function reach(pose, box) {
  let [own, x] = [0, 0];
  ARM.forEach(({ long, mass, middle }, n) => {
    own += mass * (x + middle * level(pose[n]));
    x += long * level(pose[n]);
  });
  return { own, box: box * x, total: own + box * x, middle: own / ARM_MASS, end: x };
}

/** What a motor for an arm of one's own has to hold, stretched out level, and the rated torque that leaves a reserve. */
export function choose(load, far, arm) {
  const [lifted, own] = [torque(load, far), torque(arm, far / 2)]; // the arm's own weight taken in its middle
  return { lifted, own, hold: lifted + own, rated: (lifted + own) * RESERVE };
}

/** What the scale shows, in the unit of the weight, when it carries one end of the ruler and the weight stands at a mark. */
export const shared = (weight, mark) => (weight * mark) / RULER;
