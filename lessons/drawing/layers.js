// A circuit board in 3D whose layers come off one after the other, from the top down. It lies on the table and can be turned with a finger, also to see it from below.
// The board itself comes from motor-switch.js. What is thin, such as copper and mask, is drawn thicker than it is. The flat picture of the same board: board.js

import { ExtrudeGeometry, Path, Shape, ShapeGeometry, Vector2, Vector3 } from "../vendor/three/three.module.js";
import { between, drilled, LAYERS, onSide, OPEN, sheetOf } from "./board.js";
import { rim } from "./copper.js";
import { follow } from "./draw.js";
import { box, Opened, rod, TURN } from "./opened.js";
import { LINE, strokes } from "./printed.js";

const HALF = 0.8; // mm: half of the core
const DRAWN = { copper: 0.15, mask: 0.2, silk: 0.05 }; // mm that they are drawn thick
const APART = 15; // mm between two layers that are taken apart
const [PITCH, YAW] = [38, -24]; // degrees: from where one looks at it
const COLOURS = { silk: "--paper", mask: "--mask", copper: "--copper", core: "--sand" };
const BLOCKS = { TERMINAL: "--thing", JST_PH: "--paper", SOT_23: "--thing-dark", D_SMA: "--thing-dark", LED_0805: "--lit", R_0805: "--thing-dark", C_1206: "--sand" };

export class Layers extends Opened {
  seen = 0; // how many layers are off, on its way to `off`
  below = 0; // 1 while one looks at it from below
  time = 0;

  /** `names` are those of LAYERS. With `parts` the ten parts stand on it. */
  constructor(design, { names, hint, choose = () => {}, parts = false }) {
    super({ names, hint, choose, size: { long: [0, 0], thick: 0, middle: [0, 0] }, from: [0, 0] });
    Object.assign(this, { design, standing: parts ? 10 : 0 });
    this.piles = LAYERS.map((name) => this.pile(name));
    this.parts = this.piles;
    if (parts) this.piles[0].add(...design.parts.flatMap((one) => this.block(one)));
  }

  // ---- its layers: x goes down through the board, y is its upright and z its level direction ----

  shape(places, kind = Shape) {
    const { wide, high } = this.design.size;
    return new kind(places.map(([x, y]) => new Vector2(wide / 2 - x, high / 2 - y)));
  }
  pile(name) {
    const { design } = this;
    const [what, below] = name.split("_");
    const side = below ? "bottom" : "top";
    const solid = (shape, from, deep) => new ExtrudeGeometry(shape, { depth: deep, bevelEnabled: false }).rotateY(Math.PI / 2).translate(below ? from : -from - deep, 0, 0);
    const flat = (shapes, from) => new ShapeGeometry(shapes).rotateY(Math.PI / 2).translate(below ? from : -from, 0, 0); // without sides, or each thin track would get two lines of ink
    const plate = (inside, holes) => {
      const one = this.shape(rim(sheetOf(design.size, inside)));
      one.holes.push(...holes.map((places) => this.shape(places, Path)));
      return one;
    };
    const drills = drilled(design);
    let geometry;
    if (what === "core") geometry = new ExtrudeGeometry(plate(0, drills.map((one) => rim(one))), { depth: 2 * HALF, bevelEnabled: false }).rotateY(Math.PI / 2).translate(-HALF, 0, 0);
    if (what === "mask") {
      const pads = design.shapes.filter((one) => one.kind === "pad" && onSide(one, side)).map((one) => ({ ...one, r: one.r + OPEN }));
      geometry = solid(plate(0, [...pads, ...drills.filter((one) => !pads.some((pad) => pad.middle === one.points[0]))].map((one) => rim(one))), HALF + DRAWN.copper, DRAWN.mask);
    }
    if (what === "copper") {
      const own = design.shapes.filter((one) => onSide(one, side)).map((one) => this.ringed(one));
      const { pour } = design;
      if (pour.side === side) own.push(plate(pour.rim, [...pour.gaps.map((one) => rim(one)), ...between(pour.spokes), ...drills.filter(({ points: [at] }) => design.shapes.some((one) => one.middle === at && one.net === pour.net && one.kind === "via")).map((one) => rim(one))]));
      geometry = flat(own, HALF + DRAWN.copper / 2); // clear of the core and of the mask, or their colours would flicker
    }
    if (what === "silk") {
      const all = below ? design.below.flatMap((one) => strokes(one, true)) : [...design.printed.flatMap((one) => strokes(one)), ...design.frames];
      geometry = flat(all.flatMap((line) => line.slice(1).map((to, n) => this.shape(rim({ points: [line[n], to], r: LINE / 2 + 0.03 }, 8)))), HALF + DRAWN.copper + DRAWN.mask + DRAWN.silk);
    }
    const mesh = this.mesh(geometry, COLOURS[what], name);
    mesh.material.uniforms.mark.value = 0.5; // one number for all, so that no ink runs along each track where a layer lies on the next
    return this.part(0, 0, mesh);
  }
  /** A part as a plain block, and a terminal with its two screws. */
  block({ kind, body: [x, y, wide, high], high: up }) {
    const { size } = this.design;
    const [foot, level, across] = [-HALF - DRAWN.copper, size.high / 2 - y - high / 2, x + wide / 2 - size.wide / 2];
    const screws = kind === "TERMINAL" ? [-1, 1].map((n) => this.mesh(rod(1.8, foot - up - 0.3, foot - up + 0.1).translate(0, (n * high) / 4, 0).translate(0, level, across), "--metal", "part")) : [];
    return [this.mesh(box(foot - up / 2, level, across, up, high, wide), BLOCKS[kind], "part"), ...screws];
  }
  /** A pad or a via with its hole. A track ends before the hole of the ring in which it ends. */
  ringed(one) {
    if (one.hole) {
      const shape = this.shape(rim(one));
      shape.holes.push(this.shape(rim({ points: one.points, r: one.hole / 2 }), Path));
      return shape;
    }
    if (one.kind !== "track") return this.shape(rim(one));
    const points = one.points.map((end, n) => {
      const own = this.design.shapes.find((other) => other.hole && Math.hypot(other.middle[0] - end[0], other.middle[1] - end[1]) < 0.01);
      if (!own) return end;
      const other = one.points[1 - n];
      const long = Math.hypot(other[0] - end[0], other[1] - end[1]);
      const back = own.hole / 2 + one.r; // so its round end touches the hole's edge from outside
      return [end[0] + ((other[0] - end[0]) / long) * back, end[1] + ((other[1] - end[1]) / long) * back];
    });
    return this.shape(rim({ points, r: one.r }));
  }

  // ---- showing ----

  /** `off` layers are taken off, `picked` is the one that is meant, and `below` turns it over. It sways by itself until somebody turns it. */
  update({ off = 0, picked = null, below = false }, seconds) {
    this.picked = picked;
    this.current = off;
    this.seen = follow(this.seen, off, seconds * 5);
    this.below = follow(this.below, below ? 1 : 0, seconds * 4);
    if (!this.yaw && !this.pitch) this.time += seconds;
    super.show(0, () => {
      this.piles.forEach((one, n) => (one.position.x = -Math.max(0, this.seen - n) * APART));
      for (const { children } of this.piles) for (const { piece, material: { uniforms: { pale } } } of children) pale.value = follow(pale.value, picked && piece !== picked ? 0.72 : 0, seconds * 8);
    });
  }

  /** The camera looks from in front and above, or from below, and everything fits. */
  aim() {
    const { width, height, seen, design: { size }, camera, below, standing } = this;
    const yaw = (YAW + this.yaw + 9 * Math.sin(this.time * 0.6)) * TURN;
    const pitch = (PITCH + this.pitch) * (1 - 2 * below) * TURN;
    const up = seen * APART + standing;
    const across = size.wide * Math.abs(Math.cos(yaw)) + size.high * Math.abs(Math.sin(yaw)) + 2;
    const down = (size.wide * Math.abs(Math.sin(yaw)) + size.high * Math.abs(Math.cos(yaw))) * Math.abs(Math.sin(pitch)) + up * Math.cos(pitch) + 3;
    const names = Object.keys(this.names).length ? Math.min(180, width * 0.3) : 0; // px at the right, for the names
    const scale = Math.min((width * 0.94 - names) / across, (height * 0.86) / down);
    Object.assign(camera, { left: -width / 2 / scale, right: width / 2 / scale, top: height / 2 / scale, bottom: -height / 2 / scale });
    const middle = new Vector3(-up / 2, 0, 0);
    const from = new Vector3(-Math.sin(pitch), -Math.cos(pitch) * Math.cos(yaw), Math.cos(pitch) * Math.sin(yaw));
    camera.up.set(-1, 0, 0);
    camera.position.copy(middle).addScaledVector(from, 200);
    camera.lookAt(middle);
    const aside = names / 2 / scale;
    camera.position.add(new Vector3(0, Math.sin(yaw), Math.cos(yaw)).multiplyScalar(aside));
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();
  }

  /** The names of the layers that are off, and of the one that is next, at the right end of each. */
  label() {
    const { size } = this.design;
    LAYERS.forEach((name, n) => {
      const one = this.names[name];
      if (!one) return;
      const pile = this.piles[n];
      const corners = [-1, 1].flatMap((a) => [-1, 1].map((b) => new Vector3(pile.position.x, (b * size.high) / 2, (a * size.wide) / 2).project(this.camera)));
      const at = corners.reduce((a, b) => (b.x > a.x ? b : a));
      const [x, y] = [((at.x + 1) / 2) * this.width, ((1 - at.y) / 2) * this.height];
      one.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      one.querySelector("path").setAttribute("d", "M0 0H16");
      const words = one.querySelector("text");
      words.setAttribute("text-anchor", "start");
      words.setAttribute("x", 23);
      words.setAttribute("y", 7);
      one.style.opacity = n < this.seen + 0.4 && n <= this.current ? 1 : 0;
      one.classList.toggle("picked", this.picked === name || (!this.picked && n === this.current));
    });
  }
}
