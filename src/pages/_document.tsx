
import { Html, Head, Main, NextScript } from "next/document";
import Document, { DocumentContext, DocumentInitialProps } from "next/document";

export default function CustomDocument() {
  return (
    <Html lang="en" dir="ltr">
      <Head>
        {/* DNS Prefetch for external domains */}
        <link rel="dns-prefetch" href="//fonts.googleapis.com" />
        <link rel="dns-prefetch" href="//fonts.gstatic.com" />

        {/* Preconnect to critical external domains */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />

        {/* Critical font loading - Inter font family */}
        <link
          rel="preload"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          as="style"
          onLoad="this.onload=null;this.rel='stylesheet'"
        />
        <noscript>
          <link
            rel="stylesheet"
            href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          />
        </noscript>

        {/* Favicon and App Icons */}
        <link rel="icon" type="image/x-icon" href="/favicon.ico" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />

        {/* Security Headers */}
        <meta httpEquiv="X-Content-Type-Options" content="nosniff" />
        <meta httpEquiv="X-Frame-Options" content="DENY" />
        <meta httpEquiv="X-XSS-Protection" content="1; mode=block" />
        <meta httpEquiv="Referrer-Policy" content="strict-origin-when-cross-origin" />

        {/* Improved Viewport and Mobile Optimization */}
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover" />
        <meta name="format-detection" content="telephone=no" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="My App" />

        {/* Theme Colors for Different Platforms */}
        <meta name="theme-color" content="#64748b" />
        <meta name="msapplication-TileColor" content="#64748b" />
        <meta name="msapplication-config" content="/browserconfig.xml" />

        {/* PWA and Installation */}
        <meta name="application-name" content="My Application" />
        <meta name="apple-mobile-web-app-title" content="My Application" />
        <meta name="msapplication-tooltip" content="My Application" />
        <meta name="msapplication-starturl" content="/" />

        {/* Performance and Caching */}
        <meta httpEquiv="Cache-Control" content="no-cache, no-store, must-revalidate" />
        <meta httpEquiv="Pragma" content="no-cache" />
        <meta httpEquiv="Expires" content="0" />

        {/* Resource Hints for Critical Resources */}
        <link rel="preload" href="/fonts/inter-var.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />

        {/* Critical CSS to prevent FOUC */}
        <style dangerouslySetInnerHTML={{
          __html: `
            /* Critical above-the-fold styles */
            * {
              box-sizing: border-box;
            }

            html {
              -webkit-text-size-adjust: 100%;
              -webkit-font-smoothing: antialiased;
              -moz-osx-font-smoothing: grayscale;
              text-rendering: optimizeLegibility;
              scroll-behavior: smooth;
            }

            body {
              margin: 0;
              padding: 0;
              font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', sans-serif;
              background-color: #fffbeb;
              color: #0f172a;
              line-height: 1.6;
              overflow-x: hidden;
            }

            /* Loading state to prevent layout shift */
            .loading-fallback {
              position: fixed;
              top: 0;
              left: 0;
              width: 100%;
              height: 100%;
              background: #fffbeb;
              display: flex;
              align-items: center;
              justify-content: center;
              z-index: 9999;
            }

            .loading-spinner {
              width: 32px;
              height: 32px;
              border: 3px solid #e2e8f0;
              border-top: 3px solid #64748b;
              border-radius: 50%;
              animation: spin 1s linear infinite;
            }

            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }

            /* Hide content until JS loads */
            .no-js-hide {
              display: none;
            }

            /* Show content when JS is available */
            .js .no-js-hide {
              display: block;
            }

            /* Focus styles for accessibility */
            :focus {
              outline: 2px solid #64748b;
              outline-offset: 2px;
            }

            /* Reduced motion for accessibility */
            @media (prefers-reduced-motion: reduce) {
              * {
                animation-duration: 0.01ms !important;
                animation-iteration-count: 1 !important;
                transition-duration: 0.01ms !important;
                scroll-behavior: auto !important;
              }
            }

            /* High contrast mode support */
            @media (prefers-contrast: high) {
              body {
                background: white;
                color: black;
              }
            }

            /* Dark mode preparation */
            @media (prefers-color-scheme: dark) {
              body {
                background-color: #0f172a;
                color: #f1f5f9;
              }
            }
          `
        }} />

        {/* Structured Data for SEO */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              "name": "My Application",
              "description": "A modern web application built with Next.js",
              "url": process.env.NEXT_PUBLIC_SITE_URL || "https://your-domain.com",
              "applicationCategory": "WebApplication",
              "operatingSystem": "Any",
              "offers": {
                "@type": "Offer",
                "price": "0",
                "priceCurrency": "USD"
              }
            })
          }}
        />

        {/* Prepare for analytics (Google Analytics 4 example) */}
        {process.env.NEXT_PUBLIC_GA_ID && (
          <>
            <script
              async
              src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_ID}`}
            />
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', '${process.env.NEXT_PUBLIC_GA_ID}', {
                    page_title: document.title,
                    page_location: window.location.href,
                  });
                `
              }}
            />
          </>
        )}

        {/* Error tracking preparation (Sentry example) */}
        {process.env.NEXT_PUBLIC_SENTRY_DSN && (
          <script
            dangerouslySetInnerHTML={{
              __html: `
                window.addEventListener('error', function(e) {
                  console.error('Global error caught:', e.error);
                  // Add error reporting logic here
                });

                window.addEventListener('unhandledrejection', function(e) {
                  console.error('Unhandled promise rejection:', e.reason);
                  // Add error reporting logic here
                });
              `
            }}
          />
        )}
      </Head>

      <body className="antialiased">
        {/* Skip navigation link for accessibility */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-slate-600 text-white px-4 py-2 rounded-lg z-50 transition-all"
        >
          Skip to main content
        </a>

        {/* Loading fallback for users with JavaScript disabled */}
        <noscript>
          <div className="min-h-screen bg-yellow-50 flex items-center justify-center p-4">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-slate-900 mb-4">JavaScript Required</h1>
              <p className="text-slate-600 mb-4">
                This application requires JavaScript to function properly. 
                Please enable JavaScript in your browser settings.
              </p>
              <a 
                href="https://enable-javascript.com/" 
                className="text-slate-600 underline"
                target="_blank" 
                rel="noopener noreferrer"
              >
                Learn how to enable JavaScript
              </a>
            </div>
          </div>
        </noscript>

        {/* Loading indicator */}
        <div id="loading-fallback" className="loading-fallback">
          <div className="loading-spinner"></div>
        </div>

        {/* Main application content */}
        <div id="__next-wrapper" className="no-js-hide">
          <Main />
        </div>

        {/* Next.js scripts */}
        <NextScript />

        {/* Initialize JavaScript detection and remove loading */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              // Mark that JavaScript is available
              document.documentElement.classList.add('js');

              // Remove loading indicator once content is loaded
              window.addEventListener('load', function() {
                const loadingElement = document.getElementById('loading-fallback');
                if (loadingElement) {
                  loadingElement.style.display = 'none';
                }
              });

              // Performance monitoring
              if ('performance' in window && 'getEntriesByType' in performance) {
                window.addEventListener('load', function() {
                  // Log performance metrics for debugging
                  const perfData = performance.getEntriesByType('navigation')[0];
                  if (perfData && process.env.NODE_ENV === 'development') {
                    console.log('Page load time:', perfData.loadEventEnd - perfData.fetchStart, 'ms');
                  }
                });
              }

              // Detect if user prefers reduced motion
              const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
              if (prefersReducedMotion.matches) {
                document.documentElement.classList.add('reduce-motion');
              }

              // Service Worker registration for PWA
              if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js')
                    .then(function(registration) {
                      console.log('SW registered: ', registration);
                    })
                    .catch(function(registrationError) {
                      console.log('SW registration failed: ', registrationError);
                    });
                });
              }
            `
          }}
        />
      </body>
    </Html>
  );
}

// Enhanced getInitialProps for better server-side rendering
CustomDocument.getInitialProps = async (ctx: DocumentContext): Promise<DocumentInitialProps> => {
  const initialProps = await Document.getInitialProps(ctx);

  // Add any custom logic here for server-side rendering
  // For example, extracting critical CSS, setting up themes, etc.

  return {
    ...initialProps,
    styles: (
      <>
        {initialProps.styles}
        {/* Add any additional server-side styles here */}
      </>
    ),
  };
};
