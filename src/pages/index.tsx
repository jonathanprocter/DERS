import Link from "next/link";
import Head from "next/head";
import { useState, useEffect } from "react";
import assessments from "@/lib/assessments";

export default function Home() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Check if we have a session or create one
    let stored = localStorage.getItem("sessionId");
    if (!stored) {
      stored = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem("sessionId", stored);
    }
    setSessionId(stored);
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <>
        <Head>
          <title>Psychological Assessment App</title>
          <meta name="description" content="Professional psychological assessment tools" />
        </Head>
        <main className="min-h-screen bg-yellow-50">
          <div className="max-w-4xl mx-auto p-6">
            {/* Header */}
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-slate-600 to-slate-700 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold text-xl">Ψ</span>
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-slate-900">Assessment App</h1>
                  <p className="text-slate-600">Professional psychological assessment tools</p>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              <div className="card text-center">
                <div className="text-2xl font-bold text-slate-700 mb-1">5</div>
                <div className="text-sm text-gray-600">Assessment Tools</div>
              </div>
              <div className="card text-center">
                <div className="text-2xl font-bold text-slate-700 mb-1">AI</div>
                <div className="text-sm text-gray-600">Powered Reports</div>
              </div>
              <div className="card text-center">
                <div className="text-2xl font-bold text-slate-700 mb-1">PDF</div>
                <div className="text-sm text-gray-600">Export Ready</div>
              </div>
            </div>

            {/* Available Assessments */}
            <div className="card mb-8">
              <h2 className="text-xl font-semibold mb-6 text-center">Available Assessments</h2>
              <div className="animate-pulse">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="h-24 bg-gray-200 rounded-lg border border-gray-200"></div>
                  <div className="h-24 bg-gray-200 rounded-lg border border-gray-200"></div>
                  <div className="h-24 bg-gray-200 rounded-lg border border-gray-200"></div>
                  <div className="h-24 bg-gray-200 rounded-lg border border-gray-200"></div>
                  <div className="h-24 bg-gray-200 rounded-lg border border-gray-200"></div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <div className="btn btn-primary bg-slate-300 h-12 w-32 rounded-md"></div>
              <div className="btn btn-secondary bg-slate-300 h-12 w-32 rounded-md"></div>
            </div>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>Psychological Assessment App</title>
        <meta name="description" content="Professional psychological assessment tools" />
      </Head>

      <main className="min-h-screen bg-yellow-50">
        <div className="max-w-4xl mx-auto p-6">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-slate-600 to-slate-700 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-xl">Ψ</span>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-slate-900">Assessment App</h1>
                <p className="text-slate-600">Professional psychological assessment tools</p>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="card text-center">
              <div className="text-2xl font-bold text-slate-700 mb-1">5</div>
              <div className="text-sm text-gray-600">Assessment Tools</div>
            </div>
            <div className="card text-center">
              <div className="text-2xl font-bold text-slate-700 mb-1">AI</div>
              <div className="text-sm text-gray-600">Powered Reports</div>
            </div>
            <div className="card text-center">
              <div className="text-2xl font-bold text-slate-700 mb-1">PDF</div>
              <div className="text-sm text-gray-600">Export Ready</div>
            </div>
          </div>

          {/* Available Assessments */}
          <div className="card mb-8">
            <h2 className="text-xl font-semibold mb-6 text-center">Available Assessments</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {assessments.map((assessment) => (
                <Link href={assessment.href} key={assessment.id} className="block p-4 rounded-lg border border-gray-200 hover:border-slate-300 hover:shadow-sm transition-all">
                  <h3 className="font-medium text-slate-900 mb-2">{assessment.name}</h3>
                  <p className="text-sm text-gray-600">{assessment.description}</p>
                </Link>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/results" className="btn btn-primary">
              View Results
            </Link>
            <Link href="/review" className="btn btn-secondary">
              Review Sessions
            </Link>
          </div>

          {/* Session Info */}
          {sessionId && (
            <div className="mt-8 text-center">
              <p className="text-sm text-gray-500">
                Session ID: <code className="bg-gray-100 px-2 py-1 rounded text-xs">{sessionId}</code>
              </p>
            </div>
          )}
        </div>
      </main>
    </>
  );
}