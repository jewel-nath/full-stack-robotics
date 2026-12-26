// Something taken apart in 3D, piece by piece, drawn as clean as the flat pictures: even colours and one ink line round each piece.
// Use it only where a flat picture cannot teach the thing. A lesson extends Opened, adds its parts and says how they move.

import {
  BoxGeometry, CylinderGeometry, DepthTexture, DoubleSide, ExtrudeGeometry, GLSL3, Group, Mesh, NearestFilter, OrthographicCamera, Path, PlaneGeometry,
  Raycaster, Scene, ShaderMaterial, Shape, Vector2, Vector3, WebGLRenderer, WebGLRenderTarget,
} from "../vendor/three/three.module.js";
import { RAMP, svg, text } from "./draw.js";

export const TURN = Math.PI / 180;

// ---- shapes: drawn in a plane and pulled along x, the axis that things are taken apart along. Sizes in mm ----

export const circle = (radius) => (shape) => shape.absarc(0, 0, radius, 0, 2 * Math.PI);
/** A shape with a hole: holed(circle(10), circle(8)). */
export function holed(outline, hole) {
  const shape = outline(new Shape());
  shape.holes.push(hole(new Path()));
  return shape;
}
/** A piece of a ring, between two angles in degrees. */
export const sector = (inner, outer, from, to) => new Shape().absarc(0, 0, outer, from * TURN, to * TURN).absarc(0, 0, inner, to * TURN, from * TURN, true);
export const pulled = (shape, from, to) => new ExtrudeGeometry(shape, { depth: to - from, bevelEnabled: false, curveSegments: 48 }).rotateY(Math.PI / 2).translate(from, 0, 0);
export const rod = (radius, from, to) => new CylinderGeometry(radius, radius, to - from, 48).rotateZ(Math.PI / 2).translate((from + to) / 2, 0, 0);
export const box = (x, y, z, wide, high, deep) => new BoxGeometry(wide, high, deep).translate(x, y, z);

// ---- how it is painted: first the colours, with a number for each piece, then ink wherever two pieces or two faces meet ----

const SKIN = {
  glslVersion: GLSL3,
  side: DoubleSide,
  vertexShader: `in float along;
    out vec3 facing;
    out float way;
    void main() { facing = normalMatrix * normal; way = along; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `precision highp float;
    in vec3 facing;
    in float way;
    uniform vec3 base, stage, ramp[4];
    uniform float mark, pale, ramped;
    layout(location = 0) out vec4 colour;
    layout(location = 1) out vec4 info;
    void main() {
      vec3 n = normalize(gl_FrontFacing ? facing : -facing);
      float light = clamp(dot(n, normalize(vec3(-0.35, 0.8, 0.5))) * 0.62 + 0.42, 0.0, 1.0);
      float at = clamp(way, 0.0, 1.0) * 2.999;
      vec3 own = ramped > 0.5 ? mix(ramp[int(at)], ramp[int(at) + 1], fract(at)) : base; // the colour of a voltage, as in the flat pictures
      colour = vec4(mix(own * mix(0.66, 1.0, light), stage, pale), 1.0);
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
    uniform vec3 ink;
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
      float alpha = max(step(0.002, here.a), edge);
      result = vec4(mix(texture(colours, at).rgb, ink, edge) * alpha, alpha);
    }`,
};
const known = new Map();
/** The numbers of a colour that page.css has under this name, such as "--metal": a shader cannot read names. */
function numbers(name) {
  if (!known.has(name)) {
    const one = document.body.appendChild(Object.assign(document.createElement("i"), { hidden: true }));
    one.style.color = `var(${name})`;
    const { color } = getComputedStyle(one); // rgb(20, 32, 49), or color(srgb 0.08 0.13 0.19) for a mixed one
    one.remove();
    known.set(name, new Vector3(...color.match(/[\d.]+(?:e-?\d+)?/g).slice(0, 3).map((part) => part / (color.startsWith("rgb") ? 255 : 1))));
  }
  return known.get(name);
}
const ramp = RAMP.map(numbers);
/** The numbers of a voltage: 0 is 0 V and 1 the battery's full voltage, as in tint(). */
function volts(part) {
  const at = Math.max(0, Math.min(1, part)) * (ramp.length - 1);
  return ramp[Math.floor(at)].clone().lerp(ramp[Math.ceil(at)], at % 1);
}

export class Opened {
  yaw = 0; // how far the learner has turned it, in degrees
  pitch = 0;
  opened = 0; // 0 is closed, 1 is taken apart
  picked = null; // the piece that is meant, by name
  parts = []; // in the order in which they stand; the last one leaves first
  anchors = {}; // where the name of a piece points: [group, x, y, z], and [px to the right, px down] from there to the name if it is not right above or below
  marks = 0;

  /**
   * `names` holds the names of the pieces, `hint` says that it can be turned, `choose(name)` hears which piece was pressed.
   * `size` in mm: { long: [closed, open], thick, middle: [closed, open] } along x. `from` is where it is seen from, in degrees.
   */
  constructor({ names, hint, choose, size, from = [-46, 27] }) {
    Object.assign(this, { size, from });
    this.canvas = document.createElement("canvas");
    this.labels = svg("svg", { class: "names", "aria-hidden": "true" });
    this.node = Object.assign(document.createElement("div"), { className: "opened" });
    this.node.append(this.canvas, this.labels, Object.assign(document.createElement("p"), { className: "hint", textContent: hint }));
    this.names = Object.fromEntries(Object.entries(names).map(([name, words]) => {
      const one = svg("g", { class: "name" }, svg("path"), svg("circle", { r: 4 }), text(0, 0, words));
      this.labels.append(one);
      return [name, one];
    }));
    this.renderer = new WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: false });
    this.target = new WebGLRenderTarget(2, 2, { count: 2, minFilter: NearestFilter, magFilter: NearestFilter, depthTexture: new DepthTexture(2, 2) });
    this.camera = new OrthographicCamera(-50, 50, 50, -50, 1, 400);
    this.scene = new Scene();
    this.lines = new ShaderMaterial({ ...LINES, uniforms: {
      colours: { value: this.target.textures[0] }, infos: { value: this.target.textures[1] }, depths: { value: this.target.depthTexture },
      pixel: { value: new Vector2() }, ink: { value: numbers("--ink") }, wide: { value: 2 },
    } });
    this.sheet = new Scene();
    this.sheet.add(Object.assign(new Mesh(new PlaneGeometry(2, 2), this.lines), { frustumCulled: false }));
    this.touch(choose);
  }

  // ---- building ----

  /**
   * One solid, belonging to a named piece. Its colour is the name of one in page.css, such as "--metal", or "voltage": then the geometry has an
   * attribute `along` from 0 (0 V) to 1 (full voltage).
   */
  mesh(geometry, colour, piece) {
    this.marks += 1;
    const ramped = colour === "voltage";
    const uniforms = {
      base: { value: numbers(ramped ? "--ink" : colour).clone() }, stage: { value: numbers("--stage") }, mark: { value: (this.marks % 120) / 127 + 0.02 }, pale: { value: 0 },
      ramp: { value: ramp }, ramped: { value: Number(ramped) },
    };
    return Object.assign(new Mesh(geometry, new ShaderMaterial({ ...SKIN, uniforms })), { piece });
  }

  /** Solids that move together: at `home` when closed, at `away` when taken apart, in mm along x. */
  part(home, away, ...meshes) {
    const group = Object.assign(new Group(), { home, away });
    group.add(...meshes);
    this.scene.add(group);
    return group;
  }

  /** Gives a solid another colour: by its name, or as a voltage from 0 to 1. */
  paint(mesh, colour) {
    mesh.material.uniforms.base.value.copy(typeof colour === "number" ? volts(colour) : numbers(colour));
  }

  // ---- showing ----

  touch(choose) {
    const finger = new Raycaster();
    let start = null;
    this.canvas.addEventListener("pointerdown", (event) => {
      start = { x: event.clientX, y: event.clientY, yaw: this.yaw, pitch: this.pitch };
      this.canvas.setPointerCapture(event.pointerId);
    });
    this.canvas.addEventListener("pointermove", (event) => {
      if (!start) return;
      this.yaw = start.yaw + (event.clientX - start.x) * 0.45;
      this.pitch = Math.max(-34, Math.min(50, start.pitch + (event.clientY - start.y) * 0.3));
    });
    this.canvas.addEventListener("pointercancel", () => (start = null));
    this.canvas.addEventListener("pointerup", (event) => {
      const moved = start && Math.hypot(event.clientX - start.x, event.clientY - start.y);
      start = null;
      if (moved > 5) return;
      const { left, top, width, height } = this.canvas.getBoundingClientRect();
      finger.setFromCamera(new Vector2(((event.clientX - left) / width) * 2 - 1, 1 - ((event.clientY - top) / height) * 2), this.camera);
      const [hit] = finger.intersectObjects(this.parts, true);
      choose(hit?.object.piece in this.names ? hit.object.piece : null);
    });
  }

  resize() {
    const { clientWidth: width, clientHeight: height } = this.node;
    if (!width || (width === this.width && height === this.height)) return Boolean(width);
    Object.assign(this, { width, height });
    const fine = Math.max(2, Math.min(3, devicePixelRatio)); // finer than the screen, so that the lines are smooth
    this.renderer.setPixelRatio(fine);
    this.renderer.setSize(width, height, false);
    this.target.setSize(width * fine, height * fine);
    this.lines.uniforms.pixel.value.set(1 / (width * fine), 1 / (height * fine));
    this.lines.uniforms.wide.value = fine;
    this.labels.setAttribute("viewBox", `0 0 ${width} ${height}`);
    return true;
  }

  /** Opens it a little further and paints it. `pose()` may move the parts before that. */
  show(seconds, pose = () => {}) {
    if (!this.resize()) return;
    this.opened += (1 - this.opened) * Math.min(1, seconds * 2.6);
    this.parts.forEach((part, n) => {
      const own = Math.max(0, Math.min(1, this.opened * 1.5 - (this.parts.length - 1 - n) * 0.1)); // one after the other
      part.position.x = part.home + (part.away - part.home) * own * own * (3 - 2 * own);
      for (const { piece, material: { uniforms: { pale } } } of part.children) pale.value += ((this.picked && piece !== this.picked ? 0.8 : 0) - pale.value) * 0.16;
    });
    pose();
    this.aim();
    const { renderer, target, scene, camera, sheet } = this;
    renderer.setRenderTarget(target);
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.clear();
    renderer.render(sheet, camera);
    this.label();
  }

  /** Puts the camera so that everything fits, from whichever side it is seen. */
  aim() {
    const { width, height, opened, size, camera } = this;
    const between = ([closed, open]) => closed + (open - closed) * opened;
    const [yaw, pitch] = [(this.from[0] + this.yaw) * TURN, (this.from[1] + this.pitch) * TURN];
    const [long, middle] = [between(size.long), between(size.middle)];
    const across = long * Math.abs(Math.cos(yaw)) + size.thick * Math.abs(Math.sin(yaw));
    const down = long * Math.abs(Math.sin(yaw) * Math.sin(pitch)) + size.thick * Math.cos(pitch);
    this.space = Math.max(34, height * 0.1); // px between a piece and its name
    const scale = Math.min(width / across, (height - 1.4 * (this.space + 26)) / down); // px for a mm
    Object.assign(camera, { left: -width / 2 / scale, right: width / 2 / scale, top: height / 2 / scale, bottom: -height / 2 / scale });
    camera.position.set(middle + Math.sin(yaw) * Math.cos(pitch) * 200, Math.sin(pitch) * 200, Math.cos(yaw) * Math.cos(pitch) * 200);
    camera.lookAt(middle, 0, 0);
    camera.updateProjectionMatrix();
  }

  /** The names stand upright beside the pieces, always in the same size. */
  label() {
    const small = Math.min(1, this.height / 560);
    for (const [name, [part, x, y, z, aside]] of Object.entries(this.anchors)) {
      const at = new Vector3(part.position.x + x, part.position.y + y, z).project(this.camera);
      const [right, down] = aside ? aside.map((one) => one * small) : [0, y < 0 ? this.space * 1.5 : -this.space];
      const one = this.names[name];
      one.setAttribute("transform", `translate(${(((at.x + 1) / 2) * this.width).toFixed(1)} ${(((1 - at.y) / 2) * this.height).toFixed(1)})`);
      one.querySelector("path").setAttribute("d", `M0 0L${right} ${down}`);
      const words = one.querySelector("text");
      words.setAttribute("text-anchor", right > 0 ? "start" : right < 0 ? "end" : "middle");
      words.setAttribute("x", right + Math.sign(right) * 7);
      words.setAttribute("y", right ? down + 7 : down + (down > 0 ? 22 : -9));
      one.style.opacity = this.opened > 0.8 ? (this.picked && this.picked !== name ? 0.35 : 1) : 0;
      one.classList.toggle("picked", this.picked === name);
    }
  }
}
