// The Clockmaker's Attic — all sound is synthesized with the Web Audio API.
// No audio files ship with the game, so nothing loads over the network and
// the whole soundtrack fits in this one small module.

let context = null;
let muted = false;

function audioContext() {
  if (!context) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      context = new AC();
    } catch {
      context = null;
    }
  }
  if (context && context.state === 'suspended') context.resume().catch(() => {});
  return context;
}

// Call once from the first user gesture so later sounds are allowed.
export function unlockAudio() {
  audioContext();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone({ frequency = 440, at = 0, length = 0.15, type = 'sine', volume = 0.12, slideTo = null }) {
  const ctx = audioContext();
  if (!ctx || muted) return;
  const start = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, start + length);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + length + 0.05);
}

function noise({ at = 0, length = 0.08, volume = 0.06, low = 1200 }) {
  const ctx = audioContext();
  if (!ctx || muted) return;
  const start = ctx.currentTime + at;
  const size = Math.floor(ctx.sampleRate * length);
  const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < size; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / size);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = low;
  const gain = ctx.createGain();
  gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start(start);
}

export const sounds = {
  // A soft wooden click for any hotspot press.
  click() {
    tone({ frequency: 620, length: 0.07, type: 'triangle', volume: 0.1 });
    noise({ length: 0.05, volume: 0.05 });
  },
  // A metallic clink when an object joins the inventory.
  take() {
    tone({ frequency: 1180, length: 0.12, type: 'triangle', volume: 0.12 });
    tone({ frequency: 1760, at: 0.07, length: 0.16, type: 'sine', volume: 0.09 });
  },
  // The ratchet of the clock being wound: six quick ticks, then a chime.
  wind() {
    for (let i = 0; i < 6; i++) {
      tone({ frequency: 300 + i * 40, at: i * 0.09, length: 0.05, type: 'square', volume: 0.05 });
    }
    tone({ frequency: 523, at: 0.6, length: 0.5, type: 'sine', volume: 0.12 });
    tone({ frequency: 784, at: 0.75, length: 0.6, type: 'sine', volume: 0.1 });
  },
  // The cuckoo clock's two-note call.
  cuckoo() {
    tone({ frequency: 660, length: 0.16, type: 'sine', volume: 0.14 });
    tone({ frequency: 520, at: 0.2, length: 0.22, type: 'sine', volume: 0.14 });
  },
  // The brass songbird's little song: a rising arpeggio that repeats.
  birdsong() {
    const notes = [880, 1108, 1318, 1108, 880, 1318, 1760, 1318];
    notes.forEach((frequency, i) => {
      tone({ frequency, at: i * 0.13, length: 0.14, type: 'sine', volume: 0.11, slideTo: frequency * 1.06 });
    });
  },
  // Miso the cat's purr: a low wobbling hum.
  purr() {
    const ctx = audioContext();
    if (!ctx || muted) return;
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = 55;
    lfo.type = 'sine';
    lfo.frequency.value = 22;
    lfoGain.gain.value = 18;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.1);
    lfo.connect(lfoGain).connect(osc.frequency);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    lfo.start();
    osc.stop(ctx.currentTime + 1.2);
    lfo.stop(ctx.currentTime + 1.2);
  },
  // The warm chord when the bird sings and the attic wakes.
  success() {
    [523, 659, 784, 1046].forEach((frequency, i) => {
      tone({ frequency, at: i * 0.08, length: 0.9, type: 'triangle', volume: 0.09 });
    });
  },
  // A gentle low note for a "not yet" answer.
  nope() {
    tone({ frequency: 220, length: 0.18, type: 'sine', volume: 0.08, slideTo: 180 });
  },
};
