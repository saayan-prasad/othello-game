// Short sounds made with the Web Audio API, so no sound files are needed.
// Browsers only allow sound after the page has been clicked, which is always
// true by the time a move is played or a clock is running.

let context;

// Runs `play` with the shared audio context, or does nothing where sound isn't available.
function withAudio(play) {
  const AudioContext = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  if (!AudioContext) return;
  try {
    context ??= new AudioContext();
    if (context.state === 'suspended') context.resume();
    play(context, context.currentTime);
  } catch {
    // No sound is better than a broken game.
  }
}

// The low-time warning: a short, high beep.
export function playTick() {
  withAudio((audio, start) => {
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.frequency.value = 1100;
    volume.gain.setValueAtTime(0.25, start);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.08);
    tone.connect(volume).connect(audio.destination);
    tone.start(start);
    tone.stop(start + 0.09);
  });
}

// A disc being put down: a low knock with a short click of noise on top,
// a bit like a plastic disc landing on a board.
export function playMove() {
  withAudio((audio, start) => {
    const knock = audio.createOscillator();
    const knockVolume = audio.createGain();
    knock.frequency.setValueAtTime(220, start);
    knock.frequency.exponentialRampToValueAtTime(90, start + 0.08);
    knockVolume.gain.setValueAtTime(0.5, start);
    knockVolume.gain.exponentialRampToValueAtTime(0.0001, start + 0.1);
    knock.connect(knockVolume).connect(audio.destination);
    knock.start(start);
    knock.stop(start + 0.11);

    const length = Math.floor(audio.sampleRate * 0.03);
    const noise = audio.createBuffer(1, length, audio.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < length; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
    const click = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    const clickVolume = audio.createGain();
    click.buffer = noise;
    filter.type = 'bandpass';
    filter.frequency.value = 2000;
    clickVolume.gain.value = 0.35;
    click.connect(filter).connect(clickVolume).connect(audio.destination);
    click.start(start);
  });
}
