import Link from "next/link";
export default function Review() {
  if (typeof window === "undefined") return null;
  const answers = JSON.parse(sessionStorage.getItem("assessment_answers") || "{}") as Record<string, number>;
  const slug = sessionStorage.getItem("assessment_slug") || "";
  return (
    <main className="max-w-3xl mx-auto p-6">
      <div className="card">
        <h1 className="text-2xl font-semibold mb-2">Answer Review</h1>
        <p className="muted">Raw selections captured from the last assessment ({slug}).</p>
        <pre className="bg-gray-100 p-4 rounded-xl mt-4 overflow-auto">{JSON.stringify(answers, null, 2)}</pre>
        <div className="flex gap-3 justify-end mt-6">
          <Link href="/assessments" className="btn">Back</Link>
          <Link href="/results" className="btn btn-primary">Results</Link>
        </div>
      </div>
    </main>
  );
}
