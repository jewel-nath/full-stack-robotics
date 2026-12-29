// A screw as a slope round a rod, a joint cut open through its bolt, and threads in plastic. One scene for each screen.

import { follow, put, svg, text } from "../drawing/draw.js";
import { arrow, distance, height } from "../drawing/force.js";
import { pushing } from "../drawing/hand.js";
import { graph, papers } from "../drawing/papers.js";
import { thread, turned } from "../drawing/screw.js";
import { HEAD, HOLE, JOINT, K, KEY, LEFT, M3, M4, NUT, RUBS, SETTLES, TESTED, WASHER, after, goes, holds, left, presses, pullOf, shares, show, stretched, tens, torque } from "./screws.js";

const ROUND = 2 * Math.PI;
const line = (kind, d = "") => svg("path", { class: kind, d });
const rect = (kind) => svg("rect", { class: kind });
const lay = (node, x, y, width, height) => Object.entries({ x, y, width: Math.max(0, width), height: Math.max(0, height) }).forEach(([name, value]) => node.setAttribute(name, value));
const said = (words = "", anchor = "middle", kind = "beside-word") => text(0, 0, words, { class: kind, "text-anchor": anchor });
const small = (words, y = 670) => text(400, y, words, { class: "note-word" });

/** How hard the bolt pulls, as a slate bar, and with `most` under a dashed line that is the full pull. Its words stand right above the bar. */
function gauge(x, foot, tall, name, most = true) {
  const [now, full, says] = [svg("rect", { class: "weight-block" }), line("goal-line", most ? `M${x - 60} ${foot - tall}H${x + 60}` : ""), said("", "middle", "sum-word on-stage")];
  return {
    node: svg("g", {}, line("floor-line", `M${x - 60} ${foot}H${x + 60}`), now, full, says, text(x, foot + 40, name, { class: "beside-word" })),
    set(share, words) {
      lay(now, x - 36, foot - tall * share, 72, tall * share);
      put(says, x, foot - tall * (most && share > 0.8 ? 1 : share) - 20, words);
    },
  };
}

/**
 * Two parts, cut open through the hole in which their bolt sits, `mm` units for a millimetre. `set` lays its upper face at y: `a` and `b` are how thick the
 * parts are, `slip` how far the lower one has gone to the right, `gap` how far they stand apart, `longer` how much the bolt is stretched, `down` how far its nut
 * has come off, `sunk` how deep its head sits in the upper part. Under its nut may be a "spring" washer; the nut may have a ring of "nylon", its thread "lock".
 */
function joint({ mm, reach, hole = HOLE, kinds = ["plate", "plate"] }) {
  const parts = kinds.flatMap((kind) => [rect(kind), rect(kind)]);
  const [rod, head, nut] = [thread(M3.thick * mm, M3.pitch * mm), turned(HEAD.wide * mm, HEAD.high * mm, { round: mm * 0.3 }), turned(NUT.wide * mm, NUT.high * mm, { sides: 6 })];
  const [washer, ring, glue] = [line("split-washer"), rect("nylon-ring"), rect("glue")];
  return {
    node: svg("g", {}, parts, rod.node, glue, head.node, ring, nut.node, washer),
    set({ x = 400, y, a, b, slip = 0, gap = 0, longer = 0, down = 0, sunk = 0, turn = 0, spin = 0, device = "" }) {
      const [half, low] = [(hole * mm) / 2, y + a + gap];
      const bolt = x + slip / 2;
      [[x, y, a], [x + slip, low, b]].forEach(([at, top, high], n) => {
        lay(parts[2 * n], at - reach, top, reach - half, high);
        lay(parts[2 * n + 1], at + half, top, reach - half, high);
      });
      const under = device === "spring" ? 1.1 * mm : 0;
      const foot = low + b + down;
      const deep = NUT.high * mm;
      rod.set(bolt, y + sunk - 2, foot + under + deep + 1.6 * mm + longer, y, M3.pitch * mm * (1 + longer / (a + b + gap)));
      head.set(bolt, y + sunk - HEAD.high * mm, spin);
      nut.set(bolt, foot + under, turn);
      const wide = (NUT.wide * mm) / 2;
      washer.setAttribute("d", under ? `M${bolt - wide} ${foot + under}V${foot + 3}H${bolt - 5}l-7 ${under - 3}ZM${bolt + 3} ${foot + 3}H${bolt + wide}V${foot + under}H${bolt - 4}Z` : "");
      lay(ring, bolt - wide * 0.8, foot + deep - 2, wide * 1.6, device === "nylon" ? 0.9 * mm : 0);
      lay(glue, bolt - (M3.thick * mm) / 2 - 3, foot + deep, M3.thick * mm + 6, device === "lock" ? 0.8 * mm : 0);
    },
  };
}

/** The bolt's pull on the parts: two arrows from its head and two from its nut, which press them together. */
function squeeze() {
  const all = Array.from({ length: 4 }, () => arrow("load"));
  return {
    node: svg("g", {}, all.map((one) => one.node)),
    set(x, aside, top, foot, long) {
      all.forEach((one, n) => one.set(x + (n % 2 ? aside : -aside), n < 2 ? top : foot, 0, n < 2 ? long : -long));
    },
  };
}

/** A screw in a block that is cut open, and how far it has gone since it began. */
function driven({ x, mm, pitch, thick, long }) {
  const [rod, head, way] = [thread(thick * mm, pitch * mm), turned(thick * 1.8 * mm, 84, { round: 9 }), height()];
  const [TOP, BLOCK] = [330, 460];
  const wide = (thick * mm) / 2;
  const tip = BLOCK - 28;
  let now = 0;
  return {
    node: svg("g", {}, [-1, 1].map((side) => svg("rect", { class: "plate", x: side < 0 ? x - wide - 62 : x + wide - 3, y: TOP, width: 65, height: BLOCK - TOP })), rod.node, head.node, line("goal-line", `M${x + wide * 0.5} ${tip}H${x + wide + 92}`), way.node),
    set(turns, passed) {
      now = follow(now, turns, passed * 5);
      if (Math.abs(now - turns) < 0.01) now = turns;
      const down = now * pitch * mm;
      rod.set(x, tip - long + down, tip + down, tip);
      head.set(x, tip - long - 82 + down, now * ROUND);
      way.set(tip, tip + down, x + wide + 82, "");
    },
  };
}

/** A paper slope that is wound round a rod: its upper edge becomes a thread. */
function wound() {
  const [X, R, FOOT, RISE, TURNS] = [66, 22, 520, 50, 3];
  const [AROUND, HIGH] = [ROUND * R * 0.88, RISE * TURNS]; // a little shorter than it is, so that it has room
  const [slope, cover, edge, own] = [line("paper-slope"), rect("paper-slope"), line("slope-edge"), line("slope-edge")];
  return {
    node: svg("g", {}, svg("rect", { class: "screw-body", x: X - R, y: 230, width: 2 * R, height: 330, rx: 5 }), cover, slope, own, edge),
    set(share) {
      const [turns, top] = [share * TURNS, FOOT - HIGH * (1 - share)];
      const far = X + R + AROUND * TURNS * (1 - share);
      slope.setAttribute("d", `M${X + R} ${FOOT}V${top}L${far} ${FOOT}Z`);
      own.setAttribute("d", share < 1 ? `M${X + R} ${top}L${far} ${FOOT}` : "");
      lay(cover, X - R, FOOT - HIGH, share > 0.12 ? 2 * R : 0, HIGH);
      let [d, open] = ["", false];
      for (let back = 0; back <= turns; back += 0.02) {
        const front = Math.sin(back * ROUND) >= 0;
        if (front) d += `${open ? "L" : "M"}${(X + R * Math.cos(back * ROUND)).toFixed(1)} ${(top - back * RISE).toFixed(1)}`;
        open = front;
      }
      edge.setAttribute("d", d);
    },
  };
}

/** A hand on a hex key above, and what it makes the bolt pull below. `of(state)` = { newtons, arm, words }. */
function keyed(names, of) {
  const [X, Y, FAR] = [150, 170, 600];
  const [key, hand, push, arm, own, pulls, bar] = [svg("g", {}, line("hex-key", `M${X} ${Y}H${FAR + 26}`), svg("path", { class: "hex-end", d: hexagon(X, Y, 25) })), pushing(), arrow("own"), distance(), joint({ mm: 11, reach: 150 }), squeeze(), gauge(620, 600, 150, names.pull, false)];
  const says = said("", "start", "sum-word on-stage");
  let seen = 0;
  return {
    node: [svg("circle", { class: "screw-body", cx: X, cy: Y, r: 64 }), arm.node, push.node, hand, key, says, own.node, pulls.node, bar.node],
    update(_, state, passed) {
      const { newtons, words, most = 2000, arm: far, quiet } = of(state);
      const pull = pullOf(torque(newtons, KEY.arm)) / most;
      seen = follow(seen, quiet ? 0.5 : pull, passed * 6);
      key.setAttribute("transform", `rotate(${(-4 * Math.min(1, seen * 2)).toFixed(2)} ${X} ${Y})`);
      const at = Y - 30 * Math.min(1, seen * 2);
      hand.setAttribute("transform", `translate(${FAR} ${at + 12})`);
      push.set(FAR - 58, at + 128, 0, -(40 + 60 * Math.min(1, newtons / 20)));
      put(says, FAR - 80, at + 106, far ? "" : `${newtons} N`, "end");
      if (far) put(says, X, 300, far, "start");
      arm.set(X, far ? X : FAR, 72, far ? "" : names.arm);
      own.set({ x: 220, y: 408, a: 78, b: 78, longer: 14 * seen });
      pulls.set(220, 46, 412, 560, 22 + 48 * seen);
      bar.set(seen, words);
    },
  };
}
const hexagon = (x, y, r) => `M${Array.from({ length: 6 }, (_, n) => `${(x + r * Math.cos((n * Math.PI) / 3)).toFixed(1)} ${(y + r * Math.sin((n * Math.PI) / 3)).toFixed(1)}`).join("L")}Z`;

/** A bolt through plastic into metal. `of(state)` = { kind, words }: under its head is nothing, a washer, or a metal sleeve in the hole that carries the head. */
const FADES = { bare: { sinks: 26, keeps: 0.35 }, washer: { sinks: 9, keeps: 0.7 }, sleeve: { sinks: 0, keeps: 1 } }; // assumed: the picture shows which way it goes, and the text says that it is not measured
function pressed(names, of) {
  const [X, Y, MM, DEEP] = [290, 240, 24, 230];
  const own = joint({ mm: MM, reach: 190, kinds: ["bar-body", "plate"] });
  const [crushed, disc, sleeve, bar, pulls, says] = [rect("crushed"), rect("screw-body"), [rect("sleeve"), rect("sleeve")], gauge(650, 560, 290, names.pull), squeeze(), said("", "middle", "sum-word on-stage")];
  const [plastic, metal] = [text(X - 176, Y + DEEP - 16, names.plastic, { class: "beside-word on-paper", "text-anchor": "start" }), text(X - 176, Y + DEEP + 50, names.metal, { class: "note-word", "text-anchor": "start" })];
  return {
    long: 4.5,
    node: [own.node, crushed, sleeve, disc, pulls.node, plastic, metal, bar.node, says, text(650, 226, names.weeks, { class: "beside-word" }), svg("rect", { class: "cover", x: X - 110, y: 556, width: 220, height: 120 })],
    update(time, state) {
      const { kind, words } = of(state);
      const { sinks, keeps } = FADES[kind];
      const gone = 1 - Math.exp(-Math.max(0, time - 0.7) * 1.1);
      const sunk = sinks * gone;
      const plate = kind === "washer" ? 13 : 0;
      own.set({ x: X, y: Y, a: DEEP, b: 84, sunk: sunk - plate });
      lay(disc, X - (WASHER * MM) / 2, Y + sunk - plate, WASHER * MM, plate);
      const wide = ((kind === "washer" ? WASHER : HEAD.wide) * MM) / 2;
      lay(crushed, X - wide, Y + sunk, 2 * wide, kind === "bare" ? 24 : 0);
      sleeve.forEach((one, n) => lay(one, n ? X + (HOLE * MM) / 2 - 1 : X - (HOLE * MM) / 2 - 18, Y, 19, kind === "sleeve" ? DEEP : 0));
      pulls.set(X, kind === "sleeve" ? 50 : 60, Y + sunk + (kind === "bare" ? 28 : 4), Y + DEEP + 84, 0);
      bar.set(1 - (1 - keeps) * gone, "");
      put(says, X, 136, words);
    },
  };
}

const COLUMN = { cut: 0, insert: 1, side: 2, below: 3 };
/** Threads in blocks of plastic beside each other, cut open, and under each a bar unless `bars` is false. `of(state)` gives for each { share, words, up }: `up` lifts its screw by so many units, and `turn` turns it. */
function threads(names, kinds, places, of, bars = true) {
  const [Y, HIGH, MM] = [120, 110, 13];
  const FOOT = bars ? 575 : 250;
  const own = kinds.map((kind, n) => {
    const x = places[n];
    const [rod, head, bar, says] = [thread(M3.thick * MM, M3.pitch * MM), turned(HEAD.wide * MM, 34, { round: 5 }), svg("rect", { class: "weight-block" }), said("", "middle", bars ? "sum-word on-stage" : "chart-word")];
    const piece = { insert: [Y + 4, 70, 30, "brass"], side: [Y + 34, 31, 36, "screw-body"], below: [Y + HIGH - 31, 31, 36, "screw-body"] }[kind];
    const held = svg("g", {}, piece ? svg("rect", { class: piece[3], x: x - piece[2], y: piece[0], width: 2 * piece[2], height: piece[1], rx: 3 }) : []);
    if (kind === "insert") held.append(line("knurls", Array.from({ length: 5 }, (_, m) => `M${x - 30} ${Y + 14 + m * 12}l8 8M${x + 30} ${Y + 14 + m * 12}l-8 8`).join("")));
    const slot = kind === "side" ? svg("rect", { class: "slot-open", x, y: Y + 32, width: 78, height: 35 }) : [];
    return {
      x, rod, head, bar, says,
      node: [svg("rect", { class: "bar-body", x: x - 78, y: Y, width: 156, height: HIGH, rx: 3 }), slot, held, rod.node, head.node, bars ? [line("floor-line", `M${x - 60} ${FOOT}H${x + 60}`), bar] : [], says, text(x, FOOT + (bars ? 38 : 20), names[`thread_${kind}`], { class: "chart-word" }), text(x, FOOT + 74, names[`hole_${kind}`], { class: "chart-word quiet" })],
    };
  });
  const seen = kinds.map(() => 0);
  return {
    node: own.flatMap((one) => one.node),
    update(time, state, passed) {
      of(state, time).forEach(({ share, words, up = 0, turn = 0 }, n) => {
        const { x, rod, head, bar, says } = own[n];
        seen[n] = follow(seen[n], share, passed * 5);
        rod.set(x, Y - 6 - up, Y + HIGH - 8 - up, Y - up);
        head.set(x, Y - 38 - up, turn);
        lay(bar, x - 36, FOOT - 230 * seen[n], 72, 230 * seen[n]);
        put(says, x, bars ? FOOT - 230 * seen[n] - 18 : FOOT + 62, words);
      });
    },
  };
}

const HEADS = { cap: 170, button: 400, counter: 630 }; // where each kind of head stands
/** The three usual heads in their holes, and from where to where their length is measured. */
function heads(names) {
  const [MM, Y] = [17, 370];
  const long = 10 * MM;
  const shapes = { cap: `M-47 ${Y}v-51h94v51Z`, button: `M-49 ${Y}q8 -29 49 -29t49 29Z`, counter: `M-50 ${Y}h100l-25 29h-50Z` };
  const holes = { cap: "", button: "", counter: `M-50 ${Y}h100l-25 29h-50Z` };
  return Object.entries(HEADS).map(([kind, x]) => {
    const [rod, tall] = [thread(M3.thick * MM, M3.pitch * MM), height()];
    rod.set(0, Y + (kind === "counter" ? 27 : 0), Y + long, Y);
    tall.set(Y, Y + long, 82, "");
    return svg("g", { transform: `translate(${x} 0)` }, svg("path", { class: "plate", "fill-rule": "evenodd", d: `M-100 ${Y}H100v110H-100ZM-27 ${Y}h54v110h-54Z${holes[kind]}` }), rod.node, svg("path", { class: "screw-body", d: shapes[kind] }), line("goal-line", `M30 ${Y + long}H96`), tall.node, text(74, Y + long + 34, "10 mm", { class: "chart-word" }), text(0, Y + long + 80, names[kind], { class: "beside-word" }));
  });
}

const shaking = (shake) => shake > holds(JOINT.pull);

export const SCENES = {
  "learn-0": (names) => {
    const [paper, screw, says] = [wound(), driven({ x: 600, mm: 46, pitch: M3.pitch, thick: M3.thick, long: 270 }), said("", "middle", "sum-word on-stage")];
    let time = 0;
    return {
      node: [paper.node, screw.node, says, text(230, 610, names.slope, { class: "beside-word" })],
      update(_, { turns }, passed) {
        time = (time + passed) % 5.5;
        paper.set(Math.min(1, Math.max(0, (time - 0.4) / 2.6)));
        screw.set(turns, passed);
        put(says, 600, 640, names.went.replace("{n}", show(goes(turns))));
      },
    };
  },
  "learn-1": (names) => {
    const [Y, HIGH, MM] = [150, 180, 18];
    const [own, pulls, more, says, longer, note] = [joint({ mm: MM, reach: 190 }), squeeze(), height(), said("", "middle", "sum-word on-stage"), said("", "start"), small("")];
    return {
      long: 3,
      node: [own.node, pulls.node, more.node, says, longer, note],
      update(time, { tried }) {
        const share = tried ? Math.min(1, time / 1.2) : 0;
        const [far, tail] = [stretched(JOINT.pull, JOINT.long) * 100 * MM * share, Y + 2 * HIGH + (NUT.high + 1.6) * MM];
        own.set({ x: 340, y: Y, a: HIGH, b: HIGH, longer: far, turn: share * 1.6 });
        pulls.set(340, 100, Y + 6, Y + 2 * HIGH - 6, 110 * share);
        more.set(tail, tail + far, 420, "");
        put(longer, 440, tail + 32, tried ? names.longer.replace("{n}", show(stretched(JOINT.pull, JOINT.long))) : "", "start");
        put(note, 400, 670, tried ? names.hundred : "");
        put(says, 660, Y + HIGH + 10, tried ? `${JOINT.pull} N` : "? N");
      },
    };
  },
  "learn-2": (names) => {
    const [Y, HIGH, MM, ROOM] = [170, 145, 30, (HOLE - M3.thick) * 30];
    const [own, a, b, says, tells] = [joint({ mm: MM, reach: 250 }), arrow("load"), arrow("load"), said("", "middle", "sum-word on-stage"), said("", "middle")];
    let slip = 0;
    return {
      node: [own.node, a.node, b.node, says, tells],
      update(_, { side }, passed) {
        const slipped = side > holds(JOINT.pull);
        slip = follow(slip, slipped ? ROOM : 0, passed * 9);
        own.set({ y: Y, a: HIGH, b: HIGH, slip });
        const long = side ? 24 + side * 0.24 : 0;
        a.set(148, Y + HIGH / 2, -long, 0);
        b.set(652 + slip, Y + HIGH * 1.5, long, 0);
        put(says, 610, 90, `${side} N`);
        put(tells, 400, 650, slipped ? names.slipped : names.sticks);
      },
    };
  },
  "learn-3": (names) => keyed(names, ({ hand }) => ({ newtons: hand, words: `${tens(pullOf(torque(hand)))} N` })),
  "learn-4": (names) => {
    const [X, FROM, WIDE, Y] = [400, 70, 660, 470];
    const own = joint({ mm: 13, reach: 110 });
    const kinds = ["head", "thread", "pull"];
    const parts = kinds.map((kind) => ({ kind, box: rect(`work-part ${kind}`), lead: line("work-lead"), percent: said("", "middle", kind === "pull" ? "part-percent light" : "part-percent"), name: said(names[`work_${kind}`], "middle"), dot: svg("circle", { class: "work-dot", r: 8 }) }));
    const says = said("", "middle", "sum-word on-stage");
    const spots = { head: [X - 28, 170], thread: [X + 30, 318], pull: [X, 215] };
    let seen = null;
    return {
      node: [own.node, parts.map(({ box, lead, percent, name, dot }) => [box, lead, dot, percent, name]), says, small(names.work, 640)],
      update(_, { rubs }, passed) {
        const of = shares(RUBS[rubs]);
        seen = seen ? kinds.map((kind, n) => follow(seen[n], of[kind], passed * 6)) : kinds.map((kind) => of[kind]);
        own.set({ x: X, y: 170, a: 65, b: 65 });
        let x = FROM;
        parts.forEach(({ kind, box, lead, percent, name, dot }, n) => {
          const wide = seen[n] * WIDE;
          const middle = x + wide / 2;
          lay(box, x, Y, wide, 86);
          put(percent, middle, Y + 55, `${Math.round(of[kind] * 100)}%`);
          put(name, middle, Y + 126, names[`work_${kind}`]);
          const [sx, sy] = spots[kind];
          lead.setAttribute("d", `M${sx} ${sy}H${middle.toFixed(1)}V${Y}`);
          for (const [what, value] of [["cx", sx], ["cy", sy]]) dot.setAttribute(what, value);
          x += wide;
        });
        put(says, X, 84, `0.6 N·m → ${tens(pullOf(0.6, rubs === "dry" ? K : of.k))} N`);
      },
    };
  },
  "learn-5": (names) => {
    const [Y, HIGH] = [170, 120];
    const [own, push, bar, tells] = [joint({ mm: 20, reach: 200, hole: 4.3 }), arrow("own"), gauge(680, 520, 300, names.pull), said("", "middle")];
    return {
      long: 5,
      node: [own.node, push.node, bar.node, tells, small(names.larger)],
      update(time, { shake }) {
        const slips = shaking(shake);
        const beat = Math.sin(time * 9);
        const slip = slips ? beat * 24 : 0;
        const share = slips ? Math.max(0, 1 - Math.max(0, time - 0.4) / 2.4) : 1;
        const down = slips ? Math.max(0, time - 2.8) * 11 : 0;
        own.set({ x: 310, y: Y, a: HIGH, b: HIGH, slip, gap: down * 0.3, down: down * 0.7, turn: slips ? -Math.max(0, time - 0.4) * 2.4 : 0 });
        const long = shake ? beat * (24 + shake * 0.16) : 0;
        push.set(310 + slip + Math.sign(long) * 208, Y + HIGH * 1.5, long, 0);
        bar.set(share, `${tens(share * JOINT.pull)} N`);
        put(tells, 310, 64, !slips ? names.stays : share ? names.creeps : names.loose);
      },
    };
  },
  "learn-6": (names) => {
    const [Y, HIGH, X] = [92, 46, 200];
    const own = joint({ mm: 16, reach: 120, hole: 4.4 });
    const [paper] = papers([{ top: 352, foot: 590 }], { to: 1000, marks: [0, 200, 400, 600, 800, 1000], name: names.shakes }, [{ to: 1.05, marks: [0, 0.5, 1], show: (v) => `${Math.round(v * 100)}%`, name: names.kept }]);
    const lines = Object.fromEntries(Object.entries(LEFT).map(([kind, points]) => [kind, graph(paper, points, { kind: `drawn ${kind === "plain" ? "bare" : "helped"}` })]));
    const legend = [["bare", 110], ["helped", 180]].map(([kind, y]) => ({ mark: line(`drawn ${kind}`, `M390 ${y - 8}h54`), says: text(460, y, "", { class: "beside-word", "text-anchor": "start" }) }));
    legend[0].says.textContent = names.help_plain;
    return {
      long: 4,
      node: [own.node, paper.node, Object.values(lines).map((one) => one.node), legend.map(({ mark, says }) => [mark, says])],
      update(time, { help, tried }) {
        const shown = help === "spring" && !tried ? "" : help;
        const shakes = Math.min(1000, time * 270);
        const share = after(LEFT[shown || "plain"], shakes);
        for (const [kind, one] of Object.entries(lines)) {
          one.node.style.opacity = kind === "plain" || kind === shown ? 1 : 0;
          one.to(shakes);
        }
        legend[1].mark.style.opacity = shown ? 1 : 0;
        put(legend[1].says, 460, 180, shown ? names[`help_${shown}`] : "", "start");
        const slip = help === "more" ? 0 : Math.sin(time * 14) * 13;
        own.set({ x: X, y: Y, a: HIGH, b: HIGH, slip, turn: -(1 - share) * 5, device: help, down: share < 0.01 ? 5 : 0 });
      },
    };
  },
  "learn-7": (names) => {
    const [X, MM, FOOT] = [270, 11, 600];
    const [own, bar, long, says] = [joint({ mm: MM, reach: 130 }), gauge(620, 520, 300, names.pull), height(), said("", "middle")];
    let seen = 20;
    return {
      long: 3.4,
      node: [own.node, bar.node, long.node, says],
      update(time, { length }, passed) {
        seen = follow(seen, length, passed * 7);
        const high = (seen * MM) / 2;
        const y = FOOT - 2 * high - 40;
        own.set({ x: X, y, a: high, b: high });
        long.set(y, y + 2 * high, X - 158, `${length} mm`);
        const share = 1 - (1 - left(length) / JOINT.pull) * Math.min(1, Math.max(0, time - 0.2) / 0.5);
        bar.set(share, `${tens(share * JOINT.pull)} N`);
        put(says, 400, 60, names.stretch.replace("{n}", show(stretched(JOINT.pull, length), 2)).replace("{m}", show(SETTLES, 3)));
      },
    };
  },
  "learn-8": (names) => pressed(names, ({ under }) => ({ kind: under, words: under === "sleeve" ? names.carried : `${Math.round(presses(JOINT.pull, under === "washer" ? WASHER : HEAD.wide))} MPa` })),
  "learn-9": (names) => threads(names, Object.keys(COLUMN), [104, 300, 496, 692], ({ test, tried }) => Object.keys(COLUMN).map((kind) => {
    const { out, turn } = TESTED[kind];
    if (test === "turn") return { share: turn / 3.4, words: `${turn} N·m` };
    return tried ? { share: out / 180, words: `${out} kg` } : { share: 0, words: "? kg" };
  })),
  "learn-10": (names) => {
    const pieces = { size: ["M3", 190], length: ["× 10", 330], strength: ["8.8", 560] };
    const [boxes, words] = [{}, {}];
    for (const [kind, [says, x]] of Object.entries(pieces)) {
      boxes[kind] = svg("rect", { class: "label-box", x: x - 84 + (kind === "length" ? 4 : 0), y: 78, width: kind === "strength" ? 200 : 134, height: 78, rx: 8 });
      words[kind] = text(x - 18 + (kind === "strength" ? 34 : 0), 137, says, { class: "label-word" });
    }
    const tells = said("", "middle");
    return {
      node: [svg("rect", { class: "bag-label", x: 86, y: 54, width: 628, height: 126, rx: 8 }), Object.values(boxes), Object.values(words), tells, heads(names)],
      update(_, { part }) {
        for (const [kind, box] of Object.entries(boxes)) box.classList.toggle("taken", kind === part || (kind === "strength" && part === "stainless"));
        words.strength.textContent = part === "stainless" ? "A2-70" : "8.8";
        put(tells, 400, 240, names[`means_${part}`]);
      },
    };
  },
  "practice-0": (names) => {
    const [screw, says] = [driven({ x: 400, mm: 27, pitch: M4.pitch, thick: M4.thick, long: 300 }), said("", "middle", "sum-word on-stage")];
    return {
      node: [screw.node, says],
      update(_, { told }, passed) {
        screw.set(told ? M4.turns : 0, passed * 0.4);
        put(says, 640, 420, told ? `${show(goes(M4.turns, M4.pitch))} mm` : "? mm");
      },
    };
  },
  "practice-1": (names) => keyed(names, ({ told }) => ({ newtons: told ? 15 : 10, arm: `${M4.torque} N·m`, quiet: !told, words: told ? "1500 N" : "? N" })),
  "practice-2": (names) => pressed(names, ({ told }) => ({ kind: told ? "sleeve" : "bare", words: "" })),
  "practice-3": (names) => {
    const turnsOf = (time) => (Math.sin(time * 1.6 - Math.PI / 2) + 1) / 2;
    let clock = 0;
    const own = threads({ ...names, hole_cut: "", hole_insert: "" }, ["cut", "insert"], [275, 525], ({ tried }) => ["worn", "again"].map((word) => ({ share: 0, words: tried ? names[word] : "", up: turnsOf(clock) * 60, turn: turnsOf(clock) * 14 })), false);
    return {
      node: svg("g", { transform: "translate(-200 40) scale(1.5)" }, own.node),
      update(time, state, passed) {
        clock += passed;
        own.update(time, state, passed);
      },
    };
  },
};
