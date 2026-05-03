'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Trash2, Check, Briefcase, GraduationCap, Laptop, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { clsx } from 'clsx';
import toast from 'react-hot-toast';
import type { SavedEmail } from '@/types';

const TAG_CONFIG = {
  job: {
    icon: Briefcase,
    badge: 'bg-ink-100 dark:bg-ink-800 text-ink-600 dark:text-ink-400',
  },
  internship: {
    icon: GraduationCap,
    badge: 'bg-sage-100 dark:bg-sage-900/30 text-sage-700 dark:text-sage-400',
  },
  freelance: {
    icon: Laptop,
    badge: 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400',
  },
};

const TONE_BADGE = {
  professional: 'bg-ink-100 dark:bg-ink-800 text-ink-500 dark:text-ink-400',
  friendly: 'bg-sage-50 dark:bg-sage-900/20 text-sage-600 dark:text-sage-400',
  bold: 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400',
};

interface SavedCardProps {
  email: SavedEmail;
  onDelete: (id: string) => void;
  index: number;
}

export function SavedCard({ email, onDelete, index }: SavedCardProps) {
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const tag = TAG_CONFIG[email.tag];
  const TagIcon = tag.icon;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(
      `Subject: ${email.subject}\n\n${email.body}`
    );
    setCopied(true);
    toast.success('Email copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 3000);
      return;
    }
    onDelete(email.id);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.92, y: -8 }}
      transition={{ duration: 0.28, delay: Math.min(index * 0.04, 0.2) }}
      className="card group flex flex-col p-5 transition-all duration-200 hover:shadow-card-hover hover:-translate-y-0.5"
    >
      {/* Top row */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className={clsx('tag text-xs', tag.badge)}>
          <TagIcon className="w-3 h-3" />
          {email.tag}
        </span>
        {/* Actions — visible on hover */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
          <button
            onClick={handleCopy}
            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-ink-100 dark:hover:bg-ink-700 transition-colors duration-100"
            title="Copy email"
          >
            {copied
              ? <Check className="w-3.5 h-3.5 text-sage-500" />
              : <Copy className="w-3.5 h-3.5 text-ink-400 dark:text-ink-500" />
            }
          </button>
          <button
            onClick={handleDelete}
            className={clsx(
              'w-7 h-7 flex items-center justify-center rounded-lg transition-colors duration-100',
              confirmDelete
                ? 'bg-red-100 dark:bg-red-900/30 text-red-500'
                : 'hover:bg-ink-100 dark:hover:bg-ink-700 text-ink-400 dark:text-ink-500'
            )}
            title={confirmDelete ? 'Tap again to confirm delete' : 'Delete'}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Company + Subject */}
      <p className="text-xs font-medium text-ink-500 dark:text-ink-400 mb-0.5 truncate">
        {[email.formData.company, email.formData.role].filter(Boolean).join(' · ') || 'Open outreach'}
      </p>
      <h3 className="text-sm font-semibold text-ink-900 dark:text-ink-50 leading-snug mb-3 line-clamp-2">
        {email.subject}
      </h3>

      {/* Body preview */}
      <p className="text-xs text-ink-600 dark:text-ink-300 leading-relaxed line-clamp-3 flex-1 mb-4">
        {email.body.replace(/\n+/g, ' ').slice(0, 180)}…
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-ink-100 dark:border-ink-800">
        <div className="flex items-center gap-1.5 text-xs text-ink-400 dark:text-ink-500">
          <Calendar className="w-3 h-3" />
          {format(new Date(email.createdAt), 'MMM d, yyyy')}
        </div>
        <div className="flex items-center gap-1">
          {(() => {
            const types = email.formData.employmentTypes ?? [];
            const nonDefault = types.filter(t => t !== 'full-time');
            if (nonDefault.length === 0) return null;
            return (
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-ink-50 dark:bg-ink-800 text-ink-600 dark:text-ink-400 capitalize">
                {nonDefault.join(' + ')}
              </span>
            );
          })()}
          <span className={clsx(
            'text-[10px] font-medium px-2 py-0.5 rounded-full capitalize',
            TONE_BADGE[email.formData.tone]
          )}>
            {email.formData.tone}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
