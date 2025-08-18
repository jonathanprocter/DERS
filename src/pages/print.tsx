import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getSpec } from "@/questions";
import { scoreInstrument, interpretFromCutoffs } from "@/lib/scoring";

// Local timezone function
function toEasternTime(date: Date): string {
  return date.toLocaleString("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "short", 
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  });
}

type NarrativeState = { loading: boolean; text: string; error?: string };

export default function Print() {
  if (typeof window === "undefined") return null;
  const slug = sessionStorage.getItem("assessment_slug") || "";
  const answersRaw = sessionStorage.getItem("assessment_answers") || "{}";
  const answers = JSON.parse(answersRaw) as Record<string, number>;
  const spec = getSpec(slug);

  const [{ loading, text, error }, setNarrative] = useState<NarrativeState>({ loading: true, text: "" });

  const { overall, domains } = useMemo(() => {
    if (!spec) return { overall: 0, domains: {} as Record<string, number> };
    return scoreInstrument(spec, answers);
  }, [spec, answers]);

  const interp = spec ? interpretFromCutoffs(overall, spec.scoring?.cutoffs || undefined) : null;
  const today = new Date(); const ts = today.toLocaleString();

  useEffect(() => {
    async function run() {
      if (!spec) { setNarrative({ loading: false, text: "", error: "Unknown assessment" }); return; }
      try {
        const r = await fetch("/api/generate-report", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            assessmentTitle: spec.title,
            overall,
            domains,
            answersCount: Object.keys(answers).length
          })
        });
        if (!r.ok) throw new Error("Server error");
        const data = await r.json();
        setNarrative({ loading: false, text: data.narrative || "" });
        // Auto open print once loaded
        setTimeout(() => window.print(), 400);
      } catch (e:any) {
        // Fallback narrative (static)
        const fallback = [
          "Overview",
          "This summary explains your results in clear, everyday language. It is intended for personal insight and discussion with your clinician.",
          "",
          "Overall Profile",
          `Your overall score was ${overall.toFixed(2)}. Higher scores reflect greater difficulties with emotion regulation.`,
          "",
          "Subscales",
          ...Object.entries(domains).map(([k,v])=>`• ${k}: ${v.toFixed(2)}`),
          "",
          "Next Steps",
          "Consider practicing grounding, paced breathing, and emotion labeling. These skills often support clarity, focus, and impulse control."
        ].join("\n");
        setNarrative({ loading: false, text: fallback, error: "AI service unavailable. Using fallback narrative." });
        setTimeout(() => window.print(), 400);
      }
    }
    run();
  }, [spec, overall, domains, answers]);

  if (!spec) {
    return (
      <main className="print-container">
        <h1 className="print-title">Assessment Summary</h1>
        <p className="text-red-600">Unknown assessment: {slug}</p>
      </main>
    );
  }

  return (
    <main className="print-container">
      {/* Page 1: Cover */}
      <section className="page">
        <header className="print-header">
          <div className="print-brand">
            <div className="brand-mark" />
            <div>
              <div className="brand-name">Assessment Summary</div>
              <div className="brand-sub">Generated {ts}</div>
            </div>
          </div>
        </header>
        <h1 className="print-title">{spec.title}</h1>
        <div className="print-grid print-grid-2">
            <div className="print-stat">
              <div className="print-label">Assessment</div>
              <div className="print-value">{spec.title}</div>
            </div>
            <div className="print-stat">
              <div className="print-label">Date & Time (EST/EDT)</div>
              <div className="print-value">{toEasternTime(new Date())}</div>
            </div>
          </div>
      </section>

      {/* Page 2: Domains table */}
      <section className="page">
        <h2 className="print-subtitle">Subscale Scores</h2>
        <table className="print-table">
          <thead><tr><th>Domain</th><th>Score</th></tr></thead>
          <tbody>
            {Object.entries(domains).map(([name, val]) => (
              <tr key={name}><td>{name}</td><td>{val.toFixed(2)}</td></tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Page 3+: Narrative from AI */}
      <section className="page">
        <h2 className="print-subtitle">Narrative Summary</h2>
        {loading ? (
          <p className="muted">Generating narrative…</p>
        ) : (
          <div className="prose print-prose whitespace-pre-wrap">{text}</div>
        )}
        {error && <p className="muted" style={{marginTop:'.75rem'}}>Note: {error}</p>}
      </section>

      <footer className="print-footer no-print">
        <Link href="/results" className="btn">Back</Link>
        <button onClick={() => window.print()} className="btn btn-primary">Print</button>
      </footer>
    </main>
  );
}