// One real part in 3D, in its own colours and in the light of a studio, with names at its pins. It sways by itself until somebody turns it.
// It shows what a thing looks like. What it does, with voltage and current, is for the flat pictures. Which parts there are: shelf.js

import {
  BackSide, BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry, DirectionalLight, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  NeutralToneMapping, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, ShadowMaterial, SRGBColorSpace, Vector2, Vector3, VSMShadowMap, WebGLRenderer,
} from "../vendor/three/three.module.js";
import { svg, text } from "./draw.js";
import { rings } from "./parts.js";
import { SHELF } from "./shelf.js";

const TURN = Math.PI / 180;
const CREASE = Math.cos(32 * TURN); // two faces that meet more flatly than this are one round surface
const FINE = 100; // steps of a .part in a mm
const VIEW = 24; // degrees: a long lens, so that nothing looks bent
const SWAY = [24, 0.55]; // degrees to each side, and how fast

// ---- the shape ----

/** The normals of a solid: round where it is round, and sharp at its edges. Each triangle gets corners of its own. */
function smooth(points, corners) {
  const [count, places, normals] = [corners.length, new Float32Array(corners.length * 3), new Float32Array(corners.length * 3)];
  const faces = new Float32Array(count); // the normal of each triangle, as long as the triangle is large
  const [a, b, c] = [new Vector3(), new Vector3(), new Vector3()];
  for (let n = 0; n < count; n += 3) {
    [a, b, c].forEach((one, k) => one.fromArray(points, corners[n + k] * 3).divideScalar(FINE).toArray(places, (n + k) * 3));
    b.sub(a).cross(c.sub(a)).toArray(faces, n);
  }
  const at = new Uint32Array(points.length / 3 + 1); // where the triangles of each point begin in `round`
  for (const one of corners) at[one + 1] += 1;
  for (let n = 1; n < at.length; n++) at[n] += at[n - 1];
  const [next, round] = [at.slice(), new Uint32Array(count)];
  corners.forEach((one, n) => (round[next[one]++] = n - (n % 3)));
  for (let n = 0; n < count; n++) {
    const [face, sum] = [a.fromArray(faces, n - (n % 3)), c.set(0, 0, 0)];
    const long = face.length();
    for (let k = at[corners[n]]; k < at[corners[n] + 1]; k++) if (b.fromArray(faces, round[k]).dot(face) >= CREASE * b.length() * long) sum.add(b);
    sum.normalize().toArray(normals, n * 3);
  }
  return new BufferGeometry().setAttribute("position", new BufferAttribute(places, 3)).setAttribute("normal", new BufferAttribute(normals, 3));
}

const solid = (geometry, colour, metal = false) => Object.assign(new Mesh(geometry, new MeshStandardMaterial({ color: colour, metalness: metal ? 0.8 : 0, roughness: metal ? 0.36 : 0.52 })), { castShadow: true, receiveShadow: true });

async function read(name) {
  const answer = await fetch(new URL(`../vendor/parts3d/${name}.part`, import.meta.url));
  if (!answer.ok) throw new Error(`${name}.part did not come`);
  const bytes = await new Response(answer.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  const long = new Uint32Array(bytes, 0, 1)[0];
  let from = 4 + long;
  const { groups } = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 4, long)));
  return groups.map(({ colour, metal, points, corners }) => {
    const places = new Int16Array(bytes, from, points);
    from += 2 * (points + (points % 2));
    const own = new Uint32Array(bytes, from, corners);
    from += 4 * corners;
    return solid(smooth(places, own), colour, metal);
  });
}

const named = (name) => new Color(getComputedStyle(document.documentElement).getPropertyValue(name).trim());
/** A resistor for a quarter of a watt, drawn by ourselves: its body is 6 mm long, and its rings say how many Ω. */
function resistor(ohms) {
  const edge = [[0, -3.1], [0.7, -3.1], [1.05, -2.9], [1.2, -2.5], [1.2, -1.9], [1, -1.4], [0.93, -1.1]];
  const line = [...edge, ...edge.toReversed().map(([r, x]) => [r, -x])];
  const lathe = (points) => new LatheGeometry(points.map(([r, x]) => new Vector2(r, x)), 48).rotateZ(-Math.PI / 2);
  const wide = (x) => 0.02 + (Math.abs(x) > 1.6 ? 1.2 : 0.93);
  const ring = (colour, n) => {
    const x = [-2.1, -0.75, 0.35, 2.1][n];
    return solid(lathe([[wide(x), x - 0.24], [wide(x), x + 0.24]]), named(colour), n === 3);
  };
  const leads = [-1, 1].map((side) => solid(new CylinderGeometry(0.28, 0.28, 9, 20).rotateZ(Math.PI / 2).translate(side * 7.5, 0, 0), named("--metal"), true));
  return [solid(lathe(line), named("--sand")), ...rings(ohms).map(ring), ...leads];
}

const made = new Map();
/** The whole part, with its middle at 0. `points` are the corners of the box round it. */
async function part(name) {
  if (!made.has(name)) {
    const { ohms, lies } = SHELF[name];
    const group = new Group();
    group.add(...(ohms ? resistor(ohms) : await read(name)));
    const [low, high] = [new Vector3(Infinity, Infinity, Infinity), new Vector3(-Infinity, -Infinity, -Infinity)];
    for (const { geometry } of group.children) {
      geometry.computeBoundingBox();
      low.min(geometry.boundingBox.min);
      high.max(geometry.boundingBox.max);
    }
    const middle = low.clone().add(high).divideScalar(2);
    const out = ([x, y, z]) => (lies ? new Vector3(x - middle.x, z - middle.z, middle.y - y) : new Vector3(x - middle.x, y - middle.y, z - middle.z)); // from the model to the room, where y is up
    if (lies) group.rotation.x = -Math.PI / 2;
    group.position.copy(out([0, 0, 0]));
    const points = [low.x, high.x].flatMap((x) => [low.y, high.y].flatMap((y) => [low.z, high.z].map((z) => out([x, y, z]))));
    made.set(name, { group, out, points, foot: Math.min(...points.map((one) => one.y)), far: points[0].length() });
  }
  return made.get(name);
}

// ---- the studio ----

/** What the metal mirrors: a pale room with one large lamp above, one at the side and a dark wall in front. */
function room(renderer) {
  const scene = new Scene();
  const lamp = (strength, [x, y, z], [wide, high, deep], inside = false) => {
    const one = new Mesh(new BoxGeometry(wide, high, deep), new MeshBasicMaterial({ color: new Color().setScalar(strength), ...(inside && { side: BackSide }) }));
    one.position.set(x, y, z);
    scene.add(one);
  };
  lamp(0.62, [0, 0, 0], [20, 20, 20], true);
  lamp(9, [-2, 9, 1], [8, 0.2, 7]);
  lamp(5, [-9, 2, 4], [0.2, 7, 6]);
  lamp(2.4, [9, 3, 2], [0.2, 5, 9]);
  lamp(0.12, [0, -1, 9.5], [13, 7, 0.2]);
  lamp(0.3, [0, -9, 0], [19, 0.2, 19]);
  return new PMREMGenerator(renderer).fromScene(scene, 0.03).texture;
}

/** Whether a word stands beside the end of its line, and not above or below it. */
const isLevel = (across, down) => Math.abs(across) > Math.abs(down) * 1.3;

export class Real {
  yaw = 0; // how far the learner has turned it, in degrees
  pitch = 0;
  time = 0;
  names = [];

  constructor(node) {
    this.canvas = document.createElement("canvas");
    this.words = svg("svg", { class: "names real-names", "aria-hidden": "true" });
    node.append(this.canvas, this.words);
    this.node = node;
    this.renderer = new WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: true });
    Object.assign(this.renderer, { toneMapping: NeutralToneMapping, toneMappingExposure: 0.98, outputColorSpace: SRGBColorSpace });
    Object.assign(this.renderer.shadowMap, { enabled: true, type: VSMShadowMap });
    this.scene = Object.assign(new Scene(), { environment: room(this.renderer), environmentIntensity: 0.5 });
    this.lamp = Object.assign(new DirectionalLight(undefined, 1.7), { castShadow: true });
    this.lamp.shadow.mapSize.set(2048, 2048);
    this.lamp.shadow.radius = 9;
    this.lamp.shadow.blurSamples = 20;
    this.lamp.shadow.normalBias = 0.05;
    this.floor = Object.assign(new Mesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new ShadowMaterial({ opacity: 0.24 })), { receiveShadow: true });
    this.camera = new PerspectiveCamera(VIEW, 1, 1, 5000);
    this.scene.add(this.lamp, this.lamp.target, this.floor);
    this.touch();
  }

  async open(name, words) {
    const own = await part(name);
    this.own?.group.removeFromParent();
    Object.assign(this, { own, name, yaw: 0, pitch: 0, time: 0, turned: false });
    this.scene.add(own.group);
    const { far, foot } = own;
    this.floor.position.y = foot - 0.02;
    this.floor.scale.setScalar(far * 3.6); // well inside of what the lamp's shadow covers, or its edge shows as a line
    this.lamp.position.set(-0.55 * far, 2.2 * far, 0.9 * far);
    Object.assign(this.lamp.shadow.camera, { left: -3 * far, right: 3 * far, top: 3 * far, bottom: -3 * far, near: 0.01 * far, far: 8 * far });
    this.lamp.shadow.camera.updateProjectionMatrix();
    this.names = Object.entries(SHELF[name].names).map(([key, [at, away]]) => {
      const node = svg("g", { class: "name" }, svg("path"), svg("circle", { r: 4 }), text(0, 0, words[key] ?? key));
      return { node, at: own.out(at), to: own.out(at.map((one, n) => one + away[n])) };
    });
    this.words.replaceChildren(...this.names.map((one) => one.node));
    for (const one of this.names) one.long = one.node.querySelector("text").getBBox().width; // px
    this.update(0);
  }

  touch() {
    let start = null;
    this.canvas.addEventListener("pointerdown", (event) => {
      start = { x: event.clientX, y: event.clientY, yaw: this.sways, pitch: this.pitch };
      this.canvas.setPointerCapture(event.pointerId);
    });
    this.canvas.addEventListener("pointermove", (event) => {
      if (!start) return;
      this.turned = true;
      this.yaw = start.yaw + (event.clientX - start.x) * 0.5;
      this.pitch = start.pitch + (event.clientY - start.y) * 0.35;
      this.update(0); // also while the picture is held still
    });
    for (const end of ["pointerup", "pointercancel"]) this.canvas.addEventListener(end, () => (start = null));
  }

  get sways() {
    return this.turned ? this.yaw : SWAY[0] * Math.sin(this.time * SWAY[1]);
  }

  update(seconds) {
    const { clientWidth: width, clientHeight: height } = this.node;
    if (!this.own || !width) return;
    if (width !== this.width || height !== this.height) this.resize(width, height, Math.min(2, Math.max(1.5, devicePixelRatio)));
    this.time += seconds;
    this.aim([[70, 26], [28, 30]]);
    this.renderer.render(this.scene, this.camera);
    this.label();
  }
  resize(width, height, fine) {
    Object.assign(this, { width, height });
    this.renderer.setPixelRatio(fine);
    this.renderer.setSize(width, height, false);
    this.words.setAttribute("viewBox", `0 0 ${width} ${height}`);
  }

  /** The camera stands just so far away that the part and its names fit, from whichever side one looks. `free` are px that stay empty: [above, below], [at the sides, for a line of words]. */
  aim([[above, below], [aside, line]]) {
    const { width, height, camera, own, names, sways, pitch } = this;
    const [side, up] = SHELF[this.name].from;
    const [yaw, high] = [(side - sways) * TURN, Math.max(-20, Math.min(88, up + pitch)) * TURN];
    const look = new Vector3(Math.sin(yaw) * Math.cos(high), Math.sin(high), Math.cos(yaw) * Math.cos(high));
    camera.up.set(0, 1, 0);
    camera.position.copy(look);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    const [right, top] = [0, 1].map((n) => new Vector3().setFromMatrixColumn(camera.matrixWorld, n));
    const steep = Math.tan((VIEW / 2) * TURN);
    const [flat, tall] = [(steep * width) / height, steep].map((one, n) => one * (n ? (height - above - below) / height : (width - 2 * aside) / width));
    let away = 0;
    const fit = (one, [wide, deep]) => {
      away = Math.max(away, one.dot(look) + Math.abs(one.dot(right)) / (flat * (1 - (2 * wide) / width)), one.dot(look) + Math.abs(one.dot(top)) / (tall * (1 - (2 * deep) / height)));
    };
    for (const one of own.points) fit(one, [0, 0]);
    for (const { at, to, long } of names) {
      const level = isLevel(to.clone().sub(at).dot(right), to.clone().sub(at).dot(top));
      fit(to, level ? [long + 7, line / 2] : [long / 2, line]);
    }
    camera.position.copy(look).multiplyScalar(away);
    camera.aspect = width / height;
    camera.setViewOffset(width, height, 0, (below - above) / 2, width, height);
    camera.near = away / 20;
    camera.far = away * 6;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }

  label() {
    const { width, height, camera } = this;
    const on = (one) => {
      const { x, y } = one.clone().project(camera);
      return [((x + 1) / 2) * width, ((1 - y) / 2) * height];
    };
    for (const { node, at, to } of this.names) {
      const [[x, y], [toX, toY]] = [on(at), on(to)];
      const [across, down] = [toX - x, toY - y];
      node.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      node.querySelector("path").setAttribute("d", `M0 0L${across.toFixed(1)} ${down.toFixed(1)}`);
      const words = node.querySelector("text");
      const level = isLevel(across, down);
      words.setAttribute("text-anchor", level ? (across > 0 ? "start" : "end") : "middle");
      words.setAttribute("x", (across + (level ? Math.sign(across) * 7 : 0)).toFixed(1));
      words.setAttribute("y", (down + (level ? 6 : down > 0 ? 20 : -8)).toFixed(1));
    }
  }
}

/** A still picture of a part without its names, as WebP: for tools/part.js. */
export async function still(name, [width, height] = [480, 360]) {
  const real = new Real(document.createElement("div"));
  await real.open(name, {});
  real.names = [];
  real.resize(width, height, 1);
  real.aim([[14, 26], [14, 0]]);
  real.renderer.render(real.scene, real.camera);
  return real.canvas.toDataURL("image/webp", 0.86);
}
