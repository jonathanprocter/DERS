import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { supportedSlugs, getSpec } from "./src/questions";
import { scoreInstrument } from "./src/lib/scoring";
import { getSession, setSession, ensureSession, saveAssessmentToDatabase } from "./session";
import type { Answers } from "./src/lib/scoring";
import type { AddToastFunction } from "./_app";

interface AssessmentPageProps {
  addToast: AddToastFunction;
}

export default function AssessmentPage({ addToast }: AssessmentPageProps) {
  const router = useRouter();
  const { slug } = router.query;
  const spec = useMemo(() => {
    if (typeof slug !== "string") return null;
    return getSpec(slug);
  }, [slug]);

  const [answers, setAnswers] = useState<Answers>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const answersRef = useRef<Answers>({});

  // Load saved answers on mount
  useEffect(() => {
    if (!spec) return;
    const saved = getSession("current");
    if (saved?.answers && Object.keys(saved.answers).length > 0) {
      setAnswers(saved.answers);
      answersRef.current = saved.answers;
      setHasStarted(true);
      // Find the first unanswered question
      const firstUnanswered = spec.items.findIndex(item => !(item.id in saved.answers));
      if (firstUnanswered !== -1) {
        setCurrentIndex(firstUnanswered);
      } else {
        setCurrentIndex(spec.items.length - 1); // All answered, go to last
      }
    }
  }, [spec]);

  // Auto-save answers
  const saveAnswer = useCallback((questionId: string, value: number) => {
    if (!spec) return;

    const newAnswers = { ...answersRef.current, [questionId]: value };
    setAnswers(newAnswers);
    answersRef.current = newAnswers;

    // Save to session storage
    setSession(spec.slug, {
      answers: newAnswers,
      timestamp: Date.now(),
      completed: false
    });
  }, [spec]);

  const handleAnswer = useCallback((value: number) => {
    if (!spec) return;

    const currentItem = spec.items[currentIndex];
    if (!currentItem) return;

    setHasStarted(true);
    saveAnswer(currentItem.id, value);

    // Auto-advance to next question
    if (currentIndex < spec.items.length - 1) {
      setTimeout(() => {
        setCurrentIndex(prev => prev + 1);
      }, 300);
    }
  }, [currentIndex, spec, saveAnswer]);

  const handleSubmit = useCallback(async () => {
    if (!spec) return;

    const answeredCount = Object.keys(answers).length;
    const totalQuestions = spec.items.length;

    if (answeredCount < totalQuestions) {
      addToast(`Please answer all ${totalQuestions} questions before submitting.`, "error");
      return;
    }

    setIsSubmitting(true);

    try {
      // Calculate scores
      const results = scoreInstrument(spec, answers);

      // Save completed session
      setSession(spec.slug, {
        answers,
        results,
        timestamp: Date.now(),
        completed: true
      });

      // Save to database
      try {
        const sessionData = ensureSession(); const sessionId = `session_${Date.now()}`;
        await saveAssessmentToDatabase(sessionId, slug as string, answers, { total: results.overall });
      } catch (error) {
        console.error('Failed to save to database:', error);
        // Continue anyway - data is still in sessionStorage
      }

      addToast("Assessment completed successfully!", "success");

      // Navigate to results
      await router.push("/results");
    } catch (error) {
      console.error("Submission error:", error);
      addToast("There was an error processing your results. Please try again.", "error");
    } finally {
      setIsSubmitting(false);
    }
  }, [spec, answers, addToast, router, slug]);

  const goToQuestion = useCallback((index: number) => {
    if (index >= 0 && index < (spec?.items.length || 0)) {
      setCurrentIndex(index);
    }
  }, [spec]);

  const resetAssessment = useCallback(() => {
    if (!spec) return;

    setAnswers({});
    answersRef.current = {};
    setCurrentIndex(0);
    setHasStarted(false);
    setSession(spec.slug, null); // Clear saved data
    addToast("Assessment reset successfully", "info");
  }, [spec, addToast]);

  // Handle invalid slug
  if (typeof slug === "string" && !supportedSlugs.includes(slug)) {
    return (
      <main className="max-w-2xl mx-auto p-6">
        <div className="card text-center">
          <h1 className="text-2xl font-semibold mb-4">Assessment Not Found</h1>
          <p className="text-gray-600 mb-6">
            The assessment "{slug}" is not available.
          </p>
          <Link href="/assessments" className="btn btn-primary">
            View Available Assessments
          </Link>
        </div>
      </main>
    );
  }

  // Loading state
  if (!spec) {
    return (
      <main className="max-w-2xl mx-auto p-6">
        <div className="card text-center">
          <div className="animate-pulse">
            <div className="h-6 bg-gray-200 rounded mb-4"></div>
            <div className="h-4 bg-gray-200 rounded mb-2"></div>
            <div className="h-4 bg-gray-200 rounded"></div>
          </div>
        </div>
      </main>
    );
  }

  const currentItem = spec.items[currentIndex];
  const progress = ((currentIndex + 1) / spec.items.length) * 100;
  const answeredCount = Object.keys(answers).length;
  const isLastQuestion = currentIndex === spec.items.length - 1;
  const allAnswered = answeredCount === spec.items.length;
  const currentAnswer = currentItem ? answers[currentItem.id] : undefined;

  return (
    <main className="max-w-2xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <Link href="/assessments" className="btn btn-secondary btn-sm">
            ← Back to Assessments
          </Link>
          <button
            onClick={resetAssessment}
            className="btn btn-secondary btn-sm"
            disabled={!hasStarted}
          >
            Reset
          </button>
        </div>

        <h1 className="text-2xl font-semibold mb-2">{spec.title}</h1>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Question {currentIndex + 1} of {spec.items.length}</span>
            <span>{answeredCount} answered</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-slate-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Current Question */}
      <div className="card mb-6">
        {currentItem && (
          <>
            <div className="mb-6">
              <h2 className="text-lg font-medium mb-4">
                {currentItem.text}
              </h2>

              {/* Answer Options */}
              <div className="space-y-3">
                {spec.scale.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => handleAnswer(option.value)}
                    className={`w-full p-4 text-left border rounded-lg transition-all ${
                      currentAnswer === option.value
                        ? "border-slate-600 bg-slate-50"
                        : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    <div className="font-medium">{option.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Navigation */}
            <div className="flex justify-between items-center pt-4 border-t">
              <button
                onClick={() => goToQuestion(currentIndex - 1)}
                disabled={currentIndex === 0}
                className="btn btn-secondary"
              >
                Previous
              </button>

              <div className="flex gap-2">
                {!isLastQuestion ? (
                  <button
                    onClick={() => goToQuestion(currentIndex + 1)}
                    className="btn btn-primary"
                    disabled={currentAnswer === undefined}
                  >
                    Next
                  </button>
                ) : (
                  <button
                    onClick={handleSubmit}
                    disabled={!allAnswered || isSubmitting}
                    className="btn btn-primary"
                  >
                    {isSubmitting ? "Submitting..." : "Submit Assessment"}
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Question Navigator */}
      {hasStarted && (
        <div className="card">
          <h3 className="font-medium mb-3">Question Navigator</h3>
          <div className="grid grid-cols-10 gap-1">
            {spec.items.map((item, index) => {
              const isAnswered = item.id in answers;
              const isCurrent = index === currentIndex;

              return (
                <button
                  key={item.id}
                  onClick={() => goToQuestion(index)}
                  className={`w-8 h-8 text-xs rounded transition-all ${
                    isCurrent
                      ? "bg-slate-600 text-white"
                      : isAnswered
                      ? "bg-green-100 text-green-800 hover:bg-green-200"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                  title={`Question ${index + 1}${isAnswered ? " (answered)" : ""}`}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Help Text */}
      <div className="mt-6 text-center">
        <p className="text-sm text-gray-600">
          Your progress is automatically saved. You can come back to finish later.
        </p>
      </div>
    </main>
  );
}

export async function getStaticPaths() {
  const paths = supportedSlugs.map((slug) => ({
    params: { slug },
  }));

  return {
    paths,
    fallback: false,
  };
}

export async function getStaticProps({ params }: { params: { slug: string } }) {
  const { slug } = params;

  if (!supportedSlugs.includes(slug)) {
    return {
      notFound: true,
    };
  }

  return {
    props: {},
  };
}