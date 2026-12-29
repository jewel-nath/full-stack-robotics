// A soft tone for two seconds. It sounds only after a press, stops by itself, and stops at once when the screen is left. What it says is always written too.

const [LONG, LOUD, SOFTLY] = [2, 0.05, 0.08]; // s, how loud, and s to begin and to end

export class Tone {
  sound = null;
  tone = null;

  play(hertz) {
    this.stop();
    if (!navigator.userActivation?.isActive) return;
    this.sound ??= new AudioContext();
    const { sound } = this;
    const [tone, loud, now] = [sound.createOscillator(), sound.createGain(), sound.currentTime];
    tone.frequency.value = hertz;
    loud.gain.setValueAtTime(0, now);
    loud.gain.linearRampToValueAtTime(LOUD, now + SOFTLY);
    loud.gain.setValueAtTime(LOUD, now + LONG - SOFTLY);
    loud.gain.linearRampToValueAtTime(0, now + LONG);
    tone.connect(loud).connect(sound.destination);
    tone.start(now);
    tone.stop(now + LONG);
    this.tone = tone;
  }

  stop() {
    this.tone?.stop();
    this.tone = null;
  }
}
