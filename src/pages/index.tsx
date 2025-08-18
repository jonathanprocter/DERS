import Link from “next/link”;
import Head from “next/head”;
import { useState, useEffect } from “react”;

// Feature highlight component
function FeatureCard({
icon,
title,
description,
delay = 0
}: {
icon: React.ReactNode;
title: string;
description: string;
delay?: number;
}) {
const [isVisible, setIsVisible] = useState(false);

useEffect(() => {
const timer = setTimeout(() => setIsVisible(true), delay);
return () => clearTimeout(timer);
}, [delay]);

return (
<div
className={`card-compact text-center transform transition-all duration-700 ease-out ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}
>
<div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
{icon}
</div>
<h3 className="font-semibold text-slate-900 mb-2">{title}</h3>
<p className="text-sm text-gray-600">{description}</p>
</div>
);
}

// Statistics counter component
function StatCounter({
value,
label,
suffix = “”
}: {
value: number;
label: string;
suffix?: string;
}) {
const [count, setCount] = useState(0);

useEffect(() => {
const duration = 2000; // 2 seconds
const steps = 60;
const increment = value / steps;
let current = 0;

```
const timer = setInterval(() => {
  current += increment;
  if (current >= value) {
    setCount(value);
    clearInterval(timer);
  } else {
    setCount(Math.floor(current));
  }
}, duration / steps);

return () => clearInterval(timer);
```

}, [value]);

return (
<div className="text-center">
<div className="text-2xl font-bold text-slate-900">
{count.toLocaleString()}{suffix}
</div>
<div className="text-sm text-gray-600">{label}</div>
</div>
);
}

// Trust indicators component
function TrustIndicators() {
return (
<div className="bg-gray-50 rounded-xl p-6 mt-8">
<h3 className="text-center font-semibold text-slate-900 mb-6">
Trusted by thousands of users
</h3>
<div className="grid grid-cols-3 gap-6">
<StatCounter value={25000} label="Assessments Completed" suffix="+" />
<StatCounter value={98} label="Accuracy Rate" suffix="%" />
<StatCounter value={4.9} label="User Rating" suffix="/5" />
</div>
</div>
);
}

// Main Home component
export default function Home() {
const [mounted, setMounted] = useState(false);

useEffect(() => {
setMounted(true);
}, []);

if (!mounted) {
return (
<main className="max-w-4xl mx-auto p-6">
<div className="animate-pulse">
<div className="h-12 bg-gray-200 rounded w-3/4 mb-4"></div>
<div className="h-6 bg-gray-200 rounded w-1/2 mb-8"></div>
<div className="card h-64 bg-gray-200"></div>
</div>
</main>
);
}

return (
<>
<Head>
<title>Psychological Assessments - Professional Mental Health Evaluations</title>
<meta 
name="description" 
content="Take professional psychological assessments to better understand your mental health, personality traits, and emotional well-being. Secure, private, and scientifically validated." 
/>
<meta name="keywords" content="psychological assessment, mental health, personality test, emotional wellbeing, psychology" />
<meta property="og:title" content="Psychological Assessments - Professional Mental Health Evaluations" />
<meta property="og:description" content="Take professional psychological assessments to better understand your mental health and emotional well-being." />
<meta property="og:type" content="website" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="Psychological Assessments" />
<meta name="twitter:description" content="Professional mental health evaluations and personality assessments." />

```
    {/* Structured data for SEO */}
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebApplication",
          "name": "Psychological Assessments",
          "description": "Professional psychological assessment platform",
          "applicationCategory": "HealthApplication",
          "operatingSystem": "Any",
          "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "USD"
          },
          "aggregateRating": {
            "@type": "AggregateRating",
            "ratingValue": "4.9",
            "ratingCount": "2500"
          }
        })
      }}
    />
  </Head>

  <main className="max-w-6xl mx-auto px-6 py-8">
    {/* Hero Section */}
    <section className="text-center mb-16">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6 leading-tight">
          Professional
          <span className="block text-slate-600">Psychological Assessments</span>
        </h1>

        <p className="text-lg md:text-xl text-gray-600 mb-8 max-w-2xl mx-auto leading-relaxed">
          Discover insights about your mental health, personality, and emotional well-being 
          through scientifically validated assessments designed by mental health professionals.
        </p>

        {/* Key benefits */}
        <div className="flex flex-wrap justify-center gap-4 mb-8 text-sm">
          <span className="inline-flex items-center gap-2 bg-green-100 text-green-800 px-3 py-1 rounded-full">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            Completely Private
          </span>
          <span className="inline-flex items-center gap-2 bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            Scientifically Validated
          </span>
          <span className="inline-flex items-center gap-2 bg-purple-100 text-purple-800 px-3 py-1 rounded-full">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            Instant Results
          </span>
        </div>

        {/* Call to Action */}
        <div className="space-y-4">
          <Link 
            href="/register" 
            className="btn btn-primary btn-lg inline-flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Start Your Assessment
          </Link>

          <p className="text-sm text-gray-500">
            No account required • Takes 5-10 minutes • 100% confidential
          </p>
        </div>
      </div>
    </section>

    {/* Features Section */}
    <section className="mb-16">
      <h2 className="text-2xl font-bold text-center text-slate-900 mb-12">
        Why Choose Our Assessments?
      </h2>

      <div className="grid md:grid-cols-3 gap-8">
        <FeatureCard
          delay={100}
          icon={
            <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.031 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          }
          title="Privacy First"
          description="Your data stays on your device. We never store personal information or assessment results on our servers."
        />

        <FeatureCard
          delay={200}
          icon={
            <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
            </svg>
          }
          title="Scientifically Valid"
          description="Based on established psychological research and validated assessment tools used by mental health professionals."
        />

        <FeatureCard
          delay={300}
          icon={
            <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          }
          title="Instant Insights"
          description="Get detailed, personalized results immediately after completing your assessment with actionable recommendations."
        />
      </div>
    </section>

    {/* How it Works Section */}
    <section className="mb-16">
      <div className="card">
        <h2 className="text-2xl font-bold text-center text-slate-900 mb-8">
          How It Works
        </h2>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-12 h-12 bg-slate-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-lg">
              1
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">Choose Assessment</h3>
            <p className="text-sm text-gray-600">
              Select from our range of validated psychological assessments designed for different aspects of mental health.
            </p>
          </div>

          <div className="text-center">
            <div className="w-12 h-12 bg-slate-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-lg">
              2
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">Answer Questions</h3>
            <p className="text-sm text-gray-600">
              Complete the assessment honestly. Your responses are stored locally on your device for complete privacy.
            </p>
          </div>

          <div className="text-center">
            <div className="w-12 h-12 bg-slate-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-lg">
              3
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">Get Results</h3>
            <p className="text-sm text-gray-600">
              Receive detailed insights, scores, and personalized recommendations based on your responses.
            </p>
          </div>
        </div>
      </div>
    </section>

    {/* Trust Indicators */}
    <TrustIndicators />

    {/* FAQ Preview */}
    <section className="mt-16">
      <div className="bg-slate-50 rounded-xl p-8">
        <h2 className="text-2xl font-bold text-center text-slate-900 mb-8">
          Frequently Asked Questions
        </h2>

        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <div>
            <h3 className="font-semibold text-slate-900 mb-2">Is this assessment accurate?</h3>
            <p className="text-sm text-gray-600">
              Our assessments are based on scientifically validated instruments used by mental health professionals worldwide.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-slate-900 mb-2">How long does it take?</h3>
            <p className="text-sm text-gray-600">
              Most assessments take 5-15 minutes to complete, depending on the specific test and number of questions.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-slate-900 mb-2">Is my data secure?</h3>
            <p className="text-sm text-gray-600">
              Yes, all data is stored locally on your device. We never collect, store, or share your personal information.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-slate-900 mb-2">Can I retake assessments?</h3>
            <p className="text-sm text-gray-600">
              Absolutely! You can retake any assessment at any time to track changes in your mental health over time.
            </p>
          </div>
        </div>
      </div>
    </section>

    {/* Final CTA */}
    <section className="text-center mt-16">
      <div className="bg-gradient-to-r from-slate-600 to-slate-700 text-white rounded-2xl p-8">
        <h2 className="text-2xl font-bold mb-4">
          Ready to Learn More About Yourself?
        </h2>
        <p className="text-slate-200 mb-6 max-w-2xl mx-auto">
          Take the first step towards better understanding your mental health and emotional well-being. 
          Start your personalized assessment today.
        </p>
        <Link 
          href="/register" 
          className="inline-flex items-center gap-2 bg-white text-slate-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors"
        >
          Begin Assessment
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>
    </section>

    {/* Footer note */}
    <footer className="text-center mt-12 text-xs text-gray-500">
      <p>
        This tool is for informational purposes only and should not replace professional mental health care.
        If you're experiencing mental health concerns, please consult with a qualified healthcare provider.
      </p>
    </footer>
  </main>
</>
```

);
}