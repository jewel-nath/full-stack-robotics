// The microphone as a signal for the scope of Build. It is asked for only when the learner presses the word for it, and it is let go when they press
// stop or leave the screen. The sound is looked at in this page alone: no line here records it, keeps it or sends it anywhere.

const LONG = 32768; // samples that the browser holds ready: 0.7 s, and each new one takes the place of the oldest

/** Samples that end at the time `now` as a signal: how loud it is at a time, 0 before the first and after the last. */
export function heard(samples, rate, now) {
  return (time) => {
    const at = samples.length - 1 + (time - now) * rate;
    if (at < 0 || at > samples.length - 1) return 0;
    const [low, part] = [Math.floor(at), at % 1];
    return samples[low] + (part && (samples[low + 1] - samples[low]) * part);
  };
}

export class Ear {
  state = "off"; // or "asking", "on", "refused", "missing"
  turn = 0; // which press the answer of the browser belongs to

  async open() {
    this.close();
    const turn = this.turn;
    if (!navigator.mediaDevices?.getUserMedia) return (this.state = "missing"); // a page without https has none
    this.state = "asking";
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      if (turn !== this.turn) return stream.getTracks().forEach((one) => one.stop()); // the learner has gone on in the meantime
      this.stream = stream;
      this.context = new AudioContext();
      this.context.resume();
      this.listener = Object.assign(this.context.createAnalyser(), { fftSize: LONG });
      this.context.createMediaStreamSource(stream).connect(this.listener); // and to no speaker
      this.samples = new Float32Array(LONG);
      this.state = "on";
    } catch (error) {
      if (turn === this.turn) this.state = error.name === "NotFoundError" ? "missing" : "refused";
    }
  }

  close() {
    this.turn += 1;
    this.stream?.getTracks().forEach((one) => one.stop());
    this.context?.close();
    this.stream = this.context = this.samples = null;
    this.state = "off";
  }

  /** The last moments as { signal, now, finest }, with the time of the sound itself. */
  listen() {
    this.listener.getFloatTimeDomainData(this.samples);
    const { sampleRate, currentTime } = this.context;
    return { signal: heard(this.samples, sampleRate, currentTime), now: currentTime, finest: 1 / sampleRate };
  }
}
