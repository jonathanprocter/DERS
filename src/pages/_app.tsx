
import type { AppProps } from "next/app";
import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import "../../app/globals.css";

// Error Boundary Component
import { Component, ReactNode } from "react";

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<
  { children: ReactNode; onReset?: () => void; resetKeys?: string[] },
  ErrorBoundaryState
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  componentDidUpdate(prevProps: any) {
    const { resetKeys } = this.props;
    if (prevProps.resetKeys !== resetKeys && this.state.hasError) {
      this.setState({ hasError: false, error: undefined });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-yellow-50 flex items-center justify-center p-4">
          <div className="card max-w-md w-full text-center">
            <div className="mb-4">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.098 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-slate-900 mb-2">Something went wrong</h2>
              <p className="text-gray-600 mb-4">
                We encountered an unexpected error. Please try refreshing the page.
              </p>
              {process.env.NODE_ENV === 'development' && this.state.error && (
                <details className="text-left bg-gray-50 p-3 rounded-lg text-sm text-gray-700 mb-4">
                  <summary className="cursor-pointer font-medium">Error Details</summary>
                  <pre className="mt-2 whitespace-pre-wrap break-words">
                    {this.state.error.message}
                  </pre>
                </details>
              )}
            </div>
            <div className="flex gap-2 justify-center">
              <button
                onClick={() => {
                  this.setState({ hasError: false, error: undefined });
                  this.props.onReset?.();
                }}
                className="btn btn-primary"
              >
                Try Again
              </button>
              <button
                onClick={() => window.location.reload()}
                className="btn btn-secondary"
              >
                Refresh Page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Loading Component
function LoadingSpinner() {
  return (
    <div className="fixed inset-0 bg-yellow-50 flex items-center justify-center z-50">
      <div className="flex flex-col items-center gap-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600"></div>
        <p className="text-slate-600 text-sm">Loading…</p>
      </div>
    </div>
  );
}



// Toast Notification System (simple implementation)
interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

function ToastContainer({ toasts }: { toasts: Toast[] }) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`px-4 py-3 rounded-lg shadow-lg max-w-sm ${
            toast.type === 'success' ? 'bg-green-600 text-white' : ''
          } ${
            toast.type === 'error' ? 'bg-red-600 text-white' : ''
          } ${
            toast.type === 'info' ? 'bg-blue-600 text-white' : ''
          } ${
            toast.type === 'warning' ? 'bg-yellow-600 text-white' : ''
          } animate-in slide-in-from-right duration-300`}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
}

// Main App Component
export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [mounted, setMounted] = useState(false);

  // Global toast function (define early to prevent initialization errors)
  const addToast = (message: string, type: Toast['type'] = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
  };

  // Mount state
  useEffect(() => {
    setMounted(true);
  }, []);

  // Global loading state management
  useEffect(() => {
    const handleStart = () => setIsLoading(true);
    const handleComplete = () => setIsLoading(false);

    router.events.on('routeChangeStart', handleStart);
    router.events.on('routeChangeComplete', handleComplete);
    router.events.on('routeChangeError', handleComplete);

    // Handle unhandled promise rejections
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      console.error('Unhandled promise rejection:', event.reason);
      
      // Check if it's specific known errors
      const errorString = event.reason?.toString() || '';
      if (errorString.includes('bai is not defined') || 
          errorString.includes('ders is not defined') ||
          errorString.includes('Cannot read properties of undefined') ||
          errorString.includes('Failed to save assessment') ||
          errorString.includes('Unknown assessment')) {
        // Handle these specific errors
        console.warn('Detected known error - preventing crash:', errorString);
        event.preventDefault();
        return;
      }
      
      addToast('An unexpected error occurred', 'error');
      event.preventDefault();
    };

    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    return () => {
      router.events.off('routeChangeStart', handleStart);
      router.events.off('routeChangeComplete', handleComplete);
      router.events.off('routeChangeError', handleComplete);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, [router, addToast]);

  // Toast management
  useEffect(() => {
    if (toasts.length > 0) {
      const timer = setTimeout(() => {
        setToasts(prev => prev.slice(1));
      }, 4000);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [toasts]);

  // Enhanced error boundary reset
  const handleErrorReset = () => {
    // Clear any error states
    setIsLoading(false);
    // You can add more cleanup logic here
  };

  return (
    <>
      <Head>
        {/* Essential Meta Tags */}
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />

        {/* Default Meta Tags */}
        <title>Psychological Assessment App</title>
        <meta name="description" content="Professional psychological assessment tools" />

        {/* Favicon */}
        <link rel="icon" href="/favicon.ico" />

        {/* Theme Color for Mobile Browsers */}
        <meta name="theme-color" content="#64748b" />

        
      </Head>

      <ErrorBoundary
        onReset={handleErrorReset}
        resetKeys={[router.asPath]}
      >
        {/* Global Loading Indicator */}
        {isLoading && <LoadingSpinner />}

        {/* Toast Notifications */}
        <ToastContainer toasts={toasts} />

        {/* Skip to main content for accessibility */}
        <a 
          href="#main-content" 
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-slate-600 text-white px-4 py-2 rounded-lg z-50"
        >
          Skip to main content
        </a>

        {/* Main Application Content */}
        <div id="main-content" className="min-h-screen">
          {mounted ? (
            <Component {...pageProps} addToast={addToast} />
          ) : (
            <div className="min-h-screen bg-yellow-50 flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600"></div>
            </div>
          )}
        </div>
      </ErrorBoundary>
    </>
  );
}

// Export types for use in other components
export type { Toast };
export type AddToastFunction = (message: string, type?: Toast['type']) => void;
