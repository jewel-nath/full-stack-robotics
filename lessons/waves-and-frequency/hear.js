// A tone for the ear, soft and short. It sounds only after a press, and what it says is always written too.

let sound = null;

export function hear(hertz, seconds = 1.2) {
  if (!navigator.userActivation?.isActive) return;
  sound ??= new AudioContext();
  const [tone, loud, now] = [sound.createOscillator(), sound.createGain(), sound.currentTime];
  tone.frequency.value = hertz;
  loud.gain.setValueAtTime(0, now);
  loud.gain.linearRampToValueAtTime(0.08, now + 0.05);
  loud.gain.setValueAtTime(0.08, now + seconds - 0.2);
  loud.gain.linearRampToValueAtTime(0, now + seconds);
  tone.connect(loud).connect(sound.destination);
  tone.start(now);
  tone.stop(now + seconds);
}
