import type { ReactNode } from "react";
import { AbsoluteFill, Easing, Html5Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { sampleBiodata } from "@/lib/defaults";
import { symbols, type BiodataData, type DocumentPayload, type SymbolId } from "@/lib/templates";
import { site } from "@/config/site";
import { Background, C, Chip, DocCard, LAUNCH_OFFER, Logo, Pop, SceneFade, display, rootVars, siteHost, useFonts, useSpring } from "../Promo";

/**
 * Short #2: "Biodata ki 3 galtiyan" (listicle / tips format). Vertical 1080x1920 only.
 * Every "fix" is shown on the real Royal Heritage template from the web app.
 * Idea log: ../../SHORTS.md
 */

const RED = "#EF4444";
const PHOTO = staticFile("avatar-female.svg");
const sfx = (name: string) => staticFile(`audio/sfx-${name}.wav`);

/** A sound effect that plays once at `at` (frame, relative to the parent Sequence). */
function Sfx({ at, name, volume = 1 }: { at: number; name: string; volume?: number }) {
  return (
    <Sequence from={at} durationInFrames={75} layout="none">
      <Html5Audio src={sfx(name)} volume={volume} />
    </Sequence>
  );
}

function bio(patch: Partial<BiodataData>): DocumentPayload {
  return { templateId: "biodata-royal", accent: "#8B1E3F", data: { ...sampleBiodata, photo: PHOTO, ...patch } };
}

/** Clips the zoomed document to the lower part of the frame so it never covers the headline. */
function DocWindow({ children }: { children: ReactNode }) {
  const fade = "linear-gradient(to bottom, transparent 0, #000 36px)";
  return (
    <div style={{ position: "absolute", top: 660, left: 0, right: 0, bottom: 0, overflow: "hidden", maskImage: fade, WebkitMaskImage: fade }}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Hook                                                                */
/* ------------------------------------------------------------------ */
function Hook() {
  const frame = useCurrentFrame();
  const ruko = useSpring(14, 7);
  const shake = frame > 14 && frame < 30 ? Math.sin(frame * 2.4) * 14 * (1 - (frame - 14) / 16) : 0;
  return (
    <AbsoluteFill style={{ alignItems: "center", textAlign: "center", color: C.cream }}>
      <Sfx at={0} name="whoosh" volume={0.6} />
      <Sfx at={14} name="boom" />
      {[44, 52, 60].map((f) => (
        <Sfx key={f} at={f} name="pop" volume={0.8} />
      ))}
      <div style={{ position: "absolute", top: 440, left: 60, right: 60 }}>
        <Pop>
          <div style={{ ...display, fontSize: 80, lineHeight: 1.1, whiteSpace: "nowrap" }}>Biodata bhejne se pehle</div>
        </Pop>
        <div
          style={{
            ...display,
            fontSize: 210,
            lineHeight: 1,
            whiteSpace: "nowrap",
            marginTop: 30,
            color: C.marigold,
            transform: `scale(${ruko}) translateX(${shake}px)`,
            textShadow: "0 12px 50px rgba(0,0,0,0.45)",
          }}
        >
          RUKO ✋
        </div>
        <Pop delay={34} style={{ marginTop: 70 }}>
          <div
            style={{
              display: "inline-block",
              background: "#fff",
              color: C.ink,
              borderRadius: 30,
              padding: "26px 44px",
              fontSize: 56,
              fontWeight: 600,
              lineHeight: 1.25,
              boxShadow: "0 25px 60px rgba(0,0,0,0.35)",
            }}
          >
            Ye <span style={{ color: RED, fontWeight: 700 }}>3 galtiyan</span>
            <br />
            rishta rok deti hain 🚫
          </div>
        </Pop>
        <div style={{ display: "flex", justifyContent: "center", gap: 50, marginTop: 70 }}>
          {[44, 52, 60].map((d) => (
            <Pop key={d} delay={d}>
              <div style={{ fontSize: 120 }}>❌</div>
            </Pop>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ */
/* One mistake: badge, problem, ❌ stamp, then the ✅ fix on the doc    */
/* ------------------------------------------------------------------ */
const FIX_AT = 62;

function Mistake({
  n,
  problem,
  fix,
  zoomOrigin,
  doc,
  extraSfx,
}: {
  n: number;
  problem: ReactNode;
  fix: string;
  /** CSS transform-origin of the zoom towards the part of the biodata being fixed. */
  zoomOrigin: string;
  doc: (fixT: number) => DocumentPayload;
  extraSfx?: ReactNode;
}) {
  const frame = useCurrentFrame();
  const fixT = frame - FIX_AT; // < 0 while still "wrong"
  const fixed = fixT >= 0;
  const stamp = useSpring(20, 9);
  const stampOut = interpolate(frame, [FIX_AT - 4, FIX_AT + 4], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ok = useSpring(FIX_AT, 10);
  const rise = useSpring(2);
  const zoom = interpolate(frame, [FIX_AT, FIX_AT + 30], [1, 1.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <Sfx at={0} name="whoosh" volume={0.5} />
      <Sfx at={22} name="wrong" volume={0.7} />
      <Sfx at={FIX_AT} name="correct" />
      {extraSfx}

      <div style={{ position: "absolute", top: 130, left: 60, right: 60, textAlign: "center", color: C.cream }}>
        <Pop>
          <div
            style={{
              display: "inline-block",
              background: RED,
              color: "#fff",
              fontWeight: 700,
              fontSize: 44,
              letterSpacing: 2,
              padding: "12px 36px",
              borderRadius: 999,
            }}
          >
            GALTI #{n}
          </div>
        </Pop>
        <Pop delay={6}>
          <div style={{ ...display, fontSize: 84, lineHeight: 1.1, marginTop: 24 }}>{problem}</div>
        </Pop>
        <div style={{ height: 110, marginTop: 30, position: "relative" }}>
          {fixed ? (
            <Chip style={{ transform: `scale(${ok})`, fontSize: 46, padding: "20px 40px" }}>
              <span style={{ color: C.green }}>✅</span> {fix}
            </Chip>
          ) : null}
        </div>
      </div>

      <DocWindow>
      <div
        style={{
          position: "absolute",
          top: 30,
          left: 140,
          width: 800,
          display: "flex",
          justifyContent: "center",
          transform: `translateY(${(1 - rise) * 600}px) scale(${zoom})`,
          transformOrigin: zoomOrigin,
        }}
      >
        <DocCard doc={doc(fixT)} width={740} style={{ position: "relative" }} />
        {/* Red "wrong" stamp */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: stamp * stampOut,
            transform: `scale(${2 - stamp})`,
          }}
        >
          <div
            style={{
              width: 330,
              height: 330,
              borderRadius: 999,
              border: `18px solid ${RED}`,
              background: "rgba(255,255,255,0.88)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 200,
              fontWeight: 700,
              color: RED,
              transform: "rotate(-10deg)",
              boxShadow: "0 30px 70px rgba(0,0,0,0.35)",
            }}
          >
            ✕
          </div>
        </div>
      </div>
      </DocWindow>
    </AbsoluteFill>
  );
}

/* Mistake 1: no photo */
function NoPhoto() {
  return (
    <Mistake
      n={1}
      problem={
        <>
          Photo hi nahi
          <br />
          <span style={{ color: C.marigold, fontStyle: "italic", fontWeight: 400 }}>lagayi?</span> 📵
        </>
      }
      fix="Saaf, smiling photo lagaiye"
      zoomOrigin="82% 26%"
      doc={(t) => bio({ photo: t >= 8 ? PHOTO : null })}
      extraSfx={<Sfx at={FIX_AT + 8} name="pop" />}
    />
  );
}

/* Mistake 2: birth / kundli details missing */
const KUNDLI = ["p1", "p2", "p3", "p7", "p8"];
const REVEAL_EVERY = 7;

function NoKundli() {
  const [personal, ...rest] = sampleBiodata.sections;
  return (
    <Mistake
      n={2}
      problem={
        <>
          Janam samay, kundli
          <br />
          <span style={{ color: C.marigold, fontStyle: "italic", fontWeight: 400 }}>details gayab?</span> ⏰
        </>
      }
      fix="DOB, time, place, rashi likhiye"
      zoomOrigin="28% 30%"
      doc={(t) => {
        const shown = t < 6 ? 0 : Math.floor((t - 6) / REVEAL_EVERY) + 1;
        const fields = personal!.fields.filter((f) => {
          const k = KUNDLI.indexOf(f.id);
          return k === -1 || k < shown;
        });
        return bio({ sections: [{ ...personal!, fields }, ...rest] });
      }}
      extraSfx={KUNDLI.map((id, i) => (
        <Sfx key={id} at={FIX_AT + 6 + i * REVEAL_EVERY} name="tick" volume={0.9} />
      ))}
    />
  );
}

/* Mistake 3: family details missing */
function NoFamily() {
  const [personal, family, contact] = sampleBiodata.sections;
  return (
    <Mistake
      n={3}
      problem={
        <>
          Family details
          <br />
          <span style={{ color: C.marigold, fontStyle: "italic", fontWeight: 400 }}>adhoori?</span> 👨‍👩‍👧
        </>
      }
      fix="Parivaar ki poori jaankari"
      zoomOrigin="40% 62%"
      doc={(t) => {
        const shown = t < 6 ? 0 : Math.floor((t - 6) / REVEAL_EVERY) + 1;
        const sections = shown > 0 ? [personal!, { ...family!, fields: family!.fields.slice(0, shown) }, contact!] : [personal!, contact!];
        return bio({ sections });
      }}
      extraSfx={family!.fields.map((f, i) => (
        <Sfx key={f.id} at={FIX_AT + 6 + i * REVEAL_EVERY} name="tick" volume={0.9} />
      ))}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Bonus tip: divine symbol at the top                                 */
/* ------------------------------------------------------------------ */
const BONUS_SYMBOLS: SymbolId[] = ["ganesha", "radha-krishna", "shiv-parvati", "vishnu-lakshmi"];
const SYMBOL_EVERY = 22;

function Bonus() {
  const frame = useCurrentFrame();
  const i = Math.min(BONUS_SYMBOLS.length - 1, Math.floor(Math.max(0, frame - 12) / SYMBOL_EVERY));
  const sym = symbols.find((s) => s.id === BONUS_SYMBOLS[i])!;
  const local = Math.max(0, frame - 12) - i * SYMBOL_EVERY;
  const flip = i === 0 ? 1 : interpolate(local, [0, 4, 8], [0.6, 0.6, 1], { extrapolateRight: "clamp" });
  const rise = useSpring(2);
  const zoom = interpolate(frame, [0, 20], [1.15, 1.6], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <Sfx at={0} name="temple-bell" volume={0.7} />
      {BONUS_SYMBOLS.slice(1).map((s, k) => (
        <Sfx key={s} at={12 + (k + 1) * SYMBOL_EVERY} name="ding" volume={0.45} />
      ))}
      <div style={{ position: "absolute", top: 130, left: 60, right: 60, textAlign: "center", color: C.cream }}>
        <Pop>
          <div
            style={{
              display: "inline-block",
              background: C.marigold,
              color: C.ink,
              fontWeight: 700,
              fontSize: 44,
              letterSpacing: 2,
              padding: "12px 36px",
              borderRadius: 999,
            }}
          >
            ⭐ BONUS TIP
          </div>
        </Pop>
        <Pop delay={6}>
          <div style={{ ...display, fontSize: 84, lineHeight: 1.1, marginTop: 24 }}>
            Shubh shuruaat
            <br />
            <span style={{ color: C.marigold, fontStyle: "italic", fontWeight: 400 }}>bhagwan ke naam se</span> 🙏
          </div>
        </Pop>
        <div style={{ height: 110, marginTop: 30 }}>
          <Chip style={{ fontSize: 46, padding: "20px 40px", transform: `scale(${flip})` }}>🪔 {sym.label}</Chip>
        </div>
      </div>
      <DocWindow>
        <div
          style={{
            position: "absolute",
            top: 30,
            left: 170,
            transform: `translateY(${(1 - rise) * 600}px) scale(${zoom})`,
            transformOrigin: "50% 6%",
          }}
        >
          <DocCard doc={bio({ symbol: sym.id, headerText: sym.blessing })} width={740} style={{ position: "relative" }} />
        </div>
      </DocWindow>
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
      <Sfx at={0} name="whoosh" volume={0.5} />
      <Sfx at={22} name="ding" volume={0.6} />
      <Pop>
        <div style={{ fontSize: 50, fontWeight: 500, color: C.marigoldSoft, marginBottom: 40 }}>Yeh sab already set hai ✨</div>
      </Pop>
      <div style={{ transform: `scale(${logo}) rotate(${(1 - logo) * -20}deg)` }}>
        <Logo size={220} />
      </div>
      <Pop delay={8}>
        <div style={{ ...display, fontSize: 160, marginTop: 24, lineHeight: 1 }}>
          {site.name}
          <sup style={{ fontSize: 56, verticalAlign: "top", marginLeft: 6 }}>{site.trademark}</sup>
        </div>
      </Pop>
      <Pop delay={14}>
        <div style={{ fontSize: 46, marginTop: 24 }}>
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
        <div style={{ fontSize: 42, marginTop: 44, color: C.marigoldSoft }}>🔖 Save karo · 📲 Share karo</div>
      </Pop>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ */
/* Timeline                                                            */
/* ------------------------------------------------------------------ */
const SCENES: [number, number, () => ReactNode][] = [
  [0, 90, Hook],
  [90, 150, NoPhoto],
  [240, 150, NoKundli],
  [390, 150, NoFamily],
  [540, 110, Bonus],
  [650, 100, Cta],
];

export const MISTAKES_FRAMES = 750; // 25s @ 30fps

export function BiodataMistakes() {
  useFonts();
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, MISTAKES_FRAMES], [0, 100]);
  return (
    <AbsoluteFill style={rootVars}>
      <Background />
      {/* Background music: original, synthesized in scripts/make-audio.mjs */}
      <Html5Audio
        src={staticFile("audio/music-desi-groove.wav")}
        volume={(f) =>
          0.32 * interpolate(f, [0, 15, MISTAKES_FRAMES - 30, MISTAKES_FRAMES], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
        }
      />
      {SCENES.map(([from, dur, Scene]) => (
        <Sequence key={from} from={from} durationInFrames={dur}>
          <SceneFade duration={dur}>
            <Scene />
          </SceneFade>
        </Sequence>
      ))}
      <div style={{ position: "absolute", top: 40, left: 60, right: 60, height: 8, borderRadius: 8, background: "rgba(255,255,255,0.2)" }}>
        <div style={{ width: `${progress}%`, height: "100%", borderRadius: 8, background: C.marigold }} />
      </div>
      <Img src={PHOTO} style={{ display: "none" }} />
    </AbsoluteFill>
  );
}
