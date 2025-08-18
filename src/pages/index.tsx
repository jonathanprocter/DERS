import Link from "next/link";
export default function Home() {
  return (
    <main className="max-w-3xl mx-auto p-6">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold">Psychological Assessments</h1>
        <p className="muted mt-2">Register to begin. Your session is stored locally.</p>
      </header>
      <div className="card">
        <h2 className="text-xl font-medium mb-4">Get started</h2>
        <p className="mb-6">Begin by registering a session.</p>
        <Link className="btn btn-primary" href="/register">Start</Link>
      </div>
    </main>
  );
}
