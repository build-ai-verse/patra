import type { ResumeData } from "./templates";
import { sampleResume } from "./defaults";
import { getResumePreset, resumePresets } from "./resume-presets";

/**
 * Where the user's resume started from: a preset id, "sample" (the default Rahul Verma resume),
 * "blank" or "ai" (imported with AI auto-fill). Used to highlight text that is still sample content.
 */
export type ResumeOrigin = string;

export const ORIGIN_KEY = "patra:origin:resume";

export const blankResume = (): ResumeData => ({
  name: "",
  title: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  website: "",
  photo: null,
  summary: "",
  experience: [{ id: "e1", role: "", company: "", location: "", start: "", end: "", points: "" }],
  education: [{ id: "ed1", degree: "", institute: "", year: "", score: "" }],
  projects: [],
  skills: "",
  languages: "",
  certifications: "",
});

/** The sample resume an origin came from, if any. */
export function originSample(origin: ResumeOrigin | null | undefined): ResumeData | undefined {
  if (!origin || origin === "blank" || origin === "ai") return undefined;
  if (origin === "sample") return sampleResume;
  return getResumePreset(origin)?.data;
}

/** Best guess of the origin for drafts saved before origins were tracked. */
export function inferOrigin(d: ResumeData): ResumeOrigin | undefined {
  if (d.name === sampleResume.name) return "sample";
  return resumePresets.find((p) => p.data.name === d.name)?.id;
}

const TOP = ["name", "title", "email", "phone", "location", "linkedin", "website", "summary", "skills", "languages", "certifications"] as const;
const LISTS = {
  experience: ["role", "company", "location", "start", "end", "points"],
  education: ["degree", "institute", "year", "score"],
  projects: ["name", "link", "description"],
} as const;
type ListKey = keyof typeof LISTS;

/** Keys like "name" or "experience.e1.role" for every field still holding the sample's text. */
export function samplePaths(d: ResumeData, s: ResumeData | undefined): Set<string> {
  const out = new Set<string>();
  if (!s) return out;
  for (const k of TOP) if (d[k] && d[k] === s[k]) out.add(k);
  for (const list of Object.keys(LISTS) as ListKey[]) {
    for (const item of d[list] as unknown as Record<string, string>[]) {
      const src = (s[list] as unknown as Record<string, string>[]).find((x) => x.id === item.id);
      if (!src) continue;
      for (const f of LISTS[list]) if (item[f] && item[f] === src[f]) out.add(`${list}.${item.id}.${f}`);
    }
  }
  return out;
}

/** Empties every field listed in `paths`, keeping the structure (sections, entries) in place. */
export function clearPaths(d: ResumeData, paths: Set<string>): ResumeData {
  const next = structuredClone(d);
  for (const p of paths) {
    const [a, id, f] = p.split(".");
    if (!id) (next as unknown as Record<string, string>)[a!] = "";
    else {
      const item = (next[a as ListKey] as unknown as Record<string, string>[]).find((x) => x.id === id);
      if (item) item[f!] = "";
    }
  }
  return next;
}
