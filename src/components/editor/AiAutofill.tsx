"use client";

import { useRef, useState } from "react";
import type { ResumeData } from "@/lib/templates";
import { uid } from "@/lib/defaults";
import { ACCEPTED_RESUME_TYPES, extractResumeText } from "@/lib/extract-text";

interface AiResume {
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  website: string;
  summary: string;
  experience: { role: string; company: string; location: string; start: string; end: string; points: string[] }[];
  education: { degree: string; institute: string; year: string; score: string }[];
  projects: { name: string; link: string; description: string }[];
  skills: string[];
  languages: string[];
  certifications: string[];
}

const toResumeData = (r: AiResume, photo: string | null): ResumeData => ({
  name: r.name,
  title: r.title,
  email: r.email,
  phone: r.phone,
  location: r.location,
  linkedin: r.linkedin.replace(/^https?:\/\/(www\.)?/, ""),
  website: r.website.replace(/^https?:\/\/(www\.)?/, ""),
  photo,
  summary: r.summary,
  experience: r.experience.map((e) => ({ id: uid("e"), ...e, points: e.points.join("\n") })),
  education: r.education.map((e) => ({ id: uid("ed"), ...e })),
  projects: r.projects.map((p) => ({ id: uid("p"), ...p })),
  skills: r.skills.join(", "),
  languages: r.languages.join(", "),
  certifications: r.certifications.join("\n"),
});

/** Paste or upload an old resume; AI turns it into structured resume data. */
export function AiImport({
  photo,
  initialText = "",
  onFilled,
}: {
  photo: string | null;
  initialText?: string;
  onFilled: (d: ResumeData) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(initialText);
  const [polish, setPolish] = useState(true);
  const [busy, setBusy] = useState<"" | "reading" | "ai">("");
  const [err, setErr] = useState("");

  async function onFile(f: File) {
    setErr("");
    setBusy("reading");
    try {
      setText(await extractResumeText(f));
    } catch (e) {
      setErr((e as Error).message || "Could not read that file.");
    } finally {
      setBusy("");
    }
  }

  async function run() {
    setErr("");
    if (text.trim().length < 40) return setErr("Upload your resume file, or paste its text (or your LinkedIn profile) first.");
    setBusy("ai");
    try {
      const res = await fetch("/api/autofill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, polish }),
      });
      const j = (await res.json().catch(() => ({}))) as { resume?: AiResume; error?: string };
      if (!res.ok || !j.resume) throw new Error(j.error ?? "AI auto-fill failed. Please try again.");
      onFilled(toResumeData(j.resume, photo));
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        disabled={!!busy}
        className="flex w-full flex-col items-center gap-1 rounded-2xl border-2 border-dashed border-brand-200 bg-brand-50/40 px-4 py-6 text-center transition hover:border-brand-400 hover:bg-brand-50"
      >
        <span className="text-2xl" aria-hidden="true">📄</span>
        <span className="text-sm font-semibold text-brand-700">{busy === "reading" ? "Reading file…" : text ? "✓ Text added · upload a different file" : "Upload your resume (PDF or Word)"}</span>
        <span className="text-[11px] text-ink-soft">or paste the text below</span>
      </button>
      <input
        ref={fileRef}
        type="file"
        accept={ACCEPTED_RESUME_TYPES}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) onFile(f);
        }}
      />
      <textarea
        className="field min-h-28 resize-y text-xs leading-relaxed"
        placeholder={"Paste your old resume, LinkedIn profile or rough notes…\ne.g. Rahul Verma, software engineer at Flipkart since 2022. B.Tech CSE VIT 2020, 8.7 CGPA. Skills: React, Node, AWS…"}
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label="Resume text for AI auto-fill"
      />
      <label className="flex cursor-pointer items-center gap-2 text-xs text-ink-soft">
        <input type="checkbox" checked={polish} onChange={(e) => setPolish(e.target.checked)} className="h-4 w-4 accent-brand-700" />
        Also improve the wording (strong action verbs)
      </label>
      {err ? <p className="text-xs text-red-600">{err}</p> : null}
      <button type="button" onClick={run} disabled={!!busy} className="btn-primary w-full">
        {busy === "ai" ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Filling your resume…
          </>
        ) : (
          "✨ Fill my resume with AI"
        )}
      </button>
      <p className="text-[10px] leading-snug text-ink-soft/80">
        Your text is sent to our AI provider only to fill this form. AI never invents facts, but always review the result before downloading.
      </p>
    </div>
  );
}
