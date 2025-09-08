import Link from "next/link";
import { useState, useEffect } from "react";
import { getSpec } from "@/questions";
import { scoreInstrument, interpretFromCutoffs, calculateScores } from "@/lib/scoring";
import { getCurrentEasternTime } from "@/lib/client-utils";

// Database operations moved to API routes

export default function Results() {
  const [mounted, setMounted] = useState(false);
  const [slug, setSlug] = useState("");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [error, setError] = useState<string | null>(null); // State to hold error messages

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const assessmentSlug = sessionStorage.getItem("assessment_slug") || "";
      const answersRaw = sessionStorage.getItem("assessment_answers") || "{}";

      try {
        const parsedAnswers = JSON.parse(answersRaw);
        setAnswers(parsedAnswers);
      } catch (err) {
        console.error("Error parsing answers:", err);
        setAnswers({});
        setError("Error loading assessment data. Please try again.");
      }

      setSlug(assessmentSlug);
      setMounted(true);
    }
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

  // Handle general errors first
  if (error) {
    return (
      <main className="max-w-3xl mx-auto p-6">
        <div className="card">
          <h1 className="text-2xl font-semibold mb-2">Results</h1>
          <p className="text-red-600">{error}</p>
          <div className="flex gap-3 justify-end mt-6">
            <Link className="btn" href="/">Home</Link>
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
  let scores: any = {};

  try {
    // Use the new comprehensive scoring system
    scores = calculateScores(slug, answers);

    // For backward compatibility with DERS and similar assessments
    if (typeof scores.total !== 'undefined') {
      overall = scores.total;
    } else if (typeof scores.overall !== 'undefined') {
      overall = scores.overall;
    }

    // Handle domains for DERS
    if (scores.nonacceptance) {
      domains = {
        'Nonacceptance': scores.nonacceptance,
        'Goals': scores.goals,
        'Impulse': scores.impulse,
        'Awareness': scores.awareness,
        'Strategies': scores.strategies,
        'Clarity': scores.clarity
      };
    }

    // Use interpretation from new scoring system
    if (scores.interpretation) {
      interp = scores.interpretation;
    } else {
      // Fallback to old system
      const result = scoreInstrument(spec, answers);
      overall = result.overall;
      domains = result.domains;
      interp = interpretFromCutoffs(overall, spec.scoring?.cutoffs || []);
    }
  } catch (error) {
    console.error("Error scoring assessment:", error);
    setError("An error occurred while calculating results. Please try again.");
    // Fallback to old scoring system (though if calculateScores failed, this might too)
    try {
      const result = scoreInstrument(spec, answers);
      overall = result.overall;
      domains = result.domains;
      interp = interpretFromCutoffs(overall, spec.scoring?.cutoffs || []);
    } catch (fallbackError) {
      console.error("Fallback scoring also failed:", fallbackError);
      // If both fail, we should display an error
      if (!error) { // Only set if the initial try-catch didn't already set it
        setError("An error occurred while calculating results. Please try again.");
      }
    }
  }

  // If an error occurred during scoring, display the error message
  if (error) {
    return (
      <main className="max-w-3xl mx-auto p-6">
        <div className="card">
          <h1 className="text-2xl font-semibold mb-2">Results</h1>
          <p className="text-red-600">{error}</p>
          <div className="flex gap-3 justify-end mt-6">
            <Link className="btn" href="/">Home</Link>
          </div>
        </div>
      </main>
    );
  }


  return (
    <main className="max-w-3xl mx-auto p-6">
      <div className="card">
        <h1 className="text-2xl font-semibold mb-6">{spec.title} Results</h1>
        <div className="mb-4 text-sm text-gray-600">
          Completed: {getCurrentEasternTime()}
        </div>
        {/* Clinical Alert */}
        {scores.clinical_alert && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Clinical Alert</h3>
                <div className="mt-2 text-sm text-red-700">{scores.clinical_alert}</div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-4 space-y-2">
          <p><strong>Assessment:</strong> {spec.title}</p>

          {/* Primary Score Display */}
          {slug === 'qles' ? (
            <>
              <p><strong>Raw Score:</strong> {scores.raw_total}</p>
              <p><strong>Percentage Score:</strong> {scores.percentage_score?.toFixed(1)}%</p>
            </>
          ) : (
            <p><strong>Total Score:</strong> {scores.total !== undefined ? scores.total.toFixed(2) : overall.toFixed(2)}</p>
          )}

          <p><strong>Interpretation:</strong> {scores.interpretation || interp}</p>
          <p><strong>Severity Level:</strong> <span className={`px-2 py-1 rounded text-sm font-medium ${
            scores.severity === 'minimal' || scores.severity === 'low' ? 'bg-green-100 text-green-800' :
            scores.severity === 'mild' || scores.severity === 'moderate' ? 'bg-yellow-100 text-yellow-800' :
            'bg-red-100 text-red-800'
          }`}>{scores.severity || 'Unknown'}</span></p>
        </div>

        {/* Subscales for specific assessments */}
        {(slug === 'bdi' || slug === 'bai') && (
          <div className="mt-6">
            <h2 className="text-xl font-medium mb-3">Factor Scores</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {slug === 'bdi' && (
                <>
                  <div className="card-compact">
                    <div className="font-medium">Cognitive-Affective</div>
                    <div className="text-sm text-gray-600">Psychological symptoms</div>
                    <div className="text-lg font-semibold">{scores.cognitive_affective}</div>
                  </div>
                  <div className="card-compact">
                    <div className="font-medium">Somatic</div>
                    <div className="text-sm text-gray-600">Physical symptoms</div>
                    <div className="text-lg font-semibold">{scores.somatic}</div>
                  </div>
                  <div className="card-compact">
                    <div className="font-medium">Cognitive</div>
                    <div className="text-sm text-gray-600">Negative thoughts</div>
                    <div className="text-lg font-semibold">{scores.cognitive}</div>
                  </div>
                  <div className="card-compact">
                    <div className="font-medium">Affective</div>
                    <div className="text-sm text-gray-600">Emotional symptoms</div>
                    <div className="text-lg font-semibold">{scores.affective}</div>
                  </div>
                </>
              )}
              {slug === 'bai' && (
                <>
                  <div className="card-compact">
                    <div className="font-medium">Somatic</div>
                    <div className="text-sm text-gray-600">Physical symptoms</div>
                    <div className="text-lg font-semibold">{scores.somatic}</div>
                  </div>
                  <div className="card-compact">
                    <div className="font-medium">Cognitive</div>
                    <div className="text-sm text-gray-600">Mental symptoms</div>
                    <div className="text-lg font-semibold">{scores.cognitive}</div>
                  </div>
                  <div className="card-compact">
                    <div className="font-medium">Subjective</div>
                    <div className="text-sm text-gray-600">Panic symptoms</div>
                    <div className="text-lg font-semibold">{scores.subjective}</div>
                  </div>
                  <div className="card-compact">
                    <div className="font-medium">Neurophysiological</div>
                    <div className="text-sm text-gray-600">Nervous system</div>
                    <div className="text-lg font-semibold">{scores.neurophysiological}</div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* DERS domains */}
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

        {/* Additional scores for specific assessments */}
        {slug === 'pss' && scores.percentile && (
          <div className="mt-4">
            <p><strong>Percentile:</strong> {scores.percentile}th percentile compared to general population</p>
          </div>
        )}

        {slug === 'qles' && (scores.item_15_score || scores.item_16_score) && (
          <div className="mt-6">
            <h2 className="text-xl font-medium mb-3">Additional Items</h2>
            {scores.item_15_score && (
              <p><strong>Medication Satisfaction:</strong> {scores.item_15_score}/5</p>
            )}
            {scores.item_16_score && (
              <p><strong>Overall Life Satisfaction:</strong> {scores.item_16_score}/5</p>
            )}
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