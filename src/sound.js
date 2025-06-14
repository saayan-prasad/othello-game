// A short tick, made with the Web Audio API so no sound file is needed.
// Browsers only allow sound after the page has been clicked, which is always
// true by the time a clock is running.

let context;

export function playTick() {
  const AudioContext = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  if (!AudioContext) return;
  try {
    context ??= new AudioContext();
    if (context.state === 'suspended') context.resume();
    const start = context.currentTime;
    const tone = context.createOscillator();
    const volume = context.createGain();
    tone.frequency.value = 1100;
    volume.gain.setValueAtTime(0.25, start);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.08);
    tone.connect(volume).connect(context.destination);
    tone.start(start);
    tone.stop(start + 0.09);
  } catch {
    // No sound is better than a broken game.
  }
}
