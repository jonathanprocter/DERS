
import { useCallback } from 'react';
import type { AddToastFunction } from '@/pages/_app';

interface ErrorHandlerOptions {
  addToast?: AddToastFunction;
  logError?: boolean;
}

export function useErrorHandler(options: ErrorHandlerOptions = {}) {
  const { addToast, logError = true } = options;

  const handleError = useCallback((error: Error | unknown, context?: string) => {
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
    
    if (logError) {
      console.error(`Error${context ? ` in ${context}` : ''}:`, error);
    }

    if (addToast) {
      addToast(errorMessage, 'error');
    }

    // You can extend this to send errors to a logging service
    // if (process.env.NODE_ENV === 'production') {
    //   sendToErrorTracking(error, context);
    // }
  }, [addToast, logError]);

  const handleAsyncError = useCallback(async (
    asyncFn: () => Promise<void>,
    context?: string
  ) => {
    try {
      await asyncFn();
    } catch (error) {
      handleError(error, context);
    }
  }, [handleError]);

  return { handleError, handleAsyncError };
}
