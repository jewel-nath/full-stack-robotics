// A film resistor, opened in 3D: the two halves of its coat come off, and there is a ceramic rod with a film of carbon round it.
// A groove winds through the film, so the current can only go round and round. The film has the colour of its voltage.
//
// Sizes are those of the picture, about ten times a resistor of a quarter watt.

import { BufferAttribute, BufferGeometry, LatheGeometry, SphereGeometry, Vector2 } from "../vendor/three/three.module.js";
import { rings } from "../drawing/parts.js";
import { Opened, rod } from "../drawing/opened.js";
import { FILM, turns } from "./circuit.js";

const [EDGE, CAP, LEAD] = [28, 33, 56]; // from the middle: where the film meets the caps, where the caps end, where the picture of the leads ends
const RADIUS = FILM.round / (2 * Math.PI);
const BEADS = { most: 52, gap: 10, a: 1000 }; // a: units a second for 1 A, so that 20 mA are two beads a second, as in the flat pictures
const RINGS = [-27.5, -9, 3, 27.5]; // x of the coloured rings
const [THICK, SLIM] = [12.4, 10.4]; // the coat at its ends and in the middle
const APART = 41; // how far each half of it goes

/** The film between two turns of the groove, as a band that winds round the rod. Its attribute `along` falls from 1 to 0. */
function band(count) {
  const pitch = FILM.long / count;
  const groove = (angle) => -FILM.long / 2 + (pitch * angle) / (2 * Math.PI);
  const whole = 2 * Math.PI * (count + 1);
  const edges = (angle) => [
    angle < 2 * Math.PI ? -EDGE : groove(angle - 2 * Math.PI) + FILM.groove / 2,
    angle > 2 * Math.PI * count ? EDGE : groove(angle) - FILM.groove / 2,
  ];
  const steps = Math.ceil((count + 1) * 48);
  const [places, facing, along, faces] = [[], [], [], []];
  for (let n = 0; n <= steps; n++) {
    const angle = (whole * n) / steps;
    const [up, out] = [Math.cos(angle), Math.sin(angle)];
    for (const x of edges(angle)) {
      places.push(x, up * RADIUS, out * RADIUS);
      facing.push(0, up, out);
      along.push(1 - n / steps);
    }
    if (n) faces.push(2 * n - 2, 2 * n - 1, 2 * n, 2 * n, 2 * n - 1, 2 * n + 1);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(places), 3));
  geometry.setAttribute("normal", new BufferAttribute(new Float32Array(facing), 3));
  geometry.setAttribute("along", new BufferAttribute(new Float32Array(along), 1));
  geometry.setIndex(faces);
  return { geometry, whole, long: (whole / (2 * Math.PI)) * Math.hypot(FILM.round, pitch), middle: (angle) => (edges(angle)[0] + edges(angle)[1]) / 2 };
}

/** One half of a shape that is turned round the x axis: `outline` holds pairs of x and radius. */
const half = (outline, upper) =>
  new LatheGeometry(outline.map(([x, radius]) => new Vector2(radius, x)), 40, upper ? 0 : Math.PI, Math.PI).rotateZ(-Math.PI / 2).rotateX(-Math.PI / 2);

/** The coat, thicker over the caps than between them. */
function coat() {
  const [slope, end, inside] = [15, CAP + 1.2, 9.6];
  const right = [[slope, SLIM], [slope + 5, THICK], [end - 2, THICK], [end, THICK - 2], [end, inside]];
  return [...right.map(([x, radius]) => [-x, radius]).reverse(), ...right, [-end, inside]];
}

export class Inside extends Opened {
  gone = 0;

  constructor(words, choose) {
    super({ names: words.pieces, hint: words.turn, choose, size: { long: [LEAD * 2, LEAD * 2], thick: 104, middle: [0, 0] }, from: [-24, 20] });
    const end = (side, colour) => {
      const [from, to] = [EDGE * side, CAP * side].sort((a, b) => a - b);
      const [near, far] = [CAP * side, LEAD * 2 * side].sort((a, b) => a - b);
      return [this.mesh(rod(9.2, from, to), colour, "cap"), this.mesh(rod(1.7, near, far), colour, "cap")];
    };
    this.core = this.part(0, 0, this.mesh(rod(RADIUS - 0.35, -CAP + 0.5, CAP - 0.5), "#fbf6ea", "groove"), ...end(-1, "warm"), ...end(1, "cool"));
    this.film = this.mesh(new BufferGeometry(), "voltage", "film");
    this.beads = Array.from({ length: BEADS.most }, () => this.mesh(new SphereGeometry(1.25, 14, 10), "#ffffff", "beads"));
    this.core.add(this.film, ...this.beads);
    this.bands = [];
    this.halves = [true, false].map((upper) => {
      const own = RINGS.map((x, n) => this.mesh(half([x - 2.3, x + 2.3].map((at) => [at, (n % 3 ? SLIM : THICK) + 0.12]), upper), "#ffffff", "coat"));
      this.bands.push(own);
      return this.part(0, 0, this.mesh(half(coat(), upper), "#ead2a8", "coat"), ...own);
    });
    this.parts = [this.core, ...this.halves];
    this.anchors = {
      coat: [this.halves[0], 33, 6, 0, [36, -22]], cap: [this.core, -31, 9.2, 0, [-34, -46]],
      film: [this.core, 19, RADIUS, 0, [112, -50]], groove: [this.core, 15, -RADIUS + 0.4, 0, [112, 54]],
    };
    this.wind(300);
  }

  /** Winds the groove for so many ohms, and paints the rings of the coat. */
  wind(ohms) {
    this.goal = turns(ohms);
    this.count ??= this.goal;
    rings(ohms).forEach((colour, n) => this.bands.forEach((own) => this.paint(own[n], colour)));
    this.ohms = ohms;
  }

  update({ ohms, state: { amps } }, seconds) {
    if (ohms !== this.ohms) this.wind(ohms);
    const change = this.goal - this.count;
    if (Math.abs(change) > 0.004 || !this.band) {
      this.count += change * Math.min(1, seconds * 5);
      this.band = band(this.count);
      this.film.geometry.dispose();
      this.film.geometry = this.band.geometry;
    }
    this.gone += amps * BEADS.a * seconds;
    this.show(seconds, () => {
      const own = this.opened * this.opened * (3 - 2 * this.opened);
      this.halves.forEach((one, n) => (one.position.y = (n ? -APART : APART) * own));
      this.flow();
    });
  }

  flow() {
    const { long, whole, middle } = this.band;
    const count = Math.min(BEADS.most, Math.floor(long / BEADS.gap));
    this.beads.forEach((bead, n) => {
      bead.visible = n < count && this.opened > 0.35;
      const angle = whole * (((n * BEADS.gap + this.gone) % (count * BEADS.gap)) / (count * BEADS.gap));
      bead.position.set(middle(angle), Math.cos(angle) * (RADIUS + 0.7), Math.sin(angle) * (RADIUS + 0.7));
    });
  }
}
