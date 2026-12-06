import type { ReactNode } from "react";
// Premium "AI Engineer Pro" resume. Still one reading column so ATS parsers keep the order;
// no letterSpacing (spaced letters extract as separate words, see ResumeClassic).
import type { Prims, ResumeDoc } from "./prims";
import { lines, list, tint } from "./prims";

const INK = "#0F172A";
const BODY = "#334155";
const MUTED = "#64748B";
const PAD = 40;

/** Small neural-network motif for the header (nodes + edges). */
function Neural({ P, accent }: { P: Prims; accent: string }) {
  const glow = tint(accent, 0.45);
  const cols = [
    [18, 42],
    [10, 30, 50],
    [22, 38],
  ];
  const xs = [8, 46, 84];
  const nodes = cols.flatMap((ys, c) => ys.map((y) => [xs[c]!, y] as const));
  const edges: string[] = [];
  for (let c = 0; c < cols.length - 1; c++)
    for (const a of cols[c]!) for (const b of cols[c + 1]!) edges.push(`M${xs[c]} ${a} L${xs[c + 1]} ${b}`);
  // A circle as two arcs, so both renderers draw it with a plain <path>.
  const dot = (x: number, y: number, r: number) => `M${x - r} ${y} A${r} ${r} 0 1 0 ${x + r} ${y} A${r} ${r} 0 1 0 ${x - r} ${y} Z`;
  return (
    <P.Svg width={92} height={60} viewBox="0 0 92 60">
      {edges.map((d) => (
        <P.Path key={d} d={d} stroke={tint(accent, 0.15, "#1E293B")} strokeWidth={0.8} />
      ))}
      {nodes.map(([x, y]) => (
        <P.Path key={`${x}-${y}`} d={dot(x, y, 3.6)} fill={glow} />
      ))}
    </P.Svg>
  );
}

function Section({ P, title, accent, children }: { P: Prims; title: string; accent: string; children: ReactNode }) {
  return (
    <P.V style={{ marginTop: 13 }}>
      <P.V style={{ flexDirection: "row", alignItems: "center", marginBottom: 6 }}>
        <P.V style={{ width: 7, height: 7, borderRadius: 2, backgroundColor: accent, marginRight: 6 }} />
        <P.T style={{ fontWeight: 600, fontSize: 10.5, color: INK, textTransform: "uppercase" }}>{title}</P.T>
        <P.V style={{ flexGrow: 1, height: 0.7, backgroundColor: tint(accent, 0.75), marginLeft: 8 }} />
      </P.V>
      {children}
    </P.V>
  );
}

function Bullets({ P, text, accent }: { P: Prims; text: string; accent: string }) {
  return (
    <P.V style={{ marginTop: 3 }}>
      {lines(text).map((l, i) => (
        <P.V key={i} style={{ flexDirection: "row", marginTop: 1.5 }}>
          <P.T style={{ width: 10, color: accent, fontWeight: 700 }}>›</P.T>
          <P.T style={{ flexGrow: 1, flexShrink: 1, flexBasis: 0, lineHeight: 1.45, color: BODY }}>{l}</P.T>
        </P.V>
      ))}
    </P.V>
  );
}

export function ResumeAI({ doc, P }: { doc: ResumeDoc; P: Prims }) {
  const { data: d, accent } = doc;
  const dark = tint(accent, 0.86, "#020617");
  const contact = [d.email, d.phone, d.location, d.linkedin, d.website].filter((x) => x.trim());
  const skills = list(d.skills);
  const langs = list(d.languages);
  const certs = lines(d.certifications);
  const chipBg = tint(accent, 0.88);
  const chipInk = tint(accent, 0.35, "#000000");

  return (
    <P.Page style={{ backgroundColor: "#FFFFFF", paddingBottom: 34, fontFamily: "Poppins", fontSize: 9, lineHeight: 1.35, color: BODY }}>
      {/* Header band */}
      <P.V style={{ backgroundColor: dark, paddingTop: 28, paddingBottom: 18, paddingLeft: PAD, paddingRight: PAD }}>
        <P.V style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <P.V style={{ flexShrink: 1, flexGrow: 1 }}>
            <P.T style={{ fontWeight: 700, fontSize: 25, color: "#FFFFFF" }}>{d.name}</P.T>
            {d.title.trim() ? <P.T style={{ fontWeight: 500, fontSize: 11.5, color: tint(accent, 0.5), marginTop: 2 }}>{d.title}</P.T> : null}
          </P.V>
          <Neural P={P} accent={accent} />
        </P.V>
        <P.T style={{ fontSize: 8.3, color: "#CBD5E1", marginTop: 8 }}>{contact.join("   |   ")}</P.T>
      </P.V>
      <P.V style={{ height: 3, backgroundColor: accent }} />

      <P.V style={{ paddingLeft: PAD, paddingRight: PAD }}>
        {d.summary.trim() ? (
          <Section P={P} title="Profile" accent={accent}>
            <P.T style={{ lineHeight: 1.5 }}>{d.summary}</P.T>
          </Section>
        ) : null}

        {skills.length ? (
          <Section P={P} title="Tech Stack" accent={accent}>
            <P.V style={{ flexDirection: "row", flexWrap: "wrap" }}>
              {skills.map((s) => (
                <P.V
                  key={s}
                  style={{
                    backgroundColor: chipBg,
                    borderRadius: 3,
                    paddingTop: 2.5,
                    paddingBottom: 2.5,
                    paddingLeft: 6,
                    paddingRight: 6,
                    marginRight: 4,
                    marginBottom: 4,
                  }}
                >
                  <P.T style={{ fontSize: 8, fontWeight: 500, color: chipInk }}>{s}</P.T>
                </P.V>
              ))}
            </P.V>
          </Section>
        ) : null}

        {d.experience.length ? (
          <Section P={P} title="Experience" accent={accent}>
            {d.experience.map((e, i) => (
              <P.V key={e.id} wrap={false} style={{ marginTop: i ? 8 : 0 }}>
                <P.V style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <P.T style={{ fontWeight: 600, fontSize: 10, color: INK, flexShrink: 1 }}>
                    {e.role}
                    {e.company ? <P.TS style={{ fontWeight: 500, color: accent }}>{`  ·  ${e.company}`}</P.TS> : null}
                  </P.T>
                  <P.T style={{ fontSize: 8.5, color: MUTED, marginLeft: 8 }}>{[e.start, e.end].filter(Boolean).join(" - ")}</P.T>
                </P.V>
                {e.location ? <P.T style={{ fontSize: 8.5, color: MUTED }}>{e.location}</P.T> : null}
                <Bullets P={P} text={e.points} accent={accent} />
              </P.V>
            ))}
          </Section>
        ) : null}

        {d.projects.length ? (
          <Section P={P} title="AI Projects" accent={accent}>
            {d.projects.map((p, i) => (
              <P.V
                key={p.id}
                wrap={false}
                style={{
                  marginTop: i ? 5 : 0,
                  paddingLeft: 8,
                  borderLeftWidth: 2,
                  borderLeftColor: tint(accent, 0.6),
                  borderLeftStyle: "solid",
                }}
              >
                <P.T style={{ fontWeight: 600, fontSize: 9.5, color: INK }}>
                  {p.name}
                  {p.link ? <P.TS style={{ fontWeight: 400, fontSize: 8.5, color: accent }}>{`   ${p.link}`}</P.TS> : null}
                </P.T>
                {p.description ? <P.T style={{ lineHeight: 1.45, marginTop: 1 }}>{p.description}</P.T> : null}
              </P.V>
            ))}
          </Section>
        ) : null}

        {d.education.length ? (
          <Section P={P} title="Education" accent={accent}>
            {d.education.map((e, i) => (
              <P.V key={e.id} wrap={false} style={{ marginTop: i ? 6 : 0 }}>
                <P.V style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <P.T style={{ fontWeight: 600, fontSize: 9.5, color: INK, flexShrink: 1 }}>{e.degree}</P.T>
                  <P.T style={{ fontSize: 8.5, color: MUTED, marginLeft: 8 }}>{e.year}</P.T>
                </P.V>
                <P.T>{[e.institute, e.score].filter(Boolean).join("  ·  ")}</P.T>
              </P.V>
            ))}
          </Section>
        ) : null}

        {certs.length ? (
          <Section P={P} title="Certifications" accent={accent}>
            <Bullets P={P} text={d.certifications} accent={accent} />
          </Section>
        ) : null}

        {langs.length ? (
          <Section P={P} title="Languages" accent={accent}>
            <P.T>{langs.join("  ·  ")}</P.T>
          </Section>
        ) : null}
      </P.V>
    </P.Page>
  );
}
