"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getTemplate, type ResumeData } from "@/lib/templates";
import { price } from "@/lib/pricing";
import {
  isPremiumPreset,
  presetTemplate,
  resumeFields,
  resumeLevels,
  resumePresets,
  resumeTracks,
  type ResumeField,
  type ResumeLevel,
  type ResumePreset,
} from "@/lib/resume-presets";
import { Card } from "./ui";

const isActive = (p: ResumePreset, d: ResumeData) => p.data.name === d.name && p.data.title === d.title;

/** "Start from a ready profile": pick profession → level → specialisation and load a fully prefilled resume. */
export function ResumePresetPicker({ data, onChange }: { data: ResumeData; onChange: (d: ResumeData) => void }) {
  const router = useRouter();
  const onPremium = usePathname().endsWith("/resume-ai");
  const current = resumePresets.find((p) => isActive(p, data));
  const [field, setField] = useState<ResumeField>(current?.field ?? (onPremium ? "ai" : "software"));
  const [level, setLevel] = useState<ResumeLevel>(current?.level ?? "entry");
  // Follow a profile loaded from outside (saved draft, ?preset= link) by adjusting state during render.
  const [seen, setSeen] = useState(current?.id);
  if (current && current.id !== seen) {
    setSeen(current.id);
    setField(current.field);
    setLevel(current.level);
  }
  const list = resumePresets.filter((p) => p.field === field && p.level === level);

  function use(p: ResumePreset) {
    if (isActive(p, data)) return;
    // Premium (AI Engineer) profiles open in the premium template.
    if (isPremiumPreset(p) && !onPremium) {
      const pro = getTemplate(presetTemplate(p))!;
      if (confirm(`“${p.label}” is a Premium profile designed for the ${pro.name} template (${price(pro.priceInr)}). Open it there?`))
        router.push(`/create/${pro.id}?preset=${p.id}`);
      return;
    }
    if (!confirm(`Replace your current details with the “${p.label} · ${level === "entry" ? "Entry level" : "Experienced"}” sample? You can edit everything after.`)) return;
    onChange(structuredClone(p.data));
  }

  const pill = (on: boolean) =>
    `rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${on ? "bg-brand-700 text-white shadow" : "text-ink-soft hover:text-brand-700"}`;

  return (
    <Card
      title={
        <span className="flex items-center gap-2">
          ✨ Start from a ready profile
          <span className="rounded-full bg-marigold-300 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink">New</span>
        </span>
      }
    >
      <p className="text-xs text-ink-soft">
        Recruiter-ready resumes, fully prefilled. Pick your role and level, then just replace the details with yours.
      </p>

      <div className="flex flex-wrap gap-2">
        <div className="flex flex-wrap rounded-2xl border border-cream-200 bg-white p-1" role="tablist" aria-label="Profession">
          {resumeFields.map((f) => (
            <button key={f.id} type="button" role="tab" aria-selected={field === f.id} className={pill(field === f.id)} onClick={() => setField(f.id)}>
              {f.icon} {f.label}
              {f.premium ? (
                <span className="ml-1.5 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">Premium</span>
              ) : null}
            </button>
          ))}
        </div>
        <div className="flex rounded-full border border-cream-200 bg-white p-1" role="tablist" aria-label="Experience level">
          {resumeLevels.map((l) => (
            <button key={l.id} type="button" role="tab" aria-selected={level === l.id} className={pill(level === l.id)} onClick={() => setLevel(l.id)} title={l.hint}>
              {l.label}
            </button>
          ))}
        </div>
      </div>

      <div className={`grid gap-2.5 ${list.length > 1 ? "sm:grid-cols-3" : ""}`}>
        {list.map((p) => {
          const on = isActive(p, data);
          const track = resumeTracks.find((t) => t.id === p.track)!;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => use(p)}
              aria-pressed={on}
              className={`flex flex-col rounded-xl border p-3 text-left transition ${
                on ? "border-brand-600 bg-brand-50 ring-2 ring-brand-200" : "border-cream-200 bg-cream/60 hover:border-brand-300 hover:bg-white"
              }`}
            >
              <span className="text-xl" aria-hidden="true">
                {track.icon}
              </span>
              <span className="mt-1 text-sm font-semibold text-ink">{p.label}</span>
              <span className="mt-0.5 text-[11px] leading-snug text-ink-soft">{p.blurb}</span>
              <span className={`mt-2 text-[11px] font-bold ${on ? "text-brand-700" : "text-brand-600"}`}>
                {on ? "✓ In use" : isPremiumPreset(p) && !onPremium ? "✨ Open in AI Engineer Pro →" : "Use this →"}
              </span>
            </button>
          );
        })}
      </div>
    </Card>
  );
}
