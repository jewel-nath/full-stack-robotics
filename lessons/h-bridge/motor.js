// The motor of the lesson, taken apart. Only magnets and coil have a name in the picture: the others are explained in a folded question. Sizes are those of a common "130" motor, near enough for a picture and not for a drawing.
//
// From left to right: end cap with the two wires, brushes, commutator and coil on one shaft, two magnets, the case, and the yellow gearbox.

import { CatmullRomCurve3, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Group, Shape, TubeGeometry, Vector3 } from "../vendor/three/three.module.js";
import { Opened, TURN, box, circle, holed, pulled, rod, sector } from "../drawing/opened.js";
import { SLOW } from "../drawing/robot.js";

const [POLES, SEGMENTS] = [[90, 210, 330], [30, 150, 270]]; // in degrees: the arms with the coils, and the pieces of the commutator between them

/** A circle with two flat sides, the shape of the case. */
function flattened(radius, flat) {
  const a = Math.acos(flat / radius);
  return (shape) => shape.absarc(0, 0, radius, a, Math.PI - a).lineTo(-flat, -radius * Math.sin(a)).absarc(0, 0, radius, Math.PI + a, 2 * Math.PI - a).lineTo(flat, radius * Math.sin(a));
}

/** The iron that carries the coil: three arms with a curved foot. */
function armature() {
  const shape = new Shape();
  for (const pole of POLES) {
    const at = (radius, side, degrees = 0) => {
      const a = (pole + degrees) * TURN;
      return [Math.cos(a) * radius - Math.sin(a) * side, Math.sin(a) * radius + Math.cos(a) * side];
    };
    shape[pole === 90 ? "moveTo" : "lineTo"](...at(2, -1.3));
    shape.lineTo(...at(5.3, -1.3));
    shape.lineTo(...at(5.4, 0, -44));
    shape.absarc(0, 0, 6.7, (pole - 46) * TURN, (pole + 46) * TURN);
    shape.lineTo(...at(5.4, 0, 44));
    shape.lineTo(...at(5.3, 1.3));
    shape.lineTo(...at(2, 1.3));
  }
  return shape;
}

/** The copper wire round one arm: four layers, so that it reads as a winding. */
function winding(pole) {
  const [wide, long, corner] = [2.9, 5.6, 1.7];
  const layer = new Shape().moveTo(-wide + corner, -long).lineTo(wide - corner, -long).quadraticCurveTo(wide, -long, wide, -long + corner).lineTo(wide, long - corner)
    .quadraticCurveTo(wide, long, wide - corner, long).lineTo(-wide + corner, long).quadraticCurveTo(-wide, long, -wide, long - corner).lineTo(-wide, -long + corner).quadraticCurveTo(-wide, -long, -wide + corner, -long);
  return [2.15, 2.95, 3.75, 4.55].map((radius) =>
    new ExtrudeGeometry(layer, { depth: 0.62, bevelEnabled: false, curveSegments: 10 }) // drawn flat, then stood up on its arm
      .rotateZ(Math.PI / 2).rotateX(-Math.PI / 2).translate(0, radius, 0).rotateX((pole - 90) * TURN));
}

function wire(side) {
  const points = [[-14.6, 5.4, 0], [-18, 5.6, 0], [-23, 7.5, 1.5], [-29, 7.4, 4], [-38, 7.5, 6]].map(([x, y, z]) => new Vector3(x, y * side, z));
  return new TubeGeometry(new CatmullRomCurve3(points), 40, 0.8, 12);
}

export class Motor extends Opened {
  constructor(words, choose) {
    super({ names: words.pieces, hint: words.turn, choose, size: { long: [87, 122], thick: 22, middle: [6, 0] } });
    const metal = (geometry, piece) => this.mesh(geometry, "--metal", piece);
    const spring = (side) => [metal(box(-6.8, 4.1 * side, 0, 6.4, 0.6, 3), "brushes"), metal(box(-6.2, 3.35 * side, 0, 3, 1.4, 3), "brushes")];
    const terminal = (side) => [metal(box(-13.4, 5.4 * side, 0, 3, 0.7, 2.6), "cap"), metal(wire(side), "cap")];
    const outline = flattened(10, 7.6);
    const [springs, terminals] = [[spring(1), spring(-1)], [terminal(1), terminal(-1)]];
    this.sides = [0, 1].map((n) => [...springs[n], ...terminals[n]]); // the upper and the lower brush, each with its wire

    const cap = this.part(0, -27, this.mesh(pulled(outline(new Shape()), -12.4, -9.8), "--paper", "cap"), this.mesh(rod(3, -14, -12.4), "--paper", "cap"), ...terminals.flat());
    const brushes = this.part(0, -13, ...springs.flat());
    this.segments = SEGMENTS.map((middle) => metal(pulled(sector(1.3, 2.6, middle - 54, middle + 54), -9, -5), "commutator"));
    this.coils = POLES.map((pole) => winding(pole).map((one) => metal(one, "coil")));
    this.rotor = this.part(0, 0, metal(rod(1, -12, 24), "shaft"), this.mesh(rod(1.7, -5, -4.2), "--paper", "commutator"), ...this.segments, this.mesh(pulled(armature(), -4, 4), "--metal-dark", "coil"), ...this.coils.flat());
    const magnets = this.part(0, 24, ...[90, 270].map((middle) => this.mesh(pulled(sector(7.1, 9.2, middle - 43, middle + 43), -7, 7), "--thing", "magnets")));
    const steel = (shape, from, to) => metal(pulled(shape, from, to), "case");
    const can = this.part(0, 44, steel(holed(outline, flattened(9.4, 7)), -9.7, 9.2), steel(holed(outline, circle(1.5)), 9.2, 10), steel(holed(circle(2.9), circle(1.5)), 10, 11.6));
    this.gearbox = this.part(12, 120, ...this.yellow());
    this.parts = [cap, brushes, this.rotor, magnets, can, this.gearbox];
    this.anchors = { coil: [this.rotor, 1, 6.6, 0], magnets: [magnets, 0, 9.2, 0] };
    this.scene.add((this.arrow = this.push()));
  }

  yellow() {
    const shape = new Shape().moveTo(0, -11).lineTo(33, -11).quadraticCurveTo(37, -11, 37, -7).lineTo(37, 7).quadraticCurveTo(37, 11, 33, 11).lineTo(0, 11).lineTo(0, -11);
    const across = (radius, long) => new CylinderGeometry(radius, radius, long, 40).rotateX(Math.PI / 2).translate(26, 0, 0);
    return [this.mesh(new ExtrudeGeometry(shape, { depth: 18, bevelEnabled: false, curveSegments: 12 }).translate(0, 0, -9), "--lit"), this.mesh(across(2.7, 36), "--paper"), this.mesh(across(4.6, 20), "--lit")];
  }

  /** The arrow of the push, round the coil. */
  push() {
    const [from, step, radius] = [150, 4.6, 9.6];
    const on = (degrees) => new Vector3(0, Math.sin(degrees * TURN) * radius, Math.cos(degrees * TURN) * radius);
    const tip = from - 24 * step;
    const arrow = new Group();
    arrow.add(this.mesh(new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 25 }, (_, n) => on(from - n * step))), 40, 0.55, 10), "--ink"),
      this.mesh(new ConeGeometry(1.7, 3.6, 24).rotateX(-tip * TURN - Math.PI / 2 + 0.16).translate(...on(tip - 8)), "--ink"));
    return arrow;
  }

  update(circuit, seconds) {
    const angle = circuit.angle * SLOW;
    this.show(seconds, () => {
      this.rotor.rotation.x = -angle;
      this.gearbox.visible = this.gearbox.position.x < 90;
      this.arrow.visible = this.opened > 0.7 && Math.abs(circuit.speed) > 30;
      this.arrow.position.x = this.rotor.position.x + 5.4;
      this.arrow.scale.z = circuit.speed < 0 ? 1 : -1;
      const volts = (up) => (circuit.flipped ? 1 - up : up); // of a place on the upper side, 1, or on the lower one, 0: each side belongs to its brush
      const high = (degrees) => Math.cos((90 - degrees) * TURN + angle); // 1 where a piece of the rotor is on top now, and -1 at the bottom
      this.sides.forEach((side, n) => side.forEach((mesh) => this.paint(mesh, volts(1 - n))));
      this.segments.forEach((mesh, n) => this.paint(mesh, volts(high(SEGMENTS[n]) > 0.6 ? 1 : high(SEGMENTS[n]) < -0.6 ? 0 : 0.5)));
      this.coils.forEach((coil, n) => coil.forEach((mesh) => this.paint(mesh, volts((1 + high(POLES[n])) / 2)))); // the wire of the coil leads from one brush to the other
    });
  }
}
