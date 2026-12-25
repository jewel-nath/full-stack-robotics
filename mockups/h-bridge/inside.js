// The motor opened part by part, in 3D, but drawn as clean as the flat pictures: even colours and one ink line round each part.
//
// Seen from the left:  brushes in the end cap · commutator and coil on the shaft · two magnets · the case · the yellow gearbox
// Sizes in mm, those of a common "130" motor, so near enough for a picture and not for a drawing.

import {
  BoxGeometry, CatmullRomCurve3, ConeGeometry, CylinderGeometry, DepthTexture, DoubleSide, ExtrudeGeometry, GLSL3, Group, Mesh, NearestFilter,
  OrthographicCamera, Path, PlaneGeometry, Raycaster, Scene, ShaderMaterial, Shape, TubeGeometry, Vector2, Vector3, WebGLRenderer, WebGLRenderTarget,
} from "../vendor/three/three.module.js";
import { svg, text } from "./draw.js";

const SLOW = 0.2; // as slow as the wheel in the circuit
const TURN = Math.PI / 180;
const LONG = { closed: 87, open: 122 }; // mm from the end of the wires to the other end
const THICK = 22; // mm

// ---- the shapes: drawn in a plane and pulled along the motor's axis, which is x ----

function flattened(radius, flat) {
  const a = Math.acos(flat / radius);
  return (shape) => shape.absarc(0, 0, radius, a, Math.PI - a).lineTo(-flat, -radius * Math.sin(a)).absarc(0, 0, radius, Math.PI + a, 2 * Math.PI - a).lineTo(flat, radius * Math.sin(a));
}
function pulled(shape, from, to) {
  const long = to - from;
  return new ExtrudeGeometry(shape, { depth: long, bevelEnabled: false, curveSegments: 48 }).rotateY(Math.PI / 2).translate(from, 0, 0);
}
function sector(inner, outer, from, to) {
  return new Shape().absarc(0, 0, outer, from * TURN, to * TURN).absarc(0, 0, inner, to * TURN, from * TURN, true);
}
const holed = (outline, hole) => {
  const shape = outline(new Shape());
  shape.holes.push(hole(new Path()));
  return shape;
};
const circle = (radius) => (shape) => shape.absarc(0, 0, radius, 0, 2 * Math.PI);
const rod = (radius, from, to) => new CylinderGeometry(radius, radius, to - from, 48).rotateZ(Math.PI / 2).translate((from + to) / 2, 0, 0);
const box = (x, y, z, wide, high, deep) => new BoxGeometry(wide, high, deep).translate(x, y, z);

function armature() {
  const shape = new Shape();
  for (const pole of [90, 210, 330]) {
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

/** The copper wire round one arm: a few layers, so that it reads as a winding. */
function winding(pole) {
  const [wide, long, corner] = [2.9, 5.6, 1.7];
  const layer = new Shape().moveTo(-wide + corner, -long).lineTo(wide - corner, -long).quadraticCurveTo(wide, -long, wide, -long + corner).lineTo(wide, long - corner)
    .quadraticCurveTo(wide, long, wide - corner, long).lineTo(-wide + corner, long).quadraticCurveTo(-wide, long, -wide, long - corner).lineTo(-wide, -long + corner).quadraticCurveTo(-wide, -long, -wide + corner, -long);
  return [2.15, 2.95, 3.75, 4.55].map((radius) =>
    new ExtrudeGeometry(layer, { depth: 0.62, bevelEnabled: false, curveSegments: 10 }) // width across the arm, length along the motor, pulled outwards
      .rotateZ(Math.PI / 2).rotateX(-Math.PI / 2).translate(0, radius, 0).rotateX((pole - 90) * TURN));
}

// ---- the picture ----

const SKIN = {
  glslVersion: GLSL3,
  side: DoubleSide,
  vertexShader: `out vec3 facing;
    void main() { facing = normalMatrix * normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `precision highp float;
    in vec3 facing;
    uniform vec3 base, paper;
    uniform float mark, shade, pale;
    layout(location = 0) out vec4 colour;
    layout(location = 1) out vec4 info;
    void main() {
      vec3 n = normalize(gl_FrontFacing ? facing : -facing);
      float light = clamp(dot(n, normalize(vec3(-0.35, 0.8, 0.5))) * 0.62 + 0.42, 0.0, 1.0);
      colour = vec4(mix(base * mix(1.0 - shade, 1.0, light), paper, pale), 1.0);
      info = vec4(n * 0.5 + 0.5, mark);
    }`,
};
const LINES = {
  glslVersion: GLSL3,
  depthTest: false,
  vertexShader: "out vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
  fragmentShader: `precision highp float;
    in vec2 at;
    uniform sampler2D colours, infos, depths;
    uniform vec2 pixel;
    uniform vec3 line;
    uniform float wide;
    out vec4 result;
    void main() {
      vec4 here = texture(infos, at);
      float deep = texture(depths, at).r;
      float edge = 0.0;
      for (int i = 0; i < 16; i++) {
        float a = float(i) * 0.3926991;
        vec2 to = at + vec2(cos(a), sin(a)) * wide * pixel;
        vec4 there = texture(infos, to);
        float other = step(0.002, abs(there.a - here.a));
        float solid = step(0.002, here.a) * step(0.002, there.a);
        float bend = smoothstep(0.2, 0.45, 1.0 - dot(here.rgb * 2.0 - 1.0, there.rgb * 2.0 - 1.0)) * solid;
        float drop = smoothstep(0.004, 0.008, abs(texture(depths, to).r - deep)) * solid;
        edge += max(other, max(bend, drop));
      }
      edge = smoothstep(0.02, 0.24, edge / 16.0);
      float solid = step(0.002, here.a);
      float alpha = max(solid, edge);
      result = vec4(mix(texture(colours, at).rgb, line, edge) * alpha, alpha);
    }`,
};
const rgb = (hex) => new Vector3(...[1, 3, 5].map((n) => parseInt(hex.slice(n, n + 2), 16) / 255));

export class Inside {
  static PIECES = ["brushes", "commutator", "coil", "magnets", "can"];
  yaw = 0;
  pitch = 0;
  opened = 0;
  goal = 1;
  picked = null;

  /** `look` gives colours as hex, the width of the line and how strong the shade is. `choose(name)` hears which part was pressed. */
  constructor(look, words, choose) {
    this.look = look;
    this.labels = svg("svg", { class: "names", "aria-hidden": "true" });
    this.canvas = document.createElement("canvas");
    this.node = Object.assign(document.createElement("div"), { className: "inside" });
    this.node.append(this.canvas, this.labels);
    this.renderer = new WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: false });
    this.target = new WebGLRenderTarget(2, 2, { count: 2, minFilter: NearestFilter, magFilter: NearestFilter, depthTexture: new DepthTexture(2, 2) });
    this.camera = new OrthographicCamera(-50, 50, 50, -50, 1, 400);
    this.scene = new Scene();
    this.marks = 0;
    this.build();
    this.lines = new ShaderMaterial({ ...LINES, uniforms: {
      colours: { value: this.target.textures[0] }, infos: { value: this.target.textures[1] }, depths: { value: this.target.depthTexture },
      pixel: { value: new Vector2() }, line: { value: rgb(look.line) }, wide: { value: look.wide },
    } });
    this.sheet = new Scene();
    this.sheet.add(new Mesh(new PlaneGeometry(2, 2), this.lines));
    this.sheet.children[0].frustumCulled = false;
    this.names = Object.fromEntries(Inside.PIECES.map((name) => {
      const one = svg("g", { class: "name", "data-piece": name }, svg("path"), svg("circle", { r: 4 }), text(0, 0, words.pieces[name]));
      this.labels.append(one);
      return [name, one];
    }));
    this.touch(choose);
  }

  mesh(geometry, colour, piece) {
    this.marks += 1;
    const material = new ShaderMaterial({ ...SKIN, uniforms: {
      base: { value: rgb(this.look[colour]) }, paper: { value: rgb(this.look.paper) }, mark: { value: (this.marks % 120) / 127 + 0.02 }, shade: { value: this.look.shade }, pale: { value: 0 },
    } });
    return Object.assign(new Mesh(geometry, material), { piece, paint: colour });
  }

  build() {
    const part = (home, away, ...meshes) => {
      const group = new Group();
      group.add(...meshes);
      group.home = home;
      group.away = away;
      this.scene.add(group);
      return group;
    };
    const outline = flattened(10, 7.6);
    const copper = (geometry, piece) => this.mesh(geometry, "copper", piece);
    const spring = (side) => [copper(box(-6.8, 4.1 * side, 0, 6.4, 0.6, 3), "brushes"), copper(box(-6.2, 3.35 * side, 0, 3, 1.4, 3), "brushes")];
    const terminal = (side) => [copper(box(-13.4, 5.4 * side, 0, 3, 0.7, 2.6), "cap"), copper(this.lead(side), "cap")];
    const [upper, lower] = [spring(1), spring(-1)];
    const [first, second] = [terminal(1), terminal(-1)];
    this.plus = [...upper, ...first];
    this.minus = [...lower, ...second];
    this.brushes = part(0, -13, ...upper, ...lower);
    this.cap = part(0, -27, this.mesh(pulled(outline(new Shape()), -12.4, -9.8), "plastic", "cap"), this.mesh(rod(3, -14, -12.4), "plastic", "cap"), ...first, ...second);

    this.segments = [30, 150, 270].map((middle) => this.mesh(pulled(sector(1.3, 2.6, middle - 54, middle + 54), -9, -5), "copper", "commutator"));
    this.rotor = part(0, 0,
      this.mesh(rod(1, -12, 24), "steel", "shaft"), this.mesh(rod(1.7, -5, -4.2), "plastic", "commutator"), ...this.segments,
      this.mesh(pulled(armature(), -4, 4), "iron", "coil"), ...[90, 210, 330].flatMap(winding).map((one) => this.mesh(one, "copper", "coil")));

    this.magnets = part(0, 24, ...[90, 270].map((middle) => this.mesh(pulled(sector(7.1, 9.2, middle - 43, middle + 43), -7, 7), "magnet", "magnets")));
    this.can = part(0, 44, this.mesh(pulled(holed(outline, flattened(9.4, 7)), -9.7, 9.2), "steel", "can"), this.mesh(pulled(holed(outline, circle(1.5)), 9.2, 10), "steel", "can"), this.mesh(pulled(holed(circle(2.9), circle(1.5)), 10, 11.6), "steel", "can"));

    const gearbox = new Shape().moveTo(0, -11).lineTo(33, -11).quadraticCurveTo(37, -11, 37, -7).lineTo(37, 7).quadraticCurveTo(37, 11, 33, 11).lineTo(0, 11).lineTo(0, -11);
    this.gearbox = part(12, 120,
      this.mesh(new ExtrudeGeometry(gearbox, { depth: 18, bevelEnabled: false, curveSegments: 12 }).translate(0, 0, -9), "gearbox"),
      this.mesh(new CylinderGeometry(2.7, 2.7, 36, 40).rotateX(Math.PI / 2).translate(26, 0, 0), "plastic"),
      this.mesh(new CylinderGeometry(4.6, 4.6, 20, 40).rotateX(Math.PI / 2).translate(26, 0, 0), "gearbox"));

    const bow = Array.from({ length: 25 }, (_, n) => new Vector3(0, Math.sin((150 - n * 4.6) * TURN) * 9.6, Math.cos((150 - n * 4.6) * TURN) * 9.6));
    const tip = (150 - 24 * 4.6) * TURN;
    this.arrow = new Group();
    this.arrow.add(this.mesh(new TubeGeometry(new CatmullRomCurve3(bow), 40, 0.55, 10), "arrow", "arrow"),
      this.mesh(new ConeGeometry(1.7, 3.6, 24).rotateX(-tip - Math.PI / 2 + 0.16).translate(0, Math.sin(tip - 0.14) * 9.6, Math.cos(tip - 0.14) * 9.6), "arrow", "arrow"));
    this.scene.add(this.arrow);
    this.parts = [this.cap, this.brushes, this.rotor, this.magnets, this.can, this.gearbox];
    this.anchors = { brushes: [this.brushes, -7, 4.4, 0], commutator: [this.rotor, -7, -2.6, 0], coil: [this.rotor, 1, 6.6, 0], magnets: [this.magnets, 0, 9.2, 0], can: [this.can, 0, 10, 0] };
  }

  lead(side) {
    const points = [[-14.6, 5.4, 0], [-18, 5.6, 0], [-23, 7.5, 1.5], [-29, 7.4, 4], [-38, 7.5, 6]].map(([x, y, z]) => new Vector3(x, y * side, z));
    return new TubeGeometry(new CatmullRomCurve3(points), 40, 0.8, 12);
  }

  touch(choose) {
    const finger = new Raycaster();
    let from = null;
    this.canvas.addEventListener("pointerdown", (event) => {
      from = { x: event.clientX, y: event.clientY, yaw: this.yaw, pitch: this.pitch };
      this.canvas.setPointerCapture(event.pointerId);
    });
    this.canvas.addEventListener("pointermove", (event) => {
      if (!from) return;
      this.yaw = from.yaw + (event.clientX - from.x) * 0.45;
      this.pitch = Math.max(-34, Math.min(50, from.pitch + (event.clientY - from.y) * 0.3));
    });
    this.canvas.addEventListener("pointercancel", () => (from = null));
    this.canvas.addEventListener("pointerup", (event) => {
      const moved = from && Math.hypot(event.clientX - from.x, event.clientY - from.y);
      from = null;
      if (moved > 5) return;
      const { left, top, width, height } = this.canvas.getBoundingClientRect();
      finger.setFromCamera(new Vector2(((event.clientX - left) / width) * 2 - 1, 1 - ((event.clientY - top) / height) * 2), this.camera);
      const [hit] = finger.intersectObjects(this.parts, true);
      choose(Inside.PIECES.includes(hit?.object.piece) ? hit.object.piece : null);
    });
  }

  resize() {
    const { clientWidth: width, clientHeight: height } = this.node;
    if (!width || (width === this.width && height === this.height)) return Boolean(width);
    Object.assign(this, { width, height });
    const fine = Math.max(2, Math.min(3, devicePixelRatio)); // twice as fine as the screen makes the lines smooth
    this.renderer.setPixelRatio(fine);
    this.renderer.setSize(width, height, false);
    this.target.setSize(width * fine, height * fine);
    this.lines.uniforms.pixel.value.set(1 / (width * fine), 1 / (height * fine));
    this.lines.uniforms.wide.value = (this.look.wide * fine) / 2;
    this.labels.setAttribute("viewBox", `0 0 ${width} ${height}`);
    return true;
  }

  update(circuit, seconds) {
    if (!this.resize()) return;
    const step = Math.min(1, seconds * 2.6);
    this.opened += (this.goal - this.opened) * step;
    const { opened } = this;
    this.parts.forEach((part, n) => {
      const own = Math.max(0, Math.min(1, opened * 1.5 - (5 - n) * 0.1)); // the gearbox goes first, then one after the other
      part.position.x = part.home + (part.away - part.home) * own * own * (3 - 2 * own);
    });
    this.gearbox.visible = this.gearbox.position.x < 90;

    const angle = circuit.angle * SLOW;
    this.rotor.rotation.x = -angle;
    this.arrow.position.x = this.rotor.position.x + 5.4;
    this.arrow.scale.z = circuit.speed < 0 ? 1 : -1;
    this.arrow.visible = opened > 0.7 && Math.abs(circuit.speed) > 30;
    this.colour(circuit, angle);

    const { width, height } = this;
    const [yaw, pitch] = [(-46 + this.yaw) * TURN, (27 + this.pitch) * TURN];
    const long = LONG.closed + (LONG.open - LONG.closed) * opened;
    const across = long * Math.abs(Math.cos(yaw)) + THICK * Math.abs(Math.sin(yaw)); // what it takes up from this side
    const down = long * Math.abs(Math.sin(yaw) * Math.sin(pitch)) + THICK * Math.cos(pitch);
    this.space = Math.max(34, height * 0.1); // px between a part and its name
    const scale = Math.min(width / across, (height - 1.4 * (this.space + 26)) / down); // px for a mm
    const middle = 6 - 6 * opened;
    Object.assign(this.camera, { left: -width / 2 / scale, right: width / 2 / scale, top: height / 2 / scale, bottom: -height / 2 / scale });
    this.camera.position.set(middle + Math.sin(yaw) * Math.cos(pitch) * 200, Math.sin(pitch) * 200, Math.cos(yaw) * Math.cos(pitch) * 200);
    this.camera.lookAt(middle, 0, 0);
    this.camera.updateProjectionMatrix();

    this.renderer.setRenderTarget(this.target);
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.clear();
    this.renderer.render(this.scene, this.camera);
    this.renderer.setRenderTarget(null);
    this.renderer.clear();
    this.renderer.render(this.sheet, this.camera);
    this.name();
  }

  colour(circuit, angle) {
    const paint = (meshes, colour) => meshes.forEach((one) => { one.paint = colour; one.material.uniforms.base.value.copy(rgb(this.look[colour])); });
    const [upper, lower] = circuit.flipped ? ["minus", "plus"] : ["plus", "minus"];
    paint(this.plus, upper);
    paint(this.minus, lower);
    this.segments.forEach((one, n) => {
      const up = Math.cos((60 - n * 120) * TURN + angle); // 1 where the segment is right under the upper brush
      paint([one], up > 0.6 ? upper : up < -0.6 ? lower : "copper");
    });
    for (const part of this.parts) {
      for (const one of part.children) {
        const { pale, base } = one.material.uniforms;
        if (this.look.picked && this.picked && one.piece === this.picked) base.value.copy(rgb(this.look.picked));
        else if (this.look.picked) base.value.copy(rgb(this.look[one.paint]));
        const goal = this.picked && one.piece !== this.picked && !this.look.picked ? 0.8 : 0;
        pale.value += (goal - pale.value) * 0.16;
      }
    }
  }

  /** The names beside the parts, on short lines, always readable. */
  name() {
    const { space } = this;
    for (const [name, [part, x, y, z]] of Object.entries(this.anchors)) {
      const at = new Vector3(part.position.x + x, y, z).project(this.camera);
      const [left, top] = [((at.x + 1) / 2) * this.width, ((1 - at.y) / 2) * this.height];
      const to = y < 0 ? space * 1.5 : -space;
      const one = this.names[name];
      one.setAttribute("transform", `translate(${left.toFixed(1)} ${top.toFixed(1)})`);
      one.querySelector("path").setAttribute("d", `M0 0V${to}`);
      one.querySelector("text").setAttribute("y", to + (y < 0 ? 22 : -9));
      one.style.opacity = this.opened > 0.8 ? (this.picked && this.picked !== name ? 0.35 : 1) : 0;
      one.classList.toggle("picked", this.picked === name);
    }
  }
}
