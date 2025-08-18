import { useEffect, useMemo, useState, useCallback, useRef } from “react”;
import Link from “next/link”;
import { useRouter } from “next/router”;
import { supportedSlugs, getSpec } from “@/questions”;

// Types for better TypeScript support
interface ScaleOption {
label: string;
value: number;
description?: string;
}

interface AssessmentItem {
id: string;
text: string;
category?: string;
required?: boolean;
}

interface AssessmentSpec {
title: string;
description?: string;
items: AssessmentItem[];
scale: ScaleOption[];
timeEstimate?: string;
instructions?: string;
}

// Custom hooks for better state management
function useLocalStorage<T>(key: string, initialValue: T) {
const [storedValue, setStoredValue] = useState<T>(() => {
if (typeof window === “undefined”) return initialValue;
try {
const item = window.localStorage.getItem(key);
return item ? JSON.parse(item) : initialValue;
} catch (error) {
console.warn(`Error reading localStorage key "${key}":`, error);
return initialValue;
}
});

const setValue = useCallback((value: T | ((val: T) => T)) => {
try {
const valueToStore = value instanceof Function ? value(storedValue) : value;
setStoredValue(valueToStore);
if (typeof window !== “undefined”) {
window.localStorage.setItem(key, JSON.stringify(valueToStore));
}
} catch (error) {
console.warn(`Error setting localStorage key "${key}":`, error);
}
}, [key, storedValue]);

return [storedValue, setValue] as const;
}

// Progress indicator component
function ProgressBar({ current, total }: { current: number; total: number }) {
const percentage = Math.round((current / total) * 100);

return (
<div className="mb-6">
<div className="flex justify-between text-sm text-gray-600 mb-2">
<span>Progress</span>
<span>{current} of {total} questions answered</span>
</div>
<div className="w-full bg-gray-200 rounded-full h-2">
<div
className=“bg-slate-600 h-2 rounded-full transition-all duration-300 ease-out”
style={{ width: `${percentage}%` }}
role=“progressbar”
aria-valuenow={percentage}
aria-valuemin={0}
aria-valuemax={100}
aria-label={`${percentage}% complete`}
/>
</div>
<div className="text-xs text-gray-500 mt-1">{percentage}% complete</div>
</div>
);
}

// Enhanced radio group component
function QuestionRadioGroup({
item,
scale,
value,
onChange,
questionNumber
}: {
item: AssessmentItem;
scale: ScaleOption[];
value: number | undefined;
onChange: (value: number) => void;
questionNumber: number;
}) {
const groupName = `question-${item.id}`;

return (
<fieldset className="border-0 p-0 m-0">
<legend className="block font-medium text-slate-900 mb-3">
<span className="inline-flex items-center gap-2">
<span className="flex-shrink-0 w-6 h-6 bg-slate-100 rounded-full flex items-center justify-center text-sm font-medium">
{questionNumber}
</span>
{item.text}
{item.required && <span className="text-red-500" aria-label="required">*</span>}
</span>
</legend>

```
  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
    {scale.map(({ label, value: optionValue, description }) => {
      const isSelected = value === optionValue;
      return (
        <label
          key={optionValue}
          className={`
            relative flex items-center gap-3 rounded-xl border-2 p-4 cursor-pointer transition-all
            hover:border-slate-300 hover:bg-gray-50
            focus-within:ring-2 focus-within:ring-slate-500 focus-within:ring-offset-2
            ${isSelected 
              ? 'border-slate-600 bg-slate-50 shadow-sm' 
              : 'border-gray-200'
            }
          `}
        >
          <input
            type="radio"
            name={groupName}
            value={optionValue}
            checked={isSelected}
            onChange={() => onChange(optionValue)}
            className="sr-only"
            aria-describedby={description ? `${groupName}-${optionValue}-desc` : undefined}
          />
          <div
            className={`
              flex-shrink-0 w-4 h-4 rounded-full border-2 transition-all
              ${isSelected 
                ? 'border-slate-600 bg-slate-600' 
                : 'border-gray-300'
              }
            `}
          >
            {isSelected && (
              <div className="w-full h-full rounded-full bg-white scale-50 transition-transform" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <span className={`block text-sm font-medium ${isSelected ? 'text-slate-900' : 'text-gray-700'}`}>
              {label}
            </span>
            {description && (
              <span
                id={`${groupName}-${optionValue}-desc`}
                className="block text-xs text-gray-500 mt-1"
              >
                {description}
              </span>
            )}
          </div>
        </label>
      );
    })}
  </div>
</fieldset>
```

);
}

// Main Assessment Component
export default function Assessment({ slug }: { slug: string }) {
const router = useRouter();
const spec = useMemo(() => getSpec(slug) as AssessmentSpec | null, [slug]);

// Enhanced state management
const [answers, setAnswers] = useLocalStorage<Record<string, number>>(`assessment_${slug}_answers`, {});
const [error, setError] = useState<string>(””);
const [isSubmitting, setIsSubmitting] = useState(false);
const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
const [showConfirmDialog, setShowConfirmDialog] = useState(false);
const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

const formRef = useRef<HTMLFormElement>(null);
const submitButtonRef = useRef<HTMLButtonElement>(null);

// Validation and progress tracking
const answeredQuestions = spec ? spec.items.filter(item => Number.isInteger(answers[item.id])) : [];
const allAnswered = !!spec && spec.items.every(item => Number.isInteger(answers[item.id]));
const progress = spec ? answeredQuestions.length : 0;
const totalQuestions = spec?.items.length || 0;

// Auto-save functionality
useEffect(() => {
if (hasUnsavedChanges) {
const saveTimer = setTimeout(() => {
setHasUnsavedChanges(false);
// Auto-save could trigger an API call here if needed
}, 1000);
return () => clearTimeout(saveTimer);
}
}, [hasUnsavedChanges]);

// Prevent accidental navigation away
useEffect(() => {
const handleBeforeUnload = (e: BeforeUnloadEvent) => {
if (hasUnsavedChanges && progress > 0) {
e.preventDefault();
e.returnValue = ‘’;
}
};

```
const handleRouteChange = (url: string) => {
  if (hasUnsavedChanges && progress > 0 && !url.includes('/results')) {
    setShowConfirmDialog(true);
    router.events.emit('routeChangeError');
    throw 'Route change aborted by user confirmation.';
  }
};

if (typeof window !== "undefined") {
  window.addEventListener('beforeunload', handleBeforeUnload);
  router.events.on('routeChangeStart', handleRouteChange);
}

return () => {
  if (typeof window !== "undefined") {
    window.removeEventListener('beforeunload', handleBeforeUnload);
    router.events.off('routeChangeStart', handleRouteChange);
  }
};
```

}, [hasUnsavedChanges, progress, router]);

// Error handling for unknown assessment
useEffect(() => {
if (!spec && slug) {
setError(“Assessment not found. Please check the URL and try again.”);
} else {
setError(””);
}
}, [spec, slug]);

// Enhanced answer change handler
const handleChange = useCallback((id: string, value: number) => {
setAnswers(prevAnswers => {
const newAnswers = { …prevAnswers, [id]: value };
setHasUnsavedChanges(true);
setError(””); // Clear errors when user makes progress

```
  // Track analytics if available
  if (typeof window !== "undefined" && (window as any).gtag) {
    (window as any).gtag('event', 'assessment_question_answered', {
      assessment_slug: slug,
      question_id: id,
      question_value: value
    });
  }

  return newAnswers;
});
```

}, [slug]);

// Enhanced form submission
const handleSubmit = async (e: React.FormEvent) => {
e.preventDefault();

```
if (!spec) {
  setError("Assessment data is not available. Please try refreshing the page.");
  return;
}

if (!allAnswered) {
  const unansweredItems = spec.items.filter(item => !Number.isInteger(answers[item.id]));
  setError(`Please answer all questions. Missing: ${unansweredItems.length} question(s).`);

  // Focus on first unanswered question
  const firstUnanswered = unansweredItems[0];
  if (firstUnanswered) {
    const element = document.querySelector(`input[name="question-${firstUnanswered.id}"]`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      (element as HTMLElement).focus();
    }
  }
  return;
}

setIsSubmitting(true);
setError("");

try {
  // Save to session storage
  if (typeof window !== "undefined") {
    sessionStorage.setItem("assessment_slug", slug);
    sessionStorage.setItem("assessment_answers", JSON.stringify(answers));
    sessionStorage.setItem("assessment_completed_at", new Date().toISOString());

    // Clear auto-save data
    localStorage.removeItem(`assessment_${slug}_answers`);

    // Track completion
    if ((window as any).gtag) {
      (window as any).gtag('event', 'assessment_completed', {
        assessment_slug: slug,
        total_questions: totalQuestions,
        completion_time: Date.now()
      });
    }
  }

  // Navigate to results
  await router.push('/results');

} catch (error) {
  console.error('Error submitting assessment:', error);
  setError("There was an error submitting your assessment. Please try again.");
  setIsSubmitting(false);
}
```

};

// Keyboard navigation
useEffect(() => {
const handleKeyDown = (e: KeyboardEvent) => {
if (e.key === ‘Enter’ && e.ctrlKey) {
if (allAnswered && submitButtonRef.current) {
submitButtonRef.current.click();
}
}
};

```
document.addEventListener('keydown', handleKeyDown);
return () => document.removeEventListener('keydown', handleKeyDown);
```

}, [allAnswered]);

// Loading state
if (!spec && !error) {
return (
<main className="max-w-3xl mx-auto p-6">
<div className="flex items-center justify-center min-h-64">
<div className="text-center">
<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600 mx-auto mb-4"></div>
<p className="text-gray-600">Loading assessment…</p>
</div>
</div>
</main>
);
}

// Error state
if (error && !spec) {
return (
<main className="max-w-3xl mx-auto p-6">
<Link href="/assessments" className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4">
<svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
</svg>
Back to Assessments
</Link>
<div className="card text-center">
<div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
<svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.098 16.5c-.77.833.192 2.5 1.732 2.5z" />
</svg>
</div>
<h2 className="text-xl font-semibold text-gray-900 mb-2">Assessment Not Found</h2>
<p className="text-gray-600 mb-4">{error}</p>
<Link href="/assessments" className="btn btn-primary">
View Available Assessments
</Link>
</div>
</main>
);
}

return (
<>
<main className="max-w-4xl mx-auto p-6">
{/* Header */}
<div className="mb-8">
<Link 
href="/assessments" 
className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4 transition-colors"
>
<svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
</svg>
Back to Assessments
</Link>

```
      <h1 className="text-3xl font-bold text-slate-900 mb-2">{spec!.title}</h1>
      {spec!.description && (
        <p className="text-gray-600 text-lg mb-4">{spec!.description}</p>
      )}

      <div className="flex flex-wrap gap-4 text-sm text-gray-500">
        <span className="flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {totalQuestions} questions
        </span>
        {spec!.timeEstimate && (
          <span className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {spec!.timeEstimate}
          </span>
        )}
      </div>
    </div>

    {/* Progress Bar */}
    <ProgressBar current={progress} total={totalQuestions} />

    {/* Instructions */}
    {spec!.instructions && (
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <p className="text-blue-800">{spec!.instructions}</p>
      </div>
    )}

    {/* Assessment Form */}
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-8">
      <div className="card space-y-8">
        {spec!.items.map((item, index) => (
          <QuestionRadioGroup
            key={item.id}
            item={item}
            scale={spec!.scale}
            value={answers[item.id]}
            onChange={(value) => handleChange(item.id, value)}
            questionNumber={index + 1}
          />
        ))}
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-red-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.098 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <p className="text-red-800">{error}</p>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between items-center pt-6 border-t">
        <div className="text-sm text-gray-500">
          {hasUnsavedChanges && (
            <span className="flex items-center gap-1">
              <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
              Saving changes...
            </span>
          )}
        </div>

        <div className="flex gap-3">
          <Link href="/assessments" className="btn btn-secondary">
            Save & Exit
          </Link>
          <button
            ref={submitButtonRef}
            type="submit"
            disabled={!allAnswered || isSubmitting}
            className="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Processing...
              </span>
            ) : (
              'View Results'
            )}
          </button>
        </div>
      </div>

      {/* Keyboard shortcut hint */}
      {allAnswered && (
        <p className="text-xs text-gray-500 text-center">
          Press Ctrl+Enter to submit
        </p>
      )}
    </form>
  </main>

  {/* Confirmation Dialog */}
  {showConfirmDialog && (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <h3 className="text-lg font-semibold mb-4">Unsaved Changes</h3>
        <p className="text-gray-600 mb-6">
          You have unsaved changes. Are you sure you want to leave? Your progress will be saved automatically.
        </p>
        <div className="flex gap-3 justify-end">
          <button
            onClick={() => setShowConfirmDialog(false)}
            className="btn btn-secondary"
          >
            Stay
          </button>
          <button
            onClick={() => {
              setShowConfirmDialog(false);
              setHasUnsavedChanges(false);
              router.push('/assessments');
            }}
            className="btn btn-primary"
          >
            Leave
          </button>
        </div>
      </div>
    </div>
  )}
</>
```

);
}

// Enhanced static generation with better error handling
export async function getStaticPaths() {
try {
const paths = supportedSlugs.map((slug) => ({
params: { slug }
}));

```
return {
  paths,
  fallback: false
};
```

} catch (error) {
console.error(‘Error generating static paths:’, error);
return {
paths: [],
fallback: false
};
}
}

export async function getStaticProps({ params }: { params: { slug: string } }) {
try {
const { slug } = params;

```
// Validate that the slug exists
if (!supportedSlugs.includes(slug)) {
  return {
    notFound: true
  };
}

return {
  props: {
    slug
  },
  // Revalidate every hour in production
  revalidate: 3600
};
```

} catch (error) {
console.error(‘Error in getStaticProps:’, error);
return {
notFound: true
};
}
}