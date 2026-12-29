// The holder in 3D. It is seen from the side of the motor, where its foot and the rounded corner are. Loaded when it is first needed; until then, and where a browser
// cannot show it, there is the flat one in flat.js.

import { ExtrudeGeometry, Group, Path, Shape } from "../vendor/three/three.module.js";
import { Opened } from "../drawing/opened.js";
import { FLOOR, FOOT, HOLES, LEFT, RIGHT, ROUND, TOP, height, holes } from "./holder.js";

const SWING = 24; // degrees that it turns to and fro by itself, until somebody turns it
const pulled = (shape, depth) => new ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 40 });

function pierced(corners, all) {
  const shape = new Shape();
  corners.forEach(([x, y], n) => shape[n ? "lineTo" : "moveTo"](x, y));
  shape.closePath();
  shape.holes.push(...all.map(({ x, y, wide }) => new Path().absarc(x, y, wide / 2, 0, 2 * Math.PI)));
  return shape;
}

/** Plate, foot and rounded corner, as far as the steps have come. */
function solids(thick, step) {
  const up = height(thick);
  const plate = pulled(pierced([[LEFT, -up], [RIGHT, -up], [RIGHT, TOP], [LEFT, TOP]], step >= 4 ? holes() : []), step === 1 ? 0.2 : thick);
  const all = [plate];
  if (step >= 3) {
    const own = FLOOR.x.slice(0, step >= 5 ? 2 : step === 4 ? 1 : 0).map((x) => ({ x, y: -FLOOR.z, wide: HOLES.screw }));
    all.push(pulled(pierced([[LEFT, 0], [RIGHT, 0], [RIGHT, FOOT], [LEFT, FOOT]], own), thick).rotateX(-Math.PI / 2).translate(0, -up, 0));
  }
  if (step >= 6) all.push(pulled(new Shape().moveTo(0, 0).lineTo(ROUND, 0).absarc(ROUND, ROUND, ROUND, -Math.PI / 2, -Math.PI, true).lineTo(0, 0), RIGHT - LEFT).rotateY(Math.PI / 2).translate(LEFT, thick - up, 0));
  return all;
}

export class Solid extends Opened {
  time = 0;

  constructor(words) {
    super({ names: {}, hint: words.turn, choose: () => {}, size: { long: [40, 40], thick: 38, middle: [0, 0] }, from: [180 - 38, 24] });
    this.body = new Group();
    this.scene.add(this.body);
  }

  build(thick, step) {
    for (const one of this.body.children) {
      one.geometry.dispose();
      one.material.dispose();
    }
    this.marks = 0;
    this.body.clear();
    this.body.add(...solids(thick, step).map((geometry) => this.mesh(geometry, step === 1 ? "--paper" : "--robot", "holder")));
    for (const one of this.body.children) one.material.uniforms.mark.value = 0.5; // one part, so no line where its pieces meet
    this.body.position.set(-(LEFT + RIGHT) / 2, (height(thick) - TOP) / 2, FOOT / 2 - thick / 2);
  }

  update(thick, step, seconds) {
    if (this.is !== `${thick} ${step}`) this.build(thick, step);
    this.is = `${thick} ${step}`;
    if (!this.yaw && !this.pitch) this.time += seconds; // nobody has turned it yet
    this.from[0] = 180 - 38 + SWING * Math.sin(this.time * 0.7);
    this.show(seconds);
  }
}
