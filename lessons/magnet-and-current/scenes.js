// What each screen of Learn and Practice shows: the foil that jumps, the field round a magnet, the push on a wire, the loop that turns, and the wire
// that a hand moves.

import { coil } from "../drawing/coil.js";
import { Flow, follow, pace, put, svg, text, tint } from "../drawing/draw.js";
import { arrow, distance, turning as arc } from "../drawing/force.js";
import { facing, fieldSign, needle, quarter } from "../drawing/magnet.js";
import { led } from "../drawing/parts.js";
import { wheel } from "../drawing/robot.js";
import { cell, foilTable, rails, taps } from "./above.js";
import { DOUBLE, FIRST, HAND, WIRES, aside, moved, plain, push, swing, turned } from "./magnet.js";
import { turning } from "./turning.js";

const line = (kind, d = "") => svg("path", { class: kind, d });
const said = (x, y, words = "", anchor = "middle", kind = "beside-word") => text(x, y, words, { class: kind, "text-anchor": anchor });
const inMilli = (volts) => String(Math.round(volts * 1000));

/** The foil on the table with the clock beside it, for a screen that asks which way. */
function which(names) {
  const [table, clock] = [foilTable(names), quarter()];
  let [time, before] = [0, ""];
  return {
    node: [table.node, svg("g", { transform: "translate(560 440) scale(0.8)" }, clock.node)],
    update(_, { way, pole }, passed) {
      time = before === `${way}${pole}` ? time + passed : 0; // what was turned is seen at once
      before = `${way}${pole}`;
      table.set({ way, pole, joined: taps(time, 2.6, 0.9) }, passed);
      clock.set([way, 0], aside([way, 0], pole));
    },
  };
}

/** A wire across a field that is `long` m wide: rings that lie closer where it is stronger, and an arrow as long as the push. `of(state)` = { tesla, amps, long, quiet }. */
function pressed(names, of) {
  const [X, Y, HIGH, METRE, NEWTON] = [400, 290, 200, 2000, 1250]; // units for 1 m, and for 1 N
  const [face, rings, flow, down, far] = [svg("rect", { class: "magnet-top", y: Y - HIGH / 2, height: HIGH, rx: 12 }), svg("g"), new Flow(), arrow("hold"), distance()];
  const [amount, current, strength] = [said(0, 0, "", "start", "sum-word on-stage"), said(74, Y - 34, "", "start"), said(X, Y - HIGH / 2 - 26)];
  flow.along(`M60 ${Y}H740`);
  let [drawn, wide, shown] = ["", 200, 0];
  return {
    node: [face, rings, line("sliding-edge", `M60 ${Y}H740`), svg("path", { class: "sliding-colour", d: `M60 ${Y}H740`, stroke: tint(0.5) }), flow.node, down.node, far.node, amount, current, strength],
    update(_, state, passed) {
      const { tesla, amps, long, quiet } = of(state);
      const newtons = push(tesla, amps, long);
      wide = follow(wide, long * METRE, passed * 8);
      shown = follow(shown, quiet ? 0 : newtons * NEWTON, passed * 6);
      const now = `${tesla} ${Math.round(wide)}`;
      if (now !== drawn) {
        drawn = now;
        face.setAttribute("x", X - wide / 2);
        face.setAttribute("width", wide);
        const gap = 21 / Math.sqrt(tesla); // so that twice the field has twice as many rings
        const [across, high] = [Math.max(1, Math.round((wide - 20) / gap)), Math.max(1, Math.round((HIGH - 10) / gap))];
        rings.replaceChildren(...Array.from({ length: across * high }, (_, n) => {
          const one = fieldSign(10);
          one.set("N");
          return svg("g", { transform: `translate(${(X - wide / 2 + ((n % across) + 0.5) * (wide / across)).toFixed(1)} ${(Y - HIGH / 2 + (Math.floor(n / across) + 0.5) * (HIGH / high)).toFixed(1)})` }, one.node);
        }));
      }
      flow.move(pace(amps) * passed);
      down.set(X, Y + 20, 0, shown);
      far.set(X - wide / 2, X + wide / 2, Y - HIGH / 2 - 26, `${plain(long * 100)} cm`);
      put(amount, X + 30, Y + HIGH / 2 + 52, quiet ? "? N" : `${plain(newtons)} N`, "start");
      put(current, 74, Y - 34, `${amps} A`, "start");
      put(strength, X + wide / 2 + 16, Y - HIGH / 2 + 34, `${tesla} T`, "start");
    },
  };
}

/** The loop that the learner turns. `of(state)` says how far, in degrees, and `way(angle)` which way the current flows then. */
function byTurns(loop, of, way = () => 1) {
  let seen = 0;
  return {
    node: [loop.node],
    update(_, state, passed) {
      seen = follow(seen, (of(state) * Math.PI) / 180, passed * 7);
      loop.set(seen, way(seen), passed);
    },
  };
}

/** The loop that goes by itself, with a commutator or without one. `has(state)` says which. */
function going(names, has) {
  const both = { with: turning(names, { commutator: true }), without: turning(names) };
  let [now, kind, time] = [null, null, 0];
  return {
    node: Object.values(both).map((one) => one.node),
    update(_, state, passed) {
      const wanted = has(state) ? "with" : "without";
      time += passed;
      if (wanted !== kind || (wanted === "without" && time > 9)) [now, kind, time] = [{ angle: 0.1, speed: 0 }, wanted, 0];
      const way = () => (kind === "with" ? turned(now.angle) : 1);
      now = swing(now, way(), passed);
      for (const [name, one] of Object.entries(both)) one.node.style.display = name === kind ? "" : "none";
      both[kind].set(now.angle, way(), passed);
    },
  };
}

/** The wire that a hand moves: down, at rest, up, at rest. */
function byHand(names) {
  const table = rails(names);
  const says = said(60, 640, "", "start");
  const [TOP, LOW, TRIP, REST] = [140, 330, 1.5, 0.7];
  const quiet = 210;
  let time = 0;
  return {
    node: [table.node, says],
    update(_, { tried }, passed) {
      time = tried ? time + passed : 0;
      const at = time % (2 * (TRIP + REST));
      const [back, own] = [at >= TRIP + REST, at % (TRIP + REST)];
      const moves = tried && own < TRIP;
      const part = Math.min(1, own / TRIP);
      const y = !tried ? quiet : back ? LOW - (LOW - TOP) * part : TOP + (LOW - TOP) * part;
      const way = moves ? (back ? -1 : 1) : 0;
      table.set({ y, way, volts: !tried ? "?" : way ? `${way < 0 ? "−" : ""}${plain(moved(HAND.tesla, HAND.metres, 1))}` : "0", unit: "V" }, passed);
      put(says, 60, 640, tried ? names[way > 0 ? "down" : way < 0 ? "up" : "still"] : "", "start");
    },
  };
}

export const SCENES = {
  "learn-0": (names) => {
    const table = foilTable(null);
    let time = 0;
    return {
      node: [table.node, said(130, 142, names.glass, "middle", "note-word"), said(400, 90, names.magnet, "middle", "note-word"), said(670, 142, names.foil, "middle", "note-word")],
      update(_, { tried }, passed) {
        time = tried ? time + passed : 0;
        table.set({ way: 1, pole: "N", joined: tried && taps(time) }, passed);
      },
    };
  },
  "learn-1": (names) => {
    const [X, Y, WIDE, HIGH] = [270, 400, 190, 108];
    /** A field line that is `far` from the middle at the side of the magnet: far × sin² of the angle, as a small magnet has them. */
    const curve = (far, side) => `M${Array.from({ length: 45 }, (_, n) => ((n + 1) * Math.PI) / 46).map((one) => [X + side * far * Math.sin(one) ** 3, Y - far * Math.sin(one) ** 2 * Math.cos(one)].map((value) => value.toFixed(1)).join(" ")).join("L")}`;
    const field = [125, 180, 240].flatMap((far) => [-1, 1].map((side) => ({ x: X + side * far, tip: line("field-tip"), one: line("field-line", curve(far, side)) })));
    const middle = { one: line("field-line"), tip: line("field-tip") };
    const [upper, lower] = [text(X, 0, "", { class: "pole" }), text(X, 0, "", { class: "pole" })];
    const [compass, sign, top] = [needle(), facing(), svg("circle", { class: "magnet-top", cx: 640, cy: 330, r: 96 })];
    const spot = (degrees) => [X + 205 * Math.sin((degrees * Math.PI) / 180), Y - 215 * Math.cos((degrees * Math.PI) / 180)];
    /** The field of a small magnet that looks up, at a place beside it. */
    const flows = ([x, y]) => {
      const [dx, dy] = [x - X, Y - y];
      const r = Math.hypot(dx, dy);
      return [(3 * dx * dy) / r ** 5, (3 * dy * dy - r * r) / r ** 5];
    };
    let [turn, last] = [0, 0];
    return {
      node: [field.map(({ one, tip }) => [one, tip]), middle.one, middle.tip, svg("rect", { class: "magnet", x: X - WIDE / 2, y: Y - HIGH / 2, width: WIDE, height: HIGH, rx: 6 }), line("magnet-half", `M${X - WIDE / 2} ${Y}H${X + WIDE / 2}`), upper, lower, said(X, 104, names.beside, "middle", "note-word"), compass,
        line("eye", "M600 128Q640 92 680 128Q640 164 600 128Z"), svg("circle", { class: "eye-ball", cx: 640, cy: 128, r: 11 }), line("sight", "M640 170V222"), top, svg("g", { transform: "translate(640 330)" }, sign.node), names.above.map((words, n) => said(640, 464 + n * 32, words, "middle", "note-word"))],
      update(_, { needle: at, pole }, passed) {
        const up = pole === "N" ? 1 : -1;
        for (const { x, tip } of field) tip.setAttribute("d", `M${x} ${Y + 13 * up}l-10 ${-22 * up}h20Z`);
        middle.one.setAttribute("d", `M${X} ${Y - HIGH / 2}V150M${X} ${Y + HIGH / 2}V670`);
        middle.tip.setAttribute("d", up > 0 ? `M${X} 166l-10 22h20ZM${X} 590l-10 22h20Z` : `M${X} 188l-10 -22h20ZM${X} 612l-10 -22h20Z`);
        const place = spot(at);
        const [fx, fy] = flows(place).map((one) => one * up);
        const goal = (Math.atan2(-fy, fx) * 180) / Math.PI;
        turn += ((((goal - turn + 180) % 360) + 360) % 360 - 180) * Math.min(1, passed * 7);
        if (Math.abs(at - last) > 60) turn = goal;
        last = at;
        compass.setAttribute("transform", `translate(${place.map((one) => one.toFixed(1)).join(" ")}) rotate(${turn.toFixed(1)})`);
        put(upper, X, Y - 11, pole);
        put(lower, X, Y + 43, pole === "N" ? "S" : "N");
        sign.set(pole);
      },
    };
  },
  "learn-2": which,
  "learn-3": (names) => pressed(names, ({ tesla, amps, long }) => ({ tesla, amps, long: long / 100 })),
  "learn-4": (names) => byTurns(turning(names, { alone: true }), ({ start }) => start),
  "learn-5": (names) => byTurns(turning(names), ({ angle }) => angle),
  "learn-6": (names) => going(names, ({ told }) => told),
  "learn-7": (names) => byTurns(turning(names, { commutator: true, near: true }), ({ round }) => round, turned),
  "learn-8": () => {
    const [X, Y] = [400, 300];
    const front = coil();
    const pushes = [-1, 1].flatMap((side) => ["casing", "hold"].map((kind) => ({ side, one: arrow(kind) }))); // each with a white edge, so that one sees it on the coil
    const node = svg("g", { class: "whole-coil" }, svg("g", { transform: `translate(${X} ${Y})` }, front.node, pushes.map(({ one }) => one.node)));
    let [angle, gone] = [0, 0];
    return {
      node: [node],
      update(_, { look, flipped }, passed) {
        const way = flipped ? 1 : -1;
        angle += way * 75 * passed;
        gone += 110 * passed;
        front.show(angle, way, gone);
        node.classList.toggle("by-wires", look === "wires");
        const [across, up] = [Math.cos((angle * Math.PI) / 180), Math.sin((angle * Math.PI) / 180)].map((one) => one * 84);
        const left = across >= 0 ? -1 : 1; // which side of the coil is on the left now
        for (const { side, one } of pushes) one.set(side * left * -across, side * left * -up, 0, look === "wires" ? side * way * 96 : 0);
      },
    };
  },
  "learn-9": byHand,
  "learn-10": (names) => {
    const table = rails(names);
    const [TOP, LOW] = [130, 340];
    const times = said(698, 0, "", "start", "sum-word on-stage");
    const long = distance();
    long.set(230, 570, 62, `${HAND.metres * 100} cm`);
    let y = TOP;
    return {
      node: [table.node, times, long.node],
      update(_, { speed, many }, passed) {
        y += speed * 75 * passed;
        if (y > LOW + speed * 45) y = TOP; // a short rest before the next one comes, as long at every speed
        const volts = moved(HAND.tesla, HAND.metres, speed) * (many ? WIRES : 1);
        table.set({ y: Math.min(LOW, y), way: 1, volts: many ? plain(volts) : inMilli(volts), unit: many ? "V" : "mV", many }, passed);
        put(times, 698, Math.min(LOW, y) + 12, many ? `× ${WIRES}` : "", "start");
      },
    };
  },
  "learn-11": (names) => {
    const [X, Y] = [400, 270];
    const [front, tyre, lamp, shows, hand] = [coil(), wheel(88), led(), arc("hold", 118), arc("own", 118)];
    const source = svg("g", { transform: "translate(130 270) rotate(-90)" }, cell(-1));
    const light = svg("g", { transform: "translate(96 292) scale(1 -1)" }, lamp.node);
    const wires = [line("wire"), line("wire")];
    wires.forEach((one, n) => (one.style.stroke = tint(1 - n)));
    const says = names.uses.map((words, n) => said([130, 400, 665][n], 610, "", "middle"));
    let angle = 0;
    return {
      node: [wires, line("shaft-line", `M${X + 128} ${Y}H665`), svg("g", { class: "small-coil", transform: `translate(${X} ${Y}) scale(0.5)` }, front.node), source, light, svg("g", { transform: `translate(665 ${Y})` }, tyre.node, shows.node, hand.node), says],
      update(_, { use }, passed) {
        const motor = use === "motor";
        angle += 95 * passed;
        front.show(angle, 1, motor ? angle : -angle); // turned the same way it has its + at the same end, but now the current comes out there
        tyre.turn((angle * Math.PI) / 180);
        wires[0].setAttribute("d", `M${X - 12} ${Y + 160}V500${motor ? "H130V360" : "H74V292H96"}`);
        wires[1].setAttribute("d", `M${X + 12} ${Y + 160}V540${motor ? "H60V160H130V180" : "H40V248H96"}`);
        source.style.display = motor ? "" : "none";
        light.style.display = motor ? "none" : "";
        lamp.shine(motor ? 0 : 0.8);
        shows.set(150, motor ? 40 : 150);
        hand.set(150, motor ? 150 : 40);
        names.uses.forEach((words, n) => put(says[n], [130, 400, 665][n], 610, words[motor ? 0 : 1]));
      },
    };
  },
  "practice-0": (names) => pressed(names, ({ told }) => ({ tesla: FIRST.tesla, amps: FIRST.amps, long: FIRST.metres, quiet: !told })),
  "practice-1": (names) => {
    const [X, Y] = [400, 330];
    const [letter, clock, flow, wire, inside] = [facing(), quarter(), new Flow(), line("sliding-edge"), svg("path", { class: "sliding-colour", stroke: tint(0.5) })];
    const [goes, pushes] = [arrow("own"), [-52, 52].map((y) => ({ y, one: arrow("hold") }))];
    const rule = svg("g", { transform: "translate(660 330)" }, clock.node);
    letter.set("N");
    clock.set([0, 1], aside([0, 1], "N"));
    flow.along(`M${X} 70V590`);
    let far = 0;
    return {
      node: [svg("circle", { class: "magnet-top", cx: X, cy: Y, r: 150 }), svg("g", { transform: `translate(${X + 82} ${Y + 4})` }, letter.node), svg("g", {}, wire, inside, flow.node), goes.node, pushes.map(({ one }) => one.node), rule],
      update(_, { tried }, passed) {
        far = follow(far, tried ? aside([0, 1], "N")[0] * 46 : 0, passed * 5);
        for (const one of [wire, inside]) one.setAttribute("d", `M${X + far} 70V590`);
        flow.node.setAttribute("transform", `translate(${far.toFixed(1)} 0)`);
        flow.move(150 * passed);
        goes.set(X + far - 40, 92, 0, 72);
        for (const { y, one } of pushes) one.set(X + far - 26, Y + y, tried ? -66 : 0, 0);
        rule.style.opacity = tried ? 1 : 0;
      },
    };
  },
  "practice-2": (names) => going(names, () => false),
  "practice-3": (names) => {
    const rows = [[DOUBLE.slow, 60], [DOUBLE.fast, 380]].map(([{ tesla, metres, speed }, top], n) => {
      const signs = Array.from({ length: tesla === DOUBLE.slow.tesla ? 24 : 12 }, (_, k) => {
        const one = fieldSign(10);
        one.set("N");
        const wide = tesla === DOUBLE.slow.tesla ? 8 : 4;
        return svg("g", { transform: `translate(${150 + ((k % wide) + 0.5) * (320 / wide)} ${top + 44 + Math.floor(k / wide) * 70})` }, one.node);
      });
      const [wire, inside, volts] = [line("sliding-edge"), svg("path", { class: "sliding-colour", stroke: tint(0.4) }), said(660, top + 176, "", "middle", "sum-word on-stage")];
      return { top, speed, volts, wire, inside, n, says: inMilli(moved(tesla, metres, speed)), node: [svg("rect", { class: "magnet-top", x: 150, y: top, width: 320, height: 230, rx: 12 }), signs, wire, inside, said(660, top + 70, `${tesla} T`), said(660, top + 112, `${speed} m/s`), volts] };
    });
    let time = 0;
    return {
      node: rows.map((one) => one.node),
      update(_, { tried }, passed) {
        time += passed;
        for (const { top, speed, volts, wire, inside, n, says } of rows) {
          const y = top + 20 + ((time * speed * 62) % 190);
          for (const one of [wire, inside]) one.setAttribute("d", `M90 ${y.toFixed(1)}H530`);
          put(volts, 660, top + 176, n && !tried ? "? mV" : `${says} mV`);
        }
      },
    };
  },
};
