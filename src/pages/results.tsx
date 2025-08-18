import Link from "next/link";
import { useState, useEffect } from "react";
import { getSpec } from "@/questions";
import { scoreInstrument, interpretFromCutoffs } from "@/lib/scoring";
import { getCurrentEasternTime } from "@/lib/client-utils";

// Database operations moved to API routes

export default function Results() {
  const [mounted, setMounted] = useState(false);
  const [slug, setSlug] = useState("");
  const [answers, setAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    setMounted(true);
    const assessmentSlug = sessionStorage.getItem("assessment_slug") || "";
    const answersRaw = sessionStorage.getItem("assessment_answers") || "{}";

    try {
      const parsedAnswers = JSON.parse(answersRaw);
      setAnswers(parsedAnswers);
    } catch (error) {
      console.error("Error parsing answers:", error);
      setAnswers({});
    }
    
    setSlug(assessmentSlug);
  }, []);

  if (!mounted) {
    return (
      <main className="max-w-3xl mx-auto p-6">
        <div className="card">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded mb-4"></div>
            <div className="h-4 bg-gray-200 rounded mb-2"></div>
            <div className="h-4 bg-gray-200 rounded mb-2"></div>
          </div>
        </div>
      </main>
    );
  }

  const spec = getSpec(slug);

  if (!spec) {
    return (
      <main className="max-w-3xl mx-auto p-6">
        <div className="card">
          <h1 className="text-2xl font-semibold mb-2">Results</h1>
          {slug ? (
            <p className="text-red-600">Unknown assessment: {slug}</p>
          ) : (
            <p className="text-red-600">No assessment data found. Please complete an assessment first.</p>
          )}
          <div className="flex gap-3 justify-end mt-6">
            <Link className="btn" href="/">Home</Link>
          </div>
        </div>
      </main>
    );
  }

  // Check if we have any answers
  if (Object.keys(answers).length === 0) {
    return (
      <main className="max-w-3xl mx-auto p-6">
        <div className="card">
          <h1 className="text-2xl font-semibold mb-2">Results</h1>
          <p className="text-red-600">No answers found for this assessment. Please complete the assessment first.</p>
          <div className="flex gap-3 justify-end mt-6">
            <Link className="btn" href="/">Home</Link>
            <Link className="btn btn-primary" href={`/${slug}`}>Take Assessment</Link>
          </div>
        </div>
      </main>
    );
  }

  let overall = 0;
  let domains = {};
  let interp = "No interpretation available";
  
  try {
    const result = scoreInstrument(spec, answers);
    overall = result.overall;
    domains = result.domains;
    interp = interpretFromCutoffs(overall, spec.scoring?.cutoffs || []);
  } catch (error) {
    console.error("Error scoring assessment:", error);
  }

  return (
    <main className="max-w-3xl mx-auto p-6">
      <div className="card">
        <h1 className="text-2xl font-semibold mb-6">{spec.title} Results</h1>
        <div className="mb-4 text-sm text-gray-600">
          Completed: {getCurrentEasternTime()}
        </div>
        <div className="mt-4 space-y-2">
          <p><strong>Assessment:</strong> {spec.title}</p>
          <p><strong>Score:</strong> {overall.toFixed(2)}</p>
          {interp ? (
            <p><strong>Interpretation:</strong> {interp}</p>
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
          <Link href="/" className="btn">Do another</Link>
          <Link href="/review" className="btn btn-primary">Review Answers</Link>
          <Link href="/print" className="btn btn-primary">Print PDF</Link>
        </div>
      </div>
      <p className="muted mt-4">Disclaimer: Demo scoring engine. Replace with validated cutoffs as needed.</p>
    </main>
  );
}