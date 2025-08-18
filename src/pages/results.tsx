import Link from "next/link";
import { getSpec } from "@/questions";
import { scoreInstrument, interpretFromCutoffs } from "@/lib/scoring";

export default function Results() {
  if (typeof window === "undefined") return null;
  const slug = sessionStorage.getItem("assessment_slug") || "";
  const answersRaw = sessionStorage.getItem("assessment_answers") || "{}";
  const answers = JSON.parse(answersRaw) as Record<string, number>;
  const spec = getSpec(slug);

  if (!spec) {
    return (
      <main className="max-w-3xl mx-auto p-6">
        <div className="card">
          <h1 className="text-2xl font-semibold mb-2">Results</h1>
          <p className="text-red-600">Unknown assessment: {slug}</p>
          <div className="flex gap-3 justify-end mt-6">
            <Link className="btn" href="/assessments">Back</Link>
          </div>
        </div>
      </main>
    );
  }

  const { overall, domains } = scoreInstrument(spec, answers);
  const interp = interpretFromCutoffs(overall, spec.scoring?.cutoffs || undefined);

  return (
    <main className="max-w-3xl mx-auto p-6">
      <div className="card">
        <h1 className="text-2xl font-semibold mb-2">Results</h1>
        <div className="mt-4 space-y-2">
          <p><strong>Assessment:</strong> {spec.title}</p>
          <p><strong>Score:</strong> {overall.toFixed(2)}</p>
          {interp ? (
            <p><strong>Interpretation:</strong> {interp.label}{interp.note ? ` — ${interp.note}` : ""}</p>
          ) : (
            <p className="muted">No interpretation bands defined.</p>
          )}
        </div>
        {Object.keys(domains).length > 0 && (
          <div className="mt-6">
            <h2 className="text-xl font-medium">Subscales</h2>
            <ul className="mt-2 grid sm:grid-cols-2 gap-2">
              {Object.entries(domains).map(([name, val]) => (
                <li key={name} className="rounded-xl border p-3">
                  <div className="font-medium">{name}</div>
                  <div className="muted">Score: {val.toFixed(2)}</div>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="flex gap-3 justify-end mt-6">
          <Link href="/assessments" className="btn">Do another</Link>
          <Link href="/review" className="btn btn-primary">Review Answers</Link>
          <Link href="/print" className="btn btn-primary">Print PDF</Link>
        </div>
      </div>
      <p className="muted mt-4">Disclaimer: Demo scoring engine. Replace with validated cutoffs as needed.</p>
    </main>
  );
}
