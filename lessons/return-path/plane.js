// Where the current comes back in a sheet of copper below a trace, for any frequency. No drawing here.
//
// The sheet is a grid of flat ribbons, one along each edge of its cells. Each ribbon has its R, and through its field an L with every other ribbon and with the trace above.
// What is looked for is a current round each cell, so that round every cell the volts add up to 0 (KVL). Then the return finds its way by itself. At each junction as much flows
// in as out (KCL), because every current goes in a circle. This way of computing has a name, PEEC.
//
// Left out: the field of the vias at the two ends, capacitance, waves, and that a quick current keeps to the skin of the copper. Up to some MHz none of these counts for much here.

const FIELD = 1e-7; // µ0 ÷ 4π, in H per m

/** Two ribbons lie so many cells apart along and across, `up` above each other. The mean of 1 ÷ distance over both, which their L comes from. */
function nearness(along, across, up = 0, wide = 1) {
  const parts = Math.hypot(along, across) > 6 ? 2 : 24;
  const shares = (one, other) => { // how often two points of two lines, one above the other, are so far apart
    const half = (one + other) / 2;
    const all = Array.from({ length: 2 * parts }, (_, n) => -half + ((n + 0.5) * half) / parts).map((off) => [off, Math.min(Math.min(one, other), half - Math.abs(off))]);
    const sum = all.reduce((total, [, share]) => total + share, 0);
    return all.map(([off, share]) => [off, share / sum]);
  };
  const sides = shares(1, wide);
  return shares(1, 1).reduce((sum, [x, p]) => sum + sides.reduce((inner, [y, q]) => inner + (p * q) / Math.hypot(along + x, across + y, up), 0), 0);
}
const ITSELF = 2.9732; // the same for a square with itself: (4 ÷ 3)(1 − √2) + 4 ln(1 + √2)

/** The same for two pieces of a thin trace: each as a round wire that has the same field, 0.2235 times as thick as the trace is wide. */
function inTrace(along, across, wide) {
  if (!along && !across) return 2 * (Math.log(2 / wide) + 0.5 + wide / 3);
  const parts = Math.hypot(along, across) < 3 ? 40 : 2;
  return Array.from({ length: 2 * parts }, (_, n) => -1 + (n + 0.5) / parts).reduce((sum, off) => sum + (1 - Math.abs(off)) / parts / Math.hypot(along + off, across, 0.2235 * wide), 0);
}

/** Currents or volts on all edges: `x` for those from node (x, y) to (x + 1, y), `y` for those from (x, y) to (x, y + 1). */
const times = (a, b) => a.x.reduce((sum, v, n) => sum + v * b.x[n], 0) + a.y.reduce((sum, v, n) => sum + v * b.y[n], 0);
const plus = (a, b) => ({ x: a.x.map((v, n) => v + b.x[n]), y: a.y.map((v, n) => v + b.y[n]) });

export class Plane {
  /**
   * `nx` × `ny` cells, each `cell` m wide, of copper with `ohms` for each square. `up` and `wide` are the height of the trace above it and its width in m.
   * `cut(x, y)` says whether there is no copper in this cell.
   */
  constructor({ nx, ny, cell, ohms, up, wide, cut = () => false }) {
    Object.assign(this, { nx, ny, cell, ohms, wide: wide / cell, count: nx * ny });
    this.row = nx + 3;
    const near = (make) => Float64Array.from({ length: this.row * (ny + 3) }, (_, n) => FIELD * cell * make(n % this.row, Math.floor(n / this.row)));
    this.own = near((x, y) => (x || y ? nearness(x, y) : ITSELF));
    this.lying = near((x, y) => nearness(x, y, up / cell, this.wide)); // trace and ribbon, both along x
    this.standing = near((x, y) => nearness(y, x, up / cell, this.wide));
    const copper = (x, y) => (x < 0 || y < 0 || x >= nx || y >= ny || cut(x, y) ? 0 : 1);
    this.widths = this.edges((x, y) => (copper(x, y) + copper(x, y - 1)) / 2, (x, y) => (copper(x, y) + copper(x - 1, y)) / 2);
    // Cells between which there is no copper share one current. Number 0 is all that lies outside.
    const leads = Int32Array.from({ length: this.count + 1 }, (_, n) => n);
    const root = (n) => (leads[n] === n ? n : root(leads[n]));
    const join = (a, b) => (leads[Math.max(root(a), root(b))] = Math.min(root(a), root(b)));
    this.each((x, y, n) => this.widths.x[n] || join(this.at(x, y), this.at(x, y - 1)), (x, y, n) => this.widths.y[n] || join(this.at(x, y), this.at(x - 1, y)));
    this.root = leads.map((_, n) => root(n));
    this.live = [...this.root.keys()].filter((n) => this.root[n]);
    const around = (x, y) => this.own[Math.abs(y) * this.row + Math.abs(x)];
    this.round = Float64Array.from({ length: this.count }, (_, n) => { // L of two currents that go round two cells
      const [x, y] = [n % nx, Math.floor(n / nx)];
      return 4 * around(x, y) - around(x + 1, y) - around(x - 1, y) - around(x, y + 1) - around(x, y - 1);
    });
  }

  at = (x, y) => (x < 0 || y < 0 || x >= this.nx || y >= this.ny ? 0 : y * this.nx + x + 1);
  each(alongX, alongY) {
    const { nx, ny } = this;
    for (let y = 0, n = 0; y <= ny; y++) for (let x = 0; x < nx; x++, n++) alongX(x, y, n);
    for (let y = 0, n = 0; y < ny; y++) for (let x = 0; x <= nx; x++, n++) alongY(x, y, n);
  }
  edges(alongX = () => 0, alongY = () => 0) {
    const { nx, ny } = this;
    const all = { x: new Float64Array(nx * (ny + 1)), y: new Float64Array((nx + 1) * ny) };
    this.each((x, y, n) => (all.x[n] = alongX(x, y)), (x, y, n) => (all.y[n] = alongY(x, y)));
    return all;
  }

  /** 1 A along these nodes, one step after the other. */
  walk(nodes) {
    const all = this.edges();
    nodes.slice(1).forEach(([u, v], n) => {
      let [x, y] = nodes[n];
      while (x !== u || y !== v) {
        const [dx, dy] = x !== u ? [Math.sign(u - x), 0] : [0, Math.sign(v - y)];
        if (dx) all.x[y * this.nx + Math.min(x, x + dx)] += dx;
        else all.y[Math.min(y, y + dy) * (this.nx + 1) + x] += dy;
        [x, y] = [x + dx, y + dy];
      }
    });
    return all;
  }
  /** Any way through copper from one node to another. */
  way(from, to) {
    const { nx, ny, widths } = this;
    const name = ([x, y]) => y * (nx + 1) + x;
    const came = new Map([[name(from), null]]);
    const open = [from];
    for (const [x, y] of open) for (const [wide, next] of [[x < nx && widths.x[y * nx + x], [x + 1, y]], [x > 0 && widths.x[y * nx + x - 1], [x - 1, y]], [y < ny && widths.y[y * (nx + 1) + x], [x, y + 1]], [y > 0 && widths.y[(y - 1) * (nx + 1) + x], [x, y - 1]]]) {
      if (!wide || came.has(name(next))) continue;
      came.set(name(next), [x, y]);
      open.push(next);
    }
    const nodes = [to];
    while (came.get(name(nodes[0]))) nodes.unshift(came.get(name(nodes[0])));
    return this.walk(nodes);
  }

  /** V ÷ (change of the current) that these currents make along each edge: of ribbons in the sheet, or of the trace above. */
  field(flow, [alongX, alongY] = [this.own, this.own]) {
    const { nx, row } = this;
    const list = (all, across) => [...all.keys()].filter((n) => all[n]).map((n) => [n % across, Math.floor(n / across), all[n]]);
    const [lying, standing] = [list(flow.x, nx), list(flow.y, nx + 1)];
    const sum = (all, near) => (x, y) => all.reduce((total, [u, v, amps]) => total + amps * near[Math.abs(y - v) * row + Math.abs(x - u)], 0);
    return this.edges(sum(lying, alongX), sum(standing, alongY));
  }
  /** Volts that fall along each edge by its R. */
  drop(flow) {
    const { ohms, widths } = this;
    const along = (all, wide) => all.map((amps, n) => (wide[n] ? (amps * ohms) / wide[n] : 0));
    return { x: along(flow.x, widths.x), y: along(flow.y, widths.y) };
  }
  /** The volts once round each cell. */
  loops(volts) {
    const { nx, ny, root } = this;
    const all = new Float64Array(this.count + 1);
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) all[root[this.at(x, y)]] += volts.x[y * nx + x] - volts.x[(y + 1) * nx + x] + volts.y[y * (nx + 1) + x + 1] - volts.y[y * (nx + 1) + x];
    all[0] = 0;
    return all;
  }
  /** What flows on each edge when so much goes round each cell. */
  flows(turns) {
    const own = (x, y) => turns[this.root[this.at(x, y)]];
    return this.edges((x, y) => own(x, y) - own(x, y - 1), (x, y) => own(x - 1, y) - own(x, y));
  }
  /** The volts round each cell by the field of all the others, for 1 A more in a second. */
  pushed(turns) {
    const { nx, ny, root, round, live } = this;
    const [all, spread] = [new Float64Array(this.count + 1), Float64Array.from({ length: this.count }, (_, n) => turns[root[n + 1]])];
    for (const n of live) {
      const [x, y] = [(n - 1) % nx, Math.floor((n - 1) / nx)];
      let sum = 0;
      for (let v = 0, m = 0; v < ny; v++) {
        const line = Math.abs(v - y) * nx;
        for (let u = 0; u < nx; u++, m++) sum += spread[m] * round[line + Math.abs(u - x)];
      }
      all[root[n]] += sum;
    }
    return all;
  }

  /**
   * 1 A goes along the trace through these nodes and comes back in the sheet, `hertz` times a second there and back. Gives the current on each edge that keeps time with the
   * trace, `now`, and the part that comes a quarter of a turn later, `late`; and `henry` and `ohm` of the whole loop, those of the trace's own copper left out.
   */
  back(nodes, hertz) {
    const speed = 2 * Math.PI * hertz;
    const trace = this.walk(nodes);
    const guess = this.way(nodes.at(-1), nodes[0]); // any way back, which currents round the cells then put right
    const above = this.field(trace, [this.lying, this.standing]);
    const turns = this.solve(this.loops(this.drop(guess)), this.loops(plus(above, this.field(guess))).map((v) => v * speed), speed);
    const [now, late] = [plus(guess, this.flows(turns[0])), this.flows(turns[1])];
    const [fieldNow, fieldLate] = [this.field(now), this.field(late)];
    const own = this.ofTrace(nodes) + 2 * times(above, now) + times(now, fieldNow) - times(late, fieldLate);
    return {
      now, late, above, field: fieldNow, trace,
      henry: own + (speed && (2 * times(now, this.drop(late))) / speed),
      ohm: times(now, this.drop(now)) - times(late, this.drop(late)) - 2 * speed * (times(now, fieldLate) + times(above, late)),
    };
  }
  /** The L of the trace alone. */
  ofTrace(nodes) {
    const { x, y } = this.walk(nodes);
    const list = (all, across) => [...all.keys()].filter((n) => all[n]).map((n) => [n % across, Math.floor(n / across), all[n]]);
    const [lying, standing] = [list(x, this.nx), list(y, this.nx + 1)];
    const sum = (all, near) => all.reduce((total, [a, b, one]) => total + all.reduce((inner, [c, d, other]) => inner + one * other * near(Math.abs(a - c), Math.abs(b - d)), 0), 0);
    return FIELD * this.cell * (sum(lying, (u, v) => inTrace(u, v, this.wide)) + sum(standing, (u, v) => inTrace(v, u, this.wide)));
  }
  /** H between that loop and a second trace of the same height with its own way back: what the second one gets of the first one's change. */
  shared({ trace, now, above, field }, nodes) {
    const other = this.walk(nodes);
    const home = this.way(nodes[0], nodes.at(-1));
    return times(other, this.field(trace)) + times(this.field(other, [this.lying, this.standing]), now) - times(home, above) - times(home, field);
  }
  /** V between two nodes of the sheet, by R alone. */
  between({ now }, from, to) {
    return times(this.way(from, to), this.drop(now));
  }

  /** The currents round the cells against these volts, by conjugate gradients on complex numbers: [real parts, imaginary parts]. */
  solve(real, imaginary, speed) {
    const { root, ohms, round, count } = this;
    const [r, w] = [4 * ohms, speed * round[0]];
    const size = r * r + w * w;
    const pair = () => [new Float64Array(count + 1), new Float64Array(count + 1)];
    const dot = ([a, b], [c, d]) => {
      let [x, y] = [0, 0];
      for (let n = 1; n <= count; n++) {
        x += a[n] * c[n] - b[n] * d[n];
        y += a[n] * d[n] + b[n] * c[n];
      }
      return [x, y];
    };
    const over = ([a, b], [c, d]) => [(a * c + b * d) / (c * c + d * d), (b * c - a * d) / (c * c + d * d)];
    const add = ([a, b], [p, q], [c, d]) => { // the first one grows by p + iq times the second
      for (let n = 1; n <= count; n++) {
        a[n] += p * c[n] - q * d[n];
        b[n] += p * d[n] + q * c[n];
      }
    };
    const act = ([a, b]) => {
      const [fallsA, fallsB] = [a, b].map((one) => this.loops(this.drop(this.flows(one))));
      if (!speed) return [fallsA, fallsB];
      const [pushA, pushB] = [this.pushed(a), this.pushed(b)];
      return [fallsA.map((v, n) => v - speed * pushB[n]), fallsB.map((v, n) => v + speed * pushA[n])];
    };
    const eased = ([a, b]) => [a.map((v, n) => (root[n] === n ? (v * r + b[n] * w) / size : 0)), b.map((v, n) => (root[n] === n ? (v * r - a[n] * w) / size : 0))];
    const found = pair();
    const left = [real.map((v) => -v), imaginary.map((v) => -v)];
    const goal = 1e-5 * Math.hypot(...left[0], ...left[1]);
    let near = eased(left);
    let step = near.map((one) => one.slice());
    let gain = dot(left, near);
    for (let n = 0; n < 1000 && Math.hypot(...left[0], ...left[1]) > goal; n++) {
      const pull = act(step);
      const far = over(gain, dot(step, pull));
      add(found, far, step);
      add(left, [-far[0], -far[1]], pull);
      near = eased(left);
      const next = dot(left, near);
      const keep = over(next, gain);
      const turned = near.map((one) => one.slice());
      add(turned, keep, step);
      [step, gain] = [turned, next];
    }
    return found;
  }
}
