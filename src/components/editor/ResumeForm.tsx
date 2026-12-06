"use client";

import type { ResumeData, ResumeEducation, ResumeExperience, ResumeProject } from "@/lib/templates";
import { uid } from "@/lib/defaults";
import { clearPaths, samplePaths } from "@/lib/resume-sample";
import { PhotoInput } from "./PhotoInput";
import { AtsPanel } from "./AtsPanel";
import { AddBtn, Area, Card, DownIcon, Field, IconBtn, TrashIcon, UpIcon, move } from "./ui";

type ListKey = "experience" | "education" | "projects";

export function ResumeForm({
  data,
  onChange,
  showPhoto,
  sample,
}: {
  data: ResumeData;
  onChange: (d: ResumeData) => void;
  showPhoto: boolean;
  /** The sample this resume started from: fields still holding its text are highlighted. */
  sample?: ResumeData;
}) {
  const leftover = samplePaths(data, sample);
  const is = (path: string) => leftover.has(path);
  /** "e.g. …" hint from the sample, so emptied fields still show what to write. */
  const eg = (path: string) => {
    if (!sample) return undefined;
    const [a, id, f] = path.split(".");
    const src = id
      ? (sample[a as ListKey] as unknown as Record<string, string>[]).find((x) => x.id === id)?.[f!]
      : (sample as unknown as Record<string, string>)[a!];
    const line = src?.split("\n")[0];
    return line ? `e.g. ${line}` : undefined;
  };
  const set = <K extends keyof ResumeData>(k: K, v: ResumeData[K]) => onChange({ ...data, [k]: v });

  const itemActions = (k: ListKey, i: number) => {
    const items = data[k] as { id: string }[];
    const put = (v: { id: string }[]) => set(k, v as never);
    return (
      <span className="flex gap-1">
        <IconBtn label="Move up" disabled={i === 0} onClick={() => put(move(items, i, -1))}>
          <UpIcon />
        </IconBtn>
        <IconBtn label="Move down" disabled={i === items.length - 1} onClick={() => put(move(items, i, 1))}>
          <DownIcon />
        </IconBtn>
        <IconBtn label="Remove" danger onClick={() => put(items.filter((_, j) => j !== i))}>
          <TrashIcon />
        </IconBtn>
      </span>
    );
  };

  const upd = <T extends { id: string }>(k: ListKey, i: number, patch: Partial<T>) =>
    set(k, (data[k] as unknown as T[]).map((x, j) => (j === i ? { ...x, ...patch } : x)) as never);

  return (
    <div className="space-y-4">
      {leftover.size ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center">
          <p className="flex-1 text-sm text-amber-900">
            <strong>{leftover.size} {leftover.size === 1 ? "field" : "fields"} still show sample text</strong>{" "}
            <span className="text-amber-800/80">(marked in yellow). Click a field and type to replace it. Keep only what&apos;s true for you.</span>
          </p>
          <button
            type="button"
            className="shrink-0 rounded-full border border-amber-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-100"
            onClick={() => {
              if (confirm("Empty every field that still has sample text? Your own changes are kept.")) onChange(clearPaths(data, leftover));
            }}
          >
            Clear all sample text
          </button>
        </div>
      ) : null}
      <Card title="Personal details">
        {showPhoto ? <PhotoInput value={data.photo} onChange={(v) => set("photo", v)} /> : null}
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Full name" value={data.name} onChange={(v) => set("name", v)} sample={is("name")} placeholder={eg("name")} />
          <Field label="Job title" value={data.title} onChange={(v) => set("title", v)} sample={is("title")} placeholder={eg("title") ?? "e.g. Data Analyst"} />
          <Field label="Email" type="email" value={data.email} onChange={(v) => set("email", v)} sample={is("email")} placeholder={eg("email")} />
          <Field label="Phone" type="tel" value={data.phone} onChange={(v) => set("phone", v)} sample={is("phone")} placeholder={eg("phone")} />
          <Field label="City, State" value={data.location} onChange={(v) => set("location", v)} sample={is("location")} placeholder={eg("location")} />
          <Field label="LinkedIn" value={data.linkedin} onChange={(v) => set("linkedin", v)} sample={is("linkedin")} placeholder={eg("linkedin") ?? "linkedin.com/in/you"} />
          <Field
            label="Website / GitHub / Portfolio"
            className="sm:col-span-2"
            value={data.website}
            onChange={(v) => set("website", v)} sample={is("website")} placeholder={eg("website")}
          />
        </div>
      </Card>

      <Card title="Professional summary">
        <Area
          label="Summary"
          rows={4}
          value={data.summary}
          onChange={(v) => set("summary", v)} sample={is("summary")} placeholder={eg("summary")}
          hint="2-3 lines about your experience, strengths and what you're looking for."
        />
      </Card>

      <Card title={`Work experience (${data.experience.length})`}>
        {data.experience.map((e, i) => (
          <div key={e.id} className="space-y-3 rounded-xl bg-cream/70 p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-semibold">{e.role || "New role"}</p>
              {itemActions("experience", i)}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Role / Designation" value={e.role} onChange={(v) => upd<ResumeExperience>("experience", i, { role: v })} sample={is(`experience.${e.id}.role`)} placeholder={eg(`experience.${e.id}.role`)} />
              <Field label="Company" value={e.company} onChange={(v) => upd<ResumeExperience>("experience", i, { company: v })} sample={is(`experience.${e.id}.company`)} placeholder={eg(`experience.${e.id}.company`)} />
              <Field label="Location" value={e.location} onChange={(v) => upd<ResumeExperience>("experience", i, { location: v })} sample={is(`experience.${e.id}.location`)} placeholder={eg(`experience.${e.id}.location`)} />
              <div className="grid grid-cols-2 gap-2">
                <Field label="Start" value={e.start} placeholder={eg(`experience.${e.id}.start`) ?? "Jun 2021"} onChange={(v) => upd<ResumeExperience>("experience", i, { start: v })} sample={is(`experience.${e.id}.start`)} />
                <Field label="End" value={e.end} placeholder={eg(`experience.${e.id}.end`) ?? "Present"} onChange={(v) => upd<ResumeExperience>("experience", i, { end: v })} sample={is(`experience.${e.id}.end`)} />
              </div>
            </div>
            <Area
              label="Key achievements (one per line)"
              rows={4}
              value={e.points}
              onChange={(v) => upd<ResumeExperience>("experience", i, { points: v })} sample={is(`experience.${e.id}.points`)} placeholder={eg(`experience.${e.id}.points`)}
              hint="Start with action verbs and add numbers: “Increased sales by 25%”."
            />
          </div>
        ))}
        <AddBtn
          onClick={() =>
            set("experience", [
              ...data.experience,
              { id: uid("e"), role: "", company: "", location: "", start: "", end: "", points: "" },
            ])
          }
        >
          Add experience
        </AddBtn>
      </Card>

      <Card title={`Education (${data.education.length})`}>
        {data.education.map((e, i) => (
          <div key={e.id} className="space-y-3 rounded-xl bg-cream/70 p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-semibold">{e.degree || "New education"}</p>
              {itemActions("education", i)}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Degree / Class" value={e.degree} onChange={(v) => upd<ResumeEducation>("education", i, { degree: v })} sample={is(`education.${e.id}.degree`)} placeholder={eg(`education.${e.id}.degree`)} />
              <Field label="College / School" value={e.institute} onChange={(v) => upd<ResumeEducation>("education", i, { institute: v })} sample={is(`education.${e.id}.institute`)} placeholder={eg(`education.${e.id}.institute`)} />
              <Field label="Year" value={e.year} placeholder={eg(`education.${e.id}.year`) ?? "2018 - 2022"} onChange={(v) => upd<ResumeEducation>("education", i, { year: v })} sample={is(`education.${e.id}.year`)} />
              <Field label="Score" value={e.score} placeholder={eg(`education.${e.id}.score`) ?? "CGPA 8.5 / 82%"} onChange={(v) => upd<ResumeEducation>("education", i, { score: v })} sample={is(`education.${e.id}.score`)} />
            </div>
          </div>
        ))}
        <AddBtn onClick={() => set("education", [...data.education, { id: uid("ed"), degree: "", institute: "", year: "", score: "" }])}>
          Add education
        </AddBtn>
      </Card>

      <Card title="Skills & languages">
        <Area label="Skills (comma separated)" rows={2} value={data.skills} onChange={(v) => set("skills", v)} sample={is("skills")} placeholder={eg("skills")} />
        <Field label="Languages (comma separated)" value={data.languages} onChange={(v) => set("languages", v)} sample={is("languages")} placeholder={eg("languages")} />
      </Card>

      <Card title={`Projects · optional (${data.projects.length})`} defaultOpen={data.projects.length > 0}>
        {data.projects.map((p, i) => (
          <div key={p.id} className="space-y-3 rounded-xl bg-cream/70 p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-semibold">{p.name || "New project"}</p>
              {itemActions("projects", i)}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Project name" value={p.name} onChange={(v) => upd<ResumeProject>("projects", i, { name: v })} sample={is(`projects.${p.id}.name`)} placeholder={eg(`projects.${p.id}.name`)} />
              <Field label="Link" value={p.link} onChange={(v) => upd<ResumeProject>("projects", i, { link: v })} sample={is(`projects.${p.id}.link`)} placeholder={eg(`projects.${p.id}.link`)} />
            </div>
            <Area label="Description" rows={2} value={p.description} onChange={(v) => upd<ResumeProject>("projects", i, { description: v })} sample={is(`projects.${p.id}.description`)} placeholder={eg(`projects.${p.id}.description`)} />
          </div>
        ))}
        <AddBtn onClick={() => set("projects", [...data.projects, { id: uid("p"), name: "", link: "", description: "" }])}>
          Add project
        </AddBtn>
      </Card>

      <Card title="Certifications · optional" defaultOpen={!!data.certifications}>
        <Area label="Certifications (one per line)" rows={3} value={data.certifications} onChange={(v) => set("certifications", v)} sample={is("certifications")} placeholder={eg("certifications")} />
      </Card>

      <AtsPanel data={data} layout={showPhoto ? "two-column" : "single-column"} />
    </div>
  );
}
