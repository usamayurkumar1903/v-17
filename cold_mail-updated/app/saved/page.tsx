'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookMarked, Search, SlidersHorizontal } from 'lucide-react';
import { getAllEmails, deleteEmail } from '@/lib/storage';
import { SavedCard } from '@/components/SavedCard';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';
import type { SavedEmail, EmailTag } from '@/types';

const TAG_FILTERS: { value: EmailTag | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'job', label: 'Job' },
  { value: 'internship', label: 'Internship' },
  { value: 'freelance', label: 'Freelance' },
];

export default function SavedPage() {
  const [emails, setEmails] = useState<SavedEmail[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [tagFilter, setTagFilter] = useState<EmailTag | 'all'>('all');

  const load = useCallback(async () => {
    try {
      const all = await getAllEmails();
      setEmails(all);
    } catch {
      toast.error('Could not load saved emails');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id: string) => {
    await deleteEmail(id);
    setEmails(e => e.filter(x => x.id !== id));
    toast.success('Email deleted');
  };

  const filtered = emails.filter(e => {
    const matchTag = tagFilter === 'all' || e.tag === tagFilter;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      e.subject.toLowerCase().includes(q) ||
      (e.formData.company ?? '').toLowerCase().includes(q) ||
      (e.formData.role ?? '').toLowerCase().includes(q) ||
      (e.formData.skills ?? '').toLowerCase().includes(q);
    return matchTag && matchSearch;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        {/* Page header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl text-ink-900 dark:text-ink-50 mb-1">
              Saved Emails
            </h1>
            <p className="text-sm text-ink-600 dark:text-ink-300">
              {emails.length} email{emails.length !== 1 ? 's' : ''} in your library
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-ink-100 dark:bg-ink-800 flex items-center justify-center mt-1">
            <BookMarked className="w-5 h-5 text-ink-500 dark:text-ink-400" />
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400 dark:text-ink-500 pointer-events-none" />
            <input
              className="input-field pl-10"
              placeholder="Search by subject, company, or role..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          {/* Tag filters */}
          <div className="flex items-center gap-1.5 bg-ink-100 dark:bg-ink-800/60 p-1 rounded-2xl">
            <SlidersHorizontal className="w-3.5 h-3.5 text-ink-400 dark:text-ink-500 ml-1.5 flex-shrink-0" />
            {TAG_FILTERS.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setTagFilter(value)}
                className={clsx(
                  'px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all duration-150',
                  tagFilter === value
                    ? 'bg-white dark:bg-ink-700 text-ink-900 dark:text-ink-50 shadow-sm'
                    : 'text-ink-500 dark:text-ink-400 hover:text-ink-800 dark:hover:text-ink-200'
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card p-5 space-y-3">
                <div className="flex justify-between">
                  <div className="skeleton h-6 w-20 rounded-full" />
                  <div className="skeleton h-6 w-12 rounded-full" />
                </div>
                <div className="skeleton h-4 w-3/4" />
                <div className="skeleton h-3 w-full" />
                <div className="skeleton h-3 w-5/6" />
                <div className="skeleton h-3 w-4/6" />
                <div className="skeleton h-px w-full mt-2" />
                <div className="flex justify-between">
                  <div className="skeleton h-3 w-24" />
                  <div className="skeleton h-5 w-16 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card p-16 flex flex-col items-center justify-center text-center"
          >
            <span className="text-6xl mb-5">
              {emails.length === 0 ? '📭' : '🔍'}
            </span>
            <h3 className="font-display text-2xl text-ink-700 dark:text-ink-300 mb-2">
              {emails.length === 0 ? 'No saved emails yet' : 'No results found'}
            </h3>
            <p className="text-sm text-ink-600 dark:text-ink-300 max-w-sm leading-relaxed">
              {emails.length === 0
                ? 'Generate an email from the home screen and click "Save" to build your library.'
                : 'Try adjusting your search query or removing filters.'}
            </p>
          </motion.div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((email, i) => (
                <SavedCard
                  key={email.id}
                  email={email}
                  onDelete={handleDelete}
                  index={i}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
