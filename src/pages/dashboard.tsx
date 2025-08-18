import { getSpec } from "@/questions";
import { useEffect, useState } from "react";
import Link from "next/link";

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

// Local session function  
function ensureSession(): string {
  if (typeof window === "undefined") {
    throw new Error("ensureSession can only be called on the client side");
  }

  let sessionId = sessionStorage.getItem("session_id");
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    sessionStorage.setItem("session_id", sessionId);
  }
  return sessionId;
}

interface SavedAssessment {
  id: number;
  assessment_slug: string;
  completed_at: string;
  scores: Record<string, number>;
}

export default function Dashboard() {
  const [assessments, setAssessments] = useState<SavedAssessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const loadAssessments = async () => {
      try {
        const sessionId = ensureSession();
        const response = await fetch(`/api/assessments?sessionId=${sessionId}`);

        if (!response.ok) {
          throw new Error('Failed to load assessments');
        }

        const data = await response.json();
        setAssessments(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    loadAssessments();
  }, []);

  if (loading) {
    return (
      <main className="max-w-4xl mx-auto p-6">
        <div className="card">
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600"></div>
            <span className="ml-3">Loading your assessments...</span>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-4xl mx-auto p-6">
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold">Your Assessment History</h1>
          <Link href="/" className="btn btn-primary">
            Take New Assessment
          </Link>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-600">Error: {error}</p>
          </div>
        )}

        {assessments.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No assessments yet</h3>
            <p className="text-gray-600 mb-4">Take your first assessment to see results here.</p>
            <Link href="/" className="btn btn-primary">
              Get Started
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {assessments.map((assessment) => (
              <div key={assessment.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-slate-900 capitalize">
                      {assessment.assessment_slug.replace(/-/g, ' ')}
                    </h3>
                    <p className="text-sm text-gray-600">
                      Completed: {toEasternTime(new Date(assessment.completed_at))}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href={`/results?from=database&id=${assessment.id}`}
                      className="btn btn-sm btn-secondary"
                    >
                      View Results
                    </Link>
                    <Link
                      href={`/${assessment.assessment_slug}`}
                      className="btn btn-sm btn-primary"
                    >
                      Retake
                    </Link>
                  </div>
                </div>

                {Object.keys(assessment.scores).length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {Object.entries(assessment.scores).map(([key, value]) => (
                      <span key={key} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                        {key}: {typeof value === 'number' ? value.toFixed(1) : value}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}