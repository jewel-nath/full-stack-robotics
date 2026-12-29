// One knock a second, or a faster beat, for whoever has to measure a time by ear. It is one piece of sound that the browser repeats, so no knock comes late.
// It may begin only when something was pressed, and what it says has to be seen too.

/** Knocks that are counted 0, 1, 2 and so on up to `round`, and then from 0 again. The 0 sounds higher. `each` is how many seconds there are from one to the next. */
export class Beat {
  constructor(round, each = 1) {
    Object.assign(this, { round, each });
  }

  get on() {
    return Boolean(this.source);
  }

  /** Seconds since the first 0 by the clock of the sound itself. Null where nothing can be heard. */
  get time() {
    return this.source && this.context.state === "running" ? this.context.currentTime - this.begun : null;
  }

  start() {
    this.stop();
    this.context ??= new AudioContext();
    this.context.resume();
    const rate = this.context.sampleRate;
    const sound = this.context.createBuffer(1, Math.round(rate * this.round * this.each), rate);
    const data = sound.getChannelData(0);
    for (let knock = 0; knock < this.round; knock++) {
      const high = knock ? 900 : 1500; // Hz
      for (let n = 0; n < rate * 0.06; n++) data[Math.round(knock * this.each * rate) + n] = 0.7 * Math.sin((2 * Math.PI * high * n) / rate) * Math.exp(-n / (rate * 0.01));
    }
    this.source = Object.assign(this.context.createBufferSource(), { buffer: sound, loop: true });
    this.source.connect(this.context.destination);
    this.begun = this.context.currentTime;
    this.source.start(this.begun);
  }

  stop() {
    this.source?.stop();
    this.source = null;
  }
}
