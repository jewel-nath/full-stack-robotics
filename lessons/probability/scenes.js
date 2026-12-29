// A belief as bars over a corridor. The bars are made of robots that are only imagined: they are struck out, shared out anew, moved on, and one hill is left of three.

import { beliefBars, corridor, percent, places, plate } from "../drawing/corridor.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { robot } from "../drawing/robot.js";
import { BLOCKED, DOORS, EVEN, FLEET, HALL, MISSED, MOVES, POSTER, SENSOR, START, STEPS, again, alarms, comesBack, drive, fits, look, scattered, shared, times } from "./belief.js";

const FOREVER = 1e6; // s: a scene that runs on and does not begin again
const QUICK = 5; // how fast a bar comes to its new height
const STRIKE = 0.32; // s for each place, while robots are struck out
const HILLS = drive();
const SCATTERED = scattered(1000, 5);

const line = (kind, d = "") => svg("path", { class: kind, d });
const said = (words = "", kind = "beside-word") => text(0, 0, words, { class: kind });
const fill = (words, n) => words.replace("{n}", n);
const quiet = () => "";
const glide = (now, goal, passed) => goal.map((one, n) => (Math.abs(one - (now[n] ?? 0)) < 0.0005 ? one : follow(now[n] ?? 0, one, passed * QUICK)));

/** The imagined robots of one place, two in a row, so that they stand as high as the bar of their share. `set(count, struck)` shows so many, the last `struck` of them struck out. */
function crowd({ x, foot, high, full, most = 38 }) {
  const row = high / (50 * full);
  const r = Math.min(9, row / 2 - 0.8);
  const dots = Array.from({ length: most }, (_, n) => {
    const [cx, cy] = [x - 10 + (n % 2) * 20, foot - 3 - row * (Math.floor(n / 2) + 0.5)];
    return svg("g", {}, svg("circle", { class: "imagined", cx, cy, r }), svg("path", { class: "struck-line", d: `M${cx - 9} ${cy + 6}L${cx + 9} ${cy - 6}` }));
  });
  return {
    node: svg("g", {}, dots),
    set(count, struck = 0) {
      dots.forEach((dot, n) => {
        dot.style.display = n < count ? "" : "none";
        dot.classList.toggle("struck", n >= count - struck);
      });
    },
  };
}
const crowds = (at, room) => Array.from({ length: at.count }, (_, n) => crowd({ x: at.x(n + 1), ...room }));

/** Robots that are struck out where they do not fit, one place after the other. Above each place stands how many are left. */
function striking(own, room, each) {
  const all = crowds(own.at, room);
  const counts = all.map(() => said("", "bar-word"));
  const top = room.foot - (each / 100 / room.full) * room.high - 12;
  return {
    node: svg("g", {}, all.map((one) => one.node), counts),
    /** `stay` says how many are left at each place, and `done` at how many places one has looked so far. */
    set(stay, done, passed) {
      own.to(stay.map((one, n) => (n < done ? one : each) / 100), passed, quiet);
      all.forEach((one, n) => one.set(each, n < done ? each - stay[n] : 0));
      counts.forEach((one, n) => put(one, own.at.x(n + 1), top, String(n < done ? stay[n] : each)));
    },
  };
}

/** What happened so far, as plates in a row. The one with the number `now` is lit. */
function story(names, steps, y = 60) {
  const wide = 122;
  const all = steps.map(({ on, says }, n) => ({ own: plate({ x: 400 + (n - (steps.length - 1) / 2) * (wide + 8), y, wide }), words: on ? fill(names.drive, on) : `“${names[says]}”` }));
  return { node: svg("g", {}, all.map((one) => one.own.node)), set: (now) => all.forEach(({ own, words }, n) => own.set(words, n + 1 === now)) };
}

/** Corridor, bars and the robot, as most screens have them. */
function stage(names, { full = 1, foot = 430, high = 300, at = places(), doors = DOORS, lift, ...more } = {}) {
  const [hall, bars] = [corridor({ at, doors, name: names.map, ...more }), beliefBars({ at, foot, high, full, lift })];
  let shown = [];
  hall.stand(null);
  return {
    hall, bars, at,
    node: svg("g", {}, bars.node, hall.node),
    to(belief, passed, words = percent) {
      shown = shown.length ? glide(shown, belief, passed) : belief;
      bars.set(shown, (_, n) => words(belief[n], n));
    },
  };
}

/** A hundred readings as small squares, ten in a row: sand where the sensor said “door”. */
function tries(x, y) {
  const cells = Array.from({ length: 100 }, (_, n) => svg("rect", { class: "try", x: x + (n % 10) * 23, y: y + Math.floor(n / 10) * 17, width: 20, height: 14 }));
  return {
    node: svg("g", {}, cells),
    /** `often` of 100 said “door”, and they lie spread among the others. */
    set(count, often) {
      cells.forEach((cell, n) => {
        cell.style.display = n < count ? "" : "none";
        cell.classList.toggle("is-door", (n * 37) % 100 < often);
      });
    },
  };
}

/** Many small dots in rows, each one robot that is tested. */
function field({ x, y, columns, count, pitch, r }) {
  const dots = Array.from({ length: count }, (_, n) => svg("circle", { class: "tested", cx: x + (n % columns) * pitch, cy: y + Math.floor(n / columns) * pitch, r }));
  return { node: svg("g", {}, dots), dots };
}
/** The broken ones and those with a false alarm stand scattered, but always at the same places. */
function rung(own, { broken, real, wrong, on }) {
  const order = SCATTERED.slice(0, broken + wrong);
  own.dots.forEach((dot) => (dot.className.baseVal = "tested"));
  order.forEach((at, n) => {
    if (n < broken) own.dots[at].classList.add("is-broken");
    if (on && (n < real || n >= broken)) own.dots[at].classList.add("rings");
  });
}
/** What the dots mean, with a dot before the words. */
function key(kind, y) {
  const words = said();
  return { node: svg("g", {}, svg("circle", { class: `tested ${kind}`, cx: 150, cy: y - 8, r: 11 }), words), set: (said) => put(words, 176, y, said, "start") };
}

export const SCENES = {
  "learn-0": (names) => {
    const own = stage(names);
    const [big, says] = [robot(), plate({ x: 400, y: 70, wide: 190 })];
    const guesses = DOORS.map((place) => {
      const one = robot();
      return svg("g", { class: "pale", transform: `translate(${own.at.x(place)} 620) scale(0.37)` }, one.node);
    });
    const marks = DOORS.map((place) => text(own.at.x(place), 452, "?", { class: "guess-word" }));
    return {
      node: [own.hall.node, svg("g", { transform: "translate(400 340) scale(1.5)" }, big.node), line("say-stem", "M400 94V150"), says.node, guesses, marks],
      update(_, { tried }) {
        says.set(`“${names.door}”`);
        for (const one of [...guesses, ...marks]) one.style.display = tried ? "" : "none";
      },
    };
  },
  "learn-1": (names) => {
    const room = { full: 0.4, foot: 440, high: 370 };
    const own = stage(names, { ...room, lift: 20 });
    const all = crowds(own.at, room);
    return {
      node: [own.node, all.map((one) => one.node), text(400, 28, names.robots, { class: "note-word" })],
      update(_, { here }, passed) {
        const counts = EVEN.map((_, n) => (n === 3 ? here : (100 - here) / 9));
        own.to(counts.map((one) => one / 100), passed);
        all.forEach((one, n) => one.set(counts[n]));
      },
    };
  },
  "learn-2": (names) => {
    const [FLOOR, LEFT, RIGHT] = [270, 210, 590];
    const car = robot();
    const body = svg("g", {}, car.node);
    const grids = [tries(LEFT - 114, 400), tries(RIGHT - 114, 400)];
    const heads = [[LEFT, names.beforeDoor], [RIGHT, names.beforeWall]].map(([x, words]) => text(x, FLOOR + 62, words, { class: "sum-word on-stage" }));
    const counts = [said(), said()];
    const says = plate({ x: LEFT, y: 34 });
    let x = LEFT;
    return {
      long: FOREVER,
      node: [svg("rect", { class: "hall-wall", x: 40, y: FLOOR - 190, width: 720, height: 190 }), svg("rect", { class: "hall-door", x: LEFT - 50, y: FLOOR - 170, width: 100, height: 170 }), svg("circle", { class: "hall-knob", cx: LEFT + 34, cy: FLOOR - 84, r: 6 }), line("hall-edge", `M40 ${FLOOR - 190}V${FLOOR}H760V${FLOOR - 190}`), body, says.node, heads, grids.map((one) => one.node), counts, text(400, 652, names.tries, { class: "note-word" })],
      update(time, { before }, passed) {
        const wall = before === "wall";
        const goal = wall ? RIGHT : LEFT;
        x = follow(x, goal, passed * 6);
        const count = Math.min(100, Math.floor(Math.max(0, time - 0.4) * 42));
        body.setAttribute("transform", `translate(${x.toFixed(1)} ${FLOOR}) scale(0.72)`);
        car.turn(x / 22);
        const often = [SENSOR.door, SENSOR.wall].map((one) => Math.round(one * 100));
        const seen = [wall ? 100 : count, wall ? count : 0];
        grids.forEach((one, n) => {
          one.set(seen[n], often[n]);
          const doors = Array.from({ length: seen[n] }, (_, at) => (at * 37) % 100 < often[n]).filter(Boolean).length;
          put(counts[n], n ? RIGHT : LEFT, 604, seen[n] === 100 ? fill(names.said, doors) : "");
        });
        says.node.setAttribute("transform", `translate(${x.toFixed(1)} 40)`);
        says.set(count ? `“${names[(Math.max(0, count - 1) * 37) % 100 < often[wall ? 1 : 0] ? "door" : "wall"]}”` : "");
      },
    };
  },
  "learn-3": (names) => { // first struck out, one place after the other, then shared out anew
    const room = { full: 0.3, foot: 440, high: 320 };
    const own = stage(names, room);
    const all = striking(own, room, 10);
    const [says, note] = [plate({ x: 400, y: 30, wide: 180 }), said("", "sum-word on-stage")];
    return {
      long: FOREVER,
      node: [own.node, all.node, says.node, note],
      update(time, { reading, share, tried }, passed) {
        const stay = times(EVEN, fits(reading)).map((one) => Math.round(one * 100));
        const left = stay.reduce((sum, one) => sum + one);
        const done = tried ? Math.min(own.at.count, Math.floor(time / STRIKE)) : 0;
        all.node.style.display = share ? "none" : "";
        if (share) own.to(look(EVEN, reading), passed);
        else all.set(stay, done, passed);
        says.set(`“${names[reading]}”`);
        put(note, 400, 94, share ? fill(names.whole, left) : done === own.at.count ? fill(names.stay, left) : "");
      },
    };
  },
  "learn-4": (names) => {
    const own = stage(names, { foot: 440, high: 340 });
    const chain = story(names, MOVES.slice(1).map(() => ({ on: 2 })), 40);
    return {
      node: [own.node, chain.node],
      update(_, { moves }, passed) {
        own.to(MOVES[moves], passed, (share) => (share ? percent(share) : ""));
        chain.set(moves);
      },
    };
  },
  "learn-5": (names) => {
    const own = stage(names, { foot: 440, high: 330 });
    const chain = story(names, STEPS, 36);
    const where = [START, START, START + 2, START + 2, 8, 8];
    let x = START;
    return {
      node: [own.node, chain.node],
      update(_, { step, tried }, passed) {
        own.to(HILLS[step], passed);
        chain.set(tried ? step : 0);
        x = follow(x, where[step], passed * QUICK);
        own.hall.stand(tried ? x : null);
      },
    };
  },
  "learn-6": (names) => {
    const one = field({ x: 27, y: 72, columns: 50, count: 1000, pitch: 15.2, r: 5.4 });
    const many = field({ x: 85, y: 100, columns: 22, count: 110, pitch: 30, r: 11 });
    const [real, wrong, calm, bad] = [key("rings is-broken", 470), key("rings", 516), key("calm", 562), key("is-broken", 470)];
    const [note, share] = [said("", "note-word"), said("", "sum-word on-stage")];
    return {
      node: [one.node, many.node, real.node, wrong.node, calm.node, bad.node, note, share],
      update(_, { broken, tried, second }) {
        const own = alarms(broken);
        one.node.style.display = second ? "none" : "";
        many.node.style.display = second ? "" : "none";
        if (second) many.dots.forEach((dot, n) => (dot.className.baseVal = `tested ${n < 10 ? "is-broken rings" : n === 47 ? "rings" : "calm"}`));
        else rung(one, { broken, ...own, on: tried });
        const [yes, no] = second ? [10, 1] : [own.real, own.wrong];
        real.node.style.display = wrong.node.style.display = tried ? "" : "none";
        bad.node.style.display = tried ? "none" : "";
        calm.node.style.display = tried && second ? "" : "none";
        calm.set(fill(names.silent, 99));
        real.set(fill(names.rings, yes));
        wrong.set(fill(names.wrong, no));
        bad.set(names.broken);
        put(note, 400, second ? 290 : 408, second ? fill(names.ten, 110) : names.thousand);
        put(share, 400, 620, tried ? `${yes} ÷ ${yes + no} = ${Math.round((100 * yes) / (yes + no))}%` : "");
      },
    };
  },
  "learn-7": (names) => {
    const own = stage(names, { full: 0.4, foot: 440, high: 330, poster: POSTER });
    const says = plate({ x: 400, y: 40, wide: 210 });
    return {
      node: [own.node, says.node],
      update(_, { count, news }, passed) {
        own.to(again(news ? count : 1), passed);
        own.hall.stand(POSTER);
        says.set(fill(names.again, count), true);
      },
    };
  },
  "learn-8": (names) => { // the three rows stand above each other as in the formula
    const at = places({ left: 110 });
    const hall = corridor({ at, doors: DOORS, floor: 640, high: 84, name: "" });
    const rows = [["old", 164, 0.4, "belief"], ["fit", 340, 1, "fit"], ["next", 520, 0.4, "belief"]].map(([name, foot, full, kind]) => ({ bars: beliefBars({ at, foot, high: 88, full, kind }), words: text(at.left, foot - 126, names[name], { class: "beside-word", "text-anchor": "start" }) }));
    const [by, all] = [text(58, 306, "×", { class: "sign-word" }), said("", "sum-word on-stage")];
    let shown = [];
    hall.stand(null);
    return {
      node: [rows.map((one) => [one.bars.node, one.words]), by, all, hall.node],
      update(_, { hit, slip }, passed) {
        const fit = fits("door", { door: hit / 100, wall: slip / 100 });
        put(all, 54, 486, `÷ ${Math.round(10 * fit.reduce((sum, one) => sum + one))}`);
        const goal = shared(times(EVEN, fit));
        shown = shown.length ? glide(shown, goal, passed) : goal;
        rows[0].bars.set(EVEN);
        rows[1].bars.set(fit, (share) => (share === 1 ? "1" : share.toFixed(1)));
        rows[2].bars.set(shown, (_, n) => percent(goal[n]));
      },
    };
  },
  "learn-9": (names) => { // one column for each reading
    const at = places({ left: 50, right: 750, count: 6 });
    const bars = beliefBars({ at, foot: 560, high: 400 });
    const plates = [names.first, ...MISSED.map((says) => `“${names[says]}”`)].map((words, n) => ({ own: plate({ x: at.x(n + 1), y: 604, wide: 108 }), words }));
    const tops = line("goal-line", "M50 160H750");
    const exact = (share) => (share > 0 && share < 0.1 ? `${(share * 100).toFixed(1)}%` : percent(share));
    return {
      long: FOREVER,
      node: [tops, text(56, 146, "100%", { class: "chart-word", "text-anchor": "start" }), bars.node, plates.map((one) => one.own.node), text(400, 60, names.atDoor, { class: "sum-word on-stage" })],
      update(time, { miss }) {
        const all = comesBack(miss);
        const upTo = Math.floor(time / 0.32);
        bars.set(all.map((share, n) => (n <= upTo ? share : 0)), (_, n) => (n <= upTo ? exact(all[n]) : ""));
        plates.forEach(({ own, words }, n) => own.set(n <= upTo ? words : "", n > 0 && n === Math.min(5, upTo)));
      },
    };
  },
  "practice-0": (names) => {
    const at = places({ left: 150, right: 650, count: HALL.places });
    const room = { full: 0.3, foot: 440, high: 320 };
    const own = stage(names, { ...room, at, doors: HALL.doors });
    const all = striking(own, room, HALL.robots);
    const [says, note] = [plate({ x: 400, y: 30, wide: 180 }), said("", "sum-word on-stage")];
    return {
      long: FOREVER,
      node: [own.node, all.node, says.node, note],
      update(time, { told }, passed) {
        const stay = fits("door", HALL, HALL.doors, HALL.places).map((one) => Math.round(one * HALL.robots));
        const done = told ? Math.floor(time / STRIKE) : 0;
        all.set(stay, done, passed);
        says.set(`“${names.door}”`);
        put(note, 400, 96, done >= HALL.places ? fill(names.stay, stay.reduce((sum, one) => sum + one)) : "");
      },
    };
  },
  "practice-1": (names) => {
    const one = field({ x: 27, y: 72, columns: 50, count: 1000, pitch: 15.2, r: 5.4 });
    const [real, wrong, bad] = [key("rings is-broken", 492), key("rings", 540), key("is-broken", 588)];
    return {
      node: [one.node, real.node, wrong.node, bad.node, text(400, 408, names.thousand, { class: "note-word" })],
      update(_, { told }) {
        const own = alarms(FLEET.broken, FLEET);
        rung(one, { broken: FLEET.broken, ...own, on: told });
        real.node.style.display = wrong.node.style.display = told ? "" : "none";
        real.set(fill(names.rings, own.real));
        wrong.set(fill(names.wrong, own.wrong));
        bad.set(told ? fill(names.missed, FLEET.broken - own.real) : `${names.broken}: ${FLEET.broken}`);
      },
    };
  },
  "practice-2": (names) => { // three ways to the battery, two of them through the same plug
    const box = (x, y, wide, words, kind = "plain-box") => svg("g", { transform: `translate(${x} ${y})` }, svg("rect", { class: kind, x: -wide / 2, y: -38, width: wide, height: 76, rx: 10 }), text(0, 9, words, { class: kind === "plain-box" ? "box-word" : "beside-word" }));
    const ways = ["M190 178H610", "M540 520Q250 500 176 200", "M640 178V340"].map((d) => line("way", d));
    return {
      node: [ways, svg("circle", { class: "plug-body", cx: 400, cy: 178, r: 30 }), text(400, 116, names.plug, { class: "beside-word" }), box(150, 178, 180, names.battery), box(640, 178, 170, names.checker), box(560, 520, 280, names.other), box(640, 350, 130, names.log, "slip-box")],
      update: (_, { picked }) => ways.forEach((way, n) => way.classList.toggle("on", picked === n || (picked === 2 && !n))),
    };
  },
  "practice-3": (names) => {
    const own = stage(names, { foot: 440, high: 330 });
    const chain = story(names, STEPS, 36);
    const [stuck, open] = BLOCKED.map((belief) => drive(belief).at(-1));
    return {
      node: [own.node, chain.node],
      update(_, { picked }, passed) {
        own.to(picked === 2 ? open : stuck, passed);
        own.hall.stand(8);
        chain.set(STEPS.length);
      },
    };
  },
};
