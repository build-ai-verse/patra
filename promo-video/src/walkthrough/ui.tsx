import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Easing, Html5Audio, Sequence, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { RenderDocument } from "@/components/templates";
import { htmlPrims } from "@/components/templates/html";
import type { DocumentPayload } from "@/lib/templates";
import { site } from "@/config/site";
import { C, display, siteHost, useSpring } from "../Promo";

/**
 * Building blocks for the long-form product walkthrough: a browser window, a "camera" that
 * zooms inside it, an animated mouse cursor with click sounds, typing, form fields and the
 * site's own look (colours / buttons copied from ../../../src/app/globals.css).
 */

export const W = 1920;
export const H = 1080;
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = Easing.bezier(0.45, 0, 0.2, 1);

/** Browser window placement on the 1920x1080 canvas, and its content viewport size. */
export const BROWSER = { x: 210, y: 205, w: 1500, h: 840, chrome: 52 };
export const VW = BROWSER.w;
export const VH = BROWSER.h - BROWSER.chrome;

export const B = {
  b50: "#fdf2f5",
  b100: "#fbe4eb",
  b200: "#f5c3d3",
  b500: "#b8325d",
  b700: "#7a1c3a",
  b800: "#5e1530",
  b900: "#3f0e20",
  m300: "#fcd38a",
  m400: "#f9b949",
  m500: "#f29a1f",
  m600: "#d97a0a",
  cream: "#fbf6ee",
  cream200: "#f4ead9",
  ink: "#2A1A1F",
  soft: "#6b5a60",
  green: "#16A34A",
};

/* ------------------------------------------------------------------ */
/* Audio                                                               */
/* ------------------------------------------------------------------ */
export function Sfx({ at, name, volume = 1, dur = 90 }: { at: number; name: string; volume?: number; dur?: number }) {
  return (
    <Sequence from={Math.round(at)} durationInFrames={dur} layout="none">
      <Html5Audio src={staticFile(`audio/sfx-${name}.wav`)} volume={volume} />
    </Sequence>
  );
}

/* ------------------------------------------------------------------ */
/* Typing                                                              */
/* ------------------------------------------------------------------ */
export const SPEED = 0.65; // characters per frame (~20 cps, a quick typist)
export const typeDur = (text: string) => Math.ceil(text.length / SPEED);
export const typed = (frame: number, at: number, text: string) => text.slice(0, Math.max(0, Math.floor((frame - at) * SPEED)));

/** Keyboard sound for exactly as long as `text` takes to type. */
export function TypeSfx({ at, text, volume = 0.55 }: { at: number; text: string; volume?: number }) {
  return (
    <Sequence from={at} durationInFrames={Math.min(118, typeDur(text))} layout="none">
      <Html5Audio src={staticFile("audio/sfx-typing.wav")} volume={volume} />
    </Sequence>
  );
}

/** Value shown in a field that starts with `before`, is cleared and retyped as `after` from frame `at`. */
export function retype(frame: number, at: number, before: string, after: string) {
  if (frame < at) return before;
  return typed(frame, at, after);
}

/* ------------------------------------------------------------------ */
/* Keyframes (camera + cursor)                                         */
/* ------------------------------------------------------------------ */
export function track<T extends number[]>(frame: number, keys: [number, ...T][]): T {
  const n = keys[0]!.length - 1;
  if (frame <= keys[0]![0]) return keys[0]!.slice(1) as T;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i]!;
    const b = keys[i + 1]!;
    if (frame <= b[0]) {
      const p = ease((frame - a[0]) / Math.max(1, b[0] - a[0]));
      return Array.from({ length: n }, (_, k) => a[k + 1]! + (b[k + 1]! - a[k + 1]!) * p) as unknown as T;
    }
  }
  return keys[keys.length - 1]!.slice(1) as T;
}

/** Camera: [frame, scale, centreX, centreY] in viewport content coordinates. */
export type CamKey = [number, number, number, number];

export function Camera({ keys, children }: { keys: CamKey[]; children: ReactNode }) {
  const frame = useCurrentFrame();
  const [s, cx, cy] = track<[number, number, number]>(frame, keys);
  const tx = Math.min(0, Math.max(VW - VW * s, VW / 2 - cx * s));
  const ty = Math.min(0, Math.max(VH - VH * s, VH / 2 - cy * s));
  return (
    <div style={{ position: "absolute", inset: 0, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${s})` }}>{children}</div>
  );
}

/** Mouse cursor. keys: [frame, x, y]; clicks: frames (each plays a click). */
export function Cursor({ keys, clicks = [], hideAfter }: { keys: [number, number, number][]; clicks?: number[]; hideAfter?: number }) {
  const frame = useCurrentFrame();
  const [x, y] = track<[number, number]>(frame, keys);
  const last = clicks.filter((c) => c <= frame).pop();
  const since = last == null ? 99 : frame - last;
  const press = since < 5 ? 0.82 : since < 10 ? 0.82 + 0.18 * ((since - 5) / 5) : 1;
  const show = interpolate(frame, [keys[0]![0] - 6, keys[0]![0]], [0, 1], clamp) * (hideAfter ? interpolate(frame, [hideAfter, hideAfter + 6], [1, 0], clamp) : 1);
  return (
    <>
      {clicks.map((c) => (
        <Sfx key={c} at={c} name="click" volume={0.9} />
      ))}
      {since < 20 ? (
        <div
          style={{
            position: "absolute",
            left: x - (14 + since * 2.4),
            top: y - (14 + since * 2.4),
            width: (14 + since * 2.4) * 2,
            height: (14 + since * 2.4) * 2,
            borderRadius: 999,
            border: `4px solid ${B.m500}`,
            opacity: (1 - since / 20) * 0.8 * show,
          }}
        />
      ) : null}
      <svg
        width={34}
        height={40}
        viewBox="0 0 34 40"
        style={{ position: "absolute", left: x - 4, top: y - 2, opacity: show, transform: `scale(${press})`, transformOrigin: "4px 2px", filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.35))" }}
      >
        <path d="M4 2 L4 32 L12 25 L17.5 37 L23 34.5 L17.5 23 L28 23 Z" fill="#111" stroke="#fff" strokeWidth={2.4} strokeLinejoin="round" />
      </svg>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Chrome                                                              */
/* ------------------------------------------------------------------ */
export function Backdrop() {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(150deg, #2a0915 0%, #1a0710 55%, #12050b 100%)" }}>
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(circle at 2px 2px, rgba(255,255,255,0.06) 2px, transparent 0)",
          backgroundSize: "46px 46px",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 1300,
          height: 1300,
          borderRadius: 999,
          right: -500,
          top: -620 + Math.sin(frame / 60) * 40,
          background: "radial-gradient(circle, rgba(249,185,73,0.32), rgba(249,185,73,0) 62%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 1200,
          height: 1200,
          borderRadius: 999,
          left: -560,
          bottom: -700 + Math.cos(frame / 70) * 40,
          background: "radial-gradient(circle, rgba(184,50,93,0.45), rgba(184,50,93,0) 62%)",
        }}
      />
    </AbsoluteFill>
  );
}

export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size}>
      <defs>
        <linearGradient id={`lm${size}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9A2349" />
          <stop offset="1" stopColor="#5E1530" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#lm${size})`} />
      <path d="M19 13h19l9 9v29a3 3 0 0 1-3 3H19a3 3 0 0 1-3-3V16a3 3 0 0 1 3-3z" fill="#FBF6EE" />
      <path d="M38 13v7a2 2 0 0 0 2 2h7z" fill="#E7D3B5" />
      <rect x="21" y="27" width="16" height="2.6" rx="1.3" fill="#C8963E" />
      <rect x="21" y="33" width="21" height="2.2" rx="1.1" fill="#D9C6A8" />
      <rect x="21" y="38.5" width="18" height="2.2" rx="1.1" fill="#D9C6A8" />
      <circle cx="41" cy="46" r="7" fill="#F9B949" />
      <path d="M41 41.5l1.3 2.7 3 .4-2.2 2.1.5 3-2.6-1.4-2.6 1.4.5-3-2.2-2.1 3-.4z" fill="#7A1C3A" />
    </svg>
  );
}

/** Browser window with the page in its viewport. `overlay` sits above the page but inside the window. */
export function Browser({
  path,
  children,
  download,
  loading,
  enter = 0,
}: {
  path: string;
  children: ReactNode;
  /** Frame the download bubble appears (relative to the scene). */
  download?: number;
  /** Frame a page-load progress bar starts. */
  loading?: number;
  enter?: number;
}) {
  const frame = useCurrentFrame();
  const sp = useSpring(0, 16);
  const s = enter ? sp : 1;
  const dl = download == null ? 0 : interpolate(frame, [download, download + 10], [0, 1], clamp);
  const load = loading == null ? 0 : interpolate(frame, [loading, loading + 30], [0, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: BROWSER.x,
        top: BROWSER.y,
        width: BROWSER.w,
        height: BROWSER.h,
        borderRadius: 22,
        overflow: "hidden",
        background: "#fff",
        boxShadow: "0 50px 120px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.08)",
        transform: `translateY(${(1 - s) * 80}px) scale(${0.94 + 0.06 * s})`,
        opacity: s,
      }}
    >
      <div style={{ height: BROWSER.chrome, background: "#EFEBE6", display: "flex", alignItems: "center", padding: "0 22px", gap: 10, position: "relative" }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <span key={c} style={{ width: 14, height: 14, borderRadius: 99, background: c }} />
        ))}
        <span style={{ marginLeft: 22, color: "#9a8f88", fontSize: 22 }}>‹ ›</span>
        <div
          style={{
            marginLeft: 18,
            flex: 1,
            maxWidth: 900,
            height: 34,
            borderRadius: 99,
            background: "#fff",
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "0 18px",
            fontSize: 17,
            color: "#3a3034",
          }}
        >
          <span style={{ fontSize: 14 }}>🔒</span>
          <span>
            <b style={{ fontWeight: 600 }}>{siteHost}</b>
            <span style={{ color: "#8b7f84" }}>{path}</span>
          </span>
        </div>
        <div style={{ position: "absolute", right: 24, top: 9, display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              opacity: dl,
              transform: `translateY(${(1 - dl) * -10}px)`,
              background: "#fff",
              borderRadius: 12,
              padding: "6px 14px",
              fontSize: 15,
              display: "flex",
              alignItems: "center",
              gap: 10,
              boxShadow: "0 6px 18px rgba(0,0,0,0.12)",
            }}
          >
            <span style={{ background: "#DC2626", color: "#fff", fontWeight: 700, fontSize: 11, borderRadius: 4, padding: "2px 5px" }}>PDF</span>
            <span style={{ fontWeight: 600 }}>Biodata-Ananya-Iyer.pdf</span>
            <span style={{ color: B.green, fontWeight: 700 }}>✓ 186 KB</span>
          </div>
          <span style={{ fontSize: 20, color: "#6d6166" }}>⤓</span>
        </div>
        {loading != null && load > 0 && load < 1 ? (
          <div style={{ position: "absolute", left: 0, bottom: 0, height: 3, width: `${load * 100}%`, background: B.m500 }} />
        ) : null}
      </div>
      <div style={{ position: "absolute", top: BROWSER.chrome, left: 0, width: VW, height: VH, overflow: "hidden", background: B.cream }}>{children}</div>
    </div>
  );
}

/** The site's sticky header (logo, nav, CTA). */
export function SiteHeader({ cta }: { cta: string }) {
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: VW,
        height: 64,
        background: "rgba(251,246,238,0.94)",
        borderBottom: `1px solid ${B.cream200}`,
        display: "flex",
        alignItems: "center",
        padding: "0 40px",
        zIndex: 5,
      }}
    >
      <LogoMark size={38} />
      <div style={{ marginLeft: 12, lineHeight: 1 }}>
        <div style={{ ...display, fontSize: 25, color: B.b700 }}>
          {site.name}
          <sup style={{ fontSize: 10 }}>{site.trademark}</sup>
        </div>
        <div style={{ fontSize: 10, color: B.soft, marginTop: 3 }}>by {site.poweredBy}</div>
      </div>
      <div style={{ marginLeft: "auto", display: "flex", gap: 34, fontSize: 15, fontWeight: 500, color: B.soft }}>
        {["Marriage Biodata", "Resume Maker", "ATS Checker", "Pricing"].map((n) => (
          <span key={n}>{n}</span>
        ))}
      </div>
      <div style={{ marginLeft: 40 }}>
        <Btn>{cta}</Btn>
      </div>
    </div>
  );
}

export function Btn({ children, kind = "primary", style }: { children: ReactNode; kind?: "primary" | "ghost" | "gold"; style?: CSSProperties }) {
  const k =
    kind === "primary"
      ? { background: B.b700, color: "#fff", boxShadow: "0 10px 24px rgba(122,28,58,0.28)" }
      : kind === "gold"
        ? { background: B.m400, color: B.ink, boxShadow: "0 10px 24px rgba(242,154,31,0.3)" }
        : { background: "rgba(255,255,255,0.75)", color: B.b700, border: `1px solid ${B.b200}` };
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        borderRadius: 999,
        padding: "11px 22px",
        fontSize: 15,
        fontWeight: 600,
        whiteSpace: "nowrap",
        ...k,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function Card({ title, children, style }: { title?: ReactNode; children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ position: "absolute", background: "#fff", border: `1px solid ${B.cream200}`, borderRadius: 22, boxShadow: "0 2px 10px rgba(63,14,32,0.04)", ...style }}>
      {title ? <div style={{ position: "absolute", left: 22, top: 16, fontSize: 17, fontWeight: 600, color: B.ink }}>{title}</div> : null}
      {children}
    </div>
  );
}

/** Text field (label above, white box). Coordinates are the box's, inside its parent. */
export function Field({
  x,
  y,
  w,
  h = 52,
  label,
  value,
  focused = false,
  placeholder,
}: {
  x: number;
  y: number;
  w: number;
  h?: number;
  label: string;
  value: string;
  focused?: boolean;
  placeholder?: string;
}) {
  const frame = useCurrentFrame();
  const caret = focused && Math.floor(frame / 15) % 2 === 0;
  return (
    <>
      <div style={{ position: "absolute", left: x + 2, top: y - 24, fontSize: 13.5, fontWeight: 600, color: B.soft, whiteSpace: "nowrap" }}>{label}</div>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: w,
          height: h,
          borderRadius: 14,
          background: "#fff",
          border: `1.5px solid ${focused ? "#d95c82" : B.cream200}`,
          boxShadow: focused ? `0 0 0 5px ${B.b100}` : "0 1px 2px rgba(0,0,0,0.04)",
          display: "flex",
          alignItems: "center",
          padding: "0 15px",
          fontSize: 17,
          color: value ? B.ink : "#b9adb1",
          whiteSpace: "nowrap",
          overflow: "hidden",
        }}
      >
        {value || placeholder}
        {caret ? <span style={{ display: "inline-block", width: 2, height: 22, background: B.b700, marginLeft: 1 }} /> : null}
      </div>
    </>
  );
}

/** A rendered document, cropped to a window and scrolled by `scroll` px. */
export function DocView({ doc, width, height, scroll = 0, watermark = false }: { doc: DocumentPayload; width: number; height?: number; scroll?: number; watermark?: boolean }) {
  const k = width / 595;
  return (
    <div style={{ width, height: height ?? 842 * k, overflow: "hidden", position: "relative", background: "#fff" }}>
      <div style={{ width: 595, transform: `translateY(${-scroll}px) scale(${k})`, transformOrigin: "top left" }}>
        <RenderDocument doc={doc} P={htmlPrims} />
      </div>
      {watermark ? (
        <div style={{ position: "absolute", inset: -200, display: "flex", flexDirection: "column", justifyContent: "space-around", transform: "rotate(-30deg)", pointerEvents: "none" }}>
          {Array.from({ length: 16 }, (_, i) => (
            <div key={i} style={{ ...display, whiteSpace: "nowrap", fontSize: 24, letterSpacing: "0.3em", color: "rgba(0,0,0,0.07)", marginLeft: i % 2 ? 70 : 0 }}>
              {`PREVIEW · ${site.name.toUpperCase()} · PREVIEW · ${site.name.toUpperCase()} · PREVIEW`}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Titles & callouts                                                   */
/* ------------------------------------------------------------------ */
export function ChapterTitle({ n, title, sub, dur }: { n: string; title: string; sub: string; dur: number }) {
  const frame = useCurrentFrame();
  const a = useSpring(4, 15);
  const b = useSpring(12, 15);
  const out = interpolate(frame, [dur - 12, dur - 2], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: BROWSER.x, top: 44, display: "flex", alignItems: "center", gap: 26, opacity: out, color: C.cream }}>
      <div
        style={{
          width: 92,
          height: 92,
          borderRadius: 26,
          background: `linear-gradient(140deg, ${B.m300}, ${B.m500})`,
          color: B.b900,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          ...display,
          fontSize: 44,
          transform: `scale(${a}) rotate(${(1 - a) * -30}deg)`,
          boxShadow: "0 18px 40px rgba(242,154,31,0.35)",
        }}
      >
        {n}
      </div>
      <div style={{ transform: `translateX(${(1 - b) * 40}px)`, opacity: b }}>
        <div style={{ ...display, fontSize: 52, lineHeight: 1.05 }}>{title}</div>
        <div style={{ fontSize: 25, marginTop: 8, color: "rgba(251,246,238,0.75)" }}>{sub}</div>
      </div>
    </div>
  );
}

/** A floating annotation pill (canvas coordinates). */
export function Callout({ x, y, at, until, children, tone = "gold", align = "left" }: { x: number; y: number; at: number; until: number; children: ReactNode; tone?: "gold" | "dark" | "green"; align?: "left" | "right" | "center" }) {
  const frame = useCurrentFrame();
  const s = useSpring(at, 12);
  const out = interpolate(frame, [until - 8, until], [1, 0], clamp);
  if (frame < at - 1 || frame > until) return null;
  const bg = tone === "gold" ? B.m400 : tone === "green" ? B.green : "rgba(20,6,12,0.92)";
  const fg = tone === "gold" ? B.ink : "#fff";
  const tx = align === "right" ? "-100%" : align === "center" ? "-50%" : "0";
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(${tx}, 0) translateY(${(1 - s) * 20}px) scale(${0.8 + 0.2 * s})`,
        opacity: s * out,
        background: bg,
        color: fg,
        borderRadius: 18,
        padding: "16px 26px",
        fontSize: 27,
        fontWeight: 600,
        whiteSpace: "nowrap",
        boxShadow: "0 20px 50px rgba(0,0,0,0.4)",
        zIndex: 50,
      }}
    >
      {children}
    </div>
  );
}

/** Confetti burst from the top (canvas-wide). */
export function Confetti({ at, count = 90 }: { at: number; count?: number }) {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0 || t > 110) return null;
  const colors = [B.m400, B.m500, "#fff", B.b500, B.green, "#60A5FA"];
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 80 }}>
      {Array.from({ length: count }, (_, i) => {
        const x0 = W / 2 + (random(`cx${i}`) - 0.5) * 300;
        const vx = (random(`vx${i}`) - 0.5) * 34;
        const vy = -18 - random(`vy${i}`) * 22;
        const x = x0 + vx * t;
        const y = 560 + vy * t + 0.55 * t * t;
        const r = random(`r${i}`) * 360 + t * (8 + random(`rs${i}`) * 10);
        const size = 12 + random(`s${i}`) * 14;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: size,
              height: size * 0.45,
              background: colors[i % colors.length],
              transform: `rotate(${r}deg)`,
              opacity: interpolate(t, [80, 110], [1, 0], clamp),
              borderRadius: 2,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
}

/** Pseudo QR code (decorative: finder squares + seeded modules). */
export function FakeQr({ size }: { size: number }) {
  const n = 29;
  const cell = size / n;
  const finder = (x: number, y: number) => x < 7 && y < 7;
  const inFinder = (x: number, y: number) => finder(x, y) || finder(n - 1 - x, y) || finder(x, n - 1 - y);
  const rects: ReactNode[] = [];
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      if (inFinder(x, y)) continue;
      if (random(`qr${x}-${y}`) > 0.52) rects.push(<rect key={`${x}-${y}`} x={x * cell} y={y * cell} width={cell + 0.3} height={cell + 0.3} fill="#1b1b1b" />);
    }
  const F = ({ x, y }: { x: number; y: number }) => (
    <g transform={`translate(${x * cell},${y * cell})`}>
      <rect width={cell * 7} height={cell * 7} fill="#1b1b1b" />
      <rect x={cell} y={cell} width={cell * 5} height={cell * 5} fill="#fff" />
      <rect x={cell * 2} y={cell * 2} width={cell * 3} height={cell * 3} fill="#1b1b1b" />
    </g>
  );
  return (
    <svg width={size} height={size}>
      <rect width={size} height={size} fill="#fff" />
      {rects}
      <F x={0} y={0} />
      <F x={n - 7} y={0} />
      <F x={0} y={n - 7} />
      <rect x={size / 2 - 24} y={size / 2 - 24} width={48} height={48} rx={10} fill="#fff" />
      <g transform={`translate(${size / 2 - 20},${size / 2 - 20})`}>
        <LogoMark size={40} />
      </g>
    </svg>
  );
}
