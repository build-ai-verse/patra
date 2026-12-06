import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Easing, Html5Audio, Sequence, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import type { DocumentPayload, TemplateId } from "@/lib/templates";
import { BASE_PRICE_INR, PREMIUM_PRICE_INR } from "@/lib/templates";
import { getResumePreset } from "@/lib/resume-presets";
import { C, DocCard, LAUNCH_OFFER, Logo, rootVars, siteHost, useFonts } from "../Promo";
import { Golu, type Arm, type Item, type Outfit, type Pose } from "./Golu";
import voice from "./golu-voice.json";

/**
 * Short #5: cartoon skit. Golu (original rigged 2D character, see Golu.tsx) walks into an interview,
 * panics when HR asks for his resume, opens Patra and transforms through the NEW ready profiles:
 * ITI Electrician → Electrical Engineer → B.Com → AI Engineer (Premium template), then the ₹5 price
 * drops into his hands and he gets hired. Babble voice + lip-sync share golu-voice.json.
 * Music is 120 BPM (1 beat = 15 frames), every costume change lands on a beat. Idea log: ../../SHORTS.md
 */

const T = { stop: 45, boss: 50, shock: 82, phone: 120, iti: 210, ee: 300, bcom: 390, ai: 480, price: 600, hired: 705, cta: 795 };
export const GOLU_FRAMES = 885; // 29.5 s
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.inOut(Easing.cubic);
const lerp = (f: number, a: number, b: number, v0: number, v1: number) => interpolate(f, [a, b], [v0, v1], { ...clamp, easing: ease });

type Line = { who: string; at: number; syl: number; mood: string };
const LINES = voice.lines as Line[];
const SYL = voice.sylFrames;

/** 0..1 mouth opening for `who` at frame f, matching the synthesized babble syllables. */
function talk(f: number, who: string) {
  for (const l of LINES) {
    if (l.who !== who) continue;
    const local = f - l.at;
    const dur = (l.syl + 0.5) * SYL;
    if (local < 0 || local >= dur) continue;
    const k = Math.floor(local / SYL);
    const ph = (local % SYL) / SYL;
    return Math.sin(Math.PI * ph) ** 0.7 * (0.55 + 0.45 * random(`${l.at}-${k}`));
  }
  return 0;
}

/** Parabolic hop starting at `at`; returns [lift, squash]. */
function hop(f: number, at: number, h = 70, dur = 14): [number, number] {
  const l = f - at;
  if (l >= 0 && l < dur) return [-h * 4 * (l / dur) * (1 - l / dur), 0];
  if (l >= dur && l < dur + 7) return [0, 1 - (l - dur) / 7];
  return [0, 0];
}

const COSTUMES: { at: number; outfit: Exclude<Outfit, "casual">; item: Item; armR: (l: number) => Arm; armL: (l: number) => Arm }[] = [
  { at: T.iti, outfit: "iti", item: "screwdriver", armR: (l) => ({ raise: 150, bend: 12 + 6 * Math.sin(l * 0.3) }), armL: () => ({ raise: 40, bend: 80 }) },
  { at: T.ee, outfit: "ee", item: "thumb", armR: (l) => ({ raise: 38, bend: 112 + 6 * Math.sin(l * 0.4) }), armL: () => ({ raise: 40, bend: 80 }) },
  { at: T.bcom, outfit: "bcom", item: "calculator", armR: () => ({ raise: 22, bend: 112 }), armL: () => ({ raise: 40, bend: 80 }) },
  {
    at: T.ai,
    outfit: "ai",
    item: "laptop",
    armR: () => ({ raise: 18, bend: 104 }),
    armL: (l) => (l > 36 ? { raise: 150 + 18 * Math.sin(l * 0.5), bend: 15 } : { raise: 40, bend: 80 }),
  },
];

function outfitAt(f: number): Outfit {
  // The swap happens mid-poof (6 frames in), hidden by the smoke.
  let o: Outfit = "casual";
  for (const c of COSTUMES) if (f >= c.at + 6) o = c.outfit;
  return o;
}

function poseAt(f: number): Pose {
  const p: Pose = {
    x: 540,
    y: 1490,
    s: 0.95,
    walkPhase: 0,
    walkAmp: 0,
    lift: 0,
    squash: 0,
    lean: 0,
    headTilt: Math.sin(f * 0.07) * 2,
    armL: { raise: 8, bend: 12 },
    armR: { raise: 8, bend: 12 },
    brow: 0,
    eyes: 1,
    happyEyes: false,
    look: 0,
    smile: 0.6,
    mouth: talk(f, "golu"),
    sweat: 0,
    blink: [17, 64, 131, 199, 262, 351, 437, 545, 668, 770, 850].some((b) => f >= b && f < b + 4) ? 1 : 0,
    itemR: "none",
    outfit: outfitAt(f),
    frame: f,
  };
  // Beat bounce (120 BPM = every 15 frames) once the music drops.
  const beat = f >= T.iti && f < T.price ? -Math.abs(Math.sin((f * Math.PI) / 15)) * 10 : 0;

  if (f < T.stop) {
    // Walk in, confident.
    p.x = interpolate(f, [0, T.stop], [-170, 540], { ...clamp, easing: Easing.out(Easing.quad) });
    p.walkPhase = f * 0.42;
    p.walkAmp = interpolate(f, [T.stop - 8, T.stop], [1, 0], clamp);
    p.lift = -Math.abs(Math.sin(p.walkPhase)) * 14 * p.walkAmp;
    p.armL = { raise: 8 + 22 * Math.sin(p.walkPhase) * p.walkAmp, bend: 16 };
    p.armR = { raise: 8 - 22 * Math.sin(p.walkPhase) * p.walkAmp, bend: 16 };
    p.smile = 0.9;
    p.lean = 4 * p.walkAmp;
    p.look = 0.3;
  } else if (f < T.shock) {
    const w = f - T.stop;
    // Wave hello, then turn to listen to HR.
    p.armR = w < 26 ? { raise: lerp(w, 0, 6, 8, 150), bend: 22 + 26 * Math.sin(w * 0.6) } : { raise: lerp(w, 26, 32, 150, 8), bend: 12 };
    p.smile = f < T.boss + 10 ? 0.9 : 0.3;
    p.look = f >= T.boss ? 0.9 : 0;
    p.headTilt = f >= T.boss ? 5 : 0;
    p.brow = f >= T.boss + 16 ? 0.4 : 0;
  } else if (f < T.phone) {
    // SHOCK: jump, huge eyes, sweat, hands to face, trembling.
    const [lift, squash] = hop(f, T.shock, 90, 12);
    p.lift = lift;
    p.squash = squash;
    p.x = 540 + Math.sin(f * 2.1) * 5;
    p.eyes = 1.5;
    p.brow = 1;
    p.smile = -0.8;
    p.sweat = 1;
    p.look = 0.6;
    p.armL = { raise: 30, bend: 140 };
    p.armR = { raise: 30, bend: 140 };
  } else if (f < T.iti) {
    // Phone: from worry to "arre wah!".
    const happy = f >= 150;
    const [lift, squash] = hop(f, 152, 50, 12);
    p.lift = lift;
    p.squash = squash;
    p.armR = { raise: lerp(f, T.phone, T.phone + 8, 8, 28), bend: lerp(f, T.phone, T.phone + 8, 12, 118) };
    p.itemR = "phone";
    p.look = 0.5;
    p.headTilt = 4;
    p.eyes = happy ? 1.15 : 1;
    p.brow = happy ? -0.2 : 0.6;
    p.smile = happy ? 1 : -0.2;
    p.sweat = happy ? 0 : 0.6;
    p.x = lerp(f, T.iti - 16, T.iti, 540, 330);
    p.happyEyes = f >= 176 && f < 196;
  } else if (f < T.price) {
    const c = [...COSTUMES].reverse().find((x) => f >= x.at)!;
    const l = f - c.at;
    const [lift, squash] = hop(f, c.at + 6, 80, 14);
    p.x = 330;
    p.lift = lift + beat;
    p.squash = squash;
    p.itemR = c.item;
    p.armR = c.armR(l);
    p.armL = c.armL(l);
    p.smile = 1;
    p.brow = -0.3;
    p.look = 0.4;
    p.happyEyes = l > 60 && l < 74;
    p.x = f >= T.price - 14 ? lerp(f, T.price - 14, T.price, 330, 540) : 330;
  } else if (f < T.hired) {
    // Price: catch the giant ₹5 coin overhead.
    const l = f - T.price;
    p.armL = { raise: lerp(l, 0, 12, 8, 158), bend: 18 };
    p.armR = { raise: lerp(l, 0, 12, 8, 158), bend: 18 };
    const [lift, squash] = hop(f, T.price + 30, 0, 1);
    p.lift = lift;
    p.squash = l >= 30 && l < 40 ? 1 - (l - 30) / 10 : squash;
    p.eyes = l > 30 && l < 60 ? 1.45 : 1.1;
    p.smile = 1;
    p.look = 0;
    p.headTilt = -3;
  } else if (f < T.cta) {
    // Hired: dance!
    const l = f - T.hired;
    p.lift = -Math.abs(Math.sin((l * Math.PI) / 15)) * 70;
    p.squash = Math.abs(Math.sin((l * Math.PI) / 15)) < 0.25 ? 0.8 : 0;
    p.armL = { raise: 140 + 30 * Math.sin(l * 0.42), bend: 25 };
    p.armR = { raise: 140 - 30 * Math.sin(l * 0.42), bend: 25 };
    p.lean = Math.sin(l * 0.21) * 8;
    p.smile = 1;
    p.happyEyes = true;
  } else {
    // CTA: wave and point at the link.
    const l = f - T.cta;
    p.s = 0.86;
    p.armR = { raise: lerp(l, 0, 8, 8, 150), bend: 0 };
    p.armL = { raise: 130, bend: 22 + 26 * Math.sin(l * 0.6) };
    p.look = 0.4;
    p.headTilt = -6;
    p.smile = 1;
  }
  if (p.blink && !p.happyEyes && p.eyes < 1.3) p.blink = 1;
  else p.blink = 0;
  return p;
}

/* ------------------------------------------------------------------ */
/* Backgrounds                                                         */
/* ------------------------------------------------------------------ */
const BGS: [number, string, string][] = [
  [0, "#FFEBD0", "#F9CF95"],
  [T.iti, "#FEF08A", "#F59E0B"],
  [T.ee, "#BAE6FD", "#0284C7"],
  [T.bcom, "#FFE4E6", "#BE123C"],
  [T.ai, "#312E81", "#0B0820"],
  [T.price, "#FEF3C7", "#F59E0B"],
  [T.hired, "#BBF7D0", "#15803D"],
  [T.cta, "#7A1C3A", "#3F0E20"],
];

function Room({ f }: { f: number }) {
  const decor = interpolate(f, [T.iti - 6, T.iti], [1, 0], clamp);
  const ai = f >= T.ai + 4 && f < T.price;
  const rays = f >= T.iti && f < T.cta;
  const center = poseAt(f);
  return (
    <AbsoluteFill>
      {BGS.map(([at, top, bottom]) => (
        <AbsoluteFill
          key={at}
          style={{ background: `linear-gradient(180deg, ${top} 0%, ${bottom} 100%)`, opacity: at === 0 ? 1 : interpolate(f, [at, at + 6], [0, 1], clamp) }}
        />
      ))}
      {ai
        ? Array.from({ length: 40 }, (_, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: random(`sx${i}`) * 1080,
                top: random(`sy${i}`) * 1400,
                width: 6,
                height: 6,
                borderRadius: 6,
                background: i % 3 ? "#E9D5FF" : "#22D3EE",
                opacity: 0.3 + 0.7 * Math.abs(Math.sin(f * 0.1 + i)),
              }}
            />
          ))
        : null}
      {rays ? (
        <div
          style={{
            position: "absolute",
            left: center.x - 900,
            top: center.y - 450 - 900,
            width: 1800,
            height: 1800,
            borderRadius: 1800,
            background: `repeating-conic-gradient(from ${f * 0.8}deg, rgba(255,255,255,${ai ? 0.1 : 0.22}) 0deg 9deg, transparent 9deg 18deg)`,
            maskImage: "radial-gradient(circle, black 15%, transparent 65%)",
            WebkitMaskImage: "radial-gradient(circle, black 15%, transparent 65%)",
          }}
        />
      ) : null}
      {/* Office decor for the interview: window, clock, plant */}
      <div style={{ opacity: decor }}>
        <div style={{ position: "absolute", left: 70, top: 640, width: 260, height: 330, borderRadius: 18, background: "linear-gradient(#93C5FD, #DBEAFE)", border: `10px solid #fff`, boxShadow: "0 12px 30px rgba(0,0,0,0.15)" }}>
          {[40, 110, 170].map((x, i) => (
            <div key={x} style={{ position: "absolute", left: x, bottom: 0, width: 50, height: 90 + i * 50, background: "#64748B", opacity: 0.6 }} />
          ))}
        </div>
        <svg style={{ position: "absolute", left: 800, top: 640 }} width={190} height={190} viewBox="-100 -100 200 200">
          <circle r={88} fill="#fff" stroke={C.ink} strokeWidth={10} />
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={i} x={-3} y={-78} width={6} height={14} fill={C.ink} transform={`rotate(${i * 30})`} />
          ))}
          <rect x={-5} y={-50} width={10} height={54} rx={5} fill={C.ink} transform={`rotate(${Math.floor(f / 15) * 30 + 300})`} />
          <rect x={-3} y={-70} width={6} height={74} rx={3} fill="#DC2626" transform={`rotate(${Math.floor(f / 15) * 90})`} />
          <circle r={9} fill={C.ink} />
        </svg>
        <div style={{ position: "absolute", left: 870, top: 1240, width: 120, height: 150, borderRadius: "0 0 30px 30px", background: "#B45309" }} />
        {[-50, -10, 30, 60].map((r, i) => (
          <div key={i} style={{ position: "absolute", left: 905, top: 1110, width: 50, height: 150, borderRadius: "50% 50% 50% 50% / 80% 80% 20% 20%", background: i % 2 ? "#16A34A" : "#22C55E", transform: `rotate(${r}deg)`, transformOrigin: "50% 100%" }} />
        ))}
      </div>
      {/* floor */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1470, bottom: 0, background: "rgba(0,0,0,0.14)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1470, height: 8, background: "rgba(255,255,255,0.35)" }} />
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ */
/* UI pieces                                                           */
/* ------------------------------------------------------------------ */
function pop(f: number, at: number) {
  return interpolate(f - at, [0, 6, 10], [0, 1.12, 1], clamp);
}

function Sticker({ children, rot = -2, bg = "#fff", color = C.ink, size = 78, style }: { children: ReactNode; rot?: number; bg?: string; color?: string; size?: number; style?: CSSProperties }) {
  return (
    <div
      style={{
        display: "inline-block",
        background: bg,
        color,
        fontSize: size,
        fontWeight: 700,
        lineHeight: 1.12,
        padding: "20px 38px",
        borderRadius: 30,
        border: `6px solid ${C.ink}`,
        boxShadow: `10px 12px 0 ${C.ink}`,
        transform: `rotate(${rot}deg)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function Top({ f, at, until, children, top = 150 }: { f: number; at: number; until: number; children: ReactNode; top?: number }) {
  if (f < at || f >= until) return null;
  const s = pop(f, at);
  const out = interpolate(f, [until - 5, until], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top, left: 40, right: 40, textAlign: "center", transform: `scale(${s * out})` }}>{children}</div>
  );
}

function Bubble({ f, who, at, until, text, x, y, tail = "left" }: { f: number; who: string; at: number; until: number; text: string; x: number; y: number; tail?: "left" | "right" }) {
  if (f < at || f >= until) return null;
  const s = pop(f, at) * interpolate(f, [until - 4, until], [1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        // A right-tailed bubble sits to the LEFT of x (it ends at x).
        transform: `${tail === "right" ? "translateX(-100%) " : ""}scale(${s})`,
        transformOrigin: tail === "left" ? "0% 100%" : "100% 100%",
        background: "#fff",
        border: `5px solid ${C.ink}`,
        borderRadius: 34,
        padding: "16px 28px",
        fontSize: 48,
        fontWeight: 700,
        color: C.ink,
        whiteSpace: "nowrap",
        boxShadow: "0 12px 30px rgba(0,0,0,0.2)",
      }}
      data-who={who}
    >
      {text}
      <div
        style={{
          position: "absolute",
          bottom: -26,
          [tail === "left" ? "left" : "right"]: 40,
          width: 0,
          height: 0,
          borderLeft: "18px solid transparent",
          borderRight: "18px solid transparent",
          borderTop: `28px solid ${C.ink}`,
        }}
      />
    </div>
  );
}

/** Off-screen HR, peeking in from the right edge with a talking avatar. */
function Hr({ f, at, until, text }: { f: number; at: number; until: number; text: string }) {
  if (f < at - 6 || f >= until) return null;
  const slide = interpolate(f, [at - 6, at + 2, until - 6, until], [200, 0, 0, 200], { ...clamp, easing: ease });
  const m = talk(f, "boss");
  return (
    <div style={{ position: "absolute", right: -30 - slide, top: 470 }}>
      <svg width={220} height={220} viewBox="-110 -110 220 220">
        <circle r={100} fill="#334155" stroke={C.ink} strokeWidth={8} />
        <circle cy={-10} r={58} fill="#E0AC80" stroke={C.ink} strokeWidth={6} />
        <path d="M-58 -24 C-60 -80 60 -80 58 -24 C40 -50 -40 -50 -58 -24Z" fill="#6B7280" stroke={C.ink} strokeWidth={5} />
        <rect x={-38} y={-26} width={30} height={20} rx={6} fill="none" stroke={C.ink} strokeWidth={5} />
        <rect x={8} y={-26} width={30} height={20} rx={6} fill="none" stroke={C.ink} strokeWidth={5} />
        <ellipse cy={22} rx={14 + 4 * m} ry={3 + 12 * m} fill="#5B1717" />
        <path d="M-12 50 L12 50 L6 100 L-6 100Z" fill="#DC2626" />
      </svg>
      <div style={{ position: "absolute", right: 240, top: -30, transform: `scale(${pop(f, at)})`, transformOrigin: "100% 50%" }}>
        <div style={{ background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 36, padding: "18px 30px", fontSize: 54, fontWeight: 700, color: C.ink, whiteSpace: "nowrap", boxShadow: `8px 10px 0 ${C.ink}` }}>
          {text}
        </div>
      </div>
    </div>
  );
}

function Poof({ f, at, x, y }: { f: number; at: number; x: number; y: number }) {
  const l = f - at;
  if (l < 0 || l > 18) return null;
  const grow = interpolate(l, [0, 7], [0.2, 1.15], { ...clamp, easing: Easing.out(Easing.back(2)) });
  const fade = interpolate(l, [9, 18], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: fade }}>
      {Array.from({ length: 11 }, (_, i) => {
        const a = (i / 11) * Math.PI * 2;
        const r = 150 + random(`pr${i}`) * 90;
        const size = 200 + random(`ps${i}`) * 140;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: Math.cos(a) * r * grow * 0.8 - size / 2,
              top: Math.sin(a) * r * grow * 1.3 - size / 2,
              width: size * grow,
              height: size * grow,
              borderRadius: 999,
              background: "radial-gradient(circle at 35% 35%, #fff, #E5E7EB)",
              boxShadow: "0 8px 0 rgba(0,0,0,0.08)",
            }}
          />
        );
      })}
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2 + 0.3;
        const r = 320 * grow;
        return (
          <div key={`s${i}`} style={{ position: "absolute", left: Math.cos(a) * r, top: Math.sin(a) * r * 1.2, fontSize: 64, transform: `rotate(${l * 20}deg)` }}>
            ✦
          </div>
        );
      })}
    </div>
  );
}

function Confetti({ f, at }: { f: number; at: number }) {
  const l = f - at;
  if (l < 0 || l > 110) return null;
  const colors = ["#F43F5E", "#F59E0B", "#22C55E", "#3B82F6", "#A855F7", "#FDE047"];
  return (
    <>
      {Array.from({ length: 90 }, (_, i) => {
        const x0 = random(`cx${i}`) * 1080;
        const vy = 9 + random(`cv${i}`) * 9;
        const y = -60 + l * vy - random(`cd${i}`) * 500;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x0 + Math.sin(l * 0.15 + i) * 40,
              top: y,
              width: 18,
              height: 30,
              background: colors[i % colors.length],
              transform: `rotate(${l * (6 + (i % 7)) + i * 40}deg)`,
              borderRadius: 4,
            }}
          />
        );
      })}
    </>
  );
}

function resumeDoc(templateId: TemplateId, presetId: string, accent: string): DocumentPayload {
  return { templateId, accent, data: getResumePreset(presetId)!.data } as DocumentPayload;
}

type Card = { at: number; icon: string; title: string; entry: DocumentPayload; pro: DocumentPayload; line: string; premium?: boolean };
const CARDS: Card[] = [
  { at: T.iti, icon: "🔧", title: "ITI Electrician", entry: resumeDoc("resume-classic", "iti-entry", "#1E3A8A"), pro: resumeDoc("resume-classic", "iti-experienced", "#881337"), line: "Ready! 🔧" },
  { at: T.ee, icon: "⚡", title: "Electrical Engineer", entry: resumeDoc("resume-classic", "ee-entry", "#0F766E"), pro: resumeDoc("resume-modern", "ee-experienced", "#0F3D5E"), line: "Power ON! ⚡" },
  { at: T.bcom, icon: "💼", title: "B.Com", entry: resumeDoc("resume-classic", "bcom-entry", "#881337"), pro: resumeDoc("resume-modern", "bcom-experienced", "#7F1D1D"), line: "Hisaab pakka! 💼" },
  { at: T.ai, icon: "🤖", title: "AI Engineer", entry: resumeDoc("resume-ai", "ai-ml-entry", "#0891B2"), pro: resumeDoc("resume-ai", "ai-genai-experienced", "#7C3AED"), line: "Premium! ✨", premium: true },
];

function CostumeScene({ f, c, until }: { f: number; c: Card; until: number }) {
  if (f < c.at || f >= until) return null;
  const l = f - c.at;
  const inX = interpolate(l, [4, 16], [700, 0], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  const out = interpolate(f, [until - 6, until], [1, 0], clamp);
  const sway = Math.sin(f * 0.08) * 1.5;
  const chip = (i: number, text: string) => (
    <div
      key={text}
      style={{
        display: "inline-block",
        margin: "0 10px",
        padding: "12px 26px",
        borderRadius: 999,
        background: c.premium ? "#FDE68A" : "#fff",
        border: `5px solid ${C.ink}`,
        fontSize: 40,
        fontWeight: 700,
        color: C.ink,
        transform: `scale(${pop(f, c.at + 14 + i * 8)})`,
      }}
    >
      {text}
    </div>
  );
  return (
    <>
      <div style={{ position: "absolute", top: 130, left: 30, right: 30, textAlign: "center", opacity: out }}>
        {c.premium ? (
          <div
            style={{
              display: "inline-block",
              marginBottom: 22,
              padding: "10px 34px",
              borderRadius: 999,
              fontSize: 44,
              fontWeight: 700,
              color: "#3B0764",
              background: `linear-gradient(100deg, #F59E0B 0%, #FDE68A ${((l * 4) % 140) - 20}%, #F59E0B 100%)`,
              border: `5px solid ${C.ink}`,
              transform: `scale(${pop(f, c.at + 2)}) rotate(-3deg)`,
            }}
          >
            👑 PREMIUM · ₹{PREMIUM_PRICE_INR}
          </div>
        ) : null}
        <div style={{ transform: `scale(${pop(f, c.at + 4)})` }}>
          <Sticker bg={c.premium ? "#4C1D95" : "#fff"} color={c.premium ? "#fff" : C.ink} rot={c.premium ? 2 : -2}>
            {c.icon} {c.title}
          </Sticker>
        </div>
        <div style={{ marginTop: 34 }}>
          {chip(0, "🎓 Student")}
          {chip(1, "👔 Professional")}
        </div>
      </div>
      <div style={{ position: "absolute", left: 560 + inX, top: 640, opacity: out }}>
        <div style={{ position: "absolute", transform: `rotate(${-9 + sway}deg)`, left: 0, top: 30 }}>
          <DocCard doc={c.entry} width={300} style={{ position: "relative", borderRadius: 22, boxShadow: "0 30px 60px rgba(0,0,0,0.35)" }} />
        </div>
        <div style={{ position: "absolute", transform: `rotate(${6 - sway}deg)`, left: 110, top: 70 }}>
          <DocCard
            doc={c.pro}
            width={320}
            style={{ position: "relative", borderRadius: 22, boxShadow: c.premium ? "0 0 0 6px #FDE68A, 0 0 80px rgba(167,139,250,0.9)" : "0 30px 60px rgba(0,0,0,0.4)" }}
          />
        </div>
      </div>
    </>
  );
}

function PhoneMock({ f }: { f: number }) {
  if (f < T.phone + 20 || f >= T.iti) return null;
  const s = pop(f, T.phone + 20) * interpolate(f, [T.iti - 6, T.iti], [1, 0], clamp);
  const rows: [string, string, boolean][] = [
    ["🔧", "ITI Electrician", false],
    ["⚡", "Electrical Engineer", false],
    ["💼", "B.Com", false],
    ["🤖", "AI Engineer", true],
  ];
  return (
    <div style={{ position: "absolute", left: 610, top: 560, transform: `scale(${s}) rotate(4deg)`, transformOrigin: "0% 100%" }}>
      <div style={{ width: 420, borderRadius: 48, background: "#111827", padding: 18, boxShadow: "0 30px 60px rgba(0,0,0,0.35)" }}>
        <div style={{ borderRadius: 34, background: C.cream, padding: "26px 22px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 34, fontWeight: 700, color: C.maroon }}>
            <Logo size={52} /> Ready profiles
          </div>
          {rows.map(([icon, name, premium], i) => (
            <div
              key={name}
              style={{
                marginTop: 14,
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "14px 16px",
                borderRadius: 18,
                fontSize: 30,
                fontWeight: 700,
                color: premium ? "#fff" : C.ink,
                background: premium ? "linear-gradient(90deg, #6D28D9, #0891B2)" : "#fff",
                border: "3px solid #E7D3B5",
                transform: `translateX(${(1 - pop(f, T.phone + 30 + i * 8)) * 300}px)`,
                opacity: pop(f, T.phone + 30 + i * 8) > 0 ? 1 : 0,
              }}
            >
              <span>{icon}</span>
              <span style={{ flex: 1 }}>{name}</span>
              {premium ? <span style={{ fontSize: 22, background: "#FDE68A", color: "#3B0764", borderRadius: 999, padding: "4px 10px" }}>PRO</span> : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Coin({ f }: { f: number }) {
  if (f < T.price || f >= T.hired) return null;
  const l = f - T.price;
  const y = interpolate(l, [0, 30], [-400, 470], { ...clamp, easing: Easing.in(Easing.quad) });
  const bounce = l >= 30 ? -Math.abs(Math.sin((l - 30) * 0.35)) * 30 * Math.exp(-(l - 30) / 15) : 0;
  const spin = Math.cos(l * 0.35);
  const out = interpolate(f, [T.hired - 6, T.hired], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 540 - 165, top: y + bounce, opacity: out }}>
      <div
        style={{
          width: 330,
          height: 330,
          borderRadius: 999,
          background: "radial-gradient(circle at 35% 30%, #FFF7CC, #FBBF24 45%, #B45309 100%)",
          border: `10px solid ${C.ink}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scaleX(${l < 30 ? Math.max(0.15, Math.abs(spin)) : 1})`,
          boxShadow: "0 0 90px rgba(251,191,36,0.9)",
        }}
      >
        <span style={{ fontSize: 150, fontWeight: 700, color: "#7C2D12" }}>₹{BASE_PRICE_INR}</span>
      </div>
    </div>
  );
}

function Sfx({ at, name, volume = 0.8 }: { at: number; name: string; volume?: number }) {
  return (
    <Sequence from={at} durationInFrames={60} layout="none">
      <Html5Audio src={staticFile(`audio/sfx-${name}.wav`)} volume={volume} />
    </Sequence>
  );
}

const SFX: [number, string, number?][] = [
  [2, "pop", 0.6],
  ...[4, 12, 20, 28, 36, 43].map((at): [number, string, number] => [at, "step", 0.55]),
  [T.boss - 4, "whoosh", 0.4],
  [T.shock, "boing", 0.9],
  [T.shock + 2, "wrong", 0.35],
  [T.phone + 4, "notify", 0.7],
  ...[0, 1, 2, 3].map((i): [number, string, number] => [T.phone + 30 + i * 8, "pop", 0.45]),
  [152, "correct", 0.5],
  ...CARDS.flatMap((c): [number, string, number][] => [
    [c.at, "poof", 0.9],
    [c.at + 6, "whoosh", 0.45],
    ...(c.premium ? ([[c.at, "boom", 0.6], [c.at + 8, "shimmer", 0.7]] as [number, string, number][]) : []),
    ...(c.at === T.iti || c.at === T.ee ? ([[c.at + 10, "zap", 0.55]] as [number, string, number][]) : []),
    ...(c.at === T.bcom ? ([[c.at + 12, "kaching", 0.35]] as [number, string, number][]) : []),
  ]),
  [T.price, "slide", 0.6],
  [T.price + 30, "kaching", 0.9],
  [T.price + 48, "stamp", 0.6],
  [T.hired, "pop", 0.6],
  [T.hired + 2, "correct", 0.6],
  [T.hired + 22, "stamp", 0.8],
  [T.cta, "whoosh", 0.5],
  [T.cta + 10, "shimmer", 0.5],
];

export function GoluSkit() {
  useFonts();
  const f = useCurrentFrame();
  const p = poseAt(f);
  const headTop = p.y + p.lift - 820 * p.s;
  const progress = interpolate(f, [0, GOLU_FRAMES], [0, 100]);
  const golu = LINES.filter((l) => l.who === "golu");
  const goluText: Record<number, string> = {
    90: "Woh… resume… 😰",
    160: "Arre wah! 🤩",
    640: `Sirf ₹${BASE_PRICE_INR}?! 🤯`,
    742: "Yesss! 🕺",
    812: "Abhi banao! 👆",
    ...Object.fromEntries(CARDS.map((c, i) => [golu.find((l) => l.at > c.at)?.at ?? 0, CARDS[i]!.line])),
  };

  return (
    <AbsoluteFill style={{ ...rootVars, background: "#000", overflow: "hidden" }}>
      <Room f={f} />

      {/* Music + babble voice (both synthesized in scripts/make-audio.mjs) */}
      <Html5Audio src={staticFile("audio/music-golu-bounce.wav")} volume={(x) => 0.4 * interpolate(x, [0, 4, GOLU_FRAMES - 20, GOLU_FRAMES], [0, 1, 1, 0], clamp)} />
      <Html5Audio src={staticFile("audio/voice-golu.wav")} volume={0.95} />
      {SFX.map(([at, name, v], i) => (
        <Sfx key={i} at={at} name={name} volume={v} />
      ))}

      {/* Hook */}
      <Top f={f} at={0} until={T.shock}>
        <Sticker>
          Kal <span style={{ color: "#DC2626" }}>INTERVIEW</span> hai 😎
        </Sticker>
      </Top>
      <Top f={f} at={T.shock} until={T.phone}>
        <div style={{ transform: `translateX(${Math.sin(f * 2.4) * interpolate(f, [T.shock, T.shock + 16], [14, 0], clamp)}px)` }}>
          <Sticker bg="#DC2626" color="#fff" rot={2} size={86}>
            …aur RESUME? 😱
          </Sticker>
        </div>
      </Top>
      <Top f={f} at={T.phone} until={T.iti}>
        <Sticker rot={-1}>
          Tension nahi.
          <br />
          <span style={{ color: C.maroon }}>Patra</span> kholo 📱
        </Sticker>
      </Top>

      <PhoneMock f={f} />
      {CARDS.map((c, i) => (
        <CostumeScene key={c.at} f={f} c={c} until={CARDS[i + 1]?.at ?? T.price} />
      ))}

      {/* Price */}
      <Top f={f} at={T.price + 30} until={T.hired} top={100}>
        <Sticker size={70}>Har template sirf</Sticker>
      </Top>
      {f >= T.price + 50 && f < T.hired ? (
        <div style={{ position: "absolute", left: 60, right: 60, top: 250, textAlign: "center", transform: `scale(${pop(f, T.price + 50)})` }}>
          <div style={{ display: "inline-block", padding: "12px 30px", borderRadius: 999, background: "#4C1D95", color: "#fff", fontSize: 38, fontWeight: 700, border: `5px solid ${C.ink}` }}>
            👑 AI Engineer Pro (Premium) ₹{PREMIUM_PRICE_INR}
          </div>
          {LAUNCH_OFFER ? (
            <div style={{ marginTop: 18 }}>
              <span style={{ display: "inline-block", padding: "10px 28px", borderRadius: 999, background: "#16A34A", color: "#fff", fontSize: 36, fontWeight: 700, border: `5px solid ${C.ink}`, transform: "rotate(-2deg)" }}>
                🎉 Launch offer: abhi FREE!
              </span>
            </div>
          ) : null}
        </div>
      ) : null}
      <Coin f={f} />

      {/* Hired */}
      <Hr f={f} at={T.boss} until={T.phone - 10} text="Resume laaye ho? 📄" />
      <Hr f={f} at={T.hired + 4} until={T.cta} text="You're HIRED! 🤝" />
      {f >= T.hired + 22 && f < T.cta ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 170, textAlign: "center" }}>
          <div
            style={{
              display: "inline-block",
              fontSize: 120,
              fontWeight: 700,
              color: "#16A34A",
              border: "14px solid #16A34A",
              borderRadius: 30,
              padding: "6px 40px",
              background: "rgba(255,255,255,0.85)",
              transform: `rotate(-8deg) scale(${interpolate(f - T.hired - 22, [0, 5], [2.2, 1], clamp)})`,
              opacity: interpolate(f - T.hired - 22, [0, 3], [0, 1], clamp),
            }}
          >
            SELECTED ✅
          </div>
        </div>
      ) : null}

      {/* CTA */}
      {f >= T.cta ? (
        <div style={{ position: "absolute", top: 120, left: 40, right: 40, textAlign: "center", color: C.cream }}>
          <div style={{ transform: `scale(${pop(f, T.cta)})`, display: "flex", justifyContent: "center", alignItems: "center", gap: 22 }}>
            <Logo size={120} />
            <span style={{ fontFamily: "PlayfairV, serif", fontSize: 110, fontWeight: 700 }}>Patra</span>
          </div>
          <div style={{ marginTop: 30, transform: `scale(${pop(f, T.cta + 8)})` }}>
            <span style={{ display: "inline-block", background: C.marigold, color: C.ink, fontSize: 56, fontWeight: 700, padding: "20px 44px", borderRadius: 999, border: `6px solid ${C.ink}` }}>
              {siteHost}
            </span>
          </div>
          <div style={{ marginTop: 34, fontSize: 40, fontWeight: 600, opacity: pop(f, T.cta + 16) }}>ITI · Electrical · B.Com · AI Engineer 👑</div>
          <div style={{ marginTop: 22, fontSize: 52, fontWeight: 700, transform: `scale(${pop(f, T.cta + 24)})` }}>Save karo · Dost ko bhejo 📲</div>
        </div>
      ) : null}

      <Golu p={p} />

      {/* Costume-change smoke (over Golu) */}
      {CARDS.map((c) => (
        <Poof key={c.at} f={f} at={c.at} x={330} y={p.y - 420 * p.s} />
      ))}
      <Confetti f={f} at={T.hired} />

      {/* Golu's speech bubbles */}
      {golu.map((l) =>
        goluText[l.at] ? (
          <Bubble
            key={l.at}
            f={f}
            who="golu"
            at={l.at}
            until={l.at + 34}
            text={goluText[l.at]!}
            // Shock + phone lines go left (HR bubble / phone are on the right); the price line clears the coin.
            x={l.at < T.iti ? p.x + 20 : l.at >= T.price && l.at < T.hired ? p.x + 175 : p.x + 70}
            y={l.at >= T.price && l.at < T.hired ? headTop + 40 : headTop - 70}
            tail={l.at < T.iti ? "right" : "left"}
          />
        ) : null,
      )}

      <div style={{ position: "absolute", top: 40, left: 60, right: 60, height: 8, borderRadius: 8, background: "rgba(0,0,0,0.15)" }}>
        <div style={{ width: `${progress}%`, height: "100%", borderRadius: 8, background: C.maroon }} />
      </div>
    </AbsoluteFill>
  );
}
