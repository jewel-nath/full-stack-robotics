// What the learner sees in Learn and Practice, one scene for each screen: the holder and its layers, lines that hang in the air, walls, posts and screws.
// How far lines droop, sag and lift is drawn by feel. Everything with a number comes from print.js.

import { follow, put, svg, text } from "../drawing/draw.js";
import { arrow, distance } from "../drawing/force.js";
import { thread, turned } from "../drawing/screw.js";
import { ACROSS, ALONG, ARMS, BRIDGE, GAP, HOLDER, LINE, POST, PROPS, ROUNDED, SHELF, STEEP, bears, gives, layers, lies, lines, show, snaps, tip, underBridge } from "./print.js";
import { POSES, STACKED, Stacked, between } from "./stacked.js";

const line = (kind, d = "") => svg("path", { class: kind, d });
const rect = (kind, x, y, width, height, rx = 0) => svg("rect", { class: kind, x, y, width, height, rx });
const said = (kind = "beside-word", anchor = "middle") => text(0, 0, "", { class: kind, "text-anchor": anchor });
const word = (x, y, words, anchor = "middle") => text(x, y, words, { class: "beside-word", "text-anchor": anchor });
const lay = (node, values) => Object.entries(values).forEach(([name, value]) => node.setAttribute(name, value));
const part = (time, from, to) => Math.max(0, Math.min(1, (time - from) / (to - from)));
const soft = (share) => share * share * (3 - 2 * share);
const see = (node, on) => (node.style.opacity = on ? 1 : 0);

let made = 0; // so that each clip has a name of its own
/** A printed shape in a cut, with its layers as lines: level ones, or upright ones where it was printed on its side. `set(d)` gives it another outline. */
export function printed(d, { each = 16, upright = false } = {}) {
  const id = `printed-${(made += 1)}`;
  const [face, clip, edge] = [line("print-face", d), line("", d), line("print-edge", d)];
  const all = Array.from({ length: Math.ceil(900 / each) }, (_, n) => (upright ? `M${n * each} -100V800` : `M-100 ${n * each}H900`)).join("");
  return {
    node: svg("g", {}, svg("clipPath", { id }, clip), face, svg("g", { "clip-path": `url(#${id})` }, line("layer-lines", all)), edge),
    set(next) {
      for (const one of [face, clip, edge]) one.setAttribute("d", next);
    },
  };
}
const block = (x, y, width, height) => `M${x} ${y}h${width}v${height}h${-width}Z`;
/** The bed of the printer, from its side. */
const bed = (y, from = 60, to = 740) => svg("g", {}, rect("bed-side", from, y, to - from, 16, 3));
/** Support: what is printed only to hold something, and is broken off afterwards. */
const props = (d) => svg("g", { class: "props" }, line("props-body", d), line("props-edge", d));
/** The tip of the nozzle, at (0, 0). */
const nozzle = () => svg("g", { class: "nozzle" }, line("nozzle-tip", "M-7 0H7L26 -34H-26Z"), rect("nozzle-body", -34, -92, 68, 58, 6));

/** Two bars that are pulled: along their layers, and across them. */
function pulled(names) {
  const bars = [[190, false, ALONG, names.along], [470, true, ACROSS, names.across]].map(([y, upright, most, words]) => {
    const halves = [printed(block(210, y, 190, 80), { each: 10, upright }), printed(block(400, y, 190, 80), { each: 10, upright })];
    const [pulls, says, crack] = [[arrow("own"), arrow("own")], said("sum-word on-stage"), line("crack")];
    return {
      node: [halves.map((one) => one.node), crack, pulls.map((one) => one.node), word(400, y - 34, words), says],
      set(mpa) {
        const open = Math.min(26, Math.max(0, mpa - most) * 5);
        halves.forEach((one, n) => one.node.setAttribute("transform", `translate(${n ? open : -open} 0)`));
        crack.setAttribute("d", open ? `M${400 - open} ${y}v80M${400 + open} ${y}v80` : "");
        const long = 24 + Math.min(mpa, most) * 1.9;
        pulls.forEach((one, n) => one.set(400 + (n ? 1 : -1) * (196 + open), y + 40, (n ? 1 : -1) * (open ? 0 : long), 0));
        put(says, 400, y + 126, (open ? names.torn : names.now).replace("{n}", show(Math.min(mpa, most), 0)));
      },
    };
  });
  return { node: svg("g", {}, bars.map((one) => one.node)), set: (mpa) => bars.forEach((one) => one.set(mpa)) };
}

/** The holder that is being printed, standing, with the nozzle on its last layer. */
function growing(names) {
  const [solid, tool, high] = [new Stacked({ scale: 9.4, x: 400, y: 440 }), nozzle(), said("sum-word on-stage")];
  return {
    node: svg("g", {}, solid.node, tool, high, text(400, 672, names.ten_times, { class: "note-word" })),
    set(share, time) {
      const grown = 0.4 + share * (HOLDER.tall - 0.4);
      solid.set({ pose: POSES.stand, grown });
      const way = 0.5 + 0.5 * Math.sin(time * 9);
      const deep = grown < HOLDER.thick ? -HOLDER.foot * (0.5 + 0.5 * Math.sin(time * 23)) : HOLDER.thick / 2;
      tool.setAttribute("transform", `translate(${solid.place([(way - 0.5) * (HOLDER.wide - 2), grown, deep]).map((one) => one.toFixed(1)).join(" ")})`);
      see(tool, share < 1);
      put(high, 400, 628, names.layer_n.replace("{n}", layers(grown)));
    },
  };
}

/** The holder as it lies on the bed, and once somebody has guessed, set up on the robot and pulled until it tears. */
function lying(names) {
  const [solid, pull, force, tells, calls] = [new Stacked({ scale: 8.7, x: 390, y: 455 }), arrow("own"), said("sum-word on-stage"), said(), [said(), said()]];
  const CALLED = [[names.plate, [-HOLDER.wide / 2 + 9, HOLDER.tall - 5, 0]], [names.foot, [-6, HOLDER.thick, -HOLDER.foot + 5]]]; // where the two names stand on the part
  const [LIFTED, SET, RATE] = [0.35, 1.05, 110]; // s, s, and N in a second
  let [seen, from, way, turn] = [POSES.stand, POSES.stand, "stand", 1];
  return {
    long: 4.4,
    node: [solid.node, calls, pull.node, force, tells, text(400, 684, names.ten_times, { class: "note-word" })],
    update(time, state, passed) {
      if (state.way !== way) [from, way, turn] = [seen, state.way, 0];
      turn = Math.min(1, turn + passed / 0.7);
      for (const one of calls) see(one, !state.tried && turn === 1);
      if (!state.tried) {
        seen = between(from, POSES[way], soft(turn));
        solid.set({ pose: seen });
        CALLED.forEach(([words, place], n) => put(calls[n], ...solid.place(place), words));
        const { shaft } = solid;
        const [[x, y], [tx, ty]] = [shaft, [shaft[0], shaft[1], shaft[2] - 11]].map(solid.place);
        pull.set(x, y, turn === 1 ? tx - x : 0, turn === 1 ? ty - y : 0);
        put(force, 400, 636, "");
        put(tells, 400, 60, names[`lies_${way}`]);
        return;
      }
      const share = soft(part(time, LIFTED, SET));
      seen = between(POSES[way], POSES.stand, share);
      const most = bears(way);
      const newtons = Math.max(0, time - SET) * RATE;
      const over = Math.max(0, newtons - most) / RATE;
      solid.set({ pose: seen, up: STACKED[way], tear: gives(way), open: 26 * soft(Math.min(1, over / 0.4)), floor: share > 0.5 ? "robot" : "bed" });
      const [x, y] = solid.place(solid.shaft);
      const [ax, ay] = solid.at([0, 0, 0]);
      const [bx, by] = solid.at([0, 0, -1]);
      const long = over ? 0 : Math.min(newtons, most) * 0.11 + (newtons ? 5 : 0);
      pull.set(x, y, (bx - ax) * long, (by - ay) * long);
      put(force, 400, 636, share < 1 ? "" : `${show(Math.min(newtons, most), 0)} N${over ? ` · ${names[`tears_${gives(way)}`]}` : ""}`);
      put(tells, 400, 60, names[share > 0.5 ? `was_${way}` : `lies_${way}`]);
    },
  };
}

/** A wall in a cut, much larger than it is: each line lies on the one below, a little further out. */
function leaning(names) {
  const [WIDE, HIGH, X, FOOT, MOST] = [62, 62 * (LINE.high / LINE.wide), 90, 612, 17];
  const rows = Array.from({ length: MOST }, () => rect("thread", 0, 0, WIDE, HIGH - 1.5, 11));
  const [upright, two, lap, says, share, degrees] = [line("goal-line"), [rect("thread", 0, 0, 180, 78, 34), rect("thread", 0, 0, 180, 78, 34)], line("lap"), said("beside-word"), said("sum-word on-stage"), said("sum-word on-stage", "start")];
  return {
    node: [bed(FOOT, 40, 760), text(560, 662, names.enlarged, { class: "note-word" }), rows, upright, two, lap, says, share, degrees],
    update(_, { lean }) {
      const shift = HIGH * Math.tan((lean * Math.PI) / 180);
      const free = Math.max(0, 0.5 - lies(lean));
      rows.forEach((one, n) => {
        const out = Math.max(0, n - 2) * shift;
        see(one, out < (lean > 65 ? 250 : 560));
        const droop = n > 2 ? free * 46 : 0;
        lay(one, { x: X + out, y: FOOT - (n + 1) * HIGH, transform: `rotate(${droop.toFixed(1)} ${X + out + 8} ${FOOT - (n + 0.5) * HIGH})` });
      });
      upright.setAttribute("d", `M${X} ${FOOT - 3 * HIGH}V${FOOT - MOST * HIGH - 24}`);
      put(degrees, X + 12, FOOT - MOST * HIGH - 34, `${lean}°`, "start");
      const [bx, by] = [400, 520]; // the two lines, enlarged
      const far = 180 * Math.min(1.15, 1 - lies(lean) + (lies(lean) ? 0 : 0.08));
      lay(two[0], { x: bx, y: by });
      lay(two[1], { x: bx + far, y: by - 80 });
      lap.setAttribute("d", lies(lean) ? `M${bx + far} ${by}H${bx + 180}` : "");
      put(share, bx + 90 + far / 2, by - 104, `${show(lies(lean) * 100, 0)}%`);
      put(says, 200, 664, names[lean > STEEP.most ? "droops" : lean > STEEP.clean ? "rough" : "clean"]);
    },
  };
}

/** Two walls with a gap, and what is laid over it. */
function bridged(names) {
  const [MM, FOOT, THICK] = [11, 510, 26];
  const TOP = FOOT - GAP.high * MM;
  const [left, right, span, tool, under, wide, says] = [printed(""), printed(""), line("span"), nozzle(), props(""), distance(), said("sum-word on-stage")];
  return {
    long: 2.6,
    node: [bed(FOOT), under, left.node, right.node, span, tool, wide.node, says],
    update(time, { gap, held }) {
      const [a, b] = [400 - (gap * MM) / 2, 400 + (gap * MM) / 2];
      const one = held === "one";
      left.set(block(a - 90, TOP, 90, GAP.high * MM));
      right.set(one ? "" : block(b, TOP, 90, GAP.high * MM));
      see(under, held === "props");
      for (const path of under.children) path.setAttribute("d", held === "props" ? block(a + 6, TOP + 6, gap * MM - 12, GAP.high * MM - 6) : "");
      const done = part(time, 0.2, 1.5);
      const tipAt = a - 90 + (gap * MM + (one ? 90 : 180)) * done;
      const loose = part(time, one ? 0.2 : 1.5, one ? 1.7 : 2.1);
      const sag = (held === "both" ? Math.min(30, Math.max(0, gap - BRIDGE) * 0.8) : one ? Math.min(170, gap * MM * 0.6) : 0) * soft(loose);
      const reach = Math.min(tipAt, b);
      const curve = one ? `M${a - 90} ${TOP - THICK / 2}H${a}Q${a + (reach - a) * 0.6} ${TOP - THICK / 2} ${a + (reach - a) * (1 - (0.3 * sag) / 170)} ${TOP - THICK / 2 + sag}` : `M${a - 90} ${TOP - THICK / 2}H${Math.min(a, tipAt)}${tipAt > a ? `Q${(a + reach) / 2} ${TOP - THICK / 2 + 2 * sag} ${reach} ${TOP - THICK / 2}` : ""}${tipAt > b ? `H${tipAt}` : ""}`;
      span.setAttribute("d", done > 0 ? curve : "");
      tool.setAttribute("transform", `translate(${tipAt.toFixed(1)} ${TOP - THICK})`);
      see(tool, done < 1);
      wide.set(a, b, FOOT + 62, "");
      put(says, 400, FOOT + 110, held === "props" ? names.thrown.replace("{n}", show(underBridge(gap), 1)) : names[one ? "falls" : gap > BRIDGE ? "sags" : "spans"].replace("{n}", gap));
    },
  };
}

const quarter = (r) => r * Math.SQRT1_2;
/** The three shapes of Learn 5 as they were, and as they need no support: outline, support, scale, and where they stand. */
const CHANGES = {
  edge: ({ x, y, mm }, after) => {
    const [r, wide, high] = [ROUNDED * mm, 13 * mm, 17 * mm];
    const [left, q] = [x - wide * 0.5, quarter(r)];
    return {
      shape: `M${left} ${y - high}V${y}H${left + wide - r}${after ? `L${left + wide} ${y - r}` : `A${r} ${r} 0 0 0 ${left + wide} ${y - r}`}V${y - high}Z`,
      props: `M${left + wide - r} ${y}A${r} ${r} 0 0 0 ${left + wide - r + q} ${y - r + q}V${y}Z`,
      scars: [0.3, 0.6, 0.9].map((s) => [left + wide - r + r * Math.sin((s * Math.PI) / 4), y - r + r * Math.cos((s * Math.PI) / 4)]),
    };
  },
  hole: ({ x, y, mm }, after) => {
    const [r, half] = [(HOLDER.holes.shaft / 2) * mm, 7.2 * mm];
    const [cy, q] = [y - half, quarter(r)];
    const up = r * Math.SQRT2;
    const hole = after ? `M${x - q} ${cy - q}A${r} ${r} 0 1 0 ${x + q} ${cy - q}L${x} ${cy - up}Z` : `M${x - r} ${cy}A${r} ${r} 0 1 0 ${x + r} ${cy}A${r} ${r} 0 1 0 ${x - r} ${cy}Z`;
    return {
      shape: `${block(x - half, y - 2 * half, 2 * half, 2 * half)}${hole}`,
      props: `M${x - q} ${cy - q}A${r} ${r} 0 0 1 ${x + q} ${cy - q}V${cy + q}A${r} ${r} 0 0 1 ${x - q} ${cy + q}Z`,
      scars: [-0.5, 0, 0.5].map((s) => [x + r * Math.sin(s), cy - r * Math.cos(s)]),
      level: after ? [x, cy - r, cy - up] : null,
    };
  },
  shelf: ({ x, y, mm }, after) => {
    const [out, under, thick, wall] = [SHELF.out * mm, SHELF.under * mm, 4 * mm, 5 * mm];
    const left = x - (out + wall) / 2;
    return {
      shape: `M${left} ${y}V${y - under - thick}H${left + wall + out}V${y - under}${after ? `L${left + wall} ${y - under + out}` : `H${left + wall}`}V${y}Z`,
      props: block(left + wall + 4, y - under + 3, out - 4, under - 3),
      scars: [0.2, 0.5, 0.8].map((s) => [left + wall + out * s, y - under]),
    };
  },
};
const SCALES = { edge: 17, hole: 19, shelf: 11 };

/** Before and after a small change of shape, and the support that falls away. */
function changed(names) {
  const FOOT = 540;
  const [before, after, under, scars, rise, tells] = [printed("", { each: 9 }), printed("", { each: 9 }), props(""), line("scars"), line("height-mark"), [said(), said(), said("beside-word", "start")]];
  return {
    long: 3,
    node: [word(210, 60, names.before), word(590, 60, names.after), bed(FOOT, 40, 380), bed(FOOT, 420, 760), under, before.node, after.node, scars, rise, tells],
    update(time, { change }) {
      const mm = SCALES[change];
      const [old, now] = [CHANGES[change]({ x: 210, y: FOOT, mm }, false), CHANGES[change]({ x: 590, y: FOOT, mm }, true)];
      before.set(old.shape);
      after.set(now.shape);
      for (const path of under.children) path.setAttribute("d", old.props);
      const gone = part(time, 1.1, 1.9);
      under.setAttribute("transform", `translate(${(change === "hole" ? 0 : 60 * gone).toFixed(1)} ${(60 * gone).toFixed(1)})`);
      under.style.opacity = 1 - gone;
      scars.setAttribute("d", gone > 0.4 ? old.scars.map(([x, y]) => `M${x - 9} ${y + 4}l6 7l6 -8l6 7`).join("") : "");
      rise.setAttribute("d", now.level ? `M${now.level[0] - 20} ${now.level[1]}H${now.level[0] + 168}M${now.level[0] - 20} ${now.level[2]}H${now.level[0] + 168}` : "");
      put(tells[2], 612, now.level ? FOOT - 290 : 0, now.level ? names.higher.replace("{n}", show(tip(), 1)) : "", "start");
      put(tells[0], 210, FOOT + 62, names.support.replace("{n}", show(PROPS[change], PROPS[change] < 1 ? 2 : 1)));
      put(tells[1], 590, FOOT + 62, change === "shelf" ? names.stays.replace("{n}", show(PROPS.slope, 1)) : names.none);
    },
  };
}

/** A wall from above, 180 units for a mm, and the whole lines that go into it. */
function walled(names, wall) {
  const [MM, X, LONG, MOST] = [170, 150, 500, 6];
  const rows = Array.from({ length: MOST }, () => rect("thread", X, 0, LONG, LINE.wide * MM - 5, 30));
  const [model, says] = [line("goal-line"), said("sum-word on-stage")];
  return {
    node: [rows, model, text(400, 44, names.from_above, { class: "note-word" }), says],
    update(_, state) {
      const mm = wall(state);
      const { count, left } = lines(mm);
      const top = 340 - (mm * MM) / 2;
      rows.forEach((one, n) => { // from both faces inwards, so that what is left lies in the middle
        const outer = Math.ceil(count / 2);
        see(one, n < count);
        one.setAttribute("y", top + 2.5 + n * LINE.wide * MM + (n >= outer ? left * MM : 0));
      });
      model.setAttribute("d", block(X - 26, top, LONG + 52, mm * MM));
      put(says, 400, 650, state.hidden ? "?" : count === 0 ? names.too_thin : (left > 0.005 ? names.gap : names.full).replace("{n}", count).replace("{mm}", show(left)));
    },
  };
}

/** Two arms from their ends: many lines all round, or much infill. */
function filled(names) {
  const MM = 16;
  const [W, H] = [20 * MM, 10 * MM];
  const kinds = [[ARMS.infill, 2, 0.5, 205, names.arm_infill], [ARMS.walls, 4, 0.15, 595, names.arm_walls]].map(([made, walls, share, x, words]) => {
    const [left, top] = [x - W / 2, 110];
    const each = ((2 * LINE.wide) / share) * MM * Math.SQRT2;
    const id = `inside-${walls}`;
    const inner = walls * LINE.wide * MM;
    const slants = Array.from({ length: 80 }, (_, n) => `M${left - H + n * each} ${top}l${H} ${H}M${left + n * each} ${top}l${-H} ${H}`).join("");
    const grams = said("sum-word on-stage");
    const stiff = said("sum-word on-stage");
    const bar = rect("worth", x - 150, 512, 0, 34, 4);
    let seen = 0;
    return {
      node: [svg("clipPath", { id }, rect("", left + inner, top + inner, W - 2 * inner, H - 2 * inner)), rect("inside", left, top, W, H), svg("g", { "clip-path": `url(#${id})` }, line("infill", slants)), Array.from({ length: walls }, (_, n) => rect("wall-line", left + (n + 0.5) * LINE.wide * MM, top + (n + 0.5) * LINE.wide * MM, W - (2 * n + 1) * LINE.wide * MM, H - (2 * n + 1) * LINE.wide * MM, 3)), word(x, 82, words), grams, rect("worth-all", x - 150, 512, 300, 34, 4), bar, stiff],
      set(tried, passed) {
        seen = follow(seen, tried ? made.stiff : 0, passed * 5);
        bar.setAttribute("width", 300 * seen);
        put(grams, x, 340, tried ? `${show(made.grams, 0)} g` : "? g");
        put(stiff, x, 600, tried ? `${show(made.stiff * 100, 0)}%` : "?");
      },
    };
  });
  return { node: [kinds.map((one) => one.node), word(400, 398, names.weight), word(400, 480, names.stiffness)], update: (_, { tried }, passed) => kinds.forEach((one) => one.set(tried, passed)) };
}

/** The first layer from its side: squashed, chamfered, lifted, and held by a brim. */
function first(names) {
  const [LEFT, WIDE, HIGH, FOOT, EACH] = [190, 420, 238, 500, 34];
  const [body, squashed, model, brim, shrinks, says] = [printed("", { each: EACH }), line("print-face fresh"), line("goal-line"), line("brim"), [arrow("own"), arrow("own")], said()];
  let lift = 0;
  return {
    node: [bed(FOOT), brim, body.node, squashed, model, shrinks.map((one) => one.node), says],
    update(_, { start }, passed) {
      const chamfer = start === "chamfer" ? 34 : 0;
      lift = follow(lift, start === "lift" ? 46 : 0, passed * 3);
      const [a, b, top] = [LEFT, LEFT + WIDE, FOOT - HIGH];
      const curve = (y, back = false) => (back ? `L${b} ${y - lift}Q${LEFT + WIDE / 2} ${y + lift} ${a} ${y - lift}` : `M${a} ${y - lift}Q${LEFT + WIDE / 2} ${y + lift} ${b} ${y - lift}`);
      body.set(chamfer ? `M${a} ${top}H${b}V${FOOT - chamfer}L${b - chamfer} ${FOOT}H${a + chamfer}L${a} ${FOOT - chamfer}Z` : `${curve(top)}${curve(FOOT, true)}Z`);
      const bulge = start === "foot" || chamfer ? 26 : 0;
      const inside = chamfer ? chamfer - 1 : 0;
      squashed.setAttribute("d", bulge ? `M${a + inside} ${FOOT - EACH}Q${a + inside - bulge * 1.2} ${FOOT - EACH / 2} ${a + inside - bulge * 0.7} ${FOOT}H${b - inside + bulge * 0.7}Q${b - inside + bulge * 1.2} ${FOOT - EACH / 2} ${b - inside} ${FOOT - EACH}Z` : "");
      model.setAttribute("d", start === "brim" ? "" : `M${a} ${top - 14}V${FOOT}M${b} ${top - 14}V${FOOT}`);
      brim.setAttribute("d", start === "brim" ? block(a - 90, FOOT - 14, WIDE + 180, 14) : "");
      shrinks.forEach((one, n) => one.set(n ? b + 90 : a - 90, top + 46, start === "lift" ? (n ? -70 : 70) : 0, 0));
      put(says, 400, 604, names[`start_${start}`]);
    },
  };
}

/** An arm with an axle standing on it, whose load pulls to the side until it snaps. */
function posted(names) {
  const [MM, X, FOOT] = [11, 400, 430];
  const [WIDE, LONG, RATE] = [POST.wide * MM, POST.long * MM, 60];
  const base = printed(block(170, FOOT, 460, 110), { each: 11 });
  const seat = rect("seat", X - WIDE / 2, FOOT, WIDE, 66);
  const posts = { one: printed(block(X - WIDE / 2, FOOT - LONG - 30, WIDE, LONG + 30), { each: 11 }), split: printed(block(X - WIDE / 2, FOOT - LONG - 30, WIDE, LONG + 30), { each: 11, upright: true }) };
  const root = printed(block(X - WIDE / 2, FOOT, WIDE, 62), { each: 11, upright: true }); // what of the glued post sits in the arm
  const steel = svg("g", {}, rect("steel", X - WIDE / 2, FOOT - LONG - 30, WIDE, LONG + 150, 6), rect("steel", X - 76, FOOT + 110, 152, 44, 6));
  const [pull, far, says, crack] = [arrow("own"), line("height-mark"), said("sum-word on-stage"), line("crack")];
  const most = { one: snaps(ACROSS), split: snaps(ALONG), bolt: Infinity };
  far.setAttribute("d", `M${X - WIDE / 2 - 46} ${FOOT}v${-LONG}m-10 0h20m-20 ${LONG}h20`);
  return {
    long: 3,
    node: [base.node, root.node, seat, posts.one.node, posts.split.node, steel, crack, pull.node, far, word(X - WIDE / 2 - 62, FOOT - LONG / 2 + 8, `${POST.long} mm`, "end"), says],
    update(time, { post }) {
      const newtons = time * (post === "bolt" ? 2 * RATE : RATE);
      const over = Math.max(0, newtons - most[post]) / RATE;
      const open = 24 * soft(Math.min(1, over / 0.4));
      for (const [name, one] of Object.entries(posts)) see(one.node, name === post);
      see(steel, post === "bolt");
      see(root.node, post === "split");
      see(seat, post === "split");
      for (const one of Object.values(posts)) one.node.setAttribute("transform", `rotate(${open} ${X + WIDE / 2} ${FOOT})`);
      crack.setAttribute("d", open ? `M${X - WIDE / 2} ${FOOT}h${WIDE}` : "");
      pull.set(X + WIDE / 2 + 4, FOOT - LONG, over ? 0 : 24 + Math.min(newtons, most[post]) * 0.8, 0);
      put(says, 400, 628, post === "bolt" ? names.more_than.replace("{n}", show(newtons, 0)) : `${show(Math.min(newtons, most[post]), 0)} N${over ? ` · ${names.snapped}` : ""}`);
    },
  };
}

/** A screw that pulls layers apart, one that presses them together, and one that drives in between them. */
function screwed(names) {
  const [X, TOP, FOOT, MM] = [400, 210, 480, 14];
  const [low, high] = [printed(block(170, 390, 460, 90), { each: 15 }), printed(block(X - 78, TOP, 156, 180), { each: 15 })];
  const whole = printed(block(230, TOP + 60, 340, 210), { each: 15 });
  const halves = [printed(block(290, TOP + 40, 330, 115), { each: 15 }), printed(block(290, TOP + 155, 330, 115), { each: 15 })];
  const [rod, head, nut] = [thread(3 * MM, 0.5 * MM * 1.4), turned(5.5 * MM, 3 * MM, { round: 5 }), turned(5.5 * MM, 2.4 * MM, { sides: 6 })];
  const [insert, brass, crack, says] = [rect("insert", X - 32, TOP, 64, 84, 3), word(X + 100, TOP + 50, names.insert, "start"), line("crack"), said()];
  const arrows = [arrow("load"), arrow("load")];
  const screw = svg("g", {}, rod.node, head.node, nut.node);
  return {
    long: 2.6,
    node: [low.node, high.node, whole.node, halves.map((one) => one.node), insert, brass, crack, screw, arrows.map((one) => one.node), says],
    update(time, { screw: how }) {
      const share = soft(part(time, 0.5, 1.6));
      for (const one of [low.node, high.node, insert, brass]) see(one, how === "insert");
      see(whole.node, how === "through");
      for (const one of halves) see(one.node, how === "between");
      see(nut.node, how === "through");
      const up = how === "insert" ? 34 * share : 0;
      for (const one of [high.node, insert, brass]) one.setAttribute("transform", `translate(0 ${-up})`);
      screw.setAttribute("transform", how === "between" ? `translate(${-150 + 105 * share} ${TOP + 155}) rotate(-90)` : "");
      if (how === "between") {
        rod.set(0, 330, 560 - 8);
        head.set(0, 330 - 3 * MM, time * 5 * (share < 1 ? 1 : 0));
        const apart = 13 * share;
        halves.forEach((one, n) => one.node.setAttribute("transform", `rotate(${n ? apart * 0.45 : -apart * 0.45} 620 ${TOP + 155})`));
        crack.setAttribute("d", share > 0.15 ? `M${360 + 100 * share} ${TOP + 155}H${460 + 140 * share}` : "");
      } else {
        const through = how === "through";
        rod.set(X, through ? TOP + 60 : TOP - 66 - up, through ? FOOT + 60 : TOP + 76 - up);
        head.set(X, (through ? TOP + 60 : TOP - 66 - up) - 3 * MM);
        nut.set(X, FOOT);
        crack.setAttribute("d", up > 2 ? `M${X - 78} 390h156M${X - 78} ${390 - up}h156` : "");
      }
      arrows[0].set(...(how === "through" ? [X - 110, TOP - 24, 0, 80 * share] : how === "insert" ? [X, TOP - 116 - up, 0, -70] : [0, 0, 0, 0]));
      arrows[1].set(...(how === "through" ? [X - 110, FOOT + 84, 0, -80 * share] : [0, 0, 0, 0]));
      put(says, 400, 640, names[`screw_${how}`]);
    },
  };
}

/** The preview of a slicer: the holder on its side up to a layer, and that layer from above. */
function previewed(names) {
  const [solid, MM, X, Y] = [new Stacked({ scale: 5.9, x: 205, y: 440 }), 12.5, 588, 560];
  const at = (z, y) => `${(X + z * MM).toFixed(1)} ${(Y - y * MM).toFixed(1)}`;
  const { tall, foot, thick, round, wide, left, pierced, floor, deep, shaft, holes } = HOLDER;
  const outline = `M${at(thick, 0)}L${at(-foot, 0)}L${at(-foot, thick)}L${at(-round, thick)}A${round * MM} ${round * MM} 0 0 0 ${at(0, thick + round)}L${at(0, tall)}L${at(thick, tall)}Z`;
  const [FIN, HALF] = [{ y: [21, 29], wide: 0.3 }, LINE.wide / 2]; // mm: a rib on the plate that is too thin for a line
  const id = "layer-inside";
  const threads = Array.from({ length: 3 }, (_, n) => line("wall-line", `M${at(thick - HALF - n * LINE.wide, HALF + n * LINE.wide)}L${at(-foot + HALF + n * LINE.wide, HALF + n * LINE.wide)}L${at(-foot + HALF + n * LINE.wide, thick - HALF - n * LINE.wide)}L${at(-round, thick - HALF - n * LINE.wide)}A${(round + HALF + n * LINE.wide) * MM} ${(round + HALF + n * LINE.wide) * MM} 0 0 0 ${at(HALF + n * LINE.wide, thick + round)}L${at(HALF + n * LINE.wide, tall - HALF - n * LINE.wide)}L${at(thick - HALF - n * LINE.wide, tall - HALF - n * LINE.wide)}Z`));
  const [gone, deepest] = [3 * LINE.wide, thick - 3 * LINE.wide]; // what is left in the corner between the lines is filled with short ones
  const corner = line("key-wall", `M${at(deepest, thick + round)}L${at(deepest, gone)}L${at(-round, gone)}L${at(-round, deepest)}A${(round + gone) * MM} ${(round + gone) * MM} 0 0 0 ${at(gone, thick + round)}Z`);
  const [open, under, says] = [line("open-hole"), line("props-body"), said("sum-word on-stage")];
  const fin = line("goal-line", `M${at(thick, FIN.y[0])}L${at(thick + FIN.wide + 0.5, FIN.y[0])}L${at(thick + FIN.wide + 0.5, FIN.y[1])}L${at(thick, FIN.y[1])}`);
  return {
    node: [solid.node, svg("clipPath", { id }, line("", outline)), line("inside", outline), svg("g", { "clip-path": `url(#${id})` }, corner, threads, open, under), fin, line("layer-edge", outline), word(205, 60, names.part), word(630, 60, names.this_layer), text(X + thick * MM + 14, Y - 30.6 * MM, names.fin, { class: "note-word", "text-anchor": "start" }), svg("g", {}, rect("key-wall", 60, 640, 34, 24, 4), word(104, 661, names.key_wall, "start"), rect("key-props", 270, 640, 34, 24, 4), word(314, 661, names.key_props, "start"), line("goal-line", "M520 652h40"), word(572, 661, names.key_model, "start")), says],
    update(_, { layer }) {
      solid.set({ pose: POSES.side, grown: layer * LINE.high });
      const x = layer * LINE.high - wide / 2 - left; // from the shaft
      const cuts = [];
      const across = (from, radius) => (Math.abs(x - from) < radius ? Math.sqrt(radius ** 2 - (x - from) ** 2) : 0);
      for (const { x: from, y, wide: size } of pierced) {
        const half = across(from, size / 2);
        if (half) cuts.push({ props: size >= holes.bump && Math.abs(half) > quarter(size / 2) * 0.2 && Math.abs(x - from) < quarter(size / 2), d: `M${at(0, shaft + y - half)}L${at(thick, shaft + y - half)}L${at(thick, shaft + y + half)}L${at(0, shaft + y + half)}Z`, inner: `M${at(0, shaft + y - quarter(size / 2))}L${at(thick, shaft + y - quarter(size / 2))}L${at(thick, shaft + y + quarter(size / 2))}L${at(0, shaft + y + quarter(size / 2))}Z` });
      }
      for (const from of floor) {
        const half = across(from, holes.screw / 2);
        if (half) cuts.push({ d: `M${at(deep - half, 0)}L${at(deep + half, 0)}L${at(deep + half, thick)}L${at(deep - half, thick)}Z` });
      }
      open.setAttribute("d", cuts.map(({ d }) => d).join(""));
      under.setAttribute("d", cuts.filter((one) => one.props).map(({ inner }) => inner).join(""));
      put(says, 205, 600, names.layer_n.replace("{n}", layer));
    },
  };
}

/** A hook, printed standing or lying, with a weight on it. Until somebody has answered nobody sees its layers. */
function hook(names) {
  const WAY = "M400 94V330A80 80 0 1 0 560 330V290";
  const [WIDE, CUT] = [64, 262];
  const stroke = (kind, wide) => svg("path", { class: kind, d: WAY, style: `stroke-width: ${wide}px` });
  const outside = () => [stroke("hook-edge", WIDE + 5), stroke("hook-body", WIDE)];
  const lying = svg("g", {}, outside(), [50, 36, 22, 8].map((wide) => [stroke("hook-edge", wide), stroke("hook-body", wide - 3)]));
  const level = Array.from({ length: 34 }, (_, n) => `M340 ${100 + n * 11}H620`).join("");
  const standing = [[0, CUT], [CUT, 700]].map(([from, to], n) => svg("g", {},
    svg("clipPath", { id: `hook-${n}` }, rect("", 300, from, 400, to - from)), svg("mask", { id: `hook-mask-${n}` }, stroke("hook-mask", WIDE)),
    svg("g", { "clip-path": `url(#hook-${n})` }, outside(), svg("g", { mask: `url(#hook-mask-${n})` }, line("layer-lines", level)))));
  const [plain, pull, says, crack] = [svg("g", {}, outside()), arrow("load"), said(), line("crack")];
  return {
    long: 2.6,
    node: [plain, lying, standing, rect("wood", 300, 60, 200, 34, 4), crack, pull.node, says],
    update(time, { picked }) {
      const torn = picked === 0 || picked === 2;
      const share = torn ? soft(part(time, 0.9, 1.5)) : 0;
      see(plain, picked === null);
      see(lying, picked === 1);
      for (const one of standing) see(one, torn);
      standing[1].setAttribute("transform", `translate(0 ${90 * share})`);
      crack.setAttribute("d", share ? `M${400 - WIDE / 2} ${CUT}h${WIDE}M${400 - WIDE / 2} ${CUT + 90 * share}h${WIDE}` : "");
      pull.set(480, 378 + 90 * share, 0, share ? 0 : 90 + (picked === null ? 0 : 60 * part(time, 0, 0.9)));
      put(says, 400, 660, names[picked === null ? "hook_ask" : torn ? "hook_stands" : "hook_lies"]);
    },
  };
}

/** A shelf that hangs out, and what was done about it. */
function hanging(names) {
  const [MM, X, FOOT] = [13, 230, 560];
  const [out, under, thick, wall] = [SHELF.out * MM, SHELF.under * MM, 4 * MM, 6 * MM];
  const [shape, loose, says, far] = [printed("", { each: 13 }), line("hangs-area"), said(), distance()];
  const right = X + wall;
  const tops = { none: `H${right}`, 0: `Q${right} ${FOOT - under} ${right} ${FOOT - under + out}`, 1: `L${right} ${FOOT - under + out}`, 2: `H${right}` };
  return {
    node: [bed(FOOT), shape.node, loose, far.node, says],
    update(_, { picked }) {
      const high = picked === 2 ? thick / 2 : thick;
      shape.set(`M${X} ${FOOT}V${FOOT - under - high}H${right + out}V${FOOT - under}${tops[picked ?? "none"]}V${FOOT}Z`);
      loose.setAttribute("d", picked === 1 ? "" : picked === 0 ? `M${right + out} ${FOOT - under}Q${right + out * 0.62} ${FOOT - under} ${right + out * 0.25} ${FOOT - under + out * 0.25}` : `M${right + 4} ${FOOT - under}H${right + out}`);
      far.set(right, right + out, FOOT - under - high - 34, `${SHELF.out} mm`);
      put(says, 400, 652, picked === null ? "" : names[`shelf_${picked}`]);
    },
  };
}

/** The broken arm and its smooth face, and what the learner does about it. */
function broken(names) {
  const [arm, stump, pull, says, crack] = [printed(block(174, 250, 486, 90), { each: 11, upright: true }), printed(block(140, 250, 34, 90), { each: 11, upright: true }), arrow("load"), said(), line("crack")];
  const plain = [printed(block(174, 250, 486, 90), { each: 1000 }), printed(block(140, 250, 34, 90), { each: 1000 })];
  const turnedArm = printed(block(140, 250, 520, 90), { each: 11 });
  return {
    long: 3,
    node: [rect("wood", 94, 190, 46, 210), plain[1].node, plain[0].node, stump.node, arm.node, turnedArm.node, crack, pull.node, says],
    update(time, { picked }) {
      const mended = picked === 2;
      see(turnedArm.node, mended);
      for (const one of [arm, stump]) see(one.node, picked !== null && !mended);
      for (const one of plain) see(one.node, picked === null);
      const gone = mended ? 0 : picked === null ? 1 : soft(part(time, 1, 1.6));
      for (const one of [arm, plain[0]]) one.node.setAttribute("transform", `translate(${16 * gone} ${50 * gone}) rotate(${14 * gone} 174 340)`);
      crack.setAttribute("d", gone ? "M174 250v90" : "");
      pull.set(620, mended || !gone ? 350 : 520, 0, picked === null ? 0 : gone ? 0 : 40 + 60 * part(time, 0, 1));
      put(says, 400, 640, picked === null ? names.broke : names[mended ? "arm_holds" : "arm_again"]);
    },
  };
}

export const SCENES = {
  "learn-0": (names) => {
    const [grows, pulls] = [growing(names), pulled(names)];
    return {
      long: 3.6,
      node: [grows.node, pulls.node],
      update(time, { doing }) {
        grows.node.style.display = doing === "print" ? "" : "none";
        pulls.node.style.display = doing === "print" ? "none" : "";
        if (doing === "print") grows.set(part(time, 0, 3), time);
        else pulls.set(time * 19);
      },
    };
  },
  "learn-1": lying,
  "learn-2": leaning,
  "learn-3": bridged,
  "learn-4": changed,
  "learn-5": (names) => walled(names, ({ wall }) => wall),
  "learn-6": filled,
  "learn-7": first,
  "learn-8": posted,
  "learn-9": screwed,
  "learn-10": previewed,
  "practice-0": hook,
  "practice-1": (names) => {
    const own = walled({ ...names, full: names.four }, () => 4 * LINE.wide);
    return { ...own, update: (time, state) => own.update(time, { ...state, hidden: !state.told }) };
  },
  "practice-2": hanging,
  "practice-3": broken,
};
