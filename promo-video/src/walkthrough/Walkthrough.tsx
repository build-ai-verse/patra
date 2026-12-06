import type { ReactNode } from "react";
import { AbsoluteFill, Html5Audio, Img, Sequence, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { DivineSymbol } from "@/components/templates/DivineSymbol";
import { htmlPrims } from "@/components/templates/html";
import { sampleBiodata, sampleResume } from "@/lib/defaults";
import { convertBiodata } from "@/lib/hindi";
import { getResumePreset } from "@/lib/resume-presets";
import { analyzeResume, resumeToText } from "@/lib/ats";
import { getTemplate, symbols, templates, type BiodataData, type DocumentPayload, type ResumeData } from "@/lib/templates";
import { site } from "@/config/site";
import { C, display, rootVars, siteHost, useFonts, useSpring } from "../Promo";
import {
  B,
  BROWSER,
  Backdrop,
  Browser,
  Btn,
  Callout,
  Camera,
  Card,
  ChapterTitle,
  Confetti,
  Cursor,
  DocView,
  FakeQr,
  Field,
  LogoMark,
  SiteHeader,
  Sfx,
  TypeSfx,
  VH,
  VW,
  clamp,
  ease,
  retype,
  typeDur,
  typed,
} from "./ui";

/**
 * Long-form product walkthrough (1920x1080, ~113 s) for LinkedIn + YouTube.
 * Hook → brand → 5 chapters (pick template, fill details, personalise, simulated UPI payment +
 * PDF/email delivery, resume presets + ATS score) → recap → CTA.
 *
 * Every person, email, phone and payment ID on screen is fictional (persona "Ananya Iyer",
 * "Kabir Malhotra", example.com addresses, pay_DEMO… IDs) and the payment is a simulation.
 * Music: public/audio/music-walkthrough.wav (120 BPM, 1 bar = 60 frames; scene cuts land on bars).
 */

const FEMALE = staticFile("avatar-female.svg");
const MALE = staticFile("avatar-male.svg");
const ROYAL = getTemplate("biodata-royal")!;
const CLASSIC = getTemplate("resume-classic")!;
const MODERN = getTemplate("resume-modern")!;
const PRICE = ROYAL.priceInr;
const MIN_RESUME = Math.min(...templates.filter((t) => t.kind === "resume").map((t) => t.priceInr));
const EMAIL = "ananya.iyer@example.com";
const PHONE = "+91 90000 12345";
const PAY_ID = "pay_DEMO7xK29qLm";

/* ------------------------------------------------------------------ */
/* Persona data (fictional)                                            */
/* ------------------------------------------------------------------ */
const PERSONA: Record<string, string> = {
  p1: "9 August 1998",
  p2: "07:20 AM",
  p3: "Chennai, Tamil Nadu",
  p4: `5' 5"`,
  p5: "Hindu",
  p6: "Kaushika",
  p7: "Mithun / Ardra",
  p8: "No",
  p9: "B.Tech (CSE), Anna University",
  p10: "Product Designer, Bengaluru",
  p11: "Rs. 18 Lakh",
  p12: "Carnatic music, trekking, baking",
  f1: "Mr. Ramesh Iyer (Retd. Professor)",
  f2: "Mrs. Lakshmi Iyer (Homemaker)",
  f3: "1 Younger Brother",
  f4: "Nuclear, Values: Moderate",
  f5: "Thanjavur, Tamil Nadu",
  c1: "Mr. Ramesh Iyer",
  c2: PHONE,
  c3: "T. Nagar, Chennai - 600017",
};
const bio = (name: string, photo: string | null, valueOf: (id: string, sample: string) => string): BiodataData => ({
  ...sampleBiodata,
  name,
  photo,
  sections: sampleBiodata.sections.map((s) => ({ ...s, fields: s.fields.map((f) => ({ ...f, value: valueOf(f.id, f.value) })) })),
});
const FINAL_EN = bio("Ananya Iyer", FEMALE, (id, v) => PERSONA[id] ?? v);
const RADHA = symbols.find((s) => s.id === "radha-krishna")!;
const FINAL_EN_RK: BiodataData = { ...FINAL_EN, symbol: "radha-krishna", headerText: RADHA.blessing };
const FINAL_HI = convertBiodata(FINAL_EN_RK, "hi", sampleBiodata);

/** Ready-made "Python + AI, experienced" profile, re-identified as the fictional Kabir Malhotra. */
const PRESET: ResumeData = {
  ...getResumePreset("se-python-experienced")!.data,
  email: "kabir.malhotra@example.com",
  phone: "+91 90000 67890",
  linkedin: "linkedin.com/in/kabir-malhotra-demo",
  website: "github.com/kabir-malhotra-demo",
};
const PRESET_NAME = getResumePreset("se-python-experienced")!.data.name;
const ATS = analyzeResume(resumeToText({ ...PRESET, name: "Kabir Malhotra" }), { layout: "single-column" });

/* ------------------------------------------------------------------ */
/* Editor shell (shared by the biodata + resume scenes)                */
/* ------------------------------------------------------------------ */
const FORM = { x: 40, y: 160, w: 700, h: VH - 160 };
const PREVIEW = { x: 770, y: 160, w: 690, h: 612 };
const DL_BTN = { x: 1225, y: 172, w: 215, h: 44 };
const dotX = (i: number) => 1271 + i * 40;
const DOT_Y = 113;

function EditorShell({
  crumb,
  h1,
  tabs,
  active,
  accents,
  accent,
  doc,
  docScroll = 0,
  button,
  formScroll = 0,
  form,
  hindi = false,
}: {
  crumb: string;
  h1: string;
  tabs: [string, string];
  active: 0 | 1;
  accents: string[];
  accent: string;
  doc: DocumentPayload;
  docScroll?: number;
  button: ReactNode;
  formScroll?: number;
  form: ReactNode;
  hindi?: boolean;
}) {
  return (
    <>
      <SiteHeader cta={`Create now · from ₹${PRICE}`} />
      <div style={{ position: "absolute", left: 40, top: 78, fontSize: 13, color: B.soft }}>
        Home / {crumb.split(" / ")[0]} / <span style={{ color: B.ink }}>{crumb.split(" / ")[1]}</span>
      </div>
      <div style={{ position: "absolute", left: 40, top: 98, ...display, fontSize: 33, color: B.ink, fontFamily: hindi ? "MartelV, PlayfairV, serif" : display.fontFamily }}>{h1}</div>
      <div style={{ position: "absolute", left: 905, top: 92, height: 42, display: "flex", padding: 4, borderRadius: 999, background: "#fff", border: `1px solid ${B.cream200}` }}>
        {tabs.map((t, i) => (
          <div
            key={t}
            style={{
              width: 156,
              textAlign: "center",
              lineHeight: "34px",
              borderRadius: 999,
              fontSize: 13.5,
              fontWeight: 600,
              background: i === active ? B.b700 : "transparent",
              color: i === active ? "#fff" : B.soft,
            }}
          >
            {t}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 1240, top: 92, width: 220, height: 42, borderRadius: 999, background: "#fff", border: `1px solid ${B.cream200}` }} />
      {accents.map((c, i) => (
        <div
          key={c}
          style={{
            position: "absolute",
            left: dotX(i) - 13,
            top: DOT_Y - 13,
            width: 26,
            height: 26,
            borderRadius: 99,
            background: c,
            boxShadow: c === accent ? `0 0 0 3px #fff, 0 0 0 5px ${c}` : "none",
          }}
        />
      ))}

      {/* Form column */}
      <div style={{ position: "absolute", left: FORM.x, top: FORM.y, width: FORM.w + 20, height: FORM.h, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: -formScroll, width: FORM.w, height: 2000 }}>{form}</div>
      </div>

      {/* Preview */}
      <div style={{ position: "absolute", left: PREVIEW.x, top: PREVIEW.y, width: PREVIEW.w, height: PREVIEW.h, borderRadius: 26, background: "rgba(244,234,217,0.55)", border: `1px solid ${B.cream200}` }} />
      <div style={{ position: "absolute", left: PREVIEW.x + 22, top: 186, fontSize: 13.5, fontWeight: 500, color: B.soft }}>Live preview · watermark removed in PDF</div>
      <div style={{ position: "absolute", left: DL_BTN.x, top: DL_BTN.y }}>{button}</div>
      <div style={{ position: "absolute", left: 790, top: 230, borderRadius: 10, overflow: "hidden", boxShadow: "0 18px 40px rgba(63,14,32,0.18)" }}>
        <DocView doc={doc} width={650} height={530} scroll={docScroll} watermark />
      </div>
    </>
  );
}

const DownloadBtn = ({ pressed = false }: { pressed?: boolean }) => (
  <Btn style={{ width: DL_BTN.w, height: DL_BTN.h, padding: 0, transform: pressed ? "scale(0.95)" : undefined }}>⤓ Download PDF · ₹{PRICE}</Btn>
);

/* ---------------- Biodata form ---------------- */
const ROWS: [string, string][] = [
  ["p1", "p2"],
  ["p3", "p4"],
  ["p9", "p10"],
  ["p5", "p6"],
  ["p7", "p8"],
  ["p11", "p12"],
];
/** Field box position in form-column coordinates. */
const fieldPos = (id: string) => {
  const r = ROWS.findIndex((row) => row.includes(id));
  const c = ROWS[r]!.indexOf(id);
  return { x: 20 + c * 340, y: 578 + r * 82, w: 320 };
};
/** Centre of an element (form coords) in viewport-content coordinates. */
const toContent = (x: number, y: number, scroll: number) => [FORM.x + x, FORM.y + y - scroll] as const;

function BiodataFormView({ data, accent, focus, photoGlow = 0, langHover }: { data: BiodataData; accent: string; focus?: string | null; photoGlow?: number; langHover?: "en" | "hi" }) {
  const hi = data.lang === "hi";
  const fields = new Map(data.sections.flatMap((s) => s.fields).map((f) => [f.id, f]));
  const tr = (en: string, h: string) => (hi ? h : en);
  return (
    <>
      <Card title={tr("Biodata language", "बायोडाटा की भाषा")} style={{ left: 0, top: 0, width: FORM.w, height: 120 }}>
        {(["en", "hi"] as const).map((code, i) => {
          const on = (data.lang ?? "en") === code;
          return (
            <div
              key={code}
              style={{
                position: "absolute",
                left: 20 + i * 340,
                top: 50,
                width: 320,
                height: 52,
                borderRadius: 14,
                border: `2px solid ${on ? B.b500 : langHover === code ? B.b200 : B.cream200}`,
                background: on ? B.b50 : "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 17,
                fontWeight: 600,
                color: on ? B.b800 : B.soft,
                fontFamily: code === "hi" ? "HindV, PoppinsV" : undefined,
              }}
            >
              {code === "en" ? "English" : "हिन्दी"}
            </div>
          );
        })}
      </Card>
      <Card title={tr("Divine symbol", "शुभ चिन्ह")} style={{ left: 0, top: 136, width: FORM.w, height: 164 }}>
        {symbols.map((sy, i) => {
          const on = (data.symbol ?? "none") === sy.id;
          return (
            <div
              key={sy.id}
              style={{
                position: "absolute",
                left: 20 + i * 112,
                top: 50,
                width: 100,
                height: 100,
                borderRadius: 14,
                border: `2px solid ${on ? B.b500 : B.cream200}`,
                background: on ? B.b50 : "#fff",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                fontSize: 11.5,
                fontWeight: 500,
                color: on ? B.b800 : B.soft,
                textAlign: "center",
                lineHeight: 1.1,
              }}
            >
              <div style={{ height: 40, display: "flex", alignItems: "center" }}>
                {sy.id === "none" ? <span style={{ fontSize: 22, opacity: 0.5 }}>⊘</span> : <DivineSymbol P={htmlPrims} id={sy.id} size={38} main="#B8862F" detail={accent} bg="#FFFFFF" />}
              </div>
              {sy.label}
            </div>
          );
        })}
      </Card>
      <Card title={tr("Name & photo", "नाम और फ़ोटो")} style={{ left: 0, top: 316, width: FORM.w, height: 160 }}>
        <span />
      </Card>
      <Field x={20} y={394} w={500} label={tr("Full name", "पूरा नाम")} value={data.name} focused={focus === "name"} />
      <div
        style={{
          position: "absolute",
          left: 545,
          top: 350,
          width: 135,
          height: 112,
          borderRadius: 16,
          border: data.photo ? `2px solid ${B.cream200}` : `2px dashed ${B.b200}`,
          background: B.b50,
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: B.b700,
          fontSize: 13,
          fontWeight: 600,
          boxShadow: photoGlow ? `0 0 0 ${6 * photoGlow}px ${B.m300}` : undefined,
        }}
      >
        {data.photo ? <Img src={data.photo} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : "＋ Add photo"}
      </div>
      <Card title={data.sections[0]!.title} style={{ left: 0, top: 492, width: FORM.w, height: 560 }}>
        <span />
      </Card>
      {ROWS.flat().map((id) => {
        const p = fieldPos(id);
        const f = fields.get(id)!;
        return <Field key={id} x={p.x} y={p.y} w={p.w} label={f.label} value={f.value} focused={focus === id} />;
      })}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Scene: Hook                                                         */
/* ------------------------------------------------------------------ */
function Hook() {
  const frame = useCurrentFrame();
  const lines = [
    { at: 8, a: "Every Indian family needs a", b: "marriage biodata." },
    { at: 52, a: "Every job seeker needs a resume", b: "that gets past the ATS." },
    { at: 100, a: "Yet most still fight with Word", b: "for hours. 😩", gold: true },
  ];
  const outro = interpolate(frame, [160, 176], [1, 0], clamp);
  const shake = frame > 104 && frame < 124 ? Math.sin(frame * 2.4) * 9 : 0;
  const clock = useSpring(122, 10);
  const better = useSpring(178, 12);
  const line = interpolate(frame, [192, 214], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ color: C.cream }}>
      {lines.map((l) => (
        <Sfx key={l.at} at={l.at} name="whoosh" volume={0.3} />
      ))}
      <Sfx at={106} name="wrong" volume={0.3} />
      <Sfx at={122} name="pop" volume={0.5} />
      <Sfx at={174} name="whoosh" volume={0.4} />
      <Sfx at={190} name="shimmer" volume={0.5} />
      <div style={{ opacity: outro, transform: `scale(${0.96 + 0.04 * outro})` }}>
        <div style={{ position: "absolute", left: 150, top: 230 }}>
          {lines.map((l, i) => {
            const s = useLineSpring(l.at);
            return (
              <div key={i} style={{ marginBottom: 46, opacity: s, transform: `translateY(${(1 - s) * 40}px)` }}>
                <div style={{ ...display, fontSize: 58, lineHeight: 1.12, fontWeight: 400 }}>{l.a}</div>
                <div style={{ ...display, fontSize: 64, lineHeight: 1.12, color: l.gold ? B.m400 : C.cream, fontStyle: l.gold ? "italic" : undefined }}>{l.b}</div>
              </div>
            );
          })}
        </div>
        {/* The messy word-processor doc everyone knows */}
        <div
          style={{
            position: "absolute",
            left: 1180,
            top: 170,
            width: 600,
            height: 740,
            borderRadius: 14,
            overflow: "hidden",
            background: "#fff",
            boxShadow: "0 50px 100px rgba(0,0,0,0.5)",
            transform: `rotate(3deg) translateX(${shake}px)`,
            opacity: interpolate(frame, [20, 40], [0, 1], clamp),
          }}
        >
          <div style={{ height: 42, background: "#d9d9d9", display: "flex", alignItems: "center", padding: "0 16px", fontSize: 15, color: "#333", gap: 10 }}>
            <span>📄 biodata_FINAL_v7 (2).docx</span>
            {frame > 104 ? <span style={{ color: "#b91c1c", fontWeight: 600 }}>(Not Responding)</span> : null}
          </div>
          <div style={{ padding: 40, fontFamily: "Times New Roman, serif", color: "#222", position: "relative", height: 700 }}>
            <div style={{ fontSize: 34, textAlign: "center", textDecoration: "underline", transform: "translateX(26px)" }}>BIO DATA</div>
            {Array.from({ length: 11 }, (_, i) => (
              <div key={i} style={{ display: "flex", gap: 14, marginTop: 24, transform: `translateX(${(random(`w${i}`) - 0.5) * 50}px)` }}>
                <div style={{ width: 120 + random(`l${i}`) * 50, height: 13, background: "#cfcfcf" }} />
                <div style={{ width: 8, height: 13, background: "#999" }} />
                <div style={{ flex: 1, height: 13, background: "#e5e5e5", maxWidth: 160 + random(`v${i}`) * 140 }} />
              </div>
            ))}
            <div style={{ position: "absolute", right: 30 + (frame > 104 ? 60 : 0), top: 90 + (frame > 104 ? 120 : 0), width: 120, height: 140, border: "2px dashed #aaa", color: "#999", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${frame > 104 ? 11 : 0}deg)` }}>
              photo
            </div>
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            left: 1330,
            top: 830,
            whiteSpace: "nowrap",
            transform: `scale(${clock}) rotate(-4deg)`,
            background: "#DC2626",
            color: "#fff",
            fontWeight: 700,
            fontSize: 34,
            padding: "16px 30px",
            borderRadius: 18,
            boxShadow: "0 20px 50px rgba(0,0,0,0.4)",
          }}
        >
          ⏱ 2 h 47 min… and counting
        </div>
      </div>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: better }}>
        <div style={{ ...display, fontSize: 120, transform: `scale(${0.85 + 0.15 * better})` }}>
          There&apos;s a <span style={{ color: B.m400, fontStyle: "italic" }}>better</span> way.
        </div>
        <div style={{ width: 640 * line, height: 8, borderRadius: 8, background: `linear-gradient(90deg, ${B.m300}, ${B.m500})`, marginTop: 18 }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
function useLineSpring(at: number) {
  return useSpring(at, 16);
}

/* ------------------------------------------------------------------ */
/* Scene: Brand reveal + agenda                                        */
/* ------------------------------------------------------------------ */
const AGENDA = ["Pick a template", "Fill your details", "Make it yours", "Pay & download", "Resume + ATS"];
function Brand() {
  const frame = useCurrentFrame();
  const logo = useSpring(0, 10);
  const t = useSpring(8, 14);
  const tag = useSpring(16, 14);
  const out = interpolate(frame, [108, 120], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center", color: C.cream, opacity: out }}>
      <Sfx at={0} name="boom" volume={0.75} />
      <Sfx at={8} name="shimmer" volume={0.6} />
      {AGENDA.map((_, i) => (
        <Sfx key={i} at={36 + i * 7} name="pop" volume={0.35} />
      ))}
      <div style={{ marginTop: 150, transform: `scale(${logo}) rotate(${(1 - logo) * -25}deg)` }}>
        <LogoMark size={170} />
      </div>
      <div style={{ ...display, fontSize: 150, lineHeight: 1, marginTop: 24, opacity: t, transform: `translateY(${(1 - t) * 30}px)` }}>
        {site.name}
        <sup style={{ fontSize: 50, verticalAlign: "top", marginLeft: 6 }}>{site.trademark}</sup>
      </div>
      <div style={{ fontSize: 40, marginTop: 22, opacity: tag, transform: `translateY(${(1 - tag) * 30}px)` }}>
        Beautiful Shaadi Biodata & <span style={{ color: B.m400 }}>ATS-ready Resumes</span>, in minutes.
      </div>
      <div style={{ position: "absolute", top: 830, display: "flex", gap: 18 }}>
        {AGENDA.map((a, i) => {
          const s = useAgendaSpring(36 + i * 7);
          return (
            <div
              key={a}
              style={{
                opacity: s,
                transform: `translateY(${(1 - s) * 30}px)`,
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "14px 24px",
                borderRadius: 999,
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.16)",
                fontSize: 24,
              }}
            >
              <b style={{ color: B.m400 }}>{String(i + 1).padStart(2, "0")}</b> {a}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 760, fontSize: 20, letterSpacing: 6, color: "rgba(251,246,238,0.6)", opacity: tag }}>PRODUCT WALKTHROUGH · 2 MIN</div>
    </AbsoluteFill>
  );
}
function useAgendaSpring(at: number) {
  return useSpring(at, 14);
}

/* ------------------------------------------------------------------ */
/* Scene 01: Landing page → pick a template                            */
/* ------------------------------------------------------------------ */
const CARD_X = (i: number) => 78 + i * 343;
const CARD_Y = 880;
function Landing() {
  const frame = useCurrentFrame();
  const scroll = interpolate(frame, [62, 120], [0, 700], { ...clamp, easing: ease });
  const hover = interpolate(frame, [132, 142], [0, 1], clamp);
  const fadeOut = interpolate(frame, [205, 228], [1, 0], clamp);
  const bob = Math.sin(frame / 18) * 6;
  const docs = {
    royal: { templateId: "biodata-royal", accent: ROYAL.accents[0]!, data: { ...sampleBiodata, photo: FEMALE } } as DocumentPayload,
    lotus: { templateId: "biodata-lotus", accent: getTemplate("biodata-lotus")!.accents[0]!, data: { ...sampleBiodata, photo: FEMALE } } as DocumentPayload,
    classic: { templateId: "resume-classic", accent: CLASSIC.accents[0]!, data: sampleResume } as DocumentPayload,
    modern: { templateId: "resume-modern", accent: MODERN.accents[0]!, data: { ...sampleResume, photo: MALE } } as DocumentPayload,
  };
  const cardDocs = [docs.royal, docs.lotus, docs.classic, docs.modern];
  return (
    <>
      <ChapterTitle n="01" title="Pick a template" sub="No signup, no app. Just open the website." dur={240} />
      <Browser path="/" loading={178}>
        <div style={{ position: "absolute", inset: 0, opacity: fadeOut }}>
          <div style={{ position: "absolute", left: 0, top: -scroll, width: VW, height: 1500 }}>
            {/* Hero */}
            <div style={{ position: "absolute", right: -160, top: -100, width: 560, height: 560, borderRadius: 999, background: "radial-gradient(circle, rgba(252,211,138,0.6), rgba(252,211,138,0) 65%)" }} />
            <div style={{ position: "absolute", left: 80, top: 118, display: "inline-flex", alignItems: "center", gap: 8, padding: "7px 16px", borderRadius: 999, background: "#fff", border: "1px solid rgba(249,185,73,0.5)", fontSize: 13.5, fontWeight: 600, color: B.b700 }}>
              <span style={{ width: 8, height: 8, borderRadius: 9, background: B.m500 }} /> PDFs from just ₹{PRICE} · No signup needed
            </div>
            <div style={{ position: "absolute", left: 80, top: 170, width: 700, ...display, fontSize: 56, lineHeight: 1.1, color: B.ink }}>
              Shaadi biodata & resumes that make a{" "}
              <span style={{ fontStyle: "italic", background: `linear-gradient(100deg, ${B.b700}, ${B.m500})`, WebkitBackgroundClip: "text", color: "transparent" }}>beautiful</span> first impression
            </div>
            <div style={{ position: "absolute", left: 80, top: 392, width: 620, fontSize: 18.5, lineHeight: 1.6, color: B.soft }}>
              Create a stunning marriage biodata or a job-winning resume in minutes. Live preview free, then download a print-ready PDF, delivered instantly to your email.
            </div>
            <div style={{ position: "absolute", left: 80, top: 512, display: "flex", gap: 14 }}>
              <Btn style={{ padding: "15px 28px", fontSize: 16 }}>Create Marriage Biodata</Btn>
              <Btn kind="ghost" style={{ padding: "15px 28px", fontSize: 16 }}>
                Build My Resume
              </Btn>
            </div>
            <div style={{ position: "absolute", left: 80, top: 594, display: "flex", gap: 26, fontSize: 14.5, color: B.soft }}>
              {["UPI, Cards & Netbanking", "Instant PDF on email", "Print-ready A4"].map((x) => (
                <span key={x}>
                  <b style={{ color: B.green }}>✓</b> {x}
                </span>
              ))}
            </div>
            <div style={{ position: "absolute", left: 850, top: 170 - bob, transform: "rotate(-8deg)", borderRadius: 8, overflow: "hidden", boxShadow: "0 30px 60px rgba(63,14,32,0.25)" }}>
              <DocView doc={docs.modern} width={250} />
            </div>
            <div style={{ position: "absolute", left: 1170, top: 190 + bob, transform: "rotate(8deg)", borderRadius: 8, overflow: "hidden", boxShadow: "0 30px 60px rgba(63,14,32,0.25)" }}>
              <DocView doc={docs.lotus} width={250} />
            </div>
            <div style={{ position: "absolute", left: 975, top: 110 + bob * 0.6, borderRadius: 8, overflow: "hidden", boxShadow: "0 40px 80px rgba(63,14,32,0.35)" }}>
              <DocView doc={docs.royal} width={300} />
            </div>

            {/* Templates */}
            <div style={{ position: "absolute", left: 0, width: VW, top: 762, textAlign: "center", fontSize: 13, fontWeight: 600, letterSpacing: "0.2em", color: B.m600 }}>TEMPLATES</div>
            <div style={{ position: "absolute", left: 0, width: VW, top: 790, textAlign: "center", ...display, fontSize: 40, color: B.ink }}>
              Designed to impress <span style={{ color: B.b500 }}>families & recruiters</span>
            </div>
            {templates.map((t, i) => {
              const lift = i === 0 ? hover : 0;
              return (
                <div
                  key={t.id}
                  style={{
                    position: "absolute",
                    left: CARD_X(i),
                    top: CARD_Y - lift * 10,
                    width: 315,
                    height: 476,
                    borderRadius: 24,
                    background: "#fff",
                    border: `1px solid ${lift ? B.b200 : B.cream200}`,
                    boxShadow: lift ? "0 30px 60px rgba(63,14,32,0.18)" : "0 4px 14px rgba(63,14,32,0.05)",
                    overflow: "hidden",
                  }}
                >
                  <div style={{ margin: 14, borderRadius: 14, overflow: "hidden", background: B.cream200 }}>
                    <DocView doc={cardDocs[i]!} width={287} height={330} />
                  </div>
                  {t.badge ? <div style={{ position: "absolute", left: 26, top: 26, background: B.m400, color: B.ink, fontSize: 11.5, fontWeight: 700, padding: "4px 10px", borderRadius: 99 }}>{t.badge}</div> : null}
                  <div style={{ position: "absolute", left: 20, top: 360, fontSize: 18, fontWeight: 600, color: B.ink }}>{t.name}</div>
                  <div style={{ position: "absolute", left: 20, top: 388, fontSize: 13, color: B.soft }}>{t.tagline}</div>
                  <div style={{ position: "absolute", left: 20, top: 420, ...display, fontSize: 24, color: B.b700 }}>₹{t.priceInr}</div>
                  <div style={{ position: "absolute", right: 16, top: 418 }}>
                    <Btn style={{ padding: "8px 16px", fontSize: 13.5, transform: i === 0 && frame >= 175 && frame < 182 ? "scale(0.94)" : undefined }}>Use template →</Btn>
                  </div>
                </div>
              );
            })}
          </div>
          <SiteHeader cta={`Create now · from ₹${PRICE}`} />
          <Cursor
            keys={[
              [20, 1180, 640],
              [58, 760, 545],
              [128, 260, 420],
              [165, 318, CARD_Y - 700 + 438],
            ]}
            clicks={[175]}
            hideAfter={200}
          />
        </div>
      </Browser>
      <Callout x={960} y={958} at={80} until={168} align="center">
        4 designer templates · 20 colour themes · English + हिन्दी
      </Callout>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Scene 02: Fill your details (live preview)                          */
/* ------------------------------------------------------------------ */
const E_SCROLL = 300;
const TYPE_PLAN: { id: string; at: number }[] = [
  { id: "name", at: 40 },
  { id: "p1", at: 112 },
  { id: "p3", at: 152 },
  { id: "p9", at: 196 },
  { id: "p10", at: 250 },
];
const FF_AT = 306; // the rest of the form fills, sped up
const FF_IDS = ROWS.flat().filter((id) => !TYPE_PLAN.some((t) => t.id === id)).concat(["f1", "f2", "f3", "f4", "f5", "c1", "c2", "c3"]);
const PHOTO_CLICK = 92;

function editState(frame: number): { data: BiodataData; focus: string | null } {
  const name = retype(frame, TYPE_PLAN[0]!.at, sampleBiodata.name, FINAL_EN.name);
  const active = [...TYPE_PLAN].reverse().find((t) => frame >= t.at - 6 && frame < t.at + typeDur(t.id === "name" ? FINAL_EN.name : PERSONA[t.id]!) + 8);
  const data = bio(name, frame >= PHOTO_CLICK + 10 ? FEMALE : null, (id, v) => {
    const plan = TYPE_PLAN.find((t) => t.id === id);
    if (plan) return retype(frame, plan.at, v, PERSONA[id]!);
    const k = FF_IDS.indexOf(id);
    if (k >= 0 && frame >= FF_AT + k * 2) return PERSONA[id] ?? v;
    return v;
  });
  return { data, focus: active?.id ?? null };
}

function Edit() {
  const frame = useCurrentFrame();
  const { data, focus } = editState(frame);
  const doc: DocumentPayload = { templateId: "biodata-royal", accent: ROYAL.accents[0]!, data };
  const at = (id: string) => {
    if (id === "name") return toContent(20 + 200, 394 + 26, E_SCROLL);
    const p = fieldPos(id);
    return toContent(p.x + 140, p.y + 26, E_SCROLL);
  };
  const photo = toContent(545 + 67, 350 + 56, E_SCROLL);
  const cur: [number, number, number][] = [
    [14, 700, 520],
    [30, ...at("name")],
    [80, ...at("name")],
    [88, ...photo],
    [104, ...photo],
    [106, ...at("p1")],
    [146, ...at("p3")],
    [190, ...at("p9")],
    [244, ...at("p10")],
    [300, 640, 560],
  ];
  const glow = interpolate(frame, [PHOTO_CLICK, PHOTO_CLICK + 8, PHOTO_CLICK + 30], [0, 1, 0], clamp);
  return (
    <>
      <ChapterTitle n="02" title="Fill in your details" sub="Watch the biodata design itself as you type." dur={480} />
      {TYPE_PLAN.map((t) => (
        <TypeSfx key={t.id} at={t.at} text={t.id === "name" ? FINAL_EN.name : PERSONA[t.id]!} />
      ))}
      <Sfx at={PHOTO_CLICK + 10} name="shimmer" volume={0.45} />
      <Sfx at={FF_AT} name="whoosh" volume={0.4} />
      <Sfx at={352} name="whoosh" volume={0.3} />
      <Browser path="/create/biodata-royal">
        <Camera
          keys={[
            [0, 1, 750, 394],
            [22, 1, 750, 394],
            [46, 1.3, 430, 420],
            [298, 1.3, 430, 420],
            [330, 1, 750, 394],
            [352, 1, 750, 394],
            [384, 1.42, 1115, 430],
            [452, 1.42, 1115, 470],
            [478, 1, 750, 394],
          ]}
        >
          <div style={{ position: "absolute", inset: 0, opacity: interpolate(frame, [0, 10], [0, 1], clamp) }}>
            <EditorShell
              crumb="Marriage Biodata / Royal Heritage"
              h1="Create your Marriage Biodata"
              tabs={["Royal Heritage", "Lotus Modern"]}
              active={0}
              accents={ROYAL.accents}
              accent={doc.accent}
              doc={doc}
              button={<DownloadBtn />}
              formScroll={E_SCROLL}
              form={<BiodataFormView data={data} accent={doc.accent} focus={focus} photoGlow={glow} />}
            />
            <Cursor keys={cur} clicks={[30, PHOTO_CLICK, 106, 146, 190, 244]} hideAfter={330} />
          </div>
        </Camera>
      </Browser>
      <Callout x={960} y={958} at={50} until={150} tone="dark" align="center">
        Starts with sample content: just replace it with yours
      </Callout>
      <Callout x={960} y={958} at={FF_AT - 2} until={348} tone="dark" align="center">
        ⏩ Rest of the form, sped up
      </Callout>
      <Callout x={960} y={958} at={384} until={470} align="center">
        Every keystroke updates the live preview ✨
      </Callout>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Scene 03: Make it yours (symbol, colours, Hindi)                    */
/* ------------------------------------------------------------------ */
const S_SYMBOL = 50;
const S_COLOURS: [number, number][] = [
  [140, 1],
  [168, 2],
  [196, 0],
];
const S_HINDI = 246;
function styleState(frame: number) {
  let data: BiodataData = frame >= S_SYMBOL ? FINAL_EN_RK : FINAL_EN;
  if (frame >= S_HINDI) data = FINAL_HI;
  const hit = [...S_COLOURS].reverse().find(([f]) => frame >= f);
  const accent = ROYAL.accents[hit ? hit[1] : 0]!;
  return { data, accent };
}
function Style() {
  const frame = useCurrentFrame();
  const scroll = interpolate(frame, [4, 30], [E_SCROLL, 0], { ...clamp, easing: ease });
  const { data, accent } = styleState(frame);
  const doc: DocumentPayload = { templateId: "biodata-royal", accent, data };
  const chip = toContent(20 + 2 * 112 + 50, 50 + 136 + 50, 0);
  const hindiBtn = toContent(360 + 160, 50 + 26, 0);
  const hindi = frame >= S_HINDI;
  return (
    <>
      <ChapterTitle n="03" title="Make it yours" sub="Divine symbol, colour theme, English or हिन्दी: one click each." dur={360} />
      <Sfx at={S_SYMBOL + 2} name="temple-bell" volume={0.4} />
      {S_COLOURS.map(([f]) => (
        <Sfx key={f} at={f + 1} name="pop" volume={0.45} />
      ))}
      <Sfx at={S_HINDI + 2} name="shimmer" volume={0.6} />
      <Browser path={hindi ? "/create/biodata-royal?lang=hi" : "/create/biodata-royal"}>
        <Camera
          keys={[
            [0, 1, 750, 394],
            [56, 1, 750, 394],
            [76, 1.55, 1115, 330],
            [116, 1.55, 1115, 330],
            [132, 1, 750, 394],
            [262, 1, 750, 394],
            [286, 1.38, 1115, 420],
            [340, 1.38, 1115, 420],
            [358, 1, 750, 394],
          ]}
        >
          <EditorShell
            crumb="Marriage Biodata / Royal Heritage"
            h1={hindi ? "अपना विवाह बायोडाटा बनाएं" : "Create your Marriage Biodata"}
            hindi={hindi}
            tabs={["Royal Heritage", "Lotus Modern"]}
            active={0}
            accents={ROYAL.accents}
            accent={accent}
            doc={doc}
            button={<DownloadBtn />}
            formScroll={scroll}
            form={<BiodataFormView data={data} accent={accent} langHover={frame > 226 && frame < S_HINDI ? "hi" : undefined} />}
          />
          <Cursor
            keys={[
              [10, 640, 560],
              [44, ...chip],
              [60, ...chip],
              [130, dotX(1), DOT_Y],
              [162, dotX(2), DOT_Y],
              [190, dotX(0), DOT_Y],
              [214, dotX(0), DOT_Y],
              [240, ...hindiBtn],
            ]}
            clicks={[S_SYMBOL, ...S_COLOURS.map(([f]) => f), S_HINDI]}
            hideAfter={270}
          />
        </Camera>
      </Browser>
      <Callout x={960} y={958} at={70} until={124} align="center">
        5 divine symbols with matching blessings 🙏
      </Callout>
      <Callout x={960} y={958} at={140} until={228} tone="dark" align="center">
        5 handpicked colour themes per template 🎨
      </Callout>
      <Callout x={960} y={958} at={282} until={352} align="center">
        One click: English ↔ हिन्दी, details auto-translated
      </Callout>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Scene 04: Checkout + simulated UPI payment + PDF delivery           */
/* ------------------------------------------------------------------ */
const P = {
  click: 40,
  open: 44,
  emailAt: 72,
  phoneAt: 132,
  pay: 182,
  sheet: 236,
  phoneIn: 262,
  approve: 326,
  pin: 340,
  success: 420,
  sheetOut: 476,
  done: 540,
  download: 552,
  email: 580,
  reveal: 612,
};
const DLG = { x: 510, y: 112, w: 480 };
const SHEET = { x: 300, y: 96, w: 900, h: 590 };

function CheckoutDialogView({ frame }: { frame: number }) {
  const s = useSpring(P.open, 15);
  const email = typed(frame, P.emailAt, EMAIL);
  const phone = typed(frame, P.phoneAt, PHONE);
  const focus = frame >= P.emailAt - 6 && frame < P.phoneAt - 6 ? "email" : frame >= P.phoneAt - 6 && frame < P.pay ? "phone" : null;
  const phase = frame < P.pay ? "form" : frame < P.sheetOut ? "preparing" : frame < P.done ? "generating" : "done";
  const progress = interpolate(frame, [P.sheetOut + 4, P.done - 4], [0, 1], clamp);
  const doneS = useSpring(P.done, 12);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "rgba(63,14,32,0.5)", opacity: s, zIndex: 10 }} />
      <div
        style={{
          position: "absolute",
          left: DLG.x,
          top: DLG.y,
          width: DLG.w,
          borderRadius: 28,
          overflow: "hidden",
          background: "#fff",
          boxShadow: "0 40px 90px rgba(0,0,0,0.4)",
          transform: `translateY(${(1 - s) * 40}px) scale(${0.92 + 0.08 * s})`,
          opacity: s,
          zIndex: 10,
        }}
      >
        <div style={{ background: `linear-gradient(135deg, ${B.b700}, ${B.b900})`, color: "#fff", padding: "24px 26px 20px" }}>
          <div style={{ fontSize: 12, letterSpacing: "0.12em", fontWeight: 600, color: B.m300 }}>DOWNLOAD PDF</div>
          <div style={{ ...display, fontSize: 27, marginTop: 4 }}>Royal Heritage</div>
          <div style={{ fontSize: 13.5, marginTop: 4, color: "rgba(255,255,255,0.75)" }}>Watermark-free · Print-ready A4 · Copy on email</div>
        </div>
        <div style={{ position: "relative", height: 430 }}>
          {phase === "form" || phase === "preparing" ? (
            <>
              <Field x={24} y={40} w={432} h={48} label="Your name" value="Ananya Iyer" />
              <Field x={24} y={122} w={432} h={48} label="Email (we'll send your PDF here)" value={email} focused={focus === "email"} placeholder="you@example.com" />
              <Field x={24} y={204} w={432} h={48} label="Mobile (optional, for UPI)" value={phone} focused={focus === "phone"} placeholder="+91" />
              <div style={{ position: "absolute", left: 24, top: 272, width: 432, height: 52, borderRadius: 16, background: B.cream, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 18px" }}>
                <span style={{ fontSize: 14.5, color: B.soft }}>Total</span>
                <span style={{ ...display, fontSize: 26, color: B.b700 }}>₹{PRICE}</span>
              </div>
              <div style={{ position: "absolute", left: 24, top: 340 }}>
                <Btn style={{ width: 432, height: 52, padding: 0, fontSize: 16.5, transform: frame >= P.pay && frame < P.pay + 6 ? "scale(0.96)" : undefined }}>
                  {phase === "preparing" ? (
                    <>
                      <Spinner /> Preparing secure checkout…
                    </>
                  ) : (
                    <>🔒 Pay ₹{PRICE} securely</>
                  )}
                </Btn>
              </div>
              <div style={{ position: "absolute", left: 0, width: DLG.w, top: 402, textAlign: "center", fontSize: 12.5, color: B.soft }}>UPI · Cards · Netbanking · Wallets</div>
            </>
          ) : phase === "generating" ? (
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
              <div style={{ fontSize: 46 }}>✅</div>
              <div style={{ fontSize: 19, fontWeight: 600, color: B.ink }}>Payment successful!</div>
              <div style={{ fontSize: 15, color: B.soft }}>Generating your PDF…</div>
              <div style={{ width: 340, height: 10, borderRadius: 10, background: B.cream200, overflow: "hidden" }}>
                <div style={{ width: `${progress * 100}%`, height: "100%", background: `linear-gradient(90deg, ${B.b700}, ${B.m500})` }} />
              </div>
            </div>
          ) : (
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, transform: `scale(${0.9 + 0.1 * doneS})`, opacity: doneS }}>
              <div style={{ width: 86, height: 86, borderRadius: 99, background: "#DCFCE7", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44, color: B.green, fontWeight: 700 }}>✓</div>
              <div style={{ ...display, fontSize: 28, color: B.ink }}>Your PDF is ready!</div>
              <div style={{ fontSize: 15, color: B.soft, textAlign: "center", lineHeight: 1.6 }}>
                Downloaded to your device
                <br />
                and a copy sent to <b style={{ color: B.ink }}>{EMAIL}</b>
              </div>
              <Btn kind="gold" style={{ marginTop: 10 }}>
                Download again
              </Btn>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function Spinner({ color = "#fff" }: { color?: string }) {
  const frame = useCurrentFrame();
  return <span style={{ display: "inline-block", width: 18, height: 18, borderRadius: 99, border: `3px solid ${color}55`, borderTopColor: color, transform: `rotate(${frame * 18}deg)` }} />;
}

function PaySheet({ frame }: { frame: number }) {
  const s = useSpring(P.sheet, 16);
  const out = interpolate(frame, [P.sheetOut - 10, P.sheetOut], [1, 0], clamp);
  const ok = useSpring(P.success, 9);
  const remaining = Math.max(0, 299 - Math.floor((frame - P.sheet) / 30));
  if (frame < P.sheet || frame > P.sheetOut) return null;
  const success = frame >= P.success;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "rgba(20,6,12,0.45)", opacity: s * out, zIndex: 11 }} />
      <div
        style={{
          position: "absolute",
          left: SHEET.x,
          top: SHEET.y,
          width: SHEET.w,
          height: SHEET.h,
          borderRadius: 26,
          overflow: "hidden",
          background: "#fff",
          boxShadow: "0 50px 110px rgba(0,0,0,0.5)",
          transform: `translateY(${(1 - s) * 60}px) scale(${(0.94 + 0.06 * s) * (0.96 + 0.04 * out)})`,
          opacity: s * out,
          display: "flex",
          zIndex: 11,
        }}
      >
        <div style={{ width: 290, background: `linear-gradient(160deg, ${B.b700}, ${B.b900})`, color: "#fff", padding: 30, position: "relative" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <LogoMark size={46} />
            <div>
              <div style={{ ...display, fontSize: 24 }}>
                {site.name}
                <sup style={{ fontSize: 10 }}>{site.trademark}</sup>
              </div>
              <div style={{ fontSize: 12, opacity: 0.7 }}>{site.poweredBy}</div>
            </div>
          </div>
          <div style={{ marginTop: 44, fontSize: 13, opacity: 0.7 }}>Royal Heritage biodata (PDF)</div>
          <div style={{ ...display, fontSize: 52, marginTop: 6 }}>₹{PRICE}.00</div>
          <div style={{ marginTop: 36, fontSize: 13, opacity: 0.7 }}>Paying as</div>
          <div style={{ fontSize: 15, marginTop: 4 }}>Ananya Iyer</div>
          <div style={{ fontSize: 13, opacity: 0.8 }}>{EMAIL}</div>
          <div style={{ position: "absolute", left: 30, bottom: 26, fontSize: 12, opacity: 0.75, lineHeight: 1.6 }}>
            🔒 256-bit encrypted
            <br />
            Payments by Razorpay
          </div>
        </div>
        <div style={{ flex: 1, position: "relative" }}>
          <div style={{ position: "absolute", right: 20, top: 18, background: "#FEF3C7", color: "#92400E", fontSize: 11.5, fontWeight: 700, letterSpacing: "0.08em", padding: "5px 10px", borderRadius: 8 }}>DEMO · SIMULATED PAYMENT</div>
          {!success ? (
            <>
              <div style={{ position: "absolute", left: 34, top: 26, fontSize: 19, fontWeight: 600, color: B.ink }}>Choose a payment method</div>
              <div style={{ position: "absolute", left: 34, top: 70, display: "flex", gap: 10 }}>
                {["UPI / QR", "Cards", "Netbanking", "Wallets"].map((m, i) => (
                  <div key={m} style={{ padding: "9px 18px", borderRadius: 12, fontSize: 14, fontWeight: 600, border: `2px solid ${i === 0 ? B.b500 : B.cream200}`, background: i === 0 ? B.b50 : "#fff", color: i === 0 ? B.b800 : B.soft }}>
                    {m}
                  </div>
                ))}
              </div>
              <div style={{ position: "absolute", left: 34, top: 140, padding: 14, borderRadius: 18, border: `1px solid ${B.cream200}`, boxShadow: "0 10px 30px rgba(0,0,0,0.06)" }}>
                <FakeQr size={250} />
              </div>
              <div style={{ position: "absolute", left: 340, top: 146, width: 250 }}>
                <div style={{ fontSize: 18, fontWeight: 600, color: B.ink }}>Scan & pay with any UPI app</div>
                <div style={{ fontSize: 14.5, color: B.soft, marginTop: 10, lineHeight: 1.7 }}>
                  1. Open your UPI app
                  <br />
                  2. Approve the ₹{PRICE} request
                  <br />
                  3. Your PDF downloads automatically
                </div>
                <div style={{ marginTop: 22, padding: "12px 14px", borderRadius: 12, background: B.cream, fontSize: 14, color: B.ink }}>
                  {frame >= P.phoneIn ? (
                    <>
                      📲 Request sent to <b>ananya@okdemo</b>
                    </>
                  ) : (
                    <>Or pay to UPI ID</>
                  )}
                </div>
                <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 10, fontSize: 14, color: B.soft }}>
                  <Spinner color={B.b700} /> Waiting for approval · {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, "0")}
                </div>
              </div>
            </>
          ) : (
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <div style={{ position: "relative", width: 170, height: 170 }}>
                <div style={{ position: "absolute", inset: -40 * ok, borderRadius: 999, border: `6px solid ${B.green}`, opacity: Math.max(0, 1 - ok) }} />
                <div style={{ position: "absolute", inset: 0, borderRadius: 999, background: B.green, transform: `scale(${ok})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 25px 60px rgba(22,163,74,0.45)" }}>
                  <svg width={90} height={90} viewBox="0 0 24 24">
                    <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={30} strokeDashoffset={30 * (1 - Math.min(1, ok * 1.2))} />
                  </svg>
                </div>
              </div>
              <div style={{ ...display, fontSize: 38, color: B.ink, marginTop: 28 }}>Payment successful</div>
              <div style={{ fontSize: 17, color: B.soft, marginTop: 8 }}>
                ₹{PRICE}.00 paid via UPI · <span style={{ fontFamily: "monospace" }}>{PAY_ID}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

/** Phone with a generic UPI app approving the request (canvas coordinates). */
function Phone({ frame }: { frame: number }) {
  const inS = useSpring(P.phoneIn, 15);
  const out = interpolate(frame, [P.success + 40, P.success + 58], [0, 1], clamp);
  if (frame < P.phoneIn - 2 || out >= 1) return null;
  const pinDots = Math.max(0, Math.min(6, Math.floor((frame - P.pin) / 7)));
  const stage = frame < P.approve ? "request" : frame < P.pin + 50 ? "pin" : frame < P.success ? "processing" : "ok";
  const x = 1500 + (1 - inS) * 500 + out * 500;
  return (
    <div style={{ position: "absolute", left: x, top: 250, width: 330, height: 680, borderRadius: 52, background: "#111", padding: 12, boxShadow: "0 50px 100px rgba(0,0,0,0.6)", transform: "rotate(-4deg)", zIndex: 40 }}>
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 42, overflow: "hidden", background: "#F5F7FB" }}>
        <div style={{ position: "absolute", left: "50%", top: 10, width: 90, height: 24, marginLeft: -45, borderRadius: 20, background: "#111" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 46, textAlign: "center", fontSize: 14, fontWeight: 700, color: "#1E3A8A" }}>Your UPI app</div>
        {stage === "request" ? (
          <div style={{ position: "absolute", left: 20, right: 20, top: 96, textAlign: "center" }}>
            <div style={{ fontSize: 13, color: "#64748b" }}>Payment request from</div>
            <div style={{ display: "flex", justifyContent: "center", marginTop: 14 }}>
              <LogoMark size={64} />
            </div>
            <div style={{ fontSize: 20, fontWeight: 700, marginTop: 10, color: "#0f172a" }}>{site.name}</div>
            <div style={{ fontSize: 12, color: "#64748b" }}>Royal Heritage biodata</div>
            <div style={{ ...display, fontSize: 58, marginTop: 26, color: "#0f172a" }}>₹{PRICE}</div>
            <div
              style={{
                marginTop: 100,
                height: 54,
                borderRadius: 16,
                background: "#1D4ED8",
                color: "#fff",
                fontSize: 18,
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: frame >= P.approve - 4 && frame < P.approve + 2 ? "scale(0.95)" : undefined,
              }}
            >
              Pay ₹{PRICE}
            </div>
          </div>
        ) : stage === "pin" ? (
          <div style={{ position: "absolute", left: 20, right: 20, top: 110, textAlign: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#0f172a" }}>Enter UPI PIN</div>
            <div style={{ display: "flex", justifyContent: "center", gap: 14, marginTop: 26 }}>
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} style={{ width: 16, height: 16, borderRadius: 99, background: i < pinDots ? "#0f172a" : "transparent", border: "2px solid #0f172a" }} />
              ))}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginTop: 50 }}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, "", 0, "⌫"].map((k, i) => (
                <div key={i} style={{ height: 56, borderRadius: 14, background: k === "" ? "transparent" : "#fff", fontSize: 22, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", color: "#0f172a", boxShadow: k === "" ? "none" : "0 2px 4px rgba(0,0,0,0.06)" }}>
                  {k}
                </div>
              ))}
            </div>
          </div>
        ) : stage === "processing" ? (
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, fontSize: 16, color: "#334155" }}>
            <Spinner color="#1D4ED8" />
            Processing payment…
          </div>
        ) : (
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, background: B.green, color: "#fff" }}>
            <div style={{ fontSize: 80, fontWeight: 700 }}>✓</div>
            <div style={{ fontSize: 22, fontWeight: 700 }}>₹{PRICE} paid</div>
            <div style={{ fontSize: 13, opacity: 0.85 }}>to {site.name}</div>
          </div>
        )}
        {frame >= P.approve - 2 && frame < P.approve + 14 ? (
          <div style={{ position: "absolute", left: 153 - (frame - P.approve + 2) * 3, top: 515 - (frame - P.approve + 2) * 3, width: (frame - P.approve + 2) * 6 + 10, height: (frame - P.approve + 2) * 6 + 10, borderRadius: 99, background: "rgba(255,255,255,0.4)", border: "3px solid rgba(29,78,216,0.5)" }} />
        ) : null}
      </div>
    </div>
  );
}

function EmailToast({ frame }: { frame: number }) {
  const s = useSpring(P.email, 14);
  const out = interpolate(frame, [P.reveal + 70, P.reveal + 84], [1, 0], clamp);
  if (frame < P.email) return null;
  return (
    <div
      style={{
        position: "absolute",
        right: 40,
        top: 40,
        width: 470,
        borderRadius: 22,
        background: "rgba(255,255,255,0.97)",
        boxShadow: "0 30px 70px rgba(0,0,0,0.45)",
        padding: "18px 22px",
        display: "flex",
        gap: 16,
        transform: `translateX(${(1 - s) * 520}px)`,
        opacity: out,
        zIndex: 75,
      }}
    >
      <div style={{ width: 52, height: 52, borderRadius: 14, background: "#EEF2FF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>✉️</div>
      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#64748b" }}>
          <span>
            Mail · to {EMAIL}
          </span>
          <span>now</span>
        </div>
        <div style={{ fontSize: 17, fontWeight: 700, color: "#0f172a", marginTop: 4 }}>{site.name}™ · Your biodata PDF is ready 🎉</div>
        <div style={{ fontSize: 14, color: "#475569", marginTop: 4 }}>📎 Biodata-Ananya-Iyer.pdf · Payment {PAY_ID}</div>
      </div>
    </div>
  );
}

function PdfReveal({ frame }: { frame: number }) {
  const s = useSpring(P.reveal, 14);
  if (frame < P.reveal) return null;
  const doc: DocumentPayload = { templateId: "biodata-royal", accent: ROYAL.accents[0]!, data: FINAL_HI };
  const chips = ["✓ No watermark", "✓ Print-ready A4", "✓ Share on WhatsApp", "✓ Copy on email"];
  return (
    <AbsoluteFill style={{ zIndex: 70 }}>
      <AbsoluteFill style={{ background: "rgba(18,5,11,0.82)", opacity: s }} />
      <div style={{ position: "absolute", left: 300, top: 120 + (1 - s) * 200, transform: `rotate(${-3 * s}deg) scale(${0.8 + 0.2 * s})`, opacity: s, borderRadius: 12, overflow: "hidden", boxShadow: "0 60px 120px rgba(0,0,0,0.6)" }}>
        <DocView doc={doc} width={590} height={835} />
      </div>
      <div style={{ position: "absolute", left: 1000, top: 250, color: C.cream }}>
        <PopIn at={P.reveal + 10}>
          <div style={{ ...display, fontSize: 64, lineHeight: 1.1 }}>
            Blank page to PDF
            <br />
            <span style={{ color: B.m400, fontStyle: "italic" }}>in under 5 minutes.</span>
          </div>
        </PopIn>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 40, width: 700 }}>
          {chips.map((c, i) => (
            <PopIn key={c} at={P.reveal + 24 + i * 6}>
              <div style={{ padding: "14px 24px", borderRadius: 999, background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)", fontSize: 26, fontWeight: 600 }}>{c}</div>
            </PopIn>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
}

function PopIn({ at, children }: { at: number; children: ReactNode }) {
  const s = useSpring(at, 14);
  return <div style={{ opacity: s, transform: `translateY(${(1 - s) * 30}px)` }}>{children}</div>;
}

function Pay() {
  const frame = useCurrentFrame();
  const doc: DocumentPayload = { templateId: "biodata-royal", accent: ROYAL.accents[0]!, data: FINAL_HI };
  const emailBox: [number, number] = [DLG.x + 240, DLG.y + 108 + 122 + 24];
  const phoneBox: [number, number] = [DLG.x + 240, DLG.y + 108 + 204 + 24];
  const payBtn: [number, number] = [DLG.x + 240, DLG.y + 108 + 340 + 26];
  return (
    <>
      <ChapterTitle n="04" title="Pay securely, download instantly" sub="UPI in seconds. PDF on your device and in your inbox." dur={720} />
      <TypeSfx at={P.emailAt} text={EMAIL} />
      <TypeSfx at={P.phoneAt} text={PHONE} />
      <Sfx at={P.open} name="whoosh" volume={0.3} />
      <Sfx at={P.sheet} name="whoosh" volume={0.35} />
      <Sfx at={P.phoneIn} name="notify" volume={0.6} />
      <Sfx at={P.approve} name="click" volume={0.9} />
      {Array.from({ length: 6 }, (_, i) => (
        <Sfx key={i} at={P.pin + 7 * (i + 1)} name="tick" volume={0.8} />
      ))}
      <Sfx at={P.success} name="pay-success" volume={0.95} />
      <Sfx at={P.done} name="correct" volume={0.6} />
      <Sfx at={P.download} name="pop" volume={0.5} />
      <Sfx at={P.email} name="notify" volume={0.75} />
      <Sfx at={P.reveal} name="shimmer" volume={0.6} />
      <Browser path="/create/biodata-royal?lang=hi" download={P.download}>
        <Camera
          keys={[
            [0, 1, 750, 394],
            [P.sheet + 10, 1, 750, 394],
            [P.sheet + 30, 1.12, 750, 391],
            [P.success + 40, 1.12, 750, 391],
            [P.success + 60, 1, 750, 394],
          ]}
        >
          <EditorShell
            crumb="Marriage Biodata / Royal Heritage"
            h1="अपना विवाह बायोडाटा बनाएं"
            hindi
            tabs={["Royal Heritage", "Lotus Modern"]}
            active={0}
            accents={ROYAL.accents}
            accent={doc.accent}
            doc={doc}
            button={<DownloadBtn pressed={frame >= P.click && frame < P.click + 6} />}
            form={<BiodataFormView data={FINAL_HI} accent={doc.accent} />}
          />
          {frame >= P.open ? <CheckoutDialogView frame={frame} /> : null}
          <PaySheet frame={frame} />
          <Cursor
            keys={[
              [4, 640, 520],
              [32, DL_BTN.x + 110, DL_BTN.y + 22],
              [56, ...emailBox],
              [124, ...phoneBox],
              [172, ...payBtn],
              [200, ...payBtn],
            ]}
            clicks={[P.click, 64, 126, P.pay]}
            hideAfter={P.sheet}
          />
        </Camera>
      </Browser>
      <Phone frame={frame} />
      <Confetti at={P.success} />
      <EmailToast frame={frame} />
      <Callout x={960} y={958} at={P.phoneIn + 6} until={P.success - 4} tone="dark" align="center">
        Simulated UPI payment for this demo · real checkout runs on Razorpay
      </Callout>
      <Callout x={960} y={958} at={P.success + 6} until={P.sheetOut} tone="green" align="center">
        ₹{PRICE} paid in under 10 seconds ⚡
      </Callout>
      <PdfReveal frame={frame} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Scene 05: Resume presets + ATS score                                */
/* ------------------------------------------------------------------ */
const R = { field: 26, track: 62, level: 98, use: 134, nameAt: 182, scroll: 236, ats: 280, modern: 432 };
function Resume() {
  const frame = useCurrentFrame();
  const preset = frame >= R.use + 4;
  const name = preset ? retype(frame, R.nameAt, PRESET_NAME, "Kabir Malhotra") : sampleResume.name;
  const base: ResumeData = preset ? { ...PRESET, name } : sampleResume;
  const modern = frame >= R.modern;
  const data: ResumeData = { ...base, photo: modern ? MALE : null };
  const accent = modern ? MODERN.accents[0]! : CLASSIC.accents[0]!;
  const doc: DocumentPayload = { templateId: modern ? "resume-modern" : "resume-classic", accent, data };
  const scroll = interpolate(frame, [R.scroll, R.scroll + 30], [0, 560], { ...clamp, easing: ease });
  const atsP = interpolate(frame, [R.ats, R.ats + 75], [0, 1], { ...clamp, easing: ease });
  const score = Math.round(ATS.score * atsP);
  const flash = interpolate(frame, [R.use + 4, R.use + 24], [1, 0], clamp);
  const checks = ATS.checks.slice(0, 7);
  const sel = (on: boolean) => ({ border: `2px solid ${on ? B.b500 : B.cream200}`, background: on ? B.b50 : "#fff", color: on ? B.b800 : B.soft });
  const box = (x: number, y: number, w: number, h: number, on: boolean, label: ReactNode) => (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 600, ...sel(on) }}>{label}</div>
  );
  const form = (
    <>
      <Card style={{ left: 0, top: 0, width: FORM.w, height: 330 }}>
        <div style={{ position: "absolute", left: 22, top: 16, fontSize: 17, fontWeight: 600, color: B.ink }}>⚡ Start from a ready-made profile</div>
        <div style={{ position: "absolute", left: 22, top: 42, fontSize: 13, color: B.soft }}>Fully written & ATS-optimised. Just replace the details with yours.</div>
        {box(20, 72, 320, 48, frame >= R.field, "💻 Software Engineer")}
        {box(360, 72, 320, 48, false, "📊 Accounting & Finance")}
        {box(20, 140, 205, 46, frame >= R.track, "🐍 Python + AI")}
        {box(237, 140, 205, 46, false, "☕ Java + AI")}
        {box(454, 140, 226, 46, false, "🎨 UI / Frontend + AI")}
        {box(20, 206, 320, 46, false, <>Entry level <span style={{ fontWeight: 400, marginLeft: 6 }}>· 0-2 yrs</span></>)}
        {box(360, 206, 320, 46, frame >= R.level, <>Experienced <span style={{ fontWeight: 400, marginLeft: 6 }}>· 3+ yrs</span></>)}
        <div style={{ position: "absolute", left: 20, top: 268 }}>
          <Btn style={{ width: 660, height: 46, padding: 0, transform: frame >= R.use && frame < R.use + 6 ? "scale(0.97)" : undefined }}>{preset ? "✓ Profile loaded" : "Use this profile →"}</Btn>
        </div>
      </Card>
      <Card title="Basics" style={{ left: 0, top: 346, width: FORM.w, height: 254 }}>
        <span />
      </Card>
      <Field x={20} y={420} w={320} label="Full name" value={data.name} focused={frame >= R.nameAt - 8 && frame < R.nameAt + 34} />
      <Field x={360} y={420} w={320} label="Job title" value={data.title} />
      <Field x={20} y={510} w={320} label="Email" value={data.email} />
      <Field x={360} y={510} w={320} label="Phone" value={data.phone} />
      <Card style={{ left: 0, top: 616, width: FORM.w, height: 420 }}>
        <div style={{ position: "absolute", left: 22, top: 16, fontSize: 17, fontWeight: 600, color: B.ink }}>🎯 ATS score (built in, free)</div>
        <svg width={190} height={190} style={{ position: "absolute", left: 30, top: 70 }}>
          <circle cx={95} cy={95} r={78} fill="none" stroke={B.cream200} strokeWidth={16} />
          <circle cx={95} cy={95} r={78} fill="none" stroke={score >= 80 ? B.green : B.m500} strokeWidth={16} strokeLinecap="round" strokeDasharray={2 * Math.PI * 78} strokeDashoffset={2 * Math.PI * 78 * (1 - score / 100)} transform="rotate(-90 95 95)" />
        </svg>
        <div style={{ position: "absolute", left: 30, top: 70, width: 190, height: 190, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={{ ...display, fontSize: 58, color: B.ink, lineHeight: 1 }}>{score}</div>
          <div style={{ fontSize: 14, color: B.soft }}>out of 100</div>
        </div>
        <div style={{ position: "absolute", left: 40, top: 280, width: 170, textAlign: "center", fontSize: 18, fontWeight: 700, color: atsP >= 1 ? B.green : B.soft }}>{atsP >= 1 ? ATS.grade : "Checking…"}</div>
        {checks.map((c, i) => {
          const on = frame >= R.ats + 8 + i * 9;
          return (
            <div key={c.id} style={{ position: "absolute", left: 250, top: 70 + i * 46, display: "flex", alignItems: "center", gap: 12, fontSize: 15.5, color: B.ink, opacity: on ? 1 : 0.25 }}>
              <span style={{ width: 26, height: 26, borderRadius: 99, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, color: "#fff", background: !on ? B.cream200 : c.status === "pass" ? B.green : c.status === "warn" ? B.m500 : c.status === "fail" ? "#DC2626" : "#64748b" }}>
                {c.status === "pass" ? "✓" : c.status === "fail" ? "✕" : "!"}
              </span>
              {c.label}
            </div>
          );
        })}
      </Card>
    </>
  );
  const nameBox = toContent(180, 446, 0);
  return (
    <>
      <ChapterTitle n="05" title="Resumes that beat the ATS" sub="Ready-made profiles for freshers & pros, with a built-in ATS score." dur={600} />
      <Sfx at={R.use + 4} name="shimmer" volume={0.6} />
      <TypeSfx at={R.nameAt} text="Kabir Malhotra" />
      <Sfx at={R.scroll} name="whoosh" volume={0.3} />
      {checks.map((c, i) => (
        <Sfx key={c.id} at={R.ats + 8 + i * 9} name="tick" volume={0.7} />
      ))}
      <Sfx at={R.ats + 76} name={ATS.score >= 90 ? "stamp" : "ding"} volume={0.7} />
      <Sfx at={R.ats + 78} name="correct" volume={0.5} />
      <Sfx at={R.modern + 2} name="shimmer" volume={0.55} />
      <Browser path={modern ? "/create/resume-modern" : "/create/resume-classic"}>
        <Camera
          keys={[
            [0, 1, 750, 394],
            [20, 1.22, 420, 330],
            [176, 1.22, 420, 330],
            [R.scroll, 1, 750, 394],
            [R.ats - 10, 1.25, 400, 450],
            [R.ats + 100, 1.25, 400, 450],
            [R.ats + 125, 1, 750, 394],
            [R.modern + 14, 1, 750, 394],
            [R.modern + 40, 1.35, 1115, 420],
            [590, 1.35, 1115, 470],
          ]}
        >
          <div style={{ position: "absolute", inset: 0, opacity: interpolate(frame, [0, 10], [0, 1], clamp) }}>
            <EditorShell
              crumb="Resume Maker / Classic Professional"
              h1="Build your Resume"
              tabs={["Classic Professional", "Modern Sidebar"]}
              active={modern ? 1 : 0}
              accents={modern ? MODERN.accents : CLASSIC.accents}
              accent={accent}
              doc={doc}
              button={<Btn style={{ width: DL_BTN.w, height: DL_BTN.h, padding: 0 }}>⤓ Download PDF · ₹{modern ? MODERN.priceInr : CLASSIC.priceInr}</Btn>}
              formScroll={scroll}
              form={form}
            />
            <div style={{ position: "absolute", left: 790, top: 230, width: 650, height: 530, background: "#fff", opacity: flash * 0.8, pointerEvents: "none" }} />
            <Cursor
              keys={[
                [10, 640, 560],
                [R.field - 6, ...toContent(180, 96, 0)],
                [R.track - 6, ...toContent(122, 163, 0)],
                [R.level - 6, ...toContent(520, 229, 0)],
                [R.use - 6, ...toContent(350, 291, 0)],
                [R.nameAt - 22, ...nameBox],
                [R.scroll - 4, ...nameBox],
                [R.modern - 30, 1140, 113],
                [R.modern + 10, 1140, 113],
              ]}
              clicks={[R.field, R.track, R.level, R.use, R.nameAt - 12, R.modern - 2]}
              hideAfter={R.modern + 24}
            />
          </div>
        </Camera>
      </Browser>
      <Callout x={960} y={958} at={R.use + 8} until={R.nameAt + 40} align="center">
        Python · Java · UI + AI · Accounting, for freshers & experienced
      </Callout>
      <Callout x={960} y={958} at={R.ats + 80} until={R.modern - 8} tone="green" align="center">
        ATS score {ATS.score}/100 · free checker, nothing leaves your device
      </Callout>
      <Callout x={960} y={958} at={R.modern + 40} until={594} align="center">
        Switch designs anytime: your content stays
      </Callout>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Recap + CTA                                                         */
/* ------------------------------------------------------------------ */
const TILES = [
  ["⚡", "Ready in under 5 minutes", "Live preview while you type"],
  ["🔒", "Secure UPI & card payments", "Netbanking too · by Razorpay"],
  ["📧", "Instant PDF + email copy", "Print-ready A4, WhatsApp-ready"],
  ["🗣️", "English + हिन्दी", "Auto-translate in one click"],
  ["🎯", "Free ATS score checker", "Plus ready-made resume profiles"],
  ["🙅", "No signup, no app", "Pay only when you download"],
];
function Recap() {
  const frame = useCurrentFrame();
  const h = useSpring(0, 14);
  const out = interpolate(frame, [228, 240], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ color: C.cream, opacity: out }}>
      {TILES.map((_, i) => (
        <Sfx key={i} at={18 + i * 12} name="pop" volume={0.45} />
      ))}
      <div style={{ position: "absolute", top: 110, width: "100%", textAlign: "center", opacity: h, transform: `translateY(${(1 - h) * 30}px)` }}>
        <div style={{ fontSize: 22, letterSpacing: 6, color: B.m300 }}>WHY FAMILIES & JOB SEEKERS PICK {site.name.toUpperCase()}</div>
        <div style={{ ...display, fontSize: 70, marginTop: 14 }}>Everything you need. Nothing you don&apos;t.</div>
      </div>
      <div style={{ position: "absolute", left: 160, top: 360, width: 1600, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 30 }}>
        {TILES.map(([icon, title, sub], i) => (
          <PopIn key={title} at={18 + i * 12}>
            <div style={{ height: 250, borderRadius: 30, background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.14)", padding: "36px 38px" }}>
              <div style={{ fontSize: 58 }}>{icon}</div>
              <div style={{ fontSize: 33, fontWeight: 700, marginTop: 18 }}>{title}</div>
              <div style={{ fontSize: 23, marginTop: 10, color: "rgba(251,246,238,0.7)" }}>{sub}</div>
            </div>
          </PopIn>
        ))}
      </div>
    </AbsoluteFill>
  );
}

function Cta() {
  const frame = useCurrentFrame();
  const logo = useSpring(0, 10);
  const pulse = 1 + 0.035 * Math.sin(frame / 6);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", color: C.cream, textAlign: "center" }}>
      <Sfx at={0} name="boom" volume={0.5} />
      <Sfx at={30} name="ding" volume={0.45} />
      <div style={{ transform: `scale(${logo}) rotate(${(1 - logo) * -20}deg)` }}>
        <LogoMark size={150} />
      </div>
      <PopIn at={8}>
        <div style={{ ...display, fontSize: 130, lineHeight: 1, marginTop: 20 }}>
          {site.name}
          <sup style={{ fontSize: 44, verticalAlign: "top", marginLeft: 6 }}>{site.trademark}</sup>
        </div>
      </PopIn>
      <PopIn at={16}>
        <div style={{ fontSize: 44, marginTop: 22 }}>Create your biodata or resume today.</div>
      </PopIn>
      <PopIn at={26}>
        <div style={{ marginTop: 44, background: B.m400, color: B.ink, fontSize: 48, fontWeight: 700, padding: "26px 56px", borderRadius: 999, transform: `scale(${pulse})`, boxShadow: "0 25px 60px rgba(249,185,73,0.45)" }}>{siteHost}</div>
      </PopIn>
      <PopIn at={36}>
        <div style={{ fontSize: 30, marginTop: 34, color: B.m300 }}>
          Preview free · Biodata from ₹{PRICE} · Resume from ₹{MIN_RESUME} · Pay only when you download
        </div>
      </PopIn>
      <PopIn at={50}>
        <div style={{ fontSize: 28, marginTop: 26, opacity: 0.85 }}>🔗 Link in the description · 💬 Tell us what template to build next</div>
      </PopIn>
      <div style={{ position: "absolute", bottom: 46, fontSize: 24, opacity: 0.6 }}>
        Made in India by <b style={{ color: B.m300 }}>{site.poweredBy}</b> · All names, numbers and the payment in this demo are fictional
      </div>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ */
/* Timeline                                                            */
/* ------------------------------------------------------------------ */
const SCENES: [number, number, () => ReactNode][] = [
  [0, 240, Hook],
  [240, 120, Brand],
  [360, 240, Landing],
  [600, 480, Edit],
  [1080, 360, Style],
  [1440, 720, Pay],
  [2160, 600, Resume],
  [2760, 240, Recap],
  [3000, 390, Cta],
];
export const WALKTHROUGH_FRAMES = 3390; // 113 s @ 30 fps

const CHAPTERS: [number, number][] = [
  [360, 600],
  [600, 1080],
  [1080, 1440],
  [1440, 2160],
  [2160, 2760],
];

function ChapterBar() {
  const frame = useCurrentFrame();
  const show = interpolate(frame, [360, 380, 2740, 2760], [0, 1, 1, 0], clamp);
  const total = BROWSER.w;
  const span = CHAPTERS[CHAPTERS.length - 1]![1] - CHAPTERS[0]![0];
  return (
    <div style={{ position: "absolute", left: BROWSER.x, top: 1058, width: total, height: 6, display: "flex", gap: 8, opacity: show }}>
      {CHAPTERS.map(([a, b]) => (
        <div key={a} style={{ flex: (b - a) / span, height: 6, borderRadius: 6, background: "rgba(255,255,255,0.16)", overflow: "hidden" }}>
          <div style={{ width: `${interpolate(frame, [a, b], [0, 100], clamp)}%`, height: "100%", background: B.m400 }} />
        </div>
      ))}
    </div>
  );
}

export function Walkthrough() {
  useFonts();
  return (
    <AbsoluteFill style={rootVars}>
      <Html5Audio
        src={staticFile("audio/music-walkthrough.wav")}
        volume={(f) => interpolate(f, [0, 10, 3340, 3390], [0, 0.55, 0.55, 0], clamp)}
      />
      <Backdrop />
      {SCENES.map(([from, dur, Scene]) => (
        <Sequence key={from} from={from} durationInFrames={dur}>
          <Scene />
        </Sequence>
      ))}
      <ChapterBar />
      <Img src={FEMALE} style={{ display: "none" }} />
      <Img src={MALE} style={{ display: "none" }} />
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ */
/* Thumbnail (YouTube 1280x720, also fine as the LinkedIn video cover) */
/* ------------------------------------------------------------------ */
export function WalkthroughThumb() {
  useFonts();
  const doc: DocumentPayload = { templateId: "biodata-royal", accent: ROYAL.accents[0]!, data: FINAL_EN_RK };
  const res: DocumentPayload = { templateId: "resume-modern", accent: MODERN.accents[0]!, data: { ...PRESET, name: "Kabir Malhotra", photo: MALE } };
  return (
    <AbsoluteFill style={rootVars}>
      <Backdrop />
      <div style={{ position: "absolute", left: 64, top: 0, bottom: 0, width: 640, display: "flex", flexDirection: "column", justifyContent: "center", color: C.cream }}>
        <div style={{ alignSelf: "flex-start", background: B.m400, color: B.ink, fontWeight: 700, fontSize: 28, padding: "8px 24px", borderRadius: 999 }}>▶ FULL PRODUCT DEMO</div>
        <div style={{ ...display, fontSize: 80, lineHeight: 1.02, marginTop: 22 }}>
          Biodata & Resume
          <br />
          <span style={{ color: B.m400, fontStyle: "italic", fontWeight: 400 }}>to PDF in 5 min</span>
        </div>
        <div style={{ fontSize: 25, marginTop: 20, fontWeight: 500, whiteSpace: "nowrap" }}>Live preview · हिन्दी · UPI checkout · ATS score</div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 28 }}>
          <LogoMark size={60} />
          <div style={{ ...display, fontSize: 46 }}>
            {site.name}
            <sup style={{ fontSize: 18, verticalAlign: "top" }}>{site.trademark}</sup>
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 760, top: 70, transform: "rotate(-6deg)", boxShadow: "0 30px 60px rgba(0,0,0,0.5)", borderRadius: 10, overflow: "hidden" }}>
        <DocView doc={doc} width={290} />
      </div>
      <div style={{ position: "absolute", left: 950, top: 130, transform: "rotate(5deg)", boxShadow: "0 30px 60px rgba(0,0,0,0.5)", borderRadius: 10, overflow: "hidden" }}>
        <DocView doc={res} width={290} />
      </div>
      <div style={{ position: "absolute", left: 870, top: 540, display: "flex", alignItems: "center", gap: 14, background: "#fff", borderRadius: 22, padding: "16px 26px", boxShadow: "0 30px 60px rgba(0,0,0,0.45)" }}>
        <div style={{ width: 52, height: 52, borderRadius: 99, background: B.green, color: "#fff", fontSize: 32, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>✓</div>
        <div>
          <div style={{ fontSize: 26, fontWeight: 700, color: B.ink }}>Payment successful</div>
          <div style={{ fontSize: 18, color: B.soft }}>₹{PRICE} via UPI · PDF on email</div>
        </div>
      </div>
      <Img src={FEMALE} style={{ display: "none" }} />
      <Img src={MALE} style={{ display: "none" }} />
    </AbsoluteFill>
  );
}
