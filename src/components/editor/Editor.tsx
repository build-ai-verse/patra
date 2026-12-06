"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { BiodataData, DocumentPayload, ResumeData, TemplateId } from "@/lib/templates";
import { getTemplate, templates } from "@/lib/templates";
import { defaultPayload, sampleBiodata } from "@/lib/defaults";
import { convertBiodata } from "@/lib/hindi";
import { getResumePreset } from "@/lib/resume-presets";
import { ORIGIN_KEY, inferOrigin, originSample, type ResumeOrigin } from "@/lib/resume-sample";
import { ResumeStart } from "./ResumeStart";
import { PreviewFrame } from "@/components/preview/PreviewFrame";
import { BiodataForm } from "./BiodataForm";
import { ResumeForm } from "./ResumeForm";
import { CheckoutDialog } from "./CheckoutDialog";
import { features } from "@/config/site";
import { price } from "@/lib/pricing";
import { fetchAndDownload, findPurchase, hashDoc, store, type Purchase } from "./checkout";

/** Short "what is this design for" labels for the design picker. */
const designHint: Record<TemplateId, string> = {
  "resume-classic": "Best for ATS",
  "resume-modern": "With photo",
  "resume-ai": "AI / ML roles",
  "biodata-royal": "Traditional",
  "biodata-lotus": "Modern",
};

function originLabel(origin: ResumeOrigin | undefined) {
  if (!origin) return "Your resume";
  if (origin === "blank") return "Blank resume";
  if (origin === "ai") return "Imported from your old resume";
  if (origin === "sample") return "Software Engineer sample";
  const p = getResumePreset(origin);
  return p ? `${p.label} sample · ${p.level === "entry" ? "Fresher" : "Experienced"}` : "Your resume";
}

export function Editor({ templateId }: { templateId: TemplateId }) {
  const router = useRouter();
  const t = getTemplate(templateId)!;
  const isResume = t.kind === "resume";
  const draftKey = `patra:draft:${t.kind}`;
  const accentKey = `patra:accent:${t.id}`;

  const [doc, setDoc] = useState<DocumentPayload>(() => defaultPayload(templateId));
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  const [checkout, setCheckout] = useState(false);
  const [paid, setPaid] = useState<Purchase | null>(null);
  const [redownloading, setRedownloading] = useState(false);
  const [paidTick, setPaidTick] = useState(0);
  // Resume step 1 ("How do you want to start?") until the user picks a starting point.
  const [started, setStarted] = useState(!isResume);
  const [origin, setOrigin] = useState<ResumeOrigin | undefined>();
  // Resume shown before re-opening the start screen, restored on "Keep editing".
  const [backup, setBackup] = useState<ResumeData | null>(null);

  // Load saved draft (shared across templates of the same kind) after mount.
  useEffect(() => {
    const base = defaultPayload(templateId);
    const draft = store.get<BiodataData | ResumeData>(draftKey);
    let data = draft ?? base.data;
    let from = store.get<ResumeOrigin>(ORIGIN_KEY) ?? (draft && isResume ? inferOrigin(draft as ResumeData) : undefined);
    const accent = store.get<string>(accentKey);
    const params = new URLSearchParams(window.location.search);
    // Links like /create/resume-classic?preset=se-python-entry open a ready-made resume profile.
    const preset = t.kind === "resume" ? getResumePreset(params.get("preset")) : undefined;
    if (preset) {
      const saved = store.get<ResumeData>(draftKey);
      const hasOwnDraft = saved && saved.name !== preset.data.name && JSON.stringify(saved) !== JSON.stringify(base.data);
      if (!hasOwnDraft || confirm(`Replace your saved resume with the “${preset.label}” sample profile?`)) {
        data = structuredClone(preset.data);
        from = preset.id;
      }
    }
    // Links like /create/biodata-royal?lang=hi open the biodata in Hindi.
    const wantLang = params.get("lang");
    if (t.kind === "biodata" && (wantLang === "hi" || wantLang === "en")) {
      const bd = data as BiodataData;
      if ((bd.lang ?? "en") !== wantLang) data = convertBiodata(bd, wantLang, sampleBiodata);
    }
    // localStorage is only available after hydration, so the draft must be applied in an effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDoc({
      ...base,
      accent: accent && t.accents.includes(accent) ? accent : base.accent,
      data: data as never,
    } as DocumentPayload);
    // New visitors (no saved resume) first choose how to start.
    if (isResume) {
      setStarted(!!draft || !!preset);
      setOrigin(from);
    }
    setLoaded(true);
  }, [templateId, draftKey, accentKey, t.accents, t.kind, isResume]);

  // Autosave (not while the resume start screen is only previewing samples).
  useEffect(() => {
    if (!loaded) return;
    const id = setTimeout(() => {
      store.set(accentKey, doc.accent);
      if (!started) return;
      store.set(draftKey, doc.data);
      if (isResume && origin) store.set(ORIGIN_KEY, origin);
    }, 400);
    return () => clearTimeout(id);
  }, [doc, loaded, started, origin, isResume, draftKey, accentKey]);

  // Has this exact document already been paid for? (free re-download)
  useEffect(() => {
    if (!loaded) return;
    let alive = true;
    const id = setTimeout(async () => {
      try {
        const h = await hashDoc(doc);
        if (alive) setPaid(findPurchase(h) ?? null);
      } catch {
        /* crypto.subtle unavailable on insecure origins */
      }
    }, 500);
    return () => {
      alive = false;
      clearTimeout(id);
    };
  }, [doc, loaded, paidTick]);

  const setData = (data: BiodataData | ResumeData) => setDoc((d) => ({ ...d, data }) as DocumentPayload);
  const siblings = templates.filter((x) => x.kind === t.kind);

  function startResume(data: ResumeData, from: ResumeOrigin, opts?: { premium?: boolean }) {
    if (opts?.premium) {
      // Premium samples open in the premium design: save first, then switch template.
      store.set(draftKey, data);
      store.set(ORIGIN_KEY, from);
      router.push("/create/resume-ai");
      return;
    }
    setData(data);
    setOrigin(from);
    setBackup(null);
    setStarted(true);
    setTab("edit");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startOver() {
    setBackup(doc.data as ResumeData);
    setStarted(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const step = !started ? 1 : 2;

  async function redownload() {
    if (!paid) return;
    setRedownloading(true);
    try {
      await fetchAndDownload(doc, paid, false);
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setRedownloading(false);
    }
  }

  const downloadButton = (full = false) =>
    paid ? (
      <button type="button" onClick={redownload} disabled={redownloading} className={`btn-gold ${full ? "w-full" : ""}`}>
        {redownloading ? "Preparing…" : "Download again (paid)"}
      </button>
    ) : (
      <button type="button" onClick={() => setCheckout(true)} className={`btn-primary ${full ? "w-full" : ""}`}>
        {features.freeLaunch ? "Download PDF · Free" : <>Download PDF · ₹{t.priceInr}</>}
      </button>
    );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-28 pt-6 sm:px-6 lg:pb-12">
      {/* Top bar */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <nav className="text-xs text-ink-soft" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-brand-700">Home</Link> /{" "}
            <Link href={t.kind === "biodata" ? "/marriage-biodata" : "/resume-maker"} className="hover:text-brand-700">
              {t.kind === "biodata" ? "Marriage Biodata" : "Resume Maker"}
            </Link>{" "}
            / <span className="text-ink">{t.name}</span>
          </nav>
          <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
            {t.kind === "biodata"
              ? (doc.data as BiodataData).lang === "hi"
                ? "अपना विवाह बायोडाटा बनाएं"
                : "Create your Marriage Biodata"
              : "Build your Resume"}
          </h1>
        </div>
        {isResume ? (
          <ol className="flex items-center gap-1.5 text-xs font-semibold sm:gap-2" aria-label="Steps">
            {["Choose a start", "Fill your details", "Pick design & download"].map((label, i) => {
              const n = i + 1;
              const state = n < step ? "done" : n === step ? "now" : "next";
              return (
                <li key={label} className="flex items-center gap-1.5 sm:gap-2" aria-current={state === "now" ? "step" : undefined}>
                  {i ? <span className="h-px w-3 bg-cream-200 sm:w-6" aria-hidden="true" /> : null}
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] ${
                      state === "now" ? "bg-brand-700 text-white" : state === "done" ? "bg-brand-100 text-brand-700" : "bg-cream-200 text-ink-soft"
                    }`}
                  >
                    {state === "done" ? "✓" : n}
                  </span>
                  <span className={`${state === "now" ? "text-ink" : "text-ink-soft"} ${state === "now" ? "" : "max-sm:hidden"}`}>{label}</span>
                </li>
              );
            })}
          </ol>
        ) : null}
      </div>

      {/* Mobile tabs */}
      <div className="sticky top-16 z-30 -mx-4 mt-4 bg-cream/90 px-4 py-2 backdrop-blur lg:hidden">
        <div className="grid grid-cols-2 rounded-full border border-cream-200 bg-white p-1 text-sm font-semibold">
          {(["edit", "preview"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`rounded-full py-2 transition ${tab === k ? "bg-brand-700 text-white" : "text-ink-soft"}`}
            >
              {k === "edit" ? "✏️ Edit details" : "👁️ Preview"}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-8 lg:mt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* Form */}
        <div className={`${tab === "edit" ? "block" : "hidden"} lg:block`}>
          {doc.templateId.startsWith("biodata") ? (
            <BiodataForm data={doc.data as BiodataData} onChange={setData} accent={doc.accent} />
          ) : !loaded ? (
            <div className="h-96 animate-pulse rounded-3xl border border-cream-200 bg-white" />
          ) : !started ? (
            <ResumeStart
              aiEnabled={features.aiAutofill}
              onPremiumTemplate={templateId === "resume-ai"}
              photo={(doc.data as ResumeData).photo}
              onPreview={setData}
              onStart={(d, from, opts) => {
                if (backup && !confirm("Replace your current resume with this new start? This can't be undone.")) return;
                startResume(d, from, opts);
              }}
              onCancel={
                backup
                  ? () => {
                      setData(backup);
                      setBackup(null);
                      setStarted(true);
                    }
                  : undefined
              }
              onShowPreview={() => setTab("preview")}
            />
          ) : (
            <>
              <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-cream-200 bg-white px-4 py-2.5 text-xs">
                <span className="min-w-0 truncate text-ink-soft">
                  Started from: <strong className="text-ink">{originLabel(origin)}</strong>
                </span>
                <button type="button" onClick={startOver} className="shrink-0 font-semibold text-brand-700 underline-offset-2 hover:underline">
                  ↺ Start over
                </button>
              </div>
              <ResumeForm
                data={doc.data as ResumeData}
                onChange={setData}
                showPhoto={doc.templateId === "resume-modern"}
                sample={originSample(origin)}
              />
            </>
          )}
          {started ? (
            <div className="mt-4 flex justify-between text-xs text-ink-soft">
              <span>✓ Auto-saved in your browser</span>
              {isResume ? (
                <button type="button" className="underline hover:text-brand-700" onClick={() => setTab("preview")} >
                  <span className="lg:hidden">Next: pick design & download →</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="underline hover:text-brand-700"
                  onClick={() => {
                    if (confirm("Reset all fields to the sample content?")) setDoc(defaultPayload(templateId));
                  }}
                >
                  Reset to sample
                </button>
              )}
            </div>
          ) : null}
        </div>

        {/* Preview */}
        <div className={`${tab === "preview" ? "block" : "hidden"} lg:block`}>
          <div className="lg:sticky lg:top-24">
            <div className="rounded-3xl border border-cream-200 bg-cream-200/50 p-3 sm:p-5">
              <div className="mb-3 space-y-3">
                <div>
                  <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-ink-soft">Design</p>
                  <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Design">
                    {siblings.map((s) => {
                      const on = s.id === t.id;
                      return (
                        <Link
                          key={s.id}
                          href={`/create/${s.id}`}
                          role="radio"
                          aria-checked={on}
                          className={`flex flex-col rounded-xl border px-3 py-1.5 leading-tight transition ${
                            on ? "border-brand-600 bg-white ring-2 ring-brand-200" : "border-cream-200 bg-white/60 hover:border-brand-300 hover:bg-white"
                          }`}
                        >
                          <span className="text-xs font-semibold text-ink">
                            {s.premium ? "✨ " : ""}
                            {s.name}
                          </span>
                          <span className="text-[10px] text-ink-soft">
                            {designHint[s.id]}
                            {features.freeLaunch ? "" : ` · ${price(s.priceInr)}`}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-ink-soft">Colour</p>
                    <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Colour">
                      {t.accents.map((c) => (
                        <button
                          key={c}
                          type="button"
                          role="radio"
                          aria-label={`Colour ${c}`}
                          aria-checked={doc.accent === c}
                          onClick={() => setDoc((d) => ({ ...d, accent: c }))}
                          className={`h-6 w-6 rounded-full transition ${doc.accent === c ? "ring-2 ring-offset-2" : "hover:scale-110"}`}
                          style={{ background: c, ["--tw-ring-color" as string]: c }}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="hidden lg:block">{started ? downloadButton() : null}</div>
                </div>
                <p className="text-[11px] text-ink-soft">
                  {started ? "Live preview · the PREVIEW watermark is removed in your PDF" : "Preview of the sample · you can change the design and colour anytime"}
                </p>
              </div>
              <div className="max-h-[calc(100vh-13rem)] overflow-auto rounded-lg shadow-xl ring-1 ring-black/5 max-lg:max-h-none">
                <PreviewFrame doc={doc} watermark />
              </div>
            </div>
            {t.kind === "biodata" ? (
              <p className="mt-3 text-center text-[11px] text-ink-soft">
                Tip: biodata can be written in English or हिन्दी, and the PDF supports both.
              </p>
            ) : null}
          </div>
        </div>
      </div>

      {/* Mobile sticky download bar */}
      <div hidden={!started} className="fixed inset-x-0 bottom-0 z-40 border-t border-cream-200 bg-white/95 px-4 py-3 shadow-[0_-8px_30px_rgba(0,0,0,0.08)] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <div className="shrink-0">
            <p className="text-[11px] text-ink-soft">{paid ? "Already paid" : features.freeLaunch ? "Launch offer" : "One-time"}</p>
            <p className="font-display text-xl font-bold text-brand-700">{paid ? "✓" : features.freeLaunch ? "Free" : `₹${t.priceInr}`}</p>
          </div>
          <div className="flex-1">
            {downloadButton(true)}
          </div>
        </div>
      </div>

      <CheckoutDialog
        open={checkout}
        onClose={() => setCheckout(false)}
        doc={doc}
        onPaid={() => setPaidTick((n) => n + 1)}
      />
    </div>
  );
}
