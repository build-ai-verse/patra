/**
 * Generates all music + sound effects for the promo shorts as WAV files in public/audio/.
 *
 * Everything is synthesized from scratch in this file (no samples, no downloads), so the audio
 * is 100% ours: free to use on Instagram / YouTube with no Content ID claims and no attribution.
 * Treat the output as CC0.
 *
 *   node scripts/make-audio.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const SR = 44100;
const OUT = path.resolve(process.cwd(), "public", "audio");
mkdirSync(OUT, { recursive: true });

/* ---------------------------------------------------------------- */
/* Helpers                                                          */
/* ---------------------------------------------------------------- */
let seed = 12345;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const noise = () => rnd() * 2 - 1;
const buf = (sec) => new Float32Array(Math.ceil(sec * SR));
const midi = (n) => 440 * 2 ** ((n - 69) / 12);

function add(dst, src, at, gain = 1) {
  const o = Math.round(at * SR);
  for (let i = 0; i < src.length && o + i < dst.length; i++) if (o + i >= 0) dst[o + i] += src[i] * gain;
}

function writeWav(name, data, { peak = 0.89 } = {}) {
  let max = 0;
  for (const v of data) max = Math.max(max, Math.abs(v));
  const k = max > 0 ? peak / max : 1;
  const b = Buffer.alloc(44 + data.length * 2);
  b.write("RIFF", 0);
  b.writeUInt32LE(36 + data.length * 2, 4);
  b.write("WAVEfmt ", 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20); // PCM
  b.writeUInt16LE(1, 22); // mono
  b.writeUInt32LE(SR, 24);
  b.writeUInt32LE(SR * 2, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write("data", 36);
  b.writeUInt32LE(data.length * 2, 40);
  for (let i = 0; i < data.length; i++) {
    const v = Math.tanh(data[i] * k * 1.1) / Math.tanh(1.1); // gentle soft-clip
    b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(v * 32767))), 44 + i * 2);
  }
  writeFileSync(path.join(OUT, name), b);
  console.log(`  ${name}  ${(data.length / SR).toFixed(2)}s`);
}

/** One-pole low-pass, in place. cutoff can be a number or a function of t (seconds). */
function lowpass(data, cutoff) {
  let y = 0;
  for (let i = 0; i < data.length; i++) {
    const fc = typeof cutoff === "function" ? cutoff(i / SR) : cutoff;
    const a = 1 - Math.exp((-2 * Math.PI * fc) / SR);
    y += a * (data[i] - y);
    data[i] = y;
  }
  return data;
}
function highpass(data, cutoff) {
  const lp = lowpass(Float32Array.from(data), cutoff);
  for (let i = 0; i < data.length; i++) data[i] -= lp[i];
  return data;
}

/* ---------------------------------------------------------------- */
/* Instruments                                                      */
/* ---------------------------------------------------------------- */
/** Karplus-Strong plucked string (sitar/santoor-ish when bright). */
function pluck(freq, sec, { decay = 0.996, bright = 0.5 } = {}) {
  const out = buf(sec);
  const n = Math.max(2, Math.round(SR / freq));
  const ring = new Float32Array(n);
  for (let i = 0; i < n; i++) ring[i] = noise();
  let idx = 0;
  for (let i = 0; i < out.length; i++) {
    const a = ring[idx];
    const b = ring[(idx + 1) % n];
    ring[idx] = decay * (bright * a + (1 - bright) * b);
    out[i] = a;
    idx = (idx + 1) % n;
  }
  // de-click
  for (let i = 0; i < 200 && i < out.length; i++) out[i] *= i / 200;
  return out;
}

/** Tabla "dha / ghe": low drum with a pitch bend up (the classic bayan glide). */
function bayan(sec = 0.45) {
  const out = buf(sec);
  let ph = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const f = 70 + 45 * (1 - Math.exp(-t * 9)); // glide up
    ph += (2 * Math.PI * f) / SR;
    out[i] = Math.sin(ph) * Math.exp(-t * 7);
  }
  return out;
}
/** Tabla "na / tin": short ringing high drum. */
function dayan(freq = 520, sec = 0.25) {
  const out = buf(sec);
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const env = Math.exp(-t * 22);
    out[i] = env * (Math.sin(2 * Math.PI * freq * t) + 0.5 * Math.sin(2 * Math.PI * freq * 2.03 * t)) + noise() * Math.exp(-t * 300) * 0.6;
  }
  return out;
}
function shaker(sec = 0.07) {
  const out = buf(sec);
  for (let i = 0; i < out.length; i++) out[i] = noise() * Math.exp((-i / SR) * 60);
  return highpass(out, 5000);
}
function kick(sec = 0.35) {
  const out = buf(sec);
  let ph = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (45 + 110 * Math.exp(-t * 30))) / SR;
    out[i] = Math.sin(ph) * Math.exp(-t * 9);
  }
  return out;
}
function clap(sec = 0.2) {
  const out = buf(sec);
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const burst = t < 0.03 ? Math.exp(-((t * 1000) % 10) / 3) : 1;
    out[i] = noise() * Math.exp(-t * 25) * burst;
  }
  return lowpass(highpass(out, 900), 5000);
}
/** Warm drone pad (tanpura feeling) on a chord. */
function pad(notes, sec) {
  const out = buf(sec);
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.3) * Math.min(1, (sec - t) / 0.3);
    let v = 0;
    for (const n of notes) {
      const f = midi(n);
      v += Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(2 * Math.PI * f * 2.005 * t) + 0.15 * Math.sin(2 * Math.PI * f * 3.01 * t);
    }
    out[i] = (v / notes.length) * env;
  }
  return lowpass(out, 1800);
}

/* ---------------------------------------------------------------- */
/* Music: upbeat "desi pop" groove, 112 BPM, C major pentatonic     */
/* ---------------------------------------------------------------- */
function music() {
  const BPM = 112;
  const beat = 60 / BPM;
  const bar = beat * 4;
  const BARS = 14; // ~30 s
  const len = BARS * bar + 2;
  const mix = buf(len);
  const drums = buf(len);
  const melody = buf(len);
  const bass = buf(len);
  const pads = buf(len);

  // C - Am - F - G   (roots in MIDI)
  const prog = [
    { root: 48, chord: [60, 64, 67] },
    { root: 45, chord: [57, 60, 64] },
    { root: 41, chord: [57, 60, 65] },
    { root: 43, chord: [55, 59, 62] },
  ];
  const penta = [72, 74, 76, 79, 81, 84, 86, 88];

  // A short catchy 2-bar motif (scale-degree indexes, null = rest), varied per phrase.
  const motifA = [3, null, 2, 3, 4, null, 3, 2, 1, null, 2, null, 0, null, null, null];
  const motifB = [4, null, 5, 4, 3, null, 2, 3, 4, null, 6, 5, 4, null, null, null];

  for (let b = 0; b < BARS; b++) {
    const t0 = b * bar;
    const { root, chord } = prog[b % 4];
    const intro = b < 1; // first bar: drums-lite
    const breakdown = b === 8; // a lighter bar for variety

    add(pads, pad(chord, bar + 0.05), t0, 0.5);

    // Tabla + kick pattern on 16 steps
    for (let s = 0; s < 16; s++) {
      const t = t0 + (s * beat) / 4;
      if ([0, 7, 10].includes(s)) add(drums, bayan(), t, 0.9);
      if ([2, 4, 6, 12, 14].includes(s)) add(drums, dayan(s % 4 === 0 ? 620 : 520), t, 0.45);
      if (!intro && !breakdown && (s === 0 || s === 8)) add(drums, kick(), t, 0.9);
      if (!intro && (s === 4 || s === 12)) add(drums, clap(), t, 0.5);
      if (s % 2 === 1) add(drums, shaker(), t, s % 4 === 3 ? 0.35 : 0.2);
    }

    // Bass: root, root, fifth with a syncopated push
    if (!intro) {
      const bassNotes = [
        [0, root],
        [1.5, root],
        [2, root + 7],
        [3.5, root + 12],
      ];
      for (const [beatPos, n] of bassNotes) add(bass, pluck(midi(n), beat * 1.2, { decay: 0.994, bright: 0.2 }), t0 + beatPos * beat, 0.8);
    }

    // Melody: 2-bar motifs, alternating A A B A; starts after the intro bar
    if (b >= 1 && !breakdown) {
      const phrase = Math.floor((b - 1) / 2) % 4;
      const motif = phrase === 2 ? motifB : motifA;
      const half = (b - 1) % 2; // which bar of the 2-bar motif
      for (let s = 0; s < 8; s++) {
        const deg = motif[half * 8 + s];
        if (deg == null) continue;
        const t = t0 + (s * beat) / 2;
        add(melody, pluck(midi(penta[deg]), 0.9, { decay: 0.997, bright: 0.65 }), t, 0.55);
        // octave sparkle on downbeats
        if (s === 0) add(melody, pluck(midi(penta[deg] + 12), 0.5, { decay: 0.995, bright: 0.7 }), t, 0.15);
      }
    }
  }

  add(mix, drums, 0, 0.9);
  add(mix, bass, 0, 0.9);
  add(mix, melody, 0, 0.85);
  add(mix, pads, 0, 0.35);

  // Final ring-out chord
  add(mix, pad([60, 64, 67, 72], 1.8), BARS * bar, 0.5);
  add(mix, pluck(midi(84), 1.8, { decay: 0.998, bright: 0.6 }), BARS * bar, 0.5);
  writeWav("music-desi-groove.wav", mix, { peak: 0.8 });
}

/* ---------------------------------------------------------------- */
/* Sound effects                                                    */
/* ---------------------------------------------------------------- */
function whoosh() {
  const sec = 0.55;
  const out = buf(sec);
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    out[i] = noise() * Math.sin((Math.PI * t) / sec) ** 2;
  }
  lowpass(out, (t) => 300 + 5000 * Math.sin((Math.PI * t) / sec));
  writeWav("sfx-whoosh.wav", out, { peak: 0.7 });
}

function pop() {
  const sec = 0.16;
  const out = buf(sec);
  let ph = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (300 + 900 * Math.exp(-t * 40))) / SR;
    out[i] = Math.sin(ph) * Math.exp(-t * 28);
  }
  writeWav("sfx-pop.wav", out, { peak: 0.7 });
}

function bell(name, freq, sec = 1.4) {
  const out = buf(sec);
  const partials = [
    [1, 1, 3],
    [2.76, 0.45, 5],
    [5.4, 0.25, 8],
    [8.93, 0.12, 12],
  ];
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    let v = 0;
    for (const [r, a, d] of partials) v += a * Math.sin(2 * Math.PI * freq * r * t) * Math.exp(-t * d);
    out[i] = v * Math.min(1, t * 400);
  }
  writeWav(name, out, { peak: 0.75 });
}

/** "Wrong!" buzzer: two short low growls. */
function buzz() {
  const sec = 0.55;
  const out = buf(sec);
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const gate = (t < 0.2 ? 1 : t > 0.27 && t < 0.5 ? 1 : 0) * Math.exp(-((t % 0.27) * 3));
    const sq = (f) => (Math.sin(2 * Math.PI * f * t) > 0 ? 1 : -1);
    out[i] = (sq(150) + sq(156)) * 0.5 * gate;
  }
  lowpass(out, 1400);
  writeWav("sfx-wrong.wav", out, { peak: 0.6 });
}

/** "Correct!" rising arpeggio. */
function success() {
  const out = buf(0.9);
  [72, 76, 79, 84].forEach((n, i) => add(out, pluck(midi(n), 0.7, { decay: 0.997, bright: 0.7 }), i * 0.07, 1 - i * 0.1));
  writeWav("sfx-correct.wav", out, { peak: 0.7 });
}

/** Big cinematic hit for the hook. */
function boom() {
  const sec = 1.4;
  const out = buf(sec);
  let ph = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (38 + 90 * Math.exp(-t * 14))) / SR;
    out[i] = Math.sin(ph) * Math.exp(-t * 3) + noise() * Math.exp(-t * 18) * 0.5;
  }
  lowpass(out, 2500);
  writeWav("sfx-boom.wav", out, { peak: 0.85 });
}

function typing() {
  const out = buf(0.04);
  for (let i = 0; i < out.length; i++) out[i] = noise() * Math.exp((-i / SR) * 180);
  highpass(out, 2500);
  writeWav("sfx-tick.wav", out, { peak: 0.5 });
}

console.log("Writing audio to public/audio/");
music();
whoosh();
pop();
bell("sfx-ding.wav", 1320);
bell("sfx-temple-bell.wav", 660, 2.2);
buzz();
success();
boom();
typing();

/* ---------------------------------------------------------------- */
/* Music #2: dreamy "santoor pop", 96 BPM (1 bar = 2.5 s = 75 frames */
/* at 30 fps, so every scene cut in Short #3 lands on a downbeat).  */
/* ---------------------------------------------------------------- */
function musicShimmer() {
  const BPM = 96;
  const beat = 60 / BPM;
  const bar = beat * 4;
  // Am | F G Em Am F | G C | F G (+ ring-out)
  const chords = [
    [57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 55, 59], [57, 60, 64],
    [53, 57, 60], [55, 59, 62], [48, 52, 55], [53, 57, 60], [55, 59, 62],
  ];
  const BARS = chords.length;
  const len = BARS * bar + 3;
  const mix = buf(len);
  const drums = buf(len);
  const arp = buf(len);
  const lead = buf(len);
  const bass = buf(len);
  const pads = buf(len);
  const penta = [69, 72, 74, 76, 79, 81, 84];
  const motif = [4, null, 3, 4, 5, null, 4, 3, 2, null, 3, null, 1, null, null, null];

  for (let b = 0; b < BARS; b++) {
    const t0 = b * bar;
    const chord = chords[b];
    const intro = b === 0;
    add(pads, pad(chord.map((n) => n + 12), bar + 0.05), t0, 0.55);

    // Santoor arpeggio: chord tones up and down in 16ths
    const tones = [...chord, chord[0] + 12, chord[1] + 12, chord[2] + 12];
    const order = [0, 1, 2, 3, 4, 5, 4, 3, 2, 3, 4, 5, 4, 3, 2, 1];
    for (let s = 0; s < 16; s++) {
      const t = t0 + (s * beat) / 4;
      const n = tones[order[s]] + 12;
      add(arp, pluck(midi(n), 0.6, { decay: 0.995, bright: 0.75 }), t, (s % 4 === 0 ? 0.5 : 0.32) * (intro ? 0.6 + (s / 16) * 0.6 : 1));
    }

    // Drums
    for (let s = 0; s < 16; s++) {
      const t = t0 + (s * beat) / 4;
      if (!intro && (s === 0 || s === 10)) add(drums, kick(), t, 0.85);
      if (!intro && (s === 4 || s === 12)) add(drums, clap(), t, 0.4);
      if ([0, 6, 11].includes(s)) add(drums, bayan(), t, intro ? 0.5 : 0.7);
      if ([3, 8, 14].includes(s)) add(drums, dayan(s === 8 ? 640 : 540), t, 0.35);
      if (!intro && s % 2 === 1) add(drums, shaker(), t, 0.18);
    }
    // Riser into bar 1 (the first reveal)
    if (intro) for (let s = 8; s < 16; s++) add(drums, shaker(0.05), t0 + (s * beat) / 4 + beat / 8, 0.1 + s * 0.02);

    // Bass
    if (!intro) {
      const root = chord[0] - 12;
      for (const [p, n] of [[0, root], [1.5, root], [2.5, root + 7], [3.5, root + 12]]) add(bass, pluck(midi(n), beat * 1.3, { decay: 0.994, bright: 0.2 }), t0 + p * beat, 0.8);
    }

    // Lead melody from bar 2
    if (b >= 2) {
      const half = b % 2;
      for (let s = 0; s < 8; s++) {
        const deg = motif[half * 8 + s];
        if (deg == null) continue;
        add(lead, pluck(midi(penta[(deg + (b >= 7 ? 1 : 0)) % penta.length]), 1, { decay: 0.998, bright: 0.55 }), t0 + (s * beat) / 2, 0.5);
      }
    }
  }
  add(mix, drums, 0, 0.9);
  add(mix, bass, 0, 0.85);
  add(mix, arp, 0, 0.6);
  add(mix, lead, 0, 0.75);
  add(mix, pads, 0, 0.3);
  add(mix, pad([60, 64, 67, 72], 2.5), BARS * bar, 0.5);
  add(mix, pluck(midi(84), 2.5, { decay: 0.999, bright: 0.6 }), BARS * bar, 0.5);
  writeWav("music-santoor-pop.wav", mix, { peak: 0.8 });
}

/** Magic "shimmer": a fast rising glissando of bright plucks (scene reveals). */
function shimmer() {
  const out = buf(1.4);
  [76, 79, 81, 84, 86, 88, 91, 93, 96].forEach((n, i) => add(out, pluck(midi(n), 1, { decay: 0.997, bright: 0.8 }), i * 0.035, 0.9 - i * 0.06));
  writeWav("sfx-shimmer.wav", out, { peak: 0.6 });
}

musicShimmer();
shimmer();

/* ---------------------------------------------------------------- */
/* Music #3: lo-fi "career beat", 80 BPM (1 bar = 3 s = 90 frames   */
/* at 30 fps, so every scene cut in Short #4 lands on a downbeat).  */
/* ---------------------------------------------------------------- */
/** Soft electric-piano chord (sine + bell partial, slow tremolo). */
function keys(notes, sec) {
  const out = buf(sec);
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.02) * Math.exp(-t * 1.1) * Math.min(1, (sec - t) / 0.2);
    let v = 0;
    for (const n of notes) {
      const f = midi(n);
      v += Math.sin(2 * Math.PI * f * t) + 0.25 * Math.sin(2 * Math.PI * f * 4 * t) * Math.exp(-t * 6);
    }
    out[i] = (v / notes.length) * env * (1 + 0.15 * Math.sin(2 * Math.PI * 4.5 * t));
  }
  return lowpass(out, 2600);
}
function snare(sec = 0.25) {
  const out = buf(sec);
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    out[i] = noise() * Math.exp(-t * 18) * 0.8 + Math.sin(2 * Math.PI * 190 * t) * Math.exp(-t * 30) * 0.6;
  }
  return lowpass(highpass(out, 400), 6000);
}
function hat(sec = 0.05) {
  const out = buf(sec);
  for (let i = 0; i < out.length; i++) out[i] = noise() * Math.exp((-i / SR) * 90);
  return highpass(out, 7000);
}

function musicLofi() {
  const BPM = 80;
  const beat = 60 / BPM;
  const bar = beat * 4;
  // Dm9 | G13 | Cmaj9 | Am7 (classic lo-fi ii-V-I-vi), 10 bars
  const prog = [
    [50, 53, 57, 60, 64],
    [43, 53, 57, 59, 64],
    [48, 52, 55, 59, 62],
    [45, 55, 60, 64, 67],
  ];
  const BARS = 10;
  const len = BARS * bar + 3;
  const mix = buf(len);
  const drums = buf(len);
  const chords = buf(len);
  const bass = buf(len);
  const lead = buf(len);
  const motif = [74, null, 72, 69, null, 67, 69, null, 72, null, 74, 76, null, null, 72, null];

  for (let b = 0; b < BARS; b++) {
    const t0 = b * bar;
    const ch = prog[b % 4];
    const intro = b === 0;
    // Chords on beat 1 and the "and" of 3 (lazy, swung feel)
    add(chords, keys(ch.slice(1), beat * 2.4), t0, 0.7);
    add(chords, keys(ch.slice(1), beat * 1.4), t0 + beat * 2.5, 0.45);
    // Boom-bap drums with swing on the 16ths
    for (let s = 0; s < 16; s++) {
      const swing = s % 2 === 1 ? beat * 0.06 : 0;
      const t = t0 + (s * beat) / 4 + swing;
      if (!intro && [0, 7, 10].includes(s)) add(drums, kick(), t, 0.9);
      if (!intro && (s === 4 || s === 12)) add(drums, snare(), t, 0.55);
      if (s % 2 === 0 || (!intro && s % 4 === 3)) add(drums, hat(), t, s % 4 === 0 ? 0.22 : 0.13);
    }
    if (!intro) {
      const root = ch[0] - 12 < 28 ? ch[0] : ch[0] - 12;
      for (const [p, n] of [[0, root], [1.75, root], [2.5, root + 7], [3.5, root + 12]]) add(bass, pluck(midi(n), beat * 1.2, { decay: 0.993, bright: 0.15 }), t0 + p * beat, 0.9);
    }
    // Lead from bar 2, resting on bar 6 for a breather
    if (b >= 2 && b !== 6) {
      for (let s = 0; s < 16; s++) {
        const n = motif[s];
        if (n == null || (b % 2 === 1 && s >= 12)) continue;
        add(lead, pluck(midi(n + (b >= 7 ? 12 : 0)), 0.9, { decay: 0.996, bright: 0.45 }), t0 + (s * beat) / 4 + (s % 2 ? beat * 0.06 : 0), 0.4);
      }
    }
  }
  // Vinyl crackle bed
  const crackle = buf(len);
  for (let i = 0; i < crackle.length; i++) if (rnd() < 0.0009) crackle[i] = noise();
  highpass(crackle, 2000);

  add(mix, drums, 0, 0.85);
  add(mix, bass, 0, 0.8);
  add(mix, chords, 0, 0.6);
  add(mix, lead, 0, 0.55);
  add(mix, crackle, 0, 0.25);
  add(mix, keys([62, 65, 69, 72, 76], 2.8), BARS * bar, 0.6);
  writeWav("music-lofi-career.wav", mix, { peak: 0.8 });
}

/** Rubber-stamp "thunk" for the ATS 100/100 stamp. */
function stamp() {
  const sec = 0.35;
  const out = buf(sec);
  let ph = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (90 + 140 * Math.exp(-t * 40))) / SR;
    out[i] = Math.sin(ph) * Math.exp(-t * 16) + noise() * Math.exp(-t * 60) * 0.7;
  }
  lowpass(out, 3000);
  writeWav("sfx-stamp.wav", out, { peak: 0.8 });
}

musicLofi();
stamp();
