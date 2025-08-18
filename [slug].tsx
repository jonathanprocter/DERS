import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supportedSlugs, getSpec } from "@/questions";

export default function Assessment({ slug }: { slug: string }) {
  const spec = useMemo(() => getSpec(slug), [slug]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [error, setError] = useState<string>("");

  useEffect(() => { if (!spec) setError("Unknown assessment."); }, [spec]);
  const handleChange = (id: string, value: number) => setAnswers(a => ({ ...a, [id]: value }));
  const allAnswered = !!spec && spec.items.every(i => Number.isInteger(answers[i.id]));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!spec) return;
    if (!allAnswered) { setError("Please answer all items."); return; }
    if (typeof window !== "undefined") {
      sessionStorage.setItem("assessment_slug", slug);
      sessionStorage.setItem("assessment_answers", JSON.stringify(answers));
      window.location.href = "/results";
    }
  };

  if (!spec) return (<main className="max-w-2xl mx-auto p-6"><p className="muted">Loading...</p></main>);

  return (
    <main className="max-w-3xl mx-auto p-6">
      <Link href="/assessments" className="muted">&larr; Back</Link>
      <h1 className="text-2xl font-semibold mt-2">{spec.title}</h1>
      <p className="muted mb-6">Select the response that best reflects your experience.</p>

      <form onSubmit={handleSubmit} className="card space-y-6">
        {spec.items.map((item, idx) => (
          <div key={item.id}>
            <label className="block font-medium">{idx+1}. {item.text}</label>
            <div className="mt-2 grid grid-cols-2 sm:grid-cols-5 gap-2">
              {spec.scale.map(({label, value}) => (
                <label key={value} className="flex items-center gap-2 rounded-xl border p-3 cursor-pointer">
                  <input type="radio" name={item.id} value={value} checked={answers[item.id] === value} onChange={() => handleChange(item.id, value)} />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
        {error && <p className="text-red-600">{error}</p>}
        <div className="flex gap-3 justify-end pt-4">
          <Link href="/assessments" className="btn">Cancel</Link>
          <button type="submit" className="btn btn-primary" disabled={!allAnswered}>View Results</button>
        </div>
      </form>
    </main>
  );
}

export async function getStaticPaths() {
  return { paths: supportedSlugs.map((s) => ({ params: { slug: s } })), fallback: false };
}
export async function getStaticProps({ params }: { params: { slug: string } }) {
  return { props: { slug: params.slug } };
}
