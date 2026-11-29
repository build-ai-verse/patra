import type { ReactNode } from "react";
import { AbsoluteFill, Easing, Html5Audio, Img, Sequence, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import type { DocumentPayload, ResumeData } from "@/lib/templates";
import { getResumePreset, type ResumeLevel } from "@/lib/resume-presets";
import { site } from "@/config/site";
import { C, Chip, DocCard, LAUNCH_OFFER, Logo, Pop, display, rootVars, siteHost, useFonts, useSpring } from "../Promo";

/**
 * Short #4: "Recruiter sirf 6 second deta hai" → choose-your-path flowchart of the new
 * ready-made resume profiles (Software Engineer: Python / Java / UI, all with AI; Accounting),
 * each at Entry and Experienced level, every one stamped ATS 100/100.
 * Music is 80 BPM, so 1 bar = 90 frames = 1 scene. Idea log: ../../SHORTS.md
 */

const W = 1080;
const H = 1920;
const BAR = 90;
const MALE = staticFile("avatar-male.svg");
const FEMALE = staticFile("avatar-female.svg");
const GREEN = "#16A34A";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const shadow = "0 6px 30px rgba(0,0,0,0.55), 0 2px 6px rgba(0,0,0,0.5)";

function Sfx({ at, name, volume = 1 }: { at: number; name: string; volume?: number }) {
  return (
    <Sequence from={at} durationInFrames={75} layout="none">
      <Html5Audio src={staticFile(`audio/sfx-${name}.wav`)} volume={volume} />
    </Sequence>
  );
}

function preset(id: string): ResumeData {
  return getResumePreset(id)!.data;
}

type Track = {
  key: string;
  field: "software" | "accounting";
  icon: string;
  name: string;
  accent: string;
  template: "resume-classic" | "resume-modern";
  photos?: [string, string];
  wins: [string, string];
};

const TRACKS: Track[] = [
  {
    key: "python",
    field: "software",
    icon: "🐍",
    name: "Python + AI",
    accent: "#0F766E",
    template: "resume-classic",
    wins: ["🤖 RAG chatbot · 85% queries solved", "🤖 LLM assistant · saves ₹3 Cr / yr"],
  },
  {
    key: "java",
    field: "software",
    icon: "☕",
    name: "Java + AI",
    accent: "#881337",
    template: "resume-classic",
    wins: ["🤖 Spring AI KYC · 45% faster", "🤖 AI fraud insights · ₹18 Cr flagged"],
  },
  {
    key: "ui",
    field: "software",
    icon: "🎨",
    name: "UI / Frontend + AI",
    accent: "#312E81",
    template: "resume-modern",
    photos: [FEMALE, MALE],
    wins: ["🤖 AI chat UI · +35% engagement", "🤖 AI copilot UI · 70% adoption"],
  },
  {
    key: "acc",
    field: "accounting",
    icon: "🧾",
    name: "Accountant / CA",
    accent: "#1E3A8A",
    template: "resume-classic",
    wins: ["🧾 120+ GST returns · 0 penalties", "📈 Month-end close 10 → 4 days"],
  },
];

const presetId = (t: Track, level: ResumeLevel) => (t.key === "acc" ? `acc-${level}` : `se-${t.key}-${level}`);

function resumeDoc(t: Track, level: ResumeLevel): DocumentPayload {
  const data = preset(presetId(t, level));
  const photo = t.photos ? t.photos[level === "entry" ? 0 : 1]! : null;
  return { templateId: t.template, accent: t.accent, data: { ...data, photo } };
}

/* ------------------------------------------------------------------ */
/* Background: animated blueprint grid + floating code / ledger tokens */
/* ------------------------------------------------------------------ */
const CODE_TOKENS = ["</>", "{ }", "def", "AI", "=>", "SQL", "λ", "git", "API", "#", "LLM", "( )"];
const ACC_TOKENS = ["₹", "%", "Σ", "GST", "Dr", "Cr", "P&L", "+", "=", "TDS", "₹", "SAP"];

function Blueprint({ glow, accounting }: { glow: string; accounting: boolean }) {
  const frame = useCurrentFrame();
  const tokens = accounting ? ACC_TOKENS : CODE_TOKENS;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(170deg, #0b1533 0%, #0a1027 55%, #05081a 100%)" }}>
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(125,170,255,0.10) 2px, transparent 2px), linear-gradient(90deg, rgba(125,170,255,0.10) 2px, transparent 2px), linear-gradient(rgba(125,170,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(125,170,255,0.05) 1px, transparent 1px)",
          backgroundSize: "120px 120px, 120px 120px, 30px 30px, 30px 30px",
          backgroundPosition: `0 ${frame * 0.8}px, 0 ${frame * 0.8}px, 0 ${frame * 0.8}px, 0 ${frame * 0.8}px`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 1300,
          height: 1300,
          left: -110,
          top: 380 + Math.sin(frame / 40) * 40,
          borderRadius: 999,
          background: `radial-gradient(circle, ${glow}cc 0%, ${glow}00 62%)`,
          transition: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 700,
          height: 700,
          right: -300,
          top: -200,
          borderRadius: 999,
          background: "radial-gradient(circle, rgba(249,185,73,0.25), rgba(249,185,73,0) 65%)",
        }}
      />
      {Array.from({ length: 26 }, (_, i) => {
        const speed = 1.2 + random(`tok${i}s`) * 2;
        const y = H + 60 - ((random(`tok${i}y`) * 2100 + speed * frame) % 2100);
        const x = random(`tok${i}x`) * (W - 120) + 20 + Math.sin(frame / 30 + i) * 20;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              fontFamily: "monospace",
              fontWeight: 700,
              fontSize: 30 + random(`tok${i}f`) * 34,
              color: i % 3 ? "rgba(147,197,253,0.22)" : "rgba(252,211,138,0.28)",
            }}
          >
            {tokens[i % tokens.length]}
          </div>
        );
      })}
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ */
/* Hook: the 6-second recruiter test                                   */
/* ------------------------------------------------------------------ */
function Hook() {
  const frame = useCurrentFrame();
  const big = useSpring(8, 8);
  const p = interpolate(frame, [12, 72], [0, 1], clamp);
  const secs = Math.max(0, 6 - Math.floor(p * 6));
  const R = 150;
  const circ = 2 * Math.PI * R;
  return (
    <AbsoluteFill style={{ alignItems: "center", textAlign: "center", color: C.cream }}>
      <Sfx at={0} name="whoosh" volume={0.5} />
      <Sfx at={8} name="boom" volume={0.7} />
      {[12, 22, 32, 42, 52, 62].map((f) => (
        <Sfx key={f} at={f} name="tick" volume={1} />
      ))}
      <Sfx at={72} name="wrong" volume={0.5} />
      <div style={{ position: "absolute", top: 330, left: 40, right: 40, textShadow: shadow }}>
        <Pop>
          <div style={{ ...display, fontSize: 84, lineHeight: 1.1 }}>Recruiter sirf</div>
        </Pop>
        <div style={{ position: "relative", height: 360, marginTop: 20, transform: `scale(${big})` }}>
          <svg width={360} height={360} style={{ position: "absolute", left: "50%", marginLeft: -180 }}>
            <circle cx={180} cy={180} r={R} fill="rgba(0,0,0,0.35)" stroke="rgba(255,255,255,0.15)" strokeWidth={18} />
            <circle
              cx={180}
              cy={180}
              r={R}
              fill="none"
              stroke={secs <= 2 ? "#EF4444" : C.marigold}
              strokeWidth={18}
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={circ * p}
              transform="rotate(-90 180 180)"
            />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
            <div style={{ ...display, fontSize: 190, lineHeight: 1, color: secs <= 2 ? "#FCA5A5" : C.marigold }}>{secs}</div>
            <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: 6, marginTop: -6 }}>SECOND</div>
          </div>
        </div>
        <Pop delay={14} style={{ marginTop: 30 }}>
          <div style={{ ...display, fontSize: 84, lineHeight: 1.1 }}>deta hai 👀</div>
        </Pop>
        <Pop delay={44} style={{ marginTop: 70 }}>
          <Chip style={{ fontSize: 46, padding: "24px 40px", textShadow: "none", whiteSpace: "nowrap" }}>
            Aapka resume <b style={{ color: GREEN }}>pass</b> hoga ya <b style={{ color: "#DC2626" }}>reject</b>? 🤔
          </Chip>
        </Pop>
      </div>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ */
/* Flowchart: choose your path                                         */
/* ------------------------------------------------------------------ */
function Node({ x, y, at, children, gold = false, w }: { x: number; y: number; at: number; children: ReactNode; gold?: boolean; w?: number }) {
  const s = useSpring(at, 11);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        transform: `translate(-50%, -50%) scale(${s})`,
        opacity: s,
        background: gold ? C.marigold : "#fff",
        color: C.ink,
        borderRadius: 999,
        padding: "16px 28px",
        fontSize: 34,
        fontWeight: 700,
        whiteSpace: "nowrap",
        textAlign: "center",
        boxShadow: "0 16px 40px rgba(0,0,0,0.45)",
      }}
    >
      {children}
    </div>
  );
}

function Edge({ x1, y1, x2, y2, at }: { x1: number; y1: number; x2: number; y2: number; at: number }) {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const my = (y1 + y2) / 2;
  return (
    <path
      d={`M${x1},${y1} C${x1},${my} ${x2},${my} ${x2},${y2}`}
      fill="none"
      stroke={C.marigoldSoft}
      strokeWidth={5}
      strokeDasharray="1"
      strokeDashoffset={1 - p}
      pathLength={1}
      opacity={0.8}
    />
  );
}

function Paths() {
  const ROOT: [number, number] = [540, 450];
  const SE: [number, number] = [300, 650];
  const AC: [number, number] = [815, 650];
  const TR: [number, number, string][] = [
    [140, 870, "🐍 Python+AI"],
    [380, 870, "☕ Java+AI"],
    [610, 870, "🎨 UI+AI"],
    [880, 870, "🧾 Accountant"],
  ];
  const LV_Y = 1090;
  return (
    <AbsoluteFill style={{ color: C.cream }}>
      <Sfx at={0} name="whoosh" volume={0.4} />
      {[6, 14, 22, 30, 38].map((f) => (
        <Sfx key={f} at={f} name="pop" volume={0.6} />
      ))}
      <Sfx at={58} name="correct" volume={0.7} />
      <div style={{ position: "absolute", top: 130, left: 40, right: 40, textAlign: "center", textShadow: shadow }}>
        <Pop>
          <div style={{ ...display, fontSize: 100, lineHeight: 1.05 }}>Apna path chuno 👇</div>
        </Pop>
        <Pop delay={4}>
          <div style={{ fontSize: 44, fontWeight: 500, color: C.marigoldSoft, marginTop: 12 }}>Ready resume, already filled ✨</div>
        </Pop>
      </div>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <Edge x1={ROOT[0]} y1={ROOT[1]} x2={SE[0]} y2={SE[1]} at={8} />
        <Edge x1={ROOT[0]} y1={ROOT[1]} x2={AC[0]} y2={AC[1]} at={8} />
        {TR.map(([x, y], i) => (
          <Edge key={i} x1={i < 3 ? SE[0] : AC[0]} y1={i < 3 ? SE[1] : AC[1]} x2={x} y2={y} at={18 + i * 3} />
        ))}
        {TR.map(([x, y], i) => (
          <Edge key={`l${i}`} x1={x} y1={y} x2={x} y2={LV_Y - 50} at={34 + i * 2} />
        ))}
      </svg>
      <Node x={ROOT[0]} y={ROOT[1]} at={2} gold>
        📄 Aapka Resume
      </Node>
      <Node x={SE[0]} y={SE[1]} at={12}>
        💻 Software Engineer
      </Node>
      <Node x={AC[0]} y={AC[1]} at={14}>
        📊 Accounting
      </Node>
      {TR.map(([x, y, label], i) => (
        <Node key={label} x={x} y={y} at={22 + i * 4}>
          <span style={{ fontSize: 30 }}>{label}</span>
        </Node>
      ))}
      <Node x={540} y={LV_Y} at={42} w={980}>
        🎓 Entry level <span style={{ color: "#94A3B8", margin: "0 18px" }}>|</span> 🏆 Experienced
      </Node>
      <Pop delay={56} style={{ position: "absolute", top: 1230, left: 0, right: 0, textAlign: "center" }}>
        <div
          style={{
            display: "inline-block",
            background: GREEN,
            color: "#fff",
            fontSize: 50,
            fontWeight: 700,
            padding: "22px 44px",
            borderRadius: 26,
            boxShadow: "0 20px 50px rgba(22,163,74,0.45)",
          }}
        >
          = 8 profiles · sab ATS 100/100 ✅
        </div>
      </Pop>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ */
/* One track: entry → experienced, recruiter eye-scan + ATS stamp      */
/* ------------------------------------------------------------------ */
const FLIP = 45;

function AtsStamp({ at }: { at: number }) {
  const s = useSpring(at, 9);
  return (
    <div
      style={{
        position: "absolute",
        right: 70,
        top: 520,
        width: 220,
        height: 220,
        borderRadius: 999,
        border: `10px solid ${GREEN}`,
        background: "rgba(255,255,255,0.96)",
        color: GREEN,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        transform: `scale(${2.2 - 1.2 * s}) rotate(${-14 + (1 - s) * 30}deg)`,
        opacity: s,
        boxShadow: "0 25px 60px rgba(0,0,0,0.45)",
        zIndex: 5,
      }}
    >
      <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: 3 }}>ATS</div>
      <div style={{ ...display, fontSize: 70, lineHeight: 1 }}>100</div>
      <div style={{ fontSize: 26, fontWeight: 700 }}>/100 ✅</div>
    </div>
  );
}

function TrackScene({ t }: { t: Track }) {
  const frame = useCurrentFrame();
  const level: ResumeLevel = frame < FLIP ? "entry" : "experienced";
  const flip = interpolate(frame, [FLIP - 6, FLIP, FLIP + 6], [1, 0, 1], clamp);
  const rise = useSpring(4, 12);
  // Recruiter eye-scan bar sweeping down the page (once per level)
  const scanLocal = level === "entry" ? frame - 10 : frame - (FLIP + 8);
  const scan = interpolate(scanLocal, [0, 28], [0, 1], clamp);
  const scanOn = scanLocal >= 0 && scanLocal <= 30;
  const docTop = 560;
  const docW = 600;
  const docH = (docW * 842) / 595 + 32;
  const win = useSpring(level === "entry" ? 18 : FLIP + 14, 10);
  return (
    <AbsoluteFill style={{ alignItems: "center", color: C.cream }}>
      <Sfx at={0} name="whoosh" volume={0.45} />
      <Sfx at={10} name="tick" volume={0.8} />
      <Sfx at={22} name="stamp" volume={0.9} />
      <Sfx at={FLIP} name="whoosh" volume={0.4} />
      <Sfx at={FLIP + 20} name="stamp" volume={0.9} />
      <div style={{ position: "absolute", top: 100, left: 40, right: 40, textAlign: "center", textShadow: shadow }}>
        <Pop>
          <div
            style={{
              display: "inline-block",
              background: "rgba(255,255,255,0.12)",
              border: "2px solid rgba(255,255,255,0.25)",
              borderRadius: 999,
              padding: "10px 28px",
              fontSize: 36,
              fontWeight: 600,
            }}
          >
            {t.field === "software" ? "💻 Software Engineer" : "📊 Accounting & Finance"} <span style={{ color: C.marigold }}>›</span> {t.icon}
          </div>
        </Pop>
        <Pop delay={4}>
          <div style={{ ...display, fontSize: 100, lineHeight: 1.05, marginTop: 16, whiteSpace: "nowrap" }}>{t.name}</div>
        </Pop>
        <Pop delay={8} style={{ marginTop: 22 }}>
          <div style={{ display: "inline-flex", background: "rgba(0,0,0,0.35)", borderRadius: 999, padding: 8, textShadow: "none" }}>
            {(["entry", "experienced"] as const).map((l) => (
              <div
                key={l}
                style={{
                  padding: "14px 34px",
                  borderRadius: 999,
                  fontSize: 38,
                  fontWeight: 700,
                  background: level === l ? C.marigold : "transparent",
                  color: level === l ? C.ink : "rgba(255,255,255,0.7)",
                }}
              >
                {l === "entry" ? "🎓 Entry level" : "🏆 Experienced"}
              </div>
            ))}
          </div>
        </Pop>
      </div>

      <div style={{ position: "absolute", top: docTop, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `translateY(${(1 - rise) * 900}px)` }}>
        <div style={{ position: "relative", transform: `scaleX(${flip})` }}>
          <DocCard doc={resumeDoc(t, level)} width={docW} style={{ position: "relative", boxShadow: `0 50px 110px rgba(0,0,0,0.6), 0 0 0 6px ${t.accent}` }} />
          {scanOn ? (
            <div
              style={{
                position: "absolute",
                left: 10,
                right: 10,
                top: 20 + scan * (docH - 120),
                height: 90,
                background: "linear-gradient(180deg, rgba(250,204,21,0) 0%, rgba(250,204,21,0.38) 50%, rgba(250,204,21,0) 100%)",
                borderTop: "3px solid rgba(250,204,21,0.9)",
              }}
            >
              <div style={{ position: "absolute", left: -70, top: -34, fontSize: 60 }}>👀</div>
            </div>
          ) : null}
        </div>
      </div>
      <AtsStamp key={level} at={level === "entry" ? 22 : FLIP + 20} />
      <div style={{ position: "absolute", top: 1380, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Chip style={{ fontSize: 44, padding: "22px 40px", transform: `scale(${win})`, opacity: win, border: `4px solid ${t.accent}` }}>{t.wins[level === "entry" ? 0 : 1]}</Chip>
      </div>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ */
/* Recap: 8 profiles grid                                              */
/* ------------------------------------------------------------------ */
function MiniDoc({ t, level, i }: { t: Track; level: ResumeLevel; i: number }) {
  const frame = useCurrentFrame();
  const s = useSpring(10 + i * 5, 11);
  return (
    <div style={{ width: 220, transform: `scale(${s}) rotate(${(1 - s) * 12 + Math.sin(frame / 16 + i) * 1.2}deg)`, opacity: s, position: "relative" }}>
      <DocCard doc={resumeDoc(t, level)} width={204} style={{ position: "relative", borderRadius: 16, boxShadow: `0 20px 40px rgba(0,0,0,0.5), 0 0 0 4px ${t.accent}` }} />
      <div
        style={{
          position: "absolute",
          top: -14,
          right: -14,
          background: GREEN,
          color: "#fff",
          fontSize: 24,
          fontWeight: 700,
          borderRadius: 999,
          padding: "6px 14px",
          boxShadow: "0 8px 20px rgba(0,0,0,0.4)",
        }}
      >
        100 ✅
      </div>
      <div style={{ marginTop: 14, textAlign: "center", fontSize: 26, fontWeight: 600, color: C.cream, textShadow: shadow, whiteSpace: "nowrap" }}>
        {t.icon} {level === "entry" ? "Entry" : "Experienced"}
      </div>
    </div>
  );
}

function Recap() {
  const frame = useCurrentFrame();
  const pulse = 1 + 0.04 * Math.sin(frame / 5);
  const cells = TRACKS.flatMap((t) => (["entry", "experienced"] as const).map((level) => ({ t, level })));
  return (
    <AbsoluteFill style={{ alignItems: "center", color: C.cream }}>
      <Sfx at={0} name="whoosh" volume={0.4} />
      {cells.map((_, i) => (
        <Sfx key={i} at={10 + i * 5} name="pop" volume={0.55} />
      ))}
      <Sfx at={60} name="correct" volume={0.7} />
      <Sfx at={100} name="ding" volume={0.6} />
      <div style={{ position: "absolute", top: 130, left: 40, right: 40, textAlign: "center", textShadow: shadow }}>
        <Pop>
          <div style={{ ...display, fontSize: 96, lineHeight: 1.05 }}>8 ready profiles</div>
        </Pop>
        <Pop delay={5}>
          <div style={{ fontSize: 44, fontWeight: 500, color: C.marigoldSoft, marginTop: 12 }}>Python · Java · UI (+AI) · Accounting</div>
        </Pop>
      </div>
      <div style={{ position: "absolute", top: 430, left: 0, right: 0, display: "grid", gridTemplateColumns: "repeat(4, 220px)", justifyContent: "center", columnGap: 30, rowGap: 40 }}>
        {[0, 2, 4, 6, 1, 3, 5, 7].map((k, i) => (
          <MiniDoc key={k} t={cells[k]!.t} level={cells[k]!.level} i={i} />
        ))}
      </div>
      <Pop delay={60} style={{ position: "absolute", top: 1290 }}>
        <Chip style={{ fontSize: 46, padding: "24px 44px" }}>✏️ Naam badlo → details badlo → 📄 PDF</Chip>
      </Pop>
      <Pop delay={100} style={{ position: "absolute", top: 1420 }}>
        <div
          style={{
            background: GREEN,
            color: "#fff",
            fontSize: 48,
            fontWeight: 700,
            padding: "22px 44px",
            borderRadius: 999,
            transform: `scale(${pulse})`,
            boxShadow: "0 20px 50px rgba(22,163,74,0.45)",
          }}
        >
          Recruiter impressed 😎
        </div>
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
      <div style={{ transform: `scale(${logo}) rotate(${(1 - logo) * -20}deg)` }}>
        <Logo size={200} />
      </div>
      <Pop delay={6}>
        <div style={{ ...display, fontSize: 150, marginTop: 20, lineHeight: 1, textShadow: shadow }}>
          {site.name}
          <sup style={{ fontSize: 52, verticalAlign: "top", marginLeft: 6 }}>{site.trademark}</sup>
        </div>
      </Pop>
      <Pop delay={12}>
        <div style={{ fontSize: 44, marginTop: 26, textShadow: shadow }}>
          Resume Maker → <b style={{ color: C.marigold }}>✨ Start from a ready profile</b>
        </div>
      </Pop>
      <Pop delay={18}>
        <div style={{ fontSize: 40, marginTop: 14, color: C.marigoldSoft, textShadow: shadow }}>
          ATS score checker{LAUNCH_OFFER ? " · PDF FREE (launch offer)" : ""}
        </div>
      </Pop>
      <Pop delay={24}>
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
      <Pop delay={32}>
        <div style={{ fontSize: 42, marginTop: 44, color: C.marigoldSoft, textShadow: shadow }}>🔖 Save karo · 📲 Job dhundh rahe dost ko bhejo</div>
      </Pop>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ */
/* Timeline                                                            */
/* ------------------------------------------------------------------ */
const SCENES: [number, number, () => ReactNode, string, boolean][] = [
  [0, BAR, Hook, "#1D4ED8", false],
  [BAR, BAR, Paths, "#7C3AED", false],
  ...TRACKS.map((t, i): [number, number, () => ReactNode, string, boolean] => [(2 + i) * BAR, BAR, () => <TrackScene t={t} />, t.accent, t.field === "accounting"]),
  [6 * BAR, 2 * BAR, Recap, "#16A34A", false],
  [8 * BAR, 120, Cta, "#7A1C3A", false],
];
export const PATHS_FRAMES = 8 * BAR + 120; // 840 = 28 s

function Fade({ dur, children }: { dur: number; children: ReactNode }) {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 6, dur - 8, dur], [0, 1, 1, 0], clamp);
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
}

export function ResumePaths() {
  useFonts();
  const frame = useCurrentFrame();
  const scene = [...SCENES].reverse().find(([from]) => frame >= from)!;
  const progress = interpolate(frame, [0, PATHS_FRAMES], [0, 100]);
  return (
    <AbsoluteFill style={{ ...rootVars, background: "#05081a" }}>
      <Blueprint glow={scene[3]} accounting={scene[4]} />
      {/* Original lo-fi music, synthesized in scripts/make-audio.mjs (80 BPM: 1 bar = 1 scene) */}
      <Html5Audio
        src={staticFile("audio/music-lofi-career.wav")}
        volume={(f) => 0.42 * interpolate(f, [0, 6, PATHS_FRAMES - 30, PATHS_FRAMES], [0, 1, 1, 0], clamp)}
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
      <Img src={MALE} style={{ display: "none" }} />
      <Img src={FEMALE} style={{ display: "none" }} />
    </AbsoluteFill>
  );
}
