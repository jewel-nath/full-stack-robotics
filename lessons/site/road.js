// The road of the first page: sixteen steps on a wire, seen from above, and a robot that drives along it as the page is scrolled.

import { PARTS, STEPS } from "../list.js";
import { svg } from "../drawing/draw.js";
import { fromAbove } from "../drawing/robot.js";
import { tongue } from "../player/language.js";
import { colour, fill, of, stop, to, words } from "./frame.js";

const [EDGE, HIGH, TOP] = [140, 268, 74]; // px: from the side to the first step of a row, from row to row, and above the first one
const ROW = 4; // steps, where the window is wide. On a narrow one they stand below each other
const [OUT, BEND] = [70, 52]; // px: how far the wire goes on beside the last step of a row, and the radius of its two bends

/** The wire from one step to the next. */
function piece([x0, y0], [x, y], wide, rows) {
  if (!rows || y === y0) return `M${x0} ${y0}L${x} ${y}`;
  const [way, sweep] = x > wide / 2 ? [1, 1] : [-1, 0];
  return `M${x0} ${y0}H${x0 + way * OUT}a${BEND} ${BEND} 0 0 ${sweep} ${way * BEND} ${BEND}V${y - BEND}a${BEND} ${BEND} 0 0 ${sweep} ${-way * BEND} ${BEND}H${x}`;
}

export function road() {
  const own = words.home;
  const part = (n) => PARTS.find(({ steps }) => steps[0] === n);
  const node = Object.assign(document.createElement("div"), { className: "track" });
  node.innerHTML = `<div class="track-line" aria-hidden="true"></div><ol>${STEPS.map((step) => {
    const open = of(step).filter((one) => one.folder).length;
    return `<li data-n="${step.n}">${part(step.n) ? `<h3>${part(step.n)[tongue]}</h3>` : ""}<a href="${to.syllabus(step.n)}">${stop(step.n)}<b>${step[tongue].name}</b><span class="makes"><em>${own.build}</em> ${step[tongue].build}</span><span class="${open ? "open-now" : "coming"}">${open ? fill(own.ready, { n: open }) : own.coming}</span></a></li>`;
  }).join("")}</ol>`;
  const items = [...node.querySelectorAll("li")];
  let [pieces, long, car, at, drawn] = [[], 0, null, 0, -1]; // `at` is how much of the way the robot has gone, from 0 to 1

  function lay() {
    const wide = node.clientWidth;
    if (!wide) return;
    const rows = matchMedia("(min-width: 900px)").matches;
    const gap = (wide - 2 * EDGE) / (ROW - 1);
    items.forEach((one, n) => {
      const [row, column] = [Math.floor(n / ROW), n % ROW];
      Object.assign(one.style, rows ? { left: `${EDGE + gap * (row % 2 ? ROW - 1 - column : column)}px`, top: `${TOP + row * HIGH}px`, width: `${Math.min(236, gap - 18)}px` } : { left: "", top: "", width: "" });
    });
    node.style.height = rows ? `${TOP + (STEPS.length / ROW - 1) * HIGH + 190}px` : "";
    const { left, top } = node.getBoundingClientRect();
    const spots = items.map((one) => {
      const box = one.querySelector(".stop").getBoundingClientRect();
      return [box.left - left + box.width / 2, box.top - top + box.height / 2];
    });
    const ways = spots.slice(1).map((spot, n) => piece(spots[n], spot, wide, rows));
    long = 0;
    pieces = ways.map((d, n) => {
      const lit = svg("path", { class: "road-lit", d, style: `stroke: ${colour(n + 1.5)}` });
      const one = { lit, long: lit.getTotalLength(), from: long };
      lit.style.strokeDasharray = `${one.long + 1} ${one.long + 60}`;
      long += one.long;
      return one;
    });
    car = svg("g", { class: "road-car" }, svg("g", { transform: "translate(0 -33) scale(0.94)" }, fromAbove()));
    node.querySelector(".track-line").replaceChildren(svg("svg", { width: wide, height: node.clientHeight }, ways.map((d) => svg("path", { class: "road-under", d })), pieces.map(({ lit }) => lit), car));
    drawn = -1;
  }

  function ride() {
    requestAnimationFrame(ride);
    const box = node.getBoundingClientRect();
    if (!pieces.length || box.bottom < -200 || box.top > innerHeight + 200) return;
    const goal = Math.max(0, Math.min(1, (innerHeight * 0.6 - box.top) / (box.height * 0.94)));
    at = Math.abs(goal - at) < 0.0005 ? goal : at + (goal - at) * 0.12;
    if (at === drawn) return;
    drawn = at;
    const gone = at * long;
    for (const { lit, long: own, from } of pieces) lit.style.strokeDashoffset = gone >= from + own ? 0 : own + 1 - Math.max(0, gone - from);
    const here = pieces.findLast((one) => gone >= one.from);
    const spot = (more) => here.lit.getPointAtLength(Math.max(0, Math.min(here.long, gone - here.from + more)));
    const [before, now, after] = [spot(-2), spot(0), spot(2)];
    car.setAttribute("transform", `translate(${now.x} ${now.y}) rotate(${(Math.atan2(after.y - before.y, after.x - before.x) * 180) / Math.PI + 90})`);
    items.forEach((one, n) => one.classList.toggle("reached", gone >= (n ? pieces[n - 1].from + pieces[n - 1].long : 0) - 24));
  }

  new ResizeObserver(() => requestAnimationFrame(lay)).observe(node); // in the next frame, for it changes what is measured
  document.fonts.ready.then(lay);
  requestAnimationFrame(ride);
  return node;
}
