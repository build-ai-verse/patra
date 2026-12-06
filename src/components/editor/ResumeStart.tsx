"use client";

import { useEffect, useState, type ReactNode } from "react";
import type { ResumeData } from "@/lib/templates";
import { getTemplate } from "@/lib/templates";
import { price } from "@/lib/pricing";
import {
  isPremiumPreset,
  resumeFields,
  resumeLevels,
  resumePresets,
  resumeTracks,
  type ResumeField,
  type ResumeLevel,
  type ResumePreset,
} from "@/lib/resume-presets";
import { blankResume, type ResumeOrigin } from "@/lib/resume-sample";
import { IMPORT_KEY } from "@/components/ats/AtsChecker";
import { AiImport } from "./AiAutofill";

type Mode = "choose" | "ai" | "sample";

const levelCopy: Record<ResumeLevel, { icon: string; title: string; sub: string }> = {
  entry: { icon: "🎓", title: "Fresher / Student", sub: "0-2 years · internships, college projects" },
  experienced: { icon: "💼", title: "Experienced", sub: "3+ years of full-time work" },
};

/**
 * Step 1 of the resume builder: one clear question ("How do you want to start?") instead of
 * several competing panels. Choosing a sample updates the live preview before it is applied.
 */
export function ResumeStart({
  aiEnabled,
  onPremiumTemplate,
  photo,
  onPreview,
  onStart,
  onCancel,
  onShowPreview,
}: {
  aiEnabled: boolean;
  /** True when the editor already shows the premium AI template. */
  onPremiumTemplate: boolean;
  photo: string | null;
  /** Show a resume in the live preview without applying it. */
  onPreview: (d: ResumeData) => void;
  /** Apply the choice. `premium` asks the editor to switch to the premium template. */
  onStart: (d: ResumeData, origin: ResumeOrigin, opts?: { premium?: boolean }) => void;
  /** Present when the user already has a resume ("← Back to my resume"). */
  onCancel?: () => void;
  /** Mobile: switch to the preview tab. */
  onShowPreview: () => void;
}) {
  const [mode, setMode] = useState<Mode>("choose");
  const [importText, setImportText] = useState("");
  const [field, setField] = useState<ResumeField | null>(onPremiumTemplate ? "ai" : null);
  const [level, setLevel] = useState<ResumeLevel | null>(null);
  const [picked, setPicked] = useState<ResumePreset | null>(null);

  // Text handed over from the ATS checker ("Import with AI").
  useEffect(() => {
    if (!aiEnabled || !new URLSearchParams(window.location.search).has("import")) return;
    try {
      const t = sessionStorage.getItem(IMPORT_KEY);
      if (t) {
        sessionStorage.removeItem(IMPORT_KEY);
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time handoff from sessionStorage
        setImportText(t);
        setMode("ai");
      }
    } catch {
      /* ignore */
    }
  }, [aiEnabled]);

  const matches = field && level ? resumePresets.filter((p) => p.field === field && p.level === level) : [];
  const fieldMeta = resumeFields.find((f) => f.id === field);
  const pro = getTemplate("resume-ai")!;

  function pick(p: ResumePreset) {
    setPicked(p);
    onPreview(p.data);
  }
  function chooseLevel(l: ResumeLevel) {
    setLevel(l);
    const first = resumePresets.find((p) => p.field === field && p.level === l);
    if (first) pick(first);
  }
  function back() {
    if (mode === "sample" && level) {
      setLevel(null);
      setPicked(null);
    } else if (mode === "sample" && field && !onPremiumTemplate) setField(null);
    else setMode("choose");
  }

  return (
    <div className="rounded-3xl border border-cream-200 bg-white p-4 shadow-sm sm:p-6">
      {mode === "choose" ? (
        <>
          <h2 className="font-display text-xl font-bold sm:text-2xl">How do you want to start?</h2>
          <p className="mt-1 text-sm text-ink-soft">Pick one. You can edit every word afterwards, and change the design anytime.</p>
          <div className="mt-5 space-y-3">
            {aiEnabled ? (
              <StartOption
                icon="📄"
                title="I already have a resume"
                badge="Fastest"
                desc="Upload your old resume (PDF / Word) or paste your LinkedIn profile. AI fills everything in about 10 seconds."
                onClick={() => setMode("ai")}
              />
            ) : null}
            <StartOption
              icon="🎯"
              title="Show me a sample for my job"
              badge={aiEnabled ? "Most popular" : "Recommended"}
              desc="Tell us your field and experience. You get a complete, recruiter-ready resume. Just swap in your details."
              onClick={() => setMode("sample")}
            />
            <StartOption icon="✏️" title="Start with a blank resume" desc="An empty form. You type everything yourself." onClick={() => onStart(blankResume(), "blank")} />
          </div>
          {onCancel ? (
            <button type="button" onClick={onCancel} className="mt-5 text-sm font-semibold text-ink-soft underline hover:text-brand-700">
              ← Keep editing my current resume
            </button>
          ) : null}
        </>
      ) : null}

      {mode !== "choose" ? (
        <button type="button" onClick={back} className="mb-3 text-xs font-semibold text-ink-soft hover:text-brand-700">
          ← Back
        </button>
      ) : null}

      {mode === "ai" ? (
        <>
          <h2 className="font-display text-xl font-bold sm:text-2xl">Add your old resume</h2>
          <p className="mb-4 mt-1 text-sm text-ink-soft">We&apos;ll read it and fill in your new resume. You can check and edit everything next.</p>
          <AiImport key={importText} photo={photo} initialText={importText} onFilled={(d) => onStart(d, "ai")} />
        </>
      ) : null}

      {mode === "sample" && !field ? (
        <Question n={1} of={2} title="What kind of job are you applying for?">
          <div className="grid gap-2.5 sm:grid-cols-2">
            {resumeFields.map((f) => (
              <Tile key={f.id} onClick={() => setField(f.id)}>
                <span className="text-2xl" aria-hidden="true">{f.icon}</span>
                <span className="flex-1 text-sm font-semibold text-ink">{f.label}</span>
                {f.premium ? <PremiumTag /> : null}
              </Tile>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-ink-soft">Don&apos;t see your field? Go back and start with a blank resume{aiEnabled ? " or upload your old one" : ""}.</p>
        </Question>
      ) : null}

      {mode === "sample" && field && !level ? (
        <Question n={2} of={2} title="How much work experience do you have?" crumb={fieldMeta && `${fieldMeta.icon} ${fieldMeta.label}`}>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {resumeLevels.map((l) => (
              <Tile key={l.id} onClick={() => chooseLevel(l.id)}>
                <span className="text-2xl" aria-hidden="true">{levelCopy[l.id].icon}</span>
                <span className="flex flex-col">
                  <span className="text-sm font-semibold text-ink">{levelCopy[l.id].title}</span>
                  <span className="text-[11px] text-ink-soft">{levelCopy[l.id].sub}</span>
                </span>
              </Tile>
            ))}
          </div>
        </Question>
      ) : null}

      {mode === "sample" && field && level && picked ? (
        <div>
          <p className="text-xs font-semibold text-ink-soft">
            {fieldMeta?.icon} {fieldMeta?.label} · {levelCopy[level].title}
          </p>
          <h2 className="mt-1 font-display text-xl font-bold sm:text-2xl">
            {matches.length > 1 ? "Which one fits you best?" : "Your sample is ready"}
          </h2>
          <p className="mt-1 text-sm text-ink-soft">
            <span className="hidden lg:inline">See it in the preview on the right. </span>
            Next, you&apos;ll replace the sample details (highlighted in yellow) with yours.
          </p>
          <div className={`mt-4 grid gap-2.5 ${matches.length > 1 ? "sm:grid-cols-3" : ""}`}>
            {matches.map((p) => {
              const on = picked.id === p.id;
              const track = resumeTracks.find((t) => t.id === p.track)!;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => pick(p)}
                  aria-pressed={on}
                  className={`flex flex-col rounded-xl border p-3 text-left transition ${
                    on ? "border-brand-600 bg-brand-50 ring-2 ring-brand-200" : "border-cream-200 bg-cream/60 hover:border-brand-300 hover:bg-white"
                  }`}
                >
                  <span className="flex items-center justify-between">
                    <span className="text-xl" aria-hidden="true">{track.icon}</span>
                    {on ? <span className="text-xs font-bold text-brand-700">✓</span> : null}
                  </span>
                  <span className="mt-1 text-sm font-semibold text-ink">{p.label}</span>
                  <span className="mt-0.5 text-[11px] leading-snug text-ink-soft">{p.blurb}</span>
                </button>
              );
            })}
          </div>
          {isPremiumPreset(picked) && !onPremiumTemplate ? (
            <p className="mt-3 rounded-xl bg-violet-50 px-3 py-2 text-xs text-violet-900">
              ✨ This sample uses the premium <strong>{pro.name}</strong> design ({price(pro.priceInr)} download).
            </p>
          ) : null}
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              className="btn-primary flex-1"
              onClick={() => onStart(structuredClone(picked.data), picked.id, { premium: isPremiumPreset(picked) && !onPremiumTemplate })}
            >
              Use this sample →
            </button>
            <button type="button" className="btn-ghost lg:hidden" onClick={onShowPreview}>
              👁️ See preview
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function StartOption({ icon, title, desc, badge, onClick }: { icon: string; title: string; desc: string; badge?: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-start gap-4 rounded-2xl border border-cream-200 bg-cream/50 p-4 text-left transition hover:border-brand-400 hover:bg-white hover:shadow-md"
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-2xl shadow-sm" aria-hidden="true">
        {icon}
      </span>
      <span className="flex-1">
        <span className="flex flex-wrap items-center gap-2 font-semibold text-ink">
          {title}
          {badge ? <span className="rounded-full bg-marigold-300 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink">{badge}</span> : null}
        </span>
        <span className="mt-0.5 block text-xs leading-relaxed text-ink-soft">{desc}</span>
      </span>
      <span className="self-center text-lg text-brand-400 transition group-hover:translate-x-1 group-hover:text-brand-700" aria-hidden="true">
        →
      </span>
    </button>
  );
}

function Question({ n, of, title, crumb, children }: { n: number; of: number; title: string; crumb?: string; children: ReactNode }) {
  return (
    <div>
      <p className="text-xs font-semibold text-ink-soft">
        Question {n} of {of}
        {crumb ? <> · {crumb}</> : null}
      </p>
      <h2 className="mb-4 mt-1 font-display text-xl font-bold sm:text-2xl">{title}</h2>
      {children}
    </div>
  );
}

function Tile({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-3 rounded-xl border border-cream-200 bg-cream/50 px-3.5 py-3 text-left transition hover:border-brand-400 hover:bg-white hover:shadow-sm"
    >
      {children}
    </button>
  );
}

const PremiumTag = () => (
  <span className="rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">Premium</span>
);
