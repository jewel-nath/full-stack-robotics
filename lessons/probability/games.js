// The games of Build, without a picture: which beans were drawn in the one that runs, and how the ones before it ended.
// They live here and nowhere else: neither stored nor sent, so they are gone when the page is loaded again.

import { BAG, bagBelief, over } from "./belief.js";

export class Games {
  draws = []; // of the game that runs: true is a dark bean
  done = []; // { draws, right }

  get full() {
    return this.done.length >= BAG.games;
  }
  get dark() {
    return this.draws.filter(Boolean).length;
  }
  /** How sure one is of the bag with more dark beans. */
  get belief() {
    return bagBelief(this.dark, this.draws.length - this.dark);
  }
  /** Whether the learner may look inside now. */
  get over() {
    return over(this.draws);
  }
  get right() {
    return this.done.filter((one) => one.right).length;
  }
  draw(dark) {
    if (!this.over && !this.full) this.draws.push(dark);
  }
  undo() {
    this.draws.pop();
  }
  /** The learner has looked inside: was it the bag that the page named? */
  end(right) {
    if (!this.over) return;
    this.done.push({ draws: this.draws.length, right });
    this.draws = [];
  }
}
