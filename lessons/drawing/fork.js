// Beads that divide where the way divides, and come together again behind it: a current through things that stand side by side. None gets lost and
// none is added. With one branch it is a plain loop.

import { svg } from "./draw.js";

const GAP = 36; // units between two beads, as in Flow

/** A way of straight pieces, given by its corners, that one can walk along. */
export class Way {
  constructor(corners) {
    this.corners = corners;
    this.ends = corners.slice(1).reduce((all, [x, y], n) => [...all, all.at(-1) + Math.hypot(x - corners[n][0], y - corners[n][1])], [0]);
    this.long = this.ends.at(-1);
  }

  /** The place that is so many units from its beginning. */
  at(units) {
    let n = 1;
    while (n < this.ends.length - 1 && this.ends[n] < units) n++;
    const [[x1, y1], [x2, y2]] = [this.corners[n - 1], this.corners[n]];
    const part = (units - this.ends[n - 1]) / (this.ends[n] - this.ends[n - 1] || 1);
    return [x1 + (x2 - x1) * part, y1 + (y2 - y1) * part];
  }
}

/** Which branch one bead after the other takes, as evenly as it can be: [2, 1] gives 0, 1, 0, and then the same again. */
export function order(shares) {
  const all = shares.reduce((a, b) => a + b, 0);
  const sent = shares.map(() => 0);
  return Array.from({ length: all }, (_, n) => {
    const due = shares.map((share, b) => (share ? (share * (n + 1)) / all - sent[b] : -Infinity));
    const next = due.indexOf(Math.max(...due));
    sent[next] += 1;
    return next;
  });
}

/** Beads that stand still on a way, because it is cut. Between two of its corners, `hole`, there are none. */
function waiting(way, hole) {
  const many = Math.round(way.long / GAP);
  const [from, to] = hole ? hole.map((corner) => way.ends[corner]) : [Infinity, Infinity];
  return Array.from({ length: many }, (_, n) => ((n + 0.5) * way.long) / many).filter((units) => units < from || units > to).map((units) => way.at(units));
}

/** Where all beads are when `gone` of them have come to the fork: a list for the trunk, and one for each branch. In a branch without a share they wait. */
export function places(trunk, branches, shares, gone, holes = []) {
  const turns = order(shares);
  const round = turns.length;
  const many = Math.max(1, Math.round(trunk.long / GAP));
  const inTrunk = Array.from({ length: many }, (_, n) => trunk.at((((gone % 1) + n) * trunk.long) / many));
  const inBranches = branches.map((way, b) => {
    if (!shares[b]) return waiting(way, holes[b]);
    const stay = Math.max(1, Math.round(way.long / (GAP * shares[b]))) * round; // so many come to the fork while one is in here. Whole rounds, so that behind the branches they fit together again
    const found = [];
    for (let bead = Math.floor(gone); bead > gone - stay; bead--) if (turns[((bead % round) + round) % round] === b) found.push(way.at(((gone - bead) / stay) * way.long));
    return found;
  });
  return [inTrunk, ...inBranches];
}

export class Fork {
  node = svg("g", { class: "flow" });
  gone = 0;
  beads = [];

  /**
   * `trunk` leads from where the branches meet through the battery to where they part. Of so many beads each branch gets its `shares`, whole numbers. One
   * without a share is cut, and its beads stand still. `holes` says for such a branch between which two of its corners the thing is missing.
   */
  lay(trunk, branches, shares, holes = []) {
    Object.assign(this, { trunk: new Way(trunk), branches: branches.map((one) => new Way(one)), shares, holes });
  }

  /** Lets so many beads pass the battery. */
  move(count) {
    this.gone += count;
    const all = places(this.trunk, this.branches, this.shares, this.gone, this.holes).flat();
    while (this.beads.length < all.length) this.beads.push(this.node.appendChild(svg("circle", { r: 5 })));
    this.beads.forEach((bead, n) => {
      bead.style.display = n < all.length ? "" : "none";
      if (n < all.length) bead.setAttribute("transform", `translate(${all[n][0].toFixed(1)} ${all[n][1].toFixed(1)})`);
    });
  }
}
