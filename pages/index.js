import { useState, useEffect } from 'react';
import Head from 'next/head';

export default function Home() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <>
      <Head>
        <title>DERS - Decision Enhancement & Recommendation System</title>
        <meta name="description" content="Advanced decision-making platform" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="container mx-auto px-4 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              Welcome to <span className="text-indigo-600">DERS</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Decision Enhancement & Recommendation System - Your intelligent partner for better decision-making
            </p>
            
            <div className="grid md:grid-cols-3 gap-8 mt-12 max-w-4xl mx-auto">
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Decision Matrix</h3>
                <p className="text-gray-600">Advanced multi-criteria decision analysis tools</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Risk Assessment</h3>
                <p className="text-gray-600">Comprehensive risk evaluation and mitigation strategies</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Data Insights</h3>
                <p className="text-gray-600">Interactive visualizations and analytics dashboard</p>
              </div>
            </div>

            <div className="mt-12">
              <button className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-lg transition-colors">
                Get Started
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
