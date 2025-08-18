
import Link from "next/link";
import Head from "next/head";
import { useState, useEffect } from "react";

interface Assessment {
  slug: string;
  title: string;
  description: string;
  items: number;
  estimatedTime: string;
}

const assessments: Assessment[] = [
  {
    slug: "bdi",
    title: "Beck Depression Inventory (BDI-II)",
    description: "A widely used tool for measuring the severity of depression symptoms.",
    items: 21,
    estimatedTime: "5-10 minutes"
  },
  {
    slug: "bai", 
    title: "Beck Anxiety Inventory (BAI)",
    description: "Measures the severity of anxiety symptoms in adults and adolescents.",
    items: 21,
    estimatedTime: "5-10 minutes"
  },
  {
    slug: "ders",
    title: "Difficulties in Emotion Regulation Scale (DERS-36)",
    description: "Assesses difficulties in emotion regulation across multiple domains.",
    items: 36,
    estimatedTime: "10-15 minutes"
  },
  {
    slug: "pss",
    title: "Perceived Stress Scale (PSS-10)",
    description: "Measures the degree to which situations are perceived as stressful.",
    items: 10,
    estimatedTime: "3-5 minutes"
  },
  {
    slug: "qles",
    title: "Quality of Life Enjoyment and Satisfaction (QLES-Q-SF)",
    description: "Measures satisfaction and enjoyment in various life domains.",
    items: 16,
    estimatedTime: "5-10 minutes"
  }
];

export default function HomePage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-yellow-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600"></div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Psychological Assessment Tools</title>
        <meta name="description" content="Professional psychological assessment instruments for clinical and research use" />
      </Head>

      <div className="min-h-screen bg-yellow-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-slate-600 to-slate-700 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">A</span>
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">Assessment Tools</h1>
                  <p className="text-sm text-slate-600">Professional Psychological Instruments</p>
                </div>
              </div>

              <nav className="hidden md:flex items-center gap-6">
                <Link href="/register" className="text-slate-600 hover:text-slate-900 font-medium transition-colors">
                  Register Client
                </Link>
                <Link href="/results" className="text-slate-600 hover:text-slate-900 font-medium transition-colors">
                  View Results
                </Link>
              </nav>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Welcome Section */}
          <section className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              Evidence-Based Assessment Tools
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
              Access professionally validated psychological assessment instruments designed for 
              clinical practice and research. Generate comprehensive reports with AI-powered 
              narrative summaries.
            </p>
          </section>

          {/* Features Grid */}
          <section className="mb-16">
            <div className="grid md:grid-cols-3 gap-8">
              <div className="card text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Validated Instruments</h3>
                <p className="text-slate-600">Clinically validated assessment tools with established psychometric properties</p>
              </div>

              <div className="card text-center">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">AI-Powered Reports</h3>
                <p className="text-slate-600">Generate comprehensive narrative reports with artificial intelligence assistance</p>
              </div>

              <div className="card text-center">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Export Ready</h3>
                <p className="text-slate-600">Professional PDF reports ready for clinical documentation</p>
              </div>
            </div>
          </section>

          {/* Assessments Grid */}
          <section>
            <h3 className="text-2xl font-bold text-slate-900 mb-8 text-center">
              Available Assessment Instruments
            </h3>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {assessments.map((assessment) => (
                <Link
                  key={assessment.slug}
                  href={`/${assessment.slug}`}
                  className="card hover:shadow-lg transition-all duration-200 group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <h4 className="text-lg font-semibold text-slate-900 group-hover:text-slate-700 transition-colors">
                      {assessment.title}
                    </h4>
                    <svg className="w-5 h-5 text-slate-400 group-hover:text-slate-600 transition-colors flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>

                  <p className="text-slate-600 mb-4 leading-relaxed">
                    {assessment.description}
                  </p>

                  <div className="flex items-center justify-between text-sm text-slate-500">
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                      {assessment.items} items
                    </span>
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {assessment.estimatedTime}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Quick Actions */}
          <section className="mt-16 bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
            <h3 className="text-xl font-semibold text-slate-900 mb-6 text-center">
              Quick Actions
            </h3>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register" className="btn btn-primary">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
                Register New Client
              </Link>

              <Link href="/results" className="btn btn-secondary">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                View Results
              </Link>
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="bg-white border-t border-gray-200 mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="text-center text-slate-600">
              <p className="mb-2">Professional Assessment Tools</p>
              <p className="text-sm">For clinical and research use only</p>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
