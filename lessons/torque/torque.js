// The sums of this lesson. Lengths are in cm, masses in kg and torques in kg·cm, as in the shops that sell servos.

export const GRAVITY = 9.80665; // N that the earth pulls on 1 kg
export const PER_NEWTON_METRE = 100 / GRAVITY; // kg·cm in one N·m: a little more than 10
export const RESERVE = 1.5; // a rated torque half as large again as what is needed: the rule of the wiki's page on arm joints
export const RULER = 30; // cm between the two pencils of the experiment

/** The SO-101 beyond its shoulder, added up from its own robot file: length and mass of each part, and how far behind its joint its middle is. */
export const ARM = [{ long: 11.6, mass: 0.103, middle: 8.9 }, { long: 13.5, mass: 0.104, middle: 9.8 }, { long: 15.9, mass: 0.178, middle: 6.7 }];
export const ARM_MASS = ARM.reduce((all, part) => all + part.mass, 0);
export const POSES = { near: [115, -5, -70], far: [0, 0, 0] }; // how each part leans, in degrees above the level
export const BOX = 0.1;

/** Servos of Feetech's STS and SM families, with the maker's figures: what they hold all day, and what they give for a moment when blocked. */
export const SERVOS = {
  small: { name: "STS3215, 7.4 V", rated: 4, stall: 16.5 },
  usual: { name: "STS3215, 12 V", rated: 10, stall: 30 },
  strong: { name: "STS3250", rated: 16, stall: 50 },
  large: { name: "STS3095", rated: 22.5, stall: 95 },
  heavy: { name: "SM8512BL", rated: 28, stall: 85 },
};

const level = (degrees) => Math.cos((degrees * Math.PI) / 180);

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
  const hold = torque(load, far) + torque(arm, far / 2); // the arm's own weight taken in its middle
  return { hold, rated: hold * RESERVE };
}

/** What the scale shows, in the unit of the weight, when it carries one end of the ruler and the weight stands at a mark. */
export const shared = (weight, mark) => (weight * mark) / RULER;

/** A number with as many digits as one can use: 12.9, 4.1 and 0.42. */
export const plain = (value) => String(Number(value.toPrecision(value >= 100 ? 3 : value >= 10 ? 3 : 2)));
