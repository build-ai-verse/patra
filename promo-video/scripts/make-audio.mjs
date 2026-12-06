/**
 * Generates all music + sound effects for the promo shorts as WAV files in public/audio/.
 *
 * Everything is synthesized from scratch in this file (no samples, no downloads), so the audio
 * is 100% ours: free to use on Instagram / YouTube with no Content ID claims and no attribution.
 * Treat the output as CC0.
 *
 *   node scripts/make-audio.mjs
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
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

/* ---------------------------------------------------------------- */
/* Music #4: uplifting "product walkthrough", 120 BPM, D major.     */
/* 1 bar = 2 s = 60 frames at 30 fps. 55 bars = 110 s, matching     */
/* src/walkthrough/Walkthrough.tsx scene-by-scene:                  */
/*   0-3 hook (tension) · 4-9 build · 10-23 groove · 24-30 payment  */
/*   suspense · 31-45 release (payment success) · 46-49 soft recap  */
/*   · 50-54 finale · ring-out.                                     */
/* ---------------------------------------------------------------- */
function musicWalkthrough() {
  const BPM = 120;
  const beat = 60 / BPM;
  const bar = beat * 4;
  const BARS = 55;
  const len = BARS * bar + 4;
  const mix = buf(len);
  const drums = buf(len);
  const chordsB = buf(len);
  const arp = buf(len);
  const lead = buf(len);
  const bass = buf(len);
  const pads = buf(len);

  const CH = {
    D: { root: 38, tri: [62, 66, 69] },
    A: { root: 45, tri: [61, 64, 69] },
    Bm: { root: 47, tri: [62, 66, 71] },
    G: { root: 43, tri: [62, 67, 71] },
    Em: { root: 40, tri: [64, 67, 71] },
  };
  const MAIN = ["D", "A", "Bm", "G"];
  const INTRO = ["Bm", "G", "D", "A"];
  const TENSION = ["Bm", "G", "Em", "A", "Bm", "G", "A"];
  const section = (b) =>
    b <= 2 ? "intro" : b === 3 ? "rise" : b <= 9 ? "build" : b <= 23 ? "main" : b <= 29 ? "tension" : b === 30 ? "rise" : b <= 45 ? "main" : b <= 49 ? "soft" : "finale";
  const chordOf = (b) => (b <= 3 ? INTRO[b] : b >= 24 && b <= 30 ? TENSION[b - 24] : MAIN[(b - 4) % 4]);

  const penta = [74, 76, 78, 81, 83, 86, 88];
  const motifA = [2, null, 3, 2, 1, null, 0, 1, 2, null, 4, 3, 2, null, null, null];
  const motifB = [4, null, 5, 4, 3, null, 2, 3, 4, null, 6, 5, 4, null, 3, null];

  for (let b = 0; b < BARS; b++) {
    const t0 = b * bar;
    const sec = section(b);
    const { root, tri } = CH[chordOf(b)];
    const full = sec === "main" || sec === "finale";

    // Pads everywhere (warmer and quieter in the groove)
    add(pads, pad(tri.map((n) => n - 12), bar + 0.05), t0, sec === "intro" || sec === "tension" || sec === "soft" ? 0.75 : 0.45);

    // Piano/e-piano chords
    if (sec !== "intro") {
      add(chordsB, keys(tri, beat * 1.8), t0, full ? 0.55 : 0.45);
      add(chordsB, keys(tri, beat * 1.6), t0 + beat * 2, full ? 0.4 : 0.32);
    } else {
      // Sparse single piano notes over the hook
      add(chordsB, keys([tri[2] + 12], beat * 2), t0, 0.35);
      add(chordsB, keys([tri[1] + 12], beat * 2), t0 + beat * 2, 0.25);
    }

    // Arpeggio (16ths in the groove, 8ths in build/soft/tension)
    if (sec !== "intro") {
      const tones = [tri[0], tri[1], tri[2], tri[0] + 12, tri[1] + 12, tri[2] + 12];
      const order = [0, 2, 1, 3, 2, 4, 3, 5, 4, 3, 2, 4, 3, 2, 1, 2];
      const step = full ? 1 : 2;
      for (let s = 0; s < 16; s += step) {
        const t = t0 + (s * beat) / 4;
        const ramp = sec === "tension" ? 0.5 + ((b - 24) / 6) * 0.5 : 1;
        add(arp, pluck(midi(tones[order[s]] + 12), 0.5, { decay: 0.994, bright: 0.72 }), t, (s % 4 === 0 ? 0.42 : 0.26) * ramp);
      }
    }

    // Drums
    for (let s = 0; s < 16; s++) {
      const t = t0 + (s * beat) / 4;
      if (sec === "intro") {
        if (s % 4 === 0) add(drums, hat(0.03), t, 0.35); // clock-tick feel under the hook
        continue;
      }
      if (sec === "rise") {
        // snare roll building up into the downbeat
        const dens = s < 8 ? 4 : s < 12 ? 2 : 1;
        if (s % dens === 0) add(drums, snare(0.15), t, 0.12 + (s / 16) * 0.5);
        continue;
      }
      if (full) {
        if (s % 4 === 0) add(drums, kick(), t, 0.95);
        if (s === 4 || s === 12) add(drums, clap(), t, 0.5);
        if (s % 4 === 2) add(drums, hat(), t, 0.3);
        else if (s % 2 === 1) add(drums, hat(0.03), t, 0.12);
        if (sec === "finale" && s === 14) add(drums, clap(), t, 0.25);
      } else if (sec === "build") {
        if (s === 0 || s === 8) add(drums, kick(), t, 0.85);
        if (s % 4 === 2) add(drums, hat(), t, 0.22);
        if (b >= 8 && (s === 4 || s === 12)) add(drums, clap(), t, 0.35);
      } else if (sec === "tension") {
        // heartbeat kick (1 and the "and" of 1) + ticking 8ths
        if (s === 0 || s === 3) add(drums, kick(), t, s === 0 ? 0.75 : 0.5);
        if (s % 2 === 0) add(drums, hat(0.03), t, 0.18 + ((b - 24) / 6) * 0.1);
      } else if (sec === "soft") {
        if (s % 4 === 2) add(drums, hat(), t, 0.15);
        if (s === 0) add(drums, kick(), t, 0.4);
      }
    }
    // Cymbal-ish wash on big downbeats (after a rise)
    if (b === 4 || b === 31 || b === 50) {
      const wash = buf(2.5);
      for (let i = 0; i < wash.length; i++) wash[i] = noise() * Math.exp((-i / SR) * 1.6);
      highpass(wash, 6000);
      add(drums, wash, t0, 0.35);
      add(drums, kick(0.6), t0, 1);
    }

    // Bass
    if (sec !== "intro" && sec !== "rise") {
      const pattern = full
        ? [[0, root], [0.75, root], [1.5, root + 12], [2, root], [2.75, root], [3.5, root + 7]]
        : sec === "tension"
          ? [[0, root], [0.5, root], [1, root], [1.5, root], [2, root], [2.5, root], [3, root], [3.5, root]]
          : [[0, root], [2, root], [3.5, root + 7]];
      for (const [p, n] of pattern) add(bass, pluck(midi(n), beat * (sec === "tension" ? 0.45 : 1.1), { decay: 0.993, bright: 0.18 }), t0 + p * beat, sec === "tension" ? 0.6 : 0.85);
    }

    // Lead melody in the groove / finale
    if (full && b !== 10 && b !== 31) {
      const phrase = Math.floor(b / 2) % 4;
      const motif = phrase === 3 ? motifB : motifA;
      const half = b % 2;
      const lift = sec === "finale" ? 12 : 0;
      for (let s = 0; s < 8; s++) {
        const deg = motif[half * 8 + s];
        if (deg == null) continue;
        const t = t0 + (s * beat) / 2;
        add(lead, pluck(midi(penta[deg] + lift - (b >= 31 && b < 46 ? 0 : 0)), 0.9, { decay: 0.997, bright: 0.6 }), t, 0.45);
        if (s === 0) add(lead, pluck(midi(penta[deg] + 12 + lift), 0.5, { decay: 0.995, bright: 0.7 }), t, 0.12);
      }
    }
  }

  // Rising noise sweeps into the brand reveal, payment success and finale
  for (const b of [3, 30, 49]) {
    const sw = buf(bar);
    for (let i = 0; i < sw.length; i++) {
      const t = i / SR;
      sw[i] = noise() * (t / bar) ** 2;
    }
    lowpass(sw, (t) => 200 + 7000 * (t / bar) ** 2);
    add(mix, sw, b * bar, 0.35);
  }

  add(mix, drums, 0, 0.85);
  add(mix, bass, 0, 0.85);
  add(mix, chordsB, 0, 0.6);
  add(mix, arp, 0, 0.5);
  add(mix, lead, 0, 0.7);
  add(mix, pads, 0, 0.3);
  // Final ring-out: D major add9
  add(mix, pad([50, 57, 62, 66, 69, 76], 3.5), BARS * bar, 0.6);
  add(mix, keys([62, 66, 69, 74, 76], 3.5), BARS * bar, 0.6);
  add(mix, pluck(midi(86), 3, { decay: 0.999, bright: 0.6 }), BARS * bar, 0.4);
  writeWav("music-walkthrough.wav", mix, { peak: 0.8 });
}

/** Soft mouse click. */
function click() {
  const out = buf(0.06);
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    out[i] = noise() * Math.exp(-t * 400) * 0.8 + Math.sin(2 * Math.PI * 2400 * t) * Math.exp(-t * 300) * 0.5;
  }
  highpass(out, 1200);
  writeWav("sfx-click.wav", out, { peak: 0.55 });
}

/** 4 s of light, irregular keyboard typing (play it for as long as the typing lasts). */
function typingBed() {
  const out = buf(4);
  let t = 0.01;
  while (t < 3.9) {
    const k = buf(0.035);
    const f = 1800 + rnd() * 1600;
    for (let i = 0; i < k.length; i++) {
      const tt = i / SR;
      k[i] = noise() * Math.exp(-tt * 260) * 0.7 + Math.sin(2 * Math.PI * f * tt) * Math.exp(-tt * 500) * 0.3;
    }
    highpass(k, 1500);
    add(out, k, t, 0.6 + rnd() * 0.4);
    t += 0.07 + rnd() * 0.06;
  }
  writeWav("sfx-typing.wav", out, { peak: 0.5 });
}

/** Payment success: warm rising chime (like a "ka-ching" without the cash register). */
function paySuccess() {
  const out = buf(2.2);
  [[74, 0], [78, 0.08], [81, 0.16], [86, 0.26]].forEach(([n, at], i) => {
    const b = buf(1.9);
    const f = midi(n);
    for (let j = 0; j < b.length; j++) {
      const t = j / SR;
      b[j] = (Math.sin(2 * Math.PI * f * t) + 0.4 * Math.sin(2 * Math.PI * f * 2.76 * t) * Math.exp(-t * 4) + 0.2 * Math.sin(2 * Math.PI * f * 5.4 * t) * Math.exp(-t * 7)) * Math.exp(-t * 2.2) * Math.min(1, t * 300);
    }
    add(out, b, at, 0.9 - i * 0.1);
  });
  [88, 91, 93, 95, 98].forEach((n, i) => add(out, pluck(midi(n), 0.8, { decay: 0.996, bright: 0.8 }), 0.32 + i * 0.03, 0.25));
  writeWav("sfx-pay-success.wav", out, { peak: 0.75 });
}

/** New email / notification: two quick soft tones. */
function notify() {
  const out = buf(0.9);
  [[79, 0], [86, 0.11]].forEach(([n, at]) => {
    const b = buf(0.7);
    const f = midi(n);
    for (let j = 0; j < b.length; j++) {
      const t = j / SR;
      b[j] = (Math.sin(2 * Math.PI * f * t) + 0.25 * Math.sin(2 * Math.PI * f * 2 * t)) * Math.exp(-t * 6) * Math.min(1, t * 500);
    }
    add(out, b, at, 0.8);
  });
  writeWav("sfx-notify.wav", out, { peak: 0.6 });
}

musicWalkthrough();
click();
typingBed();
paySuccess();
notify();

/* ---------------------------------------------------------------- */
/* Short #5 (Golu cartoon skit): "electro-desi bounce", 120 BPM,    */
/* D minor. 1 beat = 0.5 s = 15 frames, so every costume change     */
/* (every 90 frames) lands on a beat. Sections follow GoluSkit.tsx: */
/*   0-2.7 s walk-in (tick-tock) · 2.7-4 shock (drone only) ·       */
/*   4-7 phone (riser + snare roll) · 7-16 drop (ITI / EE / B.Com)  */
/*   · 16-20 premium AI (bigger) · 20-23.5 price break (stabs) ·    */
/*   23.5-26.5 hired (full) · 26.5-29.5 outro · ring-out.           */
/* ---------------------------------------------------------------- */
function musicGolu() {
  const beat = 0.5;
  const step = beat / 4;
  const END = 29.5;
  const len = END + 2;
  const drums = buf(len);
  const bass = buf(len);
  const stabs = buf(len);
  const riff = buf(len);
  const fx = buf(len);
  // Dm | C | Bb | C, one chord per bar (2 s)
  const prog = [
    [38, 62, 65, 69],
    [36, 60, 64, 67],
    [34, 62, 65, 70],
    [36, 60, 64, 67],
  ];
  const motif = [74, null, 77, 74, 79, null, 77, 74, 72, null, 74, null, 77, 79, 81, null];
  const sec = (t) =>
    t < 2.7 ? "walk" : t < 4 ? "shock" : t < 7 ? "build" : t < 16 ? "drop" : t < 20 ? "premium" : t < 23.5 ? "break" : t < 26.5 ? "hired" : t < END ? "outro" : "end";

  for (let s = 0; s * step < END; s++) {
    const t = s * step;
    const S = sec(t);
    const i16 = s % 16;
    const ch = prog[Math.floor(t / 2) % 4];
    if (S === "walk") {
      // clock tick-tock on every beat + a bouncy "walking" bass
      if (i16 % 4 === 0) add(drums, dayan(i16 % 8 === 0 ? 1400 : 1050, 0.12), t, 0.35);
      if (i16 % 4 === 0 && t < 1.6) add(bass, pluck(midi([38, 41, 45, 41][(s / 4) % 4]), 0.4, { decay: 0.99, bright: 0.25 }), t, 0.7);
    }
    if (S === "build") {
      // snare roll that speeds up into the drop
      const dens = t < 5.5 ? 4 : t < 6.5 ? 2 : 1;
      if (s % dens === 0) add(drums, snare(0.12), t, 0.2 + 0.35 * ((t - 4) / 3));
      if (i16 % 4 === 0) add(drums, kick(), t, 0.5);
    }
    const groove = S === "drop" || S === "premium" || S === "hired" || S === "outro";
    if (groove) {
      if (i16 % 4 === 0) add(drums, kick(), t, 0.95);
      if (i16 === 4 || i16 === 12) add(drums, clap(), t, S === "hired" ? 0.6 : 0.45);
      if (S === "hired" && (i16 === 14 || i16 === 15)) add(drums, clap(0.12), t, 0.3);
      // dhol: bayan on 1 and the "and" of 3, dayan on the off-16ths
      if (i16 === 0 || i16 === 10) add(drums, bayan(), t, 0.55);
      if (i16 % 4 === 2) add(drums, dayan(640), t, 0.25);
      if (i16 % 2 === 1) add(drums, shaker(), t, 0.12);
      // bouncy bass
      if ([0, 3, 6, 8, 11, 14].includes(i16)) add(bass, pluck(midi(ch[0] + (i16 === 14 ? 12 : 0)), 0.45, { decay: 0.992, bright: 0.2 }), t, S === "premium" ? 1.1 : 0.9);
      // offbeat chord stabs
      if (i16 % 4 === 2) add(stabs, keys(ch.slice(1), 0.22), t, 0.45);
      // tumbi-style riff (octave up in the premium section)
      const n = motif[i16];
      if (n != null && S !== "outro") add(riff, pluck(midi(n + (S === "premium" ? 12 : 0)), 0.5, { decay: 0.985, bright: 0.85 }), t, 0.42);
      if (n != null && S === "outro" && i16 < 8) add(riff, pluck(midi(n), 0.5, { decay: 0.985, bright: 0.85 }), t, 0.3);
    }
    if (S === "break") {
      // price reveal: big stabs on 1 and 3, half-time kick
      if (i16 === 0 || i16 === 8) add(stabs, keys(ch.slice(1), 0.6), t, 0.7);
      if (i16 === 0) add(drums, kick(), t, 0.8);
      if (i16 % 2 === 0) add(drums, hat(), t, 0.1);
    }
  }
  // Drone under the walk + shock + build
  add(fx, pad([50, 57, 62], 7.2), 0, 0.35);
  // Riser into the drop (noise swept up)
  const riser = buf(3);
  for (let i = 0; i < riser.length; i++) riser[i] = noise() * (i / riser.length) ** 2;
  highpass(riser, 1200);
  add(fx, riser, 4, 0.5);
  // Shimmer pad over the premium section
  add(fx, pad([62, 69, 74, 77], 4), 16, 0.4);
  // Final chord
  add(fx, keys([62, 65, 69, 74, 77], 2), END, 0.7);
  add(fx, pluck(midi(86), 1.5, { decay: 0.997, bright: 0.8 }), END, 0.4);

  const mix = buf(len);
  add(mix, drums, 0, 0.85);
  add(mix, bass, 0, 0.75);
  add(mix, stabs, 0, 0.5);
  add(mix, riff, 0, 0.5);
  add(mix, fx, 0, 0.6);
  writeWav("music-golu-bounce.wav", mix, { peak: 0.8 });
}

/** Cartoon spring "boing" (shock / jump). */
function boing() {
  const out = buf(0.7);
  let ph = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const f = 220 + 260 * t + 120 * Math.sin(2 * Math.PI * 14 * t) * Math.exp(-t * 3);
    ph += (2 * Math.PI * f) / SR;
    out[i] = (Math.sin(ph) + 0.3 * Math.sin(2 * ph)) * Math.exp(-t * 4) * Math.min(1, t * 400);
  }
  writeWav("sfx-boing.wav", out, { peak: 0.7 });
}

/** Costume-change "poof": soft noise puff + low thump. */
function poof() {
  const out = buf(0.5);
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    out[i] = noise() * Math.exp(-t * 9) * Math.min(1, t * 80) * 0.8 + Math.sin(2 * Math.PI * (80 + 60 * Math.exp(-t * 20)) * t) * Math.exp(-t * 14);
  }
  lowpass(out, (t) => 4000 * Math.exp(-t * 4) + 300);
  writeWav("sfx-poof.wav", out, { peak: 0.75 });
}

/** Cash register "ka-ching" for the ₹5 price. */
function kaching() {
  const out = buf(1.2);
  // "ka": drawer clunk
  for (let i = 0; i < 0.08 * SR; i++) {
    const t = i / SR;
    out[i] += noise() * Math.exp(-t * 60) * 0.6 + Math.sin(2 * Math.PI * 150 * t) * Math.exp(-t * 40);
  }
  // "ching": metallic bell partials
  const b = buf(1.1);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    let v = 0;
    for (const [f, a, d] of [[2100, 1, 3], [3150, 0.7, 4], [4420, 0.5, 5], [5600, 0.35, 7], [2640, 0.6, 3.5]]) v += a * Math.sin(2 * Math.PI * f * t) * Math.exp(-t * d);
    b[i] = v * Math.min(1, t * 2000);
  }
  add(out, b, 0.1, 0.5);
  writeWav("sfx-kaching.wav", out, { peak: 0.75 });
}

/** Electric spark "zap" for the ITI / Electrical costumes. */
function zap() {
  const out = buf(0.45);
  let ph = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * 110) / SR;
    const saw = (ph / Math.PI) % 2 - 1;
    const crackle = rnd() < 0.02 ? noise() * 2 : 0;
    out[i] = (saw * 0.4 + crackle + noise() * 0.3) * Math.exp(-t * 7) * (0.6 + 0.4 * Math.sin(2 * Math.PI * 30 * t));
  }
  highpass(out, 300);
  writeWav("sfx-zap.wav", out, { peak: 0.6 });
}

/** Slide whistle down (coin falling). */
function slide() {
  const out = buf(0.6);
  let ph = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const f = 1500 * Math.exp(-t * 2.6) + 300;
    ph += (2 * Math.PI * f * (1 + 0.01 * Math.sin(2 * Math.PI * 6 * t))) / SR;
    out[i] = Math.sin(ph) * Math.min(1, t * 50) * Math.min(1, (0.6 - t) * 20);
  }
  writeWav("sfx-slide.wav", out, { peak: 0.5 });
}

/** Soft footstep. */
function step() {
  const out = buf(0.12);
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    out[i] = Math.sin(2 * Math.PI * (120 + 80 * Math.exp(-t * 60)) * t) * Math.exp(-t * 45) + noise() * Math.exp(-t * 120) * 0.3;
  }
  lowpass(out, 1500);
  writeWav("sfx-step.wav", out, { peak: 0.5 });
}

/**
 * Babble voice ("Simlish"-style, no real words) for Golu and the off-screen HR, synthesized with
 * a harmonic source shaped by vowel formants. Timings come from src/shorts/golu-voice.json, the same
 * file GoluSkit.tsx uses for lip-sync, so mouth and sound always match.
 */
function voiceGolu() {
  const spec = JSON.parse(readFileSync(path.resolve(process.cwd(), "src", "shorts", "golu-voice.json"), "utf8"));
  const FPS = 30;
  const sylSec = spec.sylFrames / FPS;
  const out = buf(31);
  const VOWELS = [
    [730, 1090, 2440], // a
    [530, 1840, 2480], // e
    [300, 2200, 2900], // i
    [570, 840, 2410], // o
    [440, 1020, 2240], // u (schwa-ish)
  ];
  const MOOD = {
    stern: { f0: 128, contour: (k, n) => 1.08 - 0.18 * (k / n) },
    warm: { f0: 145, contour: (k, n) => 1 + 0.25 * (k / n) },
    scared: { f0: 330, contour: (k) => 1 + 0.12 * Math.sin(k * 2.3) },
    happy: { f0: 290, contour: (k, n) => 0.95 + 0.3 * (k / n) },
    proud: { f0: 280, contour: (k, n) => 1 + 0.15 * Math.sin((Math.PI * k) / n) },
    excited: { f0: 320, contour: (k, n) => 1 + 0.35 * (k / n) },
  };
  for (const line of spec.lines) {
    const m = MOOD[line.mood] ?? MOOD.happy;
    for (let k = 0; k < line.syl; k++) {
      const at = line.at / FPS + k * sylSec;
      const [F1, F2, F3] = VOWELS[Math.floor(rnd() * VOWELS.length)];
      const base = m.f0 * m.contour(k, line.syl) * (0.96 + rnd() * 0.08);
      const dur = sylSec * (k === line.syl - 1 ? 1.5 : 0.92);
      const syl = buf(dur);
      const nh = Math.floor(4500 / base);
      const weight = (f) => Math.exp(-(((f - F1) / 110) ** 2)) + 0.7 * Math.exp(-(((f - F2) / 160) ** 2)) + 0.25 * Math.exp(-(((f - F3) / 220) ** 2)) + 0.04;
      const w = Array.from({ length: nh }, (_, h) => weight((h + 1) * base) / Math.sqrt(h + 1));
      let ph = 0;
      for (let i = 0; i < syl.length; i++) {
        const t = i / SR;
        const vib = line.mood === "scared" ? 1 + 0.05 * Math.sin(2 * Math.PI * 9 * t) : 1;
        const glide = 1 + (k === line.syl - 1 ? (line.mood === "stern" ? -0.15 : 0.18) * (t / dur) : 0);
        ph += (2 * Math.PI * base * vib * glide) / SR;
        let v = 0;
        for (let h = 0; h < nh; h++) v += w[h] * Math.sin((h + 1) * ph);
        const env = Math.min(1, t / 0.012) * Math.min(1, (dur - t) / 0.035);
        syl[i] = v * env;
      }
      // consonant onset on most syllables (t / k / s flavour)
      if (rnd() < 0.7) {
        const c = buf(0.018);
        for (let i = 0; i < c.length; i++) c[i] = noise() * Math.exp((-i / SR) * 200);
        highpass(c, 2500);
        add(syl, c, 0, 0.6);
      }
      add(out, syl, at, line.who === "boss" ? 0.9 : 1);
    }
  }
  writeWav("voice-golu.wav", out, { peak: 0.7 });
}

musicGolu();
boing();
poof();
kaching();
zap();
slide();
step();
voiceGolu();
