'use client';

import { useEffect } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 flex items-center justify-center min-h-[60vh]">
      <div className="card p-12 flex flex-col items-center text-center max-w-md w-full">
        <div className="w-16 h-16 rounded-3xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center mb-5">
          <AlertTriangle className="w-7 h-7 text-red-500 dark:text-red-400" />
        </div>
        <h2 className="font-display text-2xl text-ink-900 dark:text-ink-50 mb-2">
          Something went wrong
        </h2>
        <p className="text-sm text-ink-400 dark:text-ink-500 leading-relaxed mb-6">
          An unexpected error occurred. Your saved emails are safe — they're stored locally in your browser.
        </p>
        <button
          onClick={reset}
          className="btn-primary flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Try again
        </button>
      </div>
    </div>
  );
}
