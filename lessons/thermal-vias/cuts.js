// The board cut open: two boards with one chip, the way through the board, where the solder goes, and one chip on three boards.

import { follow, put, svg } from "../drawing/draw.js";
import { BIG, cutChip, degrees, heat, lay, line, rect, said, see } from "./pieces.js";
import { about, blanket, BOARD, BY_VIAS, DRIVER, hot, OFF, PATCH, ROOM, SAME_CHIP, SPOTS, VIA, viaWay } from "./vias.js";

/** One chip on two boards, one of them with vias. When the learner has guessed, both get warm, and one switches off. */
export function two(names) {
  const TOP = 350;
  const boards = [{ x: 204, vias: [], way: BY_VIAS[0], waves: 1 }, { x: 596, vias: [-1, 0, 1], way: BY_VIAS[12], waves: 3 }].map((one) => {
    const own = cutChip({ x: one.x, top: TOP, mm: 42, half: 4.3, vias: one.vias });
    return { ...one, own, down: heat(one.x + 9, TOP + 6, { count: 3, gap: 42 }), up: heat(one.x, own.under - 60, { count: 5, gap: 34, turned: 0 }), says: said("", one.x, 150, "middle", BIG), off: said("", one.x, 104) };
  });
  return {
    node: [boards.map(({ own, down, up, says, off }) => [own.node, down.node, up.node, says, off]), boards.map(({ x }, n) => said(names.boards[n], x, 510)), said(names.ground, 204, 468, "middle", "note-word"), said(names.ground, 596, 468, "middle", "note-word"), said(names.slice, 400, 640, "middle", "note-word")],
    update(time, { tried }, passed) {
      for (const { own, down, up, says, off, way, waves } of boards) {
        const ends = hot(way);
        const warm = tried ? Math.min(OFF, ROOM + (ends - ROOM) * (1 - Math.exp(-time / 0.8))) : ROOM;
        const isOff = warm >= OFF;
        own.body.classList.toggle("too-warm", isOff);
        down.move(tried && !isOff ? waves : 0, passed);
        up.move(tried ? (warm - ROOM) / 26 : 0, passed);
        up.node.classList.toggle("hot", isOff);
        put(says, says.getAttribute("x"), 150, tried ? degrees(about(warm)) : "? °C");
        says.classList.toggle("too-much", isOff);
        put(off, off.getAttribute("x"), 104, isOff ? names.off : "");
      }
    },
    long: 1e6, // it plays once, and does not begin again
  };
}

/** 1.6 mm of board under a pad of 3 mm, to scale, and in it one via. What is counted is bright, and the heat that gets through is waves. */
export function blanketed(names) {
  const [MM, X, TOP] = [150, 400, 190];
  const [FOOT, half, c] = [TOP + BOARD.thick * MM, (PATCH / 2) * MM, 0.035 * MM];
  const [hole, wall] = [(VIA.hole / 2) * MM, VIA.wall * MM];
  const column = rect("cut-core counted", X - half, TOP, 2 * half, FOOT - TOP);
  const walls = [X - hole - wall, X + hole].map((x) => rect("cut-copper", x, TOP - 1, wall, FOOT - TOP + 2));
  const tube = svg("g", {}, rect("cut-hole", X - hole, TOP - c - 1, 2 * hole, FOOT - TOP + 2 * c + 2), walls);
  const [through, says] = [heat(X, FOOT + 14, { count: 5, gap: 60 }), said("", X, 640, "middle", BIG)];
  const inside = heat(X, TOP + 50, { count: 3, gap: 60 });
  return {
    node: [rect("cut-core", 20, TOP, 760, FOOT - TOP), column, rect("cut-copper", X - half, TOP - c, 2 * half, c), rect("cut-copper", 20, FOOT, 760, c), tube, through.node, inside.node,
      line("size-line", `M${X - half} ${TOP - 40}v20M${X - half} ${TOP - 30}H${X + half}M${X + half} ${TOP - 40}v20`), said(names.pad, X, TOP - 54), line("size-line", `M748 ${TOP}h22M759 ${TOP}V${FOOT}M748 ${FOOT}h22`), said("1.6 mm", 736, TOP + 130, "end"), said("FR-4", 96, TOP + 130), said(names.scale, 40, FOOT + 40, "start", "note-word"), says],
    update(_, { counts }, passed) {
      const one = counts === "one";
      see(tube, one ? 1 : 0);
      see(column, one ? 0.35 : 1);
      through.move(one ? 2.6 : 1, passed);
      inside.move(one ? 0 : 1, passed);
      put(says, X, 640, names.each.replace("{n}", about(one ? viaWay() : blanket, 10)));
    },
  };
}

/** The chip cut lengthwise with its solder: open holes drink it, holes beside it do not, filled ones neither, and without any solder there is air. */
export function joined(names) {
  const [MM, X, TOP] = [120, 400, 330];
  const [FOOT, c, s] = [TOP + BOARD.thick * MM, 16, 26];
  const [land, pad, hole, wall] = [(DRIVER.land[1] / 2) * MM, (DRIVER.pad[1] / 2) * MM, 0.15 * MM, 7];
  const lengthwise = [...new Set(SPOTS.map(([, y]) => y))].sort((a, b) => a - b); // −1.8, −0.6, 0.6, 1.8
  const [outer, inner] = [[lengthwise[0], lengthwise[3]], [lengthwise[1], lengthwise[2]]];
  const tube = (at) => svg("g", {}, rect("cut-hole", X + at * MM - hole, TOP - c - 1, 2 * hole, FOOT - TOP + 2 * c + 2), [-hole - wall, hole].map((from) => rect("cut-copper", X + at * MM + from, TOP - 1, wall, FOOT - TOP + 2)));
  const layer = rect("solder"); // between chip and board
  const drops = inner.map((at) => ({ at, body: rect("solder", 0, 0, 0, 0, 4) }));
  const groups = {
    inner: svg("g", {}, inner.map(tube)), outer: svg("g", {}, outer.map(tube)),
    lids: svg("g", {}, outer.map((at) => rect("cut-mask", X + at * MM - 34, TOP - c - 9, 68, 9))),
    fill: svg("g", {}, inner.map((at) => [rect("filled-hole", X + at * MM - hole, TOP - 1, 2 * hole, FOOT - TOP + 2), rect("cut-copper", X + at * MM - hole - 2, TOP - c, 2 * hole + 4, c), rect("cut-copper", X + at * MM - hole - 2, FOOT, 2 * hole + 4, c)])),
  };
  const [says, ways] = [said("", X, 666, "middle", BIG), [-1, 1].map((n) => heat(X + n * 130, FOOT + 24, { count: 3, gap: 40 }))];
  const body = rect("chip-case", X - 2.5 * MM, TOP - c - s - 128, 5 * MM, 128, 6);
  let run = 0; // 1 when the solder has run into the holes
  return {
    node: [rect("cut-core", 20, TOP, 760, FOOT - TOP), rect("cut-copper", X - land, TOP - c, 2 * land, c), rect("cut-copper", 20, FOOT, 760, c), groups.inner, groups.outer, groups.fill, groups.lids, drops.map(({ body: one }) => one), layer, body, rect("chip-pad", X - pad, TOP - c - s - 14, 2 * pad, 14), ways.map((one) => one.node), said(names.chip, X, TOP - c - s - 58, "middle", "on-part"), said(names.lengthwise, X, 92, "middle", "note-word"), says],
    update(_, { joint }, passed) {
      run = joint === "holes" ? Math.min(1, run + passed / 2.2) : 0;
      see(groups.inner, joint === "beside" ? 0 : 1);
      see(groups.outer, joint === "beside" ? 1 : 0);
      see(groups.lids, joint === "beside" ? 1 : 0);
      see(groups.fill, joint === "filled" ? 1 : 0);
      see(layer, joint === "loose" ? 0 : 1);
      const lost = 0.62 * run;
      lay(layer, X - pad * (1 - lost * 0.55), TOP - c - s, 2 * pad * (1 - lost * 0.55), s); // what is left keeps to the middle
      for (const { at, body: one } of drops) lay(one, X + at * MM - hole, TOP - c, 2 * hole, run * (FOOT - TOP + 2 * c + 14));
      for (const one of ways) one.move({ holes: 2.6 - 1.4 * run, beside: 2.4, filled: 2.8, loose: 0.6 }[joint], passed);
      put(says, X, 666, names.joints[joint]);
    },
  };
}

/** The number of the data sheet beside ours, and one other chip on three boards. */
export function boards(names) {
  const [LEFT, UNIT, HIGH] = [370, 5.2, 46];
  const bar = (y, value, kind = "way-bar") => ({ body: rect(kind, LEFT, y, value * UNIT, HIGH, 4), says: said(`${value}`, LEFT + value * UNIT + 14, y + 33, "start") });
  const promised = bar(110, DRIVER.promised);
  const [mine, says] = [rect("way-bar own", LEFT, 176, 0, HIGH, 4), said("", LEFT + 14, 209, "start")];
  const stack = (y, layers, full) => [rect("cut-core", 40, y, 74, 46), Array.from({ length: layers }, (_, n) => { // which of its layers is copper all over
    const outer = n === 0 || n === layers - 1;
    return rect("cut-copper", 40, y + (n * 41) / (layers - 1), full || !outer || layers === 2 ? 74 : 20, 5);
  })];
  const rows = [["two", 2, false], ["four", 4, false], ["full", 4, true]].map(([name, layers, full], n) => {
    const y = 410 + n * 84;
    const { body, says: value } = bar(y, SAME_CHIP[name]);
    return [stack(y, layers, full), said(names.stacks[n], 126, y + 31, "start", "note-word"), body, value];
  });
  const below = svg("g", {}, line("part-line", "M30 290H770"), said(names.another, 40, 360, "start"), rows); // it would tell the answer
  let long = 0;
  const above = svg("g", {}, said(names.sheet, 40, 70, "start"), said(names.ways, 730, 70, "end", "note-word"), said(names.its, LEFT - 16, 142, "end", "note-word"), promised.body, promised.says, said(names.own, LEFT - 16, 208, "end", "note-word"), mine, says);
  let down = 190; // units: until the learner has guessed, the two stand in the middle
  return {
    node: [above, below],
    update(_, { tried }, passed) {
      down = follow(down, tried ? 0 : 190, passed * 5);
      above.setAttribute("transform", `translate(0 ${down.toFixed(1)})`);
      const goal = about(BY_VIAS[12]);
      long = follow(long, tried ? goal : 0, passed * 4);
      see(below, tried ? 1 : 0);
      mine.setAttribute("width", long * UNIT);
      put(says, LEFT + long * UNIT + 14, 209, tried ? `${goal}` : "?", "start");
    },
  };
}
