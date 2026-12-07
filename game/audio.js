// Small synthesised harbour sounds, made with WebAudio. No audio files,
// nothing to download: a click, soft steps, a kettle, a kind chime.

let audioContext = null;
let masterGain = null;

export function wakeAudio() {
  if (audioContext) {
    if (audioContext.state === "suspended") audioContext.resume();
    return;
  }
  const ContextClass = window.AudioContext || window.webkitAudioContext;
  if (!ContextClass) return;
  audioContext = new ContextClass();
  masterGain = audioContext.createGain();
  masterGain.gain.value = 0.5;
  masterGain.connect(audioContext.destination);
}

export function setMuted(muted) {
  if (masterGain) masterGain.gain.value = muted ? 0 : 0.5;
}

function tone(frequency, seconds, type, volume, slideTo) {
  if (!audioContext || !masterGain) return;
  const start = audioContext.currentTime;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  oscillator.connect(gain).connect(masterGain);
  oscillator.start(start);
  oscillator.stop(start + seconds + 0.02);
}

export function playClick() { tone(660, 0.07, "triangle", 0.12, 440); }
export function playStep() { tone(140, 0.05, "sine", 0.05, 90); }
export function playPickup() { tone(523, 0.12, "triangle", 0.14); setTimeout(() => tone(784, 0.16, "triangle", 0.14), 80); }
export function playUnlock() { tone(320, 0.1, "square", 0.07); setTimeout(() => tone(520, 0.14, "square", 0.07), 110); }
export function playKettle() { tone(900, 0.5, "sine", 0.06, 1500); }
export function playGull() { tone(1150, 0.22, "sawtooth", 0.045, 760); }
export function playCat() { tone(520, 0.28, "sine", 0.1, 700); }
export function playRefusal() { tone(220, 0.18, "triangle", 0.11, 185); }
export function playSuccess() {
  [392, 523, 659, 784].forEach((note, i) => setTimeout(() => tone(note, 0.4, "triangle", 0.14), i * 130));
}
export function playCrank() {
  for (let i = 0; i < 5; i++) setTimeout(() => tone(180 + i * 40, 0.09, "square", 0.06), i * 160);
}
