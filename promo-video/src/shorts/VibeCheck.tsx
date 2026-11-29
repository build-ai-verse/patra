import type { ReactNode } from "react";
import { AbsoluteFill, Easing, Html5Audio, Img, Sequence, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { sampleBiodata } from "@/lib/defaults";
import type { DocumentPayload } from "@/lib/templates";
import { site } from "@/config/site";
import { C, Chip, DocCard, LAUNCH_OFFER, Logo, Pop, display, rootVars, siteHost, useFonts, useSpring } from "../Promo";

/**
 * Short #3: "Aapki shaadi ka VIBE kya hai?" (vibe check / pick-your-aesthetic, comment-your-number).
 * Each of the 5 Royal Heritage accent colours gets its own animated themed world behind it.
 * Music is 96 BPM, so 1 bar = 75 frames = 1 scene: every iris wipe lands on a downbeat.
 * Idea log: ../../SHORTS.md
 */

const W = 1080;
const H = 1920;
const BAR = 75;
const WIPE = 16;
const PHOTO = staticFile("avatar-female.svg");
const sfx = (name: string) => staticFile(`audio/sfx-${name}.wav`);

function Sfx({ at, name, volume = 1 }: { at: number; name: string; volume?: number }) {
  return (
    <Sequence from={at} durationInFrames={75} layout="none">
      <Html5Audio src={sfx(name)} volume={volume} />
    </Sequence>
  );
}

const rnd = (key: string | number) => random(`vibe-${key}`);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* ------------------------------------------------------------------ */
/* Themes                                                              */
/* ------------------------------------------------------------------ */
type WorldId = "palette" | "mahal" | "raat" | "mehendi" | "diwali" | "sangeet";

const THEMES: { world: WorldId; accent: string; colour: string; title: string; emoji: string; line: string }[] = [
  { world: "mahal", accent: "#8B1E3F", colour: "Maroon", title: "Shahi Mahal", emoji: "👑", line: "Royal, regal, rajwada" },
  { world: "raat", accent: "#1E3A8A", colour: "Royal Blue", title: "Chandni Raat", emoji: "🌙", line: "Calm, classy, dreamy" },
  { world: "mehendi", accent: "#065F46", colour: "Emerald", title: "Mehendi Morning", emoji: "🌿", line: "Fresh, gharelu, pyaara" },
  { world: "diwali", accent: "#9A3412", colour: "Terracotta", title: "Diyon ki Roshni", emoji: "🪔", line: "Warm, traditional, shubh" },
  { world: "sangeet", accent: "#6B21A8", colour: "Purple", title: "Sangeet Night", emoji: "💃", line: "Fun, filmy, full dhamaal" },
];

function bio(accent: string): DocumentPayload {
  return { templateId: "biodata-royal", accent, data: { ...sampleBiodata, photo: PHOTO } };
}

/* ------------------------------------------------------------------ */
/* Shared drawing helpers                                              */
/* ------------------------------------------------------------------ */
/** Mughal ogee arch: left/right edge at x..x+w, sides rise to `spring`, point at the top. */
function archPath(x: number, w: number, base: number, spring: number) {
  const m = x + w / 2;
  return `M${x},${base} V${spring} C${x},${spring - w * 0.55} ${m},${spring - w * 0.42} ${m},${spring - w * 0.85} C${m},${spring - w * 0.42} ${x + w},${spring - w * 0.55} ${x + w},${spring} V${base} Z`;
}

/** y of a hanging garland/string between x=0..W, sagging `sag` px at the middle. */
const sagY = (x: number, top: number, sag: number) => top + sag * (1 - ((x - W / 2) / (W / 2)) ** 2);

function Svg({ children }: { children: ReactNode }) {
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      {children}
    </svg>
  );
}

function Glow({ id, color }: { id: string; color: string }) {
  return (
    <radialGradient id={id}>
      <stop offset="0%" stopColor={color} stopOpacity={0.9} />
      <stop offset="100%" stopColor={color} stopOpacity={0} />
    </radialGradient>
  );
}

/* ------------------------------------------------------------------ */
/* World: palette (hook / recap / CTA)                                 */
/* ------------------------------------------------------------------ */
function PaletteWorld({ t }: { t: number }) {
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #2b1020 0%, #12060d 75%)" }}>
      <Svg>
        <defs>
          {THEMES.map((th, i) => (
            <Glow key={i} id={`pal${i}`} color={th.accent} />
          ))}
        </defs>
        {THEMES.map((_, i) => {
          const a = (i / 5) * Math.PI * 2 + t / 70;
          const r = 380 + 60 * Math.sin(t / 30 + i);
          return <circle key={i} cx={540 + Math.cos(a) * r} cy={900 + Math.sin(a) * r * 1.4} r={520} fill={`url(#pal${i})`} opacity={0.85} />;
        })}
        {Array.from({ length: 60 }, (_, i) => {
          const tw = 0.3 + 0.7 * Math.abs(Math.sin(t / 9 + i * 1.7));
          return <circle key={i} cx={rnd(`ps${i}x`) * W} cy={rnd(`ps${i}y`) * H} r={1.5 + rnd(`ps${i}r`) * 3} fill="#FCD38A" opacity={tw * 0.7} />;
        })}
      </Svg>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ */
/* World 1: Shahi Mahal (palace arches, marigold toran, falling petals)*/
/* ------------------------------------------------------------------ */
function MahalWorld({ t }: { t: number }) {
  const draw = interpolate(t, [0, 40], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #6b1430 0%, #3d0a1c 55%, #22040f 100%)" }}>
      <Svg>
        <defs>
          <pattern id="jaali" width="90" height="90" patternUnits="userSpaceOnUse">
            <path d="M45 5 L85 45 L45 85 L5 45 Z" fill="none" stroke="#F9B949" strokeWidth="2" />
            <circle cx="45" cy="45" r="12" fill="none" stroke="#F9B949" strokeWidth="2" />
          </pattern>
          <linearGradient id="window" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F9B949" stopOpacity={0.55} />
            <stop offset="100%" stopColor="#F9B949" stopOpacity={0.05} />
          </linearGradient>
          <Glow id="sun" color="#F9B949" />
        </defs>
        <rect width={W} height={H} fill="url(#jaali)" opacity={0.09} />
        <circle cx={540} cy={1000} r={700} fill="url(#sun)" opacity={0.35} />
        {/* Big jharokha frame behind the biodata */}
        <path
          d={archPath(90, 900, 1700, 1020)}
          fill="none"
          stroke="#F9B949"
          strokeWidth={6}
          opacity={0.6}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={draw}
        />
        <path d={archPath(120, 840, 1700, 1040)} fill="none" stroke="#F9B949" strokeWidth={2} opacity={0.35} pathLength={1} strokeDasharray={1} strokeDashoffset={draw} />
        {/* Colonnade at the bottom */}
        {Array.from({ length: 5 }, (_, i) => {
          const x = i * 216;
          return (
            <g key={i}>
              <path d={archPath(x + 8, 200, 1930, 1680)} fill="#2a0512" stroke="#C8963E" strokeWidth={4} />
              <path d={archPath(x + 38, 140, 1930, 1720)} fill="url(#window)" />
            </g>
          );
        })}
        {/* Marigold toran (garland) along the top */}
        {Array.from({ length: 28 }, (_, i) => {
          const x = (i / 27) * W;
          return <circle key={i} cx={x} cy={sagY(x, 18, 46)} r={20} fill={i % 2 ? "#F59E0B" : "#FBBF24"} stroke="#B45309" strokeWidth={2} />;
        })}
        {[90, 240, 840, 990].map((x, s) => {
          const sway = Math.sin(t / 14 + s) * 6;
          return Array.from({ length: 4 }, (_, k) => (
            <circle key={`${s}-${k}`} cx={x + sway * (k / 3)} cy={sagY(x, 18, 46) + 34 + k * 30} r={13} fill={k % 2 ? "#F97316" : "#FBBF24"} />
          ));
        })}
        {/* Falling marigold petals */}
        {Array.from({ length: 46 }, (_, i) => {
          const speed = 3 + rnd(`mp${i}s`) * 4;
          const y = ((rnd(`mp${i}y`) * 2100 + speed * t) % 2100) - 90;
          const x = rnd(`mp${i}x`) * W + Math.sin(t / 18 + i) * 35;
          return (
            <ellipse
              key={i}
              cx={x}
              cy={y}
              rx={11}
              ry={6}
              fill={i % 3 ? "#F59E0B" : "#EF4444"}
              opacity={0.85}
              transform={`rotate(${t * (3 + (i % 5)) + i * 40} ${x} ${y})`}
            />
          );
        })}
      </Svg>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ */
/* World 2: Chandni Raat (moon, stars, fairy-light curtains, fireflies)*/
/* ------------------------------------------------------------------ */
function RaatWorld({ t }: { t: number }) {
  const shoot = interpolate(t, [30, 52], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #0a1440 0%, #0b1d5c 50%, #040a22 100%)" }}>
      <Svg>
        <defs>
          <Glow id="moonGlow" color="#E0E7FF" />
          <Glow id="bulb" color="#FDE68A" />
          <Glow id="fly" color="#D9F99D" />
        </defs>
        {Array.from({ length: 140 }, (_, i) => {
          const tw = 0.25 + 0.75 * Math.abs(Math.sin(t / (6 + (i % 7)) + i));
          return <circle key={i} cx={rnd(`st${i}x`) * W} cy={rnd(`st${i}y`) * H} r={1 + rnd(`st${i}r`) * 2.6} fill="#fff" opacity={tw} />;
        })}
        {/* Shooting star */}
        {shoot > 0 && shoot < 1 ? (
          <line
            x1={120 + shoot * 700}
            y1={560 + shoot * 260}
            x2={120 + shoot * 700 - 160}
            y2={560 + shoot * 260 - 60}
            stroke="#fff"
            strokeWidth={4}
            strokeLinecap="round"
            opacity={Math.sin(shoot * Math.PI)}
          />
        ) : null}
        {/* Moon */}
        <circle cx={950} cy={130} r={330} fill="url(#moonGlow)" opacity={0.45} />
        <circle cx={950} cy={130} r={120} fill="#F8FAFF" />
        <circle cx={905} cy={110} r={22} fill="#E2E8F0" />
        <circle cx={985} cy={175} r={14} fill="#E2E8F0" />
        <circle cx={995} cy={95} r={10} fill="#E2E8F0" />
        {/* Fairy-light curtains on both sides */}
        {[30, 85, 140, 940, 995, 1050].map((x, s) =>
          Array.from({ length: 22 }, (_, k) => {
            const y = 300 + k * 72 + (s % 2) * 36;
            const on = 0.35 + 0.65 * Math.abs(Math.sin(t / 8 + k * 0.6 + s));
            return (
              <g key={`${s}-${k}`}>
                <circle cx={x} cy={y} r={26} fill="url(#bulb)" opacity={on * 0.7} />
                <circle cx={x} cy={y} r={6} fill="#FEF3C7" opacity={0.5 + on * 0.5} />
              </g>
            );
          }),
        )}
        {[30, 85, 140, 940, 995, 1050].map((x, s) => (
          <line key={s} x1={x} y1={260} x2={x} y2={H} stroke="#FDE68A" strokeWidth={1.5} opacity={0.25} />
        ))}
        {/* Fireflies */}
        {Array.from({ length: 26 }, (_, i) => {
          const x = rnd(`ff${i}x`) * W + Math.sin(t / 25 + i * 2) * 60;
          const y = 900 + rnd(`ff${i}y`) * 1000 + Math.cos(t / 30 + i) * 50;
          const on = 0.3 + 0.7 * Math.abs(Math.sin(t / 10 + i * 3));
          return (
            <g key={i} opacity={on}>
              <circle cx={x} cy={y} r={22} fill="url(#fly)" />
              <circle cx={x} cy={y} r={4} fill="#ECFCCB" />
            </g>
          );
        })}
      </Svg>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ */
/* World 3: Mehendi Morning (rotating mandalas, floating leaves)       */
/* ------------------------------------------------------------------ */
function Mandala({ cx, cy, scale, rot, color }: { cx: number; cy: number; scale: number; rot: number; color: string }) {
  const rings: [number, number, number][] = [
    [60, 140, 8],
    [150, 260, 12],
    [270, 400, 16],
    [410, 540, 24],
  ];
  return (
    <g transform={`translate(${cx} ${cy}) scale(${scale}) rotate(${rot})`} fill="none" stroke={color}>
      {rings.map(([r0, r1, n], ri) => (
        <g key={ri} transform={`rotate(${ri % 2 ? -rot * 2 : 0})`}>
          <circle r={r0} strokeWidth={3} />
          {Array.from({ length: n }, (_, k) => {
            const w = ((r1 - r0) * 0.9 * Math.PI) / n + 10;
            return (
              <g key={k} transform={`rotate(${(k * 360) / n})`}>
                <path d={`M0,${-r0} Q${w},${-(r0 + r1) / 2} 0,${-r1} Q${-w},${-(r0 + r1) / 2} 0,${-r0}`} strokeWidth={3} />
                <circle cy={-(r0 + r1) / 2} r={5} fill={color} />
                <circle cy={-r1 - 12} r={4} fill={color} />
              </g>
            );
          })}
        </g>
      ))}
    </g>
  );
}

function MehendiWorld({ t }: { t: number }) {
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 55%, #0b7a58 0%, #064e3b 45%, #022019 100%)" }}>
      <Svg>
        <g opacity={0.3}>
          <Mandala cx={540} cy={1050} scale={1.6 + 0.04 * Math.sin(t / 20)} rot={t * 0.4} color="#A7F3D0" />
        </g>
        <g opacity={0.35}>
          <Mandala cx={0} cy={1920} scale={0.9} rot={-t * 0.6} color="#FCD38A" />
          <Mandala cx={1080} cy={1920} scale={0.9} rot={t * 0.6} color="#FCD38A" />
        </g>
        {/* Mehendi dot border */}
        {Array.from({ length: 48 }, (_, i) => (
          <g key={i}>
            <circle cx={18} cy={i * 40 + 20} r={i % 3 ? 4 : 8} fill="#FCD38A" opacity={0.5} />
            <circle cx={W - 18} cy={i * 40 + 20} r={i % 3 ? 4 : 8} fill="#FCD38A" opacity={0.5} />
          </g>
        ))}
        {/* Floating leaves */}
        {Array.from({ length: 30 }, (_, i) => {
          const speed = 2 + rnd(`lf${i}s`) * 3;
          const y = H + 80 - ((rnd(`lf${i}y`) * 2100 + speed * t) % 2100);
          const x = rnd(`lf${i}x`) * W + Math.sin(t / 22 + i) * 50;
          const s = 0.7 + rnd(`lf${i}k`) * 0.9;
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${t * 2 + i * 50}) scale(${s})`} opacity={0.75}>
              <path d="M0,-30 C22,-14 22,14 0,30 C-22,14 -22,-14 0,-30 Z" fill={i % 2 ? "#34D399" : "#86EFAC"} />
              <path d="M0,-28 V28" stroke="#065F46" strokeWidth={2} />
            </g>
          );
        })}
      </Svg>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ */
/* World 4: Diyon ki Roshni (diyas, embers, fireworks, rangoli)        */
/* ------------------------------------------------------------------ */
function Diya({ x, y, t, i, s = 1 }: { x: number; y: number; t: number; i: number; s?: number }) {
  const flick = 1 + 0.12 * Math.sin(t * 0.9 + i * 2) + 0.06 * Math.sin(t * 2.3 + i);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cy={-40} r={110 * flick} fill="url(#flameGlow)" opacity={0.75} />
      <path d="M-70,0 Q0,70 70,0 Q60,-6 0,-6 Q-60,-6 -70,0 Z" fill="#B45309" stroke="#78350F" strokeWidth={3} />
      <path d="M-56,4 Q0,34 56,4" fill="none" stroke="#FCD34D" strokeWidth={4} opacity={0.7} />
      <g transform={`translate(0 -8) scale(${1 / flick} ${flick})`}>
        <path d="M0,-70 C22,-36 18,-8 0,0 C-18,-8 -22,-36 0,-70 Z" fill="#F97316" />
        <path d="M0,-46 C11,-26 9,-8 0,-3 C-9,-8 -11,-26 0,-46 Z" fill="#FEF08A" />
      </g>
    </g>
  );
}

function Firework({ x, y, at, t, color }: { x: number; y: number; at: number; t: number; color: string }) {
  const p = (t - at) / 34;
  if (p <= 0 || p >= 1) return null;
  const r = 170 * Easing.out(Easing.cubic)(p);
  return (
    <g opacity={1 - p}>
      {Array.from({ length: 18 }, (_, k) => {
        const a = (k / 18) * Math.PI * 2;
        const drop = p * p * 60;
        return (
          <g key={k}>
            <line x1={x + Math.cos(a) * r * 0.55} y1={y + Math.sin(a) * r * 0.55 + drop} x2={x + Math.cos(a) * r} y2={y + Math.sin(a) * r + drop} stroke={color} strokeWidth={5} strokeLinecap="round" />
            <circle cx={x + Math.cos(a) * r} cy={y + Math.sin(a) * r + drop} r={6} fill="#FEF3C7" />
          </g>
        );
      })}
    </g>
  );
}

function DiwaliWorld({ t }: { t: number }) {
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 100%, #9a3412 0%, #4a1606 45%, #1a0702 100%)" }}>
      <Svg>
        <defs>
          <Glow id="flameGlow" color="#FB923C" />
        </defs>
        {/* Rangoli in the top corners */}
        {[0, W].map((cx, side) => (
          <g key={side} transform={`translate(${cx} 0) rotate(${(side ? -1 : 1) * t * 0.8})`} opacity={0.55}>
            {Array.from({ length: 12 }, (_, k) => (
              <g key={k} transform={`rotate(${k * 30})`}>
                <path d="M0,-40 Q34,-110 0,-190 Q-34,-110 0,-40 Z" fill={["#F472B6", "#FBBF24", "#22D3EE"][k % 3]} />
                <circle cy={-215} r={12} fill="#FDE68A" />
              </g>
            ))}
            <circle r={36} fill="#FBBF24" />
          </g>
        ))}
        <Firework x={150} y={720} at={8} t={t} color="#FBBF24" />
        <Firework x={940} y={900} at={26} t={t} color="#F472B6" />
        <Firework x={170} y={1250} at={44} t={t} color="#22D3EE" />
        <Firework x={920} y={560} at={58} t={t} color="#FB923C" />
        {/* Rising embers */}
        {Array.from({ length: 50 }, (_, i) => {
          const speed = 2 + rnd(`em${i}s`) * 4;
          const y = H - ((rnd(`em${i}y`) * 2000 + speed * t) % 2000);
          const x = rnd(`em${i}x`) * W + Math.sin(t / 12 + i) * 20;
          return <circle key={i} cx={x} cy={y} r={2 + rnd(`em${i}r`) * 4} fill={i % 2 ? "#FDBA74" : "#FDE047"} opacity={0.4 + 0.6 * Math.abs(Math.sin(t / 5 + i))} />;
        })}
        {/* Two rows of diyas */}
        {Array.from({ length: 5 }, (_, i) => (
          <Diya key={`b${i}`} x={110 + i * 215} y={1700} t={t} i={i} s={0.85} />
        ))}
        {Array.from({ length: 6 }, (_, i) => (
          <Diya key={`f${i}`} x={i * 216} y={1860} t={t} i={i + 7} />
        ))}
      </Svg>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ */
/* World 5: Sangeet Night (spotlights, bokeh, confetti)                */
/* ------------------------------------------------------------------ */
function SangeetWorld({ t }: { t: number }) {
  const beams: [number, number, string, number][] = [
    [0, 0, "#F0ABFC", 1],
    [W, 0, "#FDE68A", -1],
    [0, H, "#A78BFA", -1],
    [W, H, "#F472B6", 1],
  ];
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #2e0a57 0%, #4c1286 50%, #14031f 100%)" }}>
      <Svg>
        <defs>
          {beams.map(([, , c], i) => (
            <linearGradient key={i} id={`beam${i}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={c} stopOpacity={0.55} />
              <stop offset="100%" stopColor={c} stopOpacity={0} />
            </linearGradient>
          ))}
          <Glow id="bokehP" color="#F0ABFC" />
          <Glow id="bokehG" color="#FDE68A" />
          <Glow id="bokehV" color="#A78BFA" />
        </defs>
        {Array.from({ length: 22 }, (_, i) => {
          const x = rnd(`bk${i}x`) * W + Math.sin(t / 40 + i) * 40;
          const y = rnd(`bk${i}y`) * H + Math.cos(t / 35 + i) * 40;
          return <circle key={i} cx={x} cy={y} r={60 + rnd(`bk${i}r`) * 110} fill={`url(#bokeh${"PGV"[i % 3]})`} opacity={0.45} />;
        })}
        {beams.map(([x, y, , dir], i) => {
          const base = y === 0 ? (x === 0 ? 30 : -30) : x === 0 ? 150 : -150;
          const ang = base + dir * 22 * Math.sin(t / 16 + i);
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${ang})`}>
              <path d="M0,0 L-120,2300 L120,2300 Z" fill={`url(#beam${i})`} />
            </g>
          );
        })}
        {Array.from({ length: 70 }, (_, i) => {
          const speed = 4 + rnd(`cf${i}s`) * 5;
          const y = ((rnd(`cf${i}y`) * 2100 + speed * t) % 2100) - 80;
          const x = rnd(`cf${i}x`) * W + Math.sin(t / 15 + i) * 30;
          const flip = Math.cos(t / 6 + i);
          return (
            <rect
              key={i}
              x={-9}
              y={-5}
              width={18}
              height={10}
              fill={["#F472B6", "#FDE047", "#22D3EE", "#A3E635", "#FB923C"][i % 5]}
              transform={`translate(${x} ${y}) rotate(${t * 5 + i * 30}) scale(1 ${flip})`}
            />
          );
        })}
      </Svg>
    </AbsoluteFill>
  );
}

function World({ id, t }: { id: WorldId; t: number }) {
  switch (id) {
    case "mahal":
      return <MahalWorld t={t} />;
    case "raat":
      return <RaatWorld t={t} />;
    case "mehendi":
      return <MehendiWorld t={t} />;
    case "diwali":
      return <DiwaliWorld t={t} />;
    case "sangeet":
      return <SangeetWorld t={t} />;
    default:
      return <PaletteWorld t={t} />;
  }
}

/* ------------------------------------------------------------------ */
/* Timeline                                                            */
/* ------------------------------------------------------------------ */
const THEME_START = BAR; // hook is bar 0
const RECAP_START = THEME_START + THEMES.length * BAR; // 450
const RECAP_LEN = 2 * BAR;
const CTA_START = RECAP_START + RECAP_LEN; // 600
const CTA_LEN = 120;
export const VIBE_FRAMES = CTA_START + CTA_LEN; // 720 = 24 s

/** Background segments; each change is revealed with an iris wipe. */
const WORLD_SEGMENTS: [number, WorldId][] = [
  [0, "palette"],
  ...THEMES.map((th, i): [number, WorldId] => [THEME_START + i * BAR, th.world]),
  [RECAP_START, "palette"],
];

function WorldLayer() {
  const frame = useCurrentFrame();
  let k = 0;
  for (let i = 0; i < WORLD_SEGMENTS.length; i++) if (frame >= WORLD_SEGMENTS[i]![0]) k = i;
  const [start, id] = WORLD_SEGMENTS[k]!;
  const local = frame - start;
  const wiping = k > 0 && local < WIPE;
  const r = interpolate(local, [0, WIPE], [0, 1160], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const prev = WORLD_SEGMENTS[k - 1];
  return (
    <AbsoluteFill>
      {wiping && prev ? <World id={prev[1]} t={frame - prev[0] + WIPE} /> : null}
      <AbsoluteFill style={wiping ? { clipPath: `circle(${r}px at 540px 1000px)` } : undefined}>
        <World id={id} t={local + WIPE} />
      </AbsoluteFill>
      {wiping ? (
        <Svg>
          <circle cx={540} cy={1000} r={r} fill="none" stroke="#FCD38A" strokeWidth={14} opacity={1 - local / WIPE} />
        </Svg>
      ) : null}
    </AbsoluteFill>
  );
}

/** Fade the foreground of a scene in/out. */
function Fade({ dur, children }: { dur: number; children: ReactNode }) {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 6, dur - 8, dur], [0, 1, 1, 0], clamp);
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
}

const shadow = "0 6px 30px rgba(0,0,0,0.55), 0 2px 6px rgba(0,0,0,0.5)";

/* ------------------------------------------------------------------ */
/* Hook                                                                */
/* ------------------------------------------------------------------ */
function Hook() {
  const frame = useCurrentFrame();
  const vibe = useSpring(10, 7);
  const hue = frame * 3;
  return (
    <AbsoluteFill style={{ alignItems: "center", textAlign: "center", color: C.cream }}>
      <Sfx at={0} name="whoosh" volume={0.5} />
      <Sfx at={10} name="boom" volume={0.8} />
      <Sfx at={34} name="pop" volume={0.8} />
      <div style={{ position: "absolute", top: 470, left: 40, right: 40, textShadow: shadow }}>
        <Pop>
          <div style={{ ...display, fontSize: 86, lineHeight: 1.1 }}>Aapki shaadi ka</div>
        </Pop>
        <div
          style={{
            ...display,
            fontSize: 250,
            lineHeight: 1.05,
            marginTop: 10,
            transform: `scale(${vibe}) rotate(${(1 - vibe) * -12}deg)`,
            backgroundImage: `linear-gradient(${hue}deg, #F9B949, #F472B6, #A78BFA, #34D399, #F9B949)`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            textShadow: "none",
            filter: "drop-shadow(0 12px 40px rgba(0,0,0,0.5))",
          }}
        >
          VIBE
        </div>
        <Pop delay={18}>
          <div style={{ ...display, fontSize: 86, lineHeight: 1.1 }}>kya hai? 🤔</div>
        </Pop>
        <Pop delay={34} style={{ marginTop: 80 }}>
          <Chip style={{ fontSize: 50, padding: "24px 44px", textShadow: "none" }}>Biodata bhi wahi rang pehnega 🎨</Chip>
        </Pop>
        <Pop delay={48} style={{ marginTop: 50 }}>
          <div style={{ fontSize: 46, fontWeight: 600, color: C.marigoldSoft }}>Apna number yaad rakhna 👀</div>
        </Pop>
      </div>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ */
/* One theme                                                           */
/* ------------------------------------------------------------------ */
function Swatches({ active, size = 64 }: { active: number; size?: number }) {
  return (
    <div style={{ display: "inline-flex", gap: 26, background: "rgba(0,0,0,0.28)", padding: "18px 30px", borderRadius: 999 }}>
      {THEMES.map((th, i) => (
        <div
          key={th.accent}
          style={{
            width: size,
            height: size,
            borderRadius: 999,
            background: th.accent,
            border: "5px solid #fff",
            transform: `scale(${i === active ? 1.28 : 1})`,
            boxShadow: i === active ? "0 0 0 8px rgba(249,185,73,0.85)" : "none",
          }}
        />
      ))}
    </div>
  );
}

function Theme({ i }: { i: number }) {
  const frame = useCurrentFrame();
  const th = THEMES[i]!;
  const rise = useSpring(6, 12);
  const float = Math.sin(frame / 14) * 8;
  return (
    <AbsoluteFill style={{ alignItems: "center", color: C.cream }}>
      <Sfx at={0} name="shimmer" volume={0.55} />
      <Sfx at={6} name="whoosh" volume={0.35} />
      <div style={{ position: "absolute", top: 110, left: 40, right: 40, textAlign: "center", textShadow: shadow }}>
        <Pop>
          <div
            style={{
              display: "inline-block",
              background: "#fff",
              color: th.accent,
              fontWeight: 700,
              fontSize: 42,
              letterSpacing: 3,
              padding: "10px 34px",
              borderRadius: 999,
              textShadow: "none",
            }}
          >
            VIBE {i + 1}/5
          </div>
        </Pop>
        <Pop delay={4}>
          <div style={{ ...display, fontSize: 104, lineHeight: 1.05, marginTop: 18, whiteSpace: "nowrap" }}>
            {th.title} {th.emoji}
          </div>
        </Pop>
        <Pop delay={9}>
          <div style={{ fontSize: 44, fontWeight: 500, color: C.marigoldSoft, marginTop: 10 }}>
            {th.line} · <b style={{ color: "#fff" }}>{th.colour}</b>
          </div>
        </Pop>
        <Pop delay={12} style={{ marginTop: 26 }}>
          <Swatches active={i} />
        </Pop>
      </div>
      <div
        style={{
          position: "absolute",
          top: 590,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          transform: `translateY(${(1 - rise) * 900 + float}px) rotate(${(1 - rise) * 10 + Math.sin(frame / 20) * 1.2}deg)`,
        }}
      >
        <DocCard doc={bio(th.accent)} width={620} style={{ position: "relative", boxShadow: `0 50px 110px rgba(0,0,0,0.55), 0 0 0 6px ${C.marigold}` }} />
      </div>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ */
/* Recap: pick your number                                             */
/* ------------------------------------------------------------------ */
const TILE_W = 300;
const TILE_H = 440;

function Tile({ i }: { i: number }) {
  const frame = useCurrentFrame();
  const th = THEMES[i]!;
  const s = useSpring(14 + i * 7, 11);
  const k = TILE_W / W;
  return (
    <div
      style={{
        width: TILE_W,
        height: TILE_H,
        borderRadius: 34,
        overflow: "hidden",
        position: "relative",
        border: "5px solid #fff",
        boxShadow: "0 30px 60px rgba(0,0,0,0.5)",
        transform: `scale(${s}) rotate(${(1 - s) * 14 + Math.sin(frame / 18 + i) * 1.5}deg)`,
        opacity: s,
      }}
    >
      <div style={{ position: "absolute", left: 0, top: -(H * k - TILE_H) / 2, width: W, height: H, transform: `scale(${k})`, transformOrigin: "top left" }}>
        <World id={th.world} t={frame + 40} />
      </div>
      <div style={{ position: "absolute", top: 70, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <DocCard doc={bio(th.accent)} width={200} style={{ position: "relative", borderRadius: 14, boxShadow: "0 20px 40px rgba(0,0,0,0.5)" }} />
      </div>
      <div
        style={{
          position: "absolute",
          top: 14,
          left: 14,
          width: 76,
          height: 76,
          borderRadius: 999,
          background: "#fff",
          color: th.accent,
          fontSize: 50,
          fontWeight: 700,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 8px 20px rgba(0,0,0,0.4)",
        }}
      >
        {i + 1}
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          padding: "14px 10px",
          background: "rgba(0,0,0,0.55)",
          color: "#fff",
          fontSize: 28,
          fontWeight: 600,
          textAlign: "center",
          whiteSpace: "nowrap",
        }}
      >
        {th.title} {th.emoji}
      </div>
    </div>
  );
}

function Recap() {
  const frame = useCurrentFrame();
  const pulse = 1 + 0.05 * Math.sin(frame / 4);
  return (
    <AbsoluteFill style={{ alignItems: "center", color: C.cream }}>
      <Sfx at={0} name="whoosh" volume={0.4} />
      {THEMES.map((_, i) => (
        <Sfx key={i} at={14 + i * 7} name="pop" volume={0.7} />
      ))}
      <Sfx at={60} name="ding" volume={0.6} />
      <div style={{ position: "absolute", top: 150, left: 40, right: 40, textAlign: "center", textShadow: shadow }}>
        <Pop>
          <div style={{ ...display, fontSize: 104, lineHeight: 1.05 }}>Aapka number?</div>
        </Pop>
        <Pop delay={5}>
          <div style={{ fontSize: 46, fontWeight: 500, color: C.marigoldSoft, marginTop: 12 }}>Ek hi biodata, 5 vibes ✨</div>
        </Pop>
      </div>
      <div style={{ position: "absolute", top: 420, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
        <div style={{ display: "flex", gap: 30 }}>
          {[0, 1, 2].map((i) => (
            <Tile key={i} i={i} />
          ))}
        </div>
        <div style={{ display: "flex", gap: 30 }}>
          {[3, 4].map((i) => (
            <Tile key={i} i={i} />
          ))}
        </div>
      </div>
      <Pop delay={60} style={{ position: "absolute", top: 1380 }}>
        <Chip style={{ fontSize: 56, padding: "26px 50px", transform: `scale(${pulse})` }}>
          💬 Comment karo: <b style={{ color: "#8B1E3F" }}>1, 2, 3, 4 ya 5</b>
        </Chip>
      </Pop>
      <Pop delay={76} style={{ position: "absolute", top: 1500 }}>
        <div style={{ fontSize: 40, fontWeight: 500, textShadow: shadow }}>+ Lotus template ke 5 aur colours 🌸</div>
      </Pop>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ */
/* CTA                                                                 */
/* ------------------------------------------------------------------ */
function Cta() {
  const frame = useCurrentFrame();
  const logo = useSpring(0, 10);
  const pulse = 1 + 0.04 * Math.sin(frame / 5);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", color: C.cream, textAlign: "center", paddingBottom: 200 }}>
      <Sfx at={0} name="shimmer" volume={0.5} />
      <Sfx at={22} name="ding" volume={0.6} />
      <Pop>
        <div style={{ ...display, fontSize: 76, marginBottom: 40, textShadow: shadow }}>
          Apna vibe, <span style={{ color: C.marigold, fontStyle: "italic", fontWeight: 400 }}>apna biodata</span> ✨
        </div>
      </Pop>
      <div style={{ transform: `scale(${logo}) rotate(${(1 - logo) * -20}deg)` }}>
        <Logo size={210} />
      </div>
      <Pop delay={8}>
        <div style={{ ...display, fontSize: 160, marginTop: 24, lineHeight: 1, textShadow: shadow }}>
          {site.name}
          <sup style={{ fontSize: 56, verticalAlign: "top", marginLeft: 6 }}>{site.trademark}</sup>
        </div>
      </Pop>
      <Pop delay={14}>
        <div style={{ fontSize: 46, marginTop: 24, textShadow: shadow }}>
          English + हिन्दी Biodata{LAUNCH_OFFER ? <b style={{ color: C.marigold }}> · FREE</b> : null}
        </div>
      </Pop>
      <Pop delay={22}>
        <div
          style={{
            marginTop: 50,
            background: C.marigold,
            color: C.ink,
            fontSize: 44,
            fontWeight: 700,
            padding: "28px 50px",
            borderRadius: 999,
            transform: `scale(${pulse})`,
            boxShadow: "0 25px 60px rgba(249,185,73,0.45)",
          }}
        >
          {siteHost}
        </div>
      </Pop>
      <Pop delay={30}>
        <div style={{ fontSize: 42, marginTop: 44, color: C.marigoldSoft, textShadow: shadow }}>🔖 Save karo · 💬 Apna number batao</div>
      </Pop>
    </AbsoluteFill>
  );
}

const SCENES: [number, number, () => ReactNode][] = [
  [0, BAR, Hook],
  ...THEMES.map((_, i): [number, number, () => ReactNode] => [THEME_START + i * BAR, BAR, () => <Theme i={i} />]),
  [RECAP_START, RECAP_LEN, Recap],
  [CTA_START, CTA_LEN, Cta],
];

export function VibeCheck() {
  useFonts();
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, VIBE_FRAMES], [0, 100]);
  return (
    <AbsoluteFill style={{ ...rootVars, background: "#12060d" }}>
      <WorldLayer />
      {/* Original music, synthesized in scripts/make-audio.mjs (96 BPM: 1 bar = 1 scene) */}
      <Html5Audio
        src={staticFile("audio/music-santoor-pop.wav")}
        volume={(f) => 0.4 * interpolate(f, [0, 6, VIBE_FRAMES - 30, VIBE_FRAMES], [0, 1, 1, 0], clamp)}
      />
      {SCENES.map(([from, dur, Scene]) => (
        <Sequence key={from} from={from} durationInFrames={dur}>
          <Fade dur={dur}>
            <Scene />
          </Fade>
        </Sequence>
      ))}
      <div style={{ position: "absolute", top: 40, left: 60, right: 60, height: 8, borderRadius: 8, background: "rgba(255,255,255,0.2)" }}>
        <div style={{ width: `${progress}%`, height: "100%", borderRadius: 8, background: C.marigold }} />
      </div>
      <Img src={PHOTO} style={{ display: "none" }} />
    </AbsoluteFill>
  );
}
