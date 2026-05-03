import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 flex items-center justify-center min-h-[60vh]">
      <div className="card p-12 flex flex-col items-center text-center max-w-md w-full">
        <p className="font-display text-7xl text-ink-200 dark:text-ink-700 mb-4 leading-none">404</p>
        <h2 className="font-display text-2xl text-ink-900 dark:text-ink-50 mb-2">
          Page not found
        </h2>
        <p className="text-sm text-ink-400 dark:text-ink-500 leading-relaxed mb-6">
          This page doesn't exist. Head back to the generator to create your next cold email.
        </p>
        <Link href="/" className="btn-primary flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back to Generator
        </Link>
      </div>
    </div>
  );
}
