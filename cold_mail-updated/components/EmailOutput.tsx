'use client';
import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Copy, Check, RefreshCw, BookmarkPlus, AlertTriangle,
  Lightbulb, TrendingUp, Mail, Pencil, X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';
import { moderateOutput } from '@/lib/moderation';
import type { GeneratedEmail, EmailFormData, Suggestion, EmploymentType } from '@/types';

// ─── Employment formatter (mirrors emailGenerator — kept in sync) ─────────────
// Used only for the header chip display in the output card.
function formatEmployment(types: EmploymentType[]): string {
  if (!types || types.length === 0) return '';
  if (types.length === 1) return types[0];
  const hasRemote = types.includes('remote');
  const nonRemote = types.filter(t => t !== 'remote');
  if (hasRemote && nonRemote.length === 1) return `${nonRemote[0]} remote`;
  if (types.length === 2) return `${types[0]} or ${types[1]}`;
  return `${types.slice(0, -1).join(', ')}, or ${types[types.length - 1]}`;
}

interface EmailOutputProps {
  email: GeneratedEmail;
  formData: EmailFormData;
  onRegenerate: () => void;
  onSave: (overrideBody?: string) => void;
  isSaving: boolean;
  isRegenerating: boolean;
}

const SUGGESTION_STYLES = {
  warning: {
    icon: AlertTriangle,
    bg: 'bg-red-50 dark:bg-red-950/20',
    border: 'border-red-100 dark:border-red-900/30',
    text: 'text-red-800 dark:text-red-300',
    iconColor: 'text-red-600 dark:text-red-400',
  },
  tip: {
    icon: Lightbulb,
    bg: 'bg-amber-50 dark:bg-amber-950/20',
    border: 'border-amber-100 dark:border-amber-900/30',
    text: 'text-amber-800 dark:text-amber-300',
    iconColor: 'text-amber-600 dark:text-amber-400',
  },
  improvement: {
    icon: TrendingUp,
    bg: 'bg-sage-50 dark:bg-sage-950/20',
    border: 'border-sage-100 dark:border-sage-900/30',
    text: 'text-sage-800 dark:text-sage-300',
    iconColor: 'text-sage-600 dark:text-sage-400',
  },
};



function SuggestionCard({ suggestion }: { suggestion: Suggestion }) {
  const style = SUGGESTION_STYLES[suggestion.type];
  const Icon = style.icon;
  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      className={clsx('flex gap-3 p-3 rounded-2xl border', style.bg, style.border)}
    >
      <Icon className={clsx('w-4 h-4 mt-0.5 flex-shrink-0', style.iconColor)} strokeWidth={2} />
      <p className={clsx('text-xs leading-relaxed font-medium', style.text)}>{suggestion.message}</p>
    </motion.div>
  );
}

/**
 * Render email body with clickable URLs.
 * URLs styled for the UI preview only — the plain text copy goes to clipboard
 * as-is, so Gmail auto-hyperlinks the bare https:// URLs correctly.
 */
function EmailBodyRenderer({ body }: { body: string }) {
  // Match bare https:// URLs, stripping trailing punctuation that's not part of the URL
  const URL_RE = /https?:\/\/[^\s\n)>]+/g;
  const segments: React.ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;

  while ((match = URL_RE.exec(body)) !== null) {
    if (match.index > last) {
      segments.push(body.slice(last, match.index));
    }
    // Strip trailing punctuation that likely isn't part of the URL
    const url = match[0].replace(/[.,;:!?)]+$/, '');
    const suffix = match[0].slice(url.length);
    segments.push(
      <a
        key={match.index}
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="email-link"
      >
        {url}
      </a>
    );
    if (suffix) segments.push(suffix);
    last = match.index + match[0].length;
  }
  if (last < body.length) segments.push(body.slice(last));

  return (
    <div className="email-body-text">
      {segments}
    </div>
  );
}

export function EmailOutput({
  email,
  formData,
  onRegenerate,
  onSave,
  isSaving,
  isRegenerating,
}: EmailOutputProps) {
  const [editedBody, setEditedBody] = useState(email.body);
  const [editedSubject, setEditedSubject] = useState(email.subject);
  const [isEditingBody, setIsEditingBody] = useState(false);
  const [isEditingSubject, setIsEditingSubject] = useState(false);
  const [copied, setCopied] = useState<'subject' | 'body' | 'all' | null>(null);

  // Sync when email prop changes (regenerate)
  useEffect(() => {
    setEditedBody(email.body);
    setEditedSubject(email.subject);
    setIsEditingBody(false);
    setIsEditingSubject(false);
  }, [email]);

  const copyText = useCallback(async (text: string, type: 'subject' | 'body' | 'all') => {
    await navigator.clipboard.writeText(text);
    setCopied(type);
    toast.success(
      type === 'all' ? 'Full email copied!' :
      type === 'subject' ? 'Subject copied!' : 'Body copied!'
    );
    setTimeout(() => setCopied(null), 2000);
  }, []);


  const fullEmail = `Subject: ${editedSubject}\n\n${editedBody}`;
  const hiringManagerDisplay = formData.recipientName?.trim()
    ? formData.recipientName.trim()
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      data-tour="output-panel"
      className="space-y-4"
    >
      {/* Email card */}
      <div className="card overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 p-5 sm:p-6 border-b border-ink-100 dark:border-ink-800">
          <div className="flex items-center gap-2.5 min-w-0 flex-1 overflow-hidden">
            <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center flex-shrink-0">
              <Mail className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-ink-500 dark:text-ink-400 truncate">
                {hiringManagerDisplay ? `To: ${hiringManagerDisplay}` : 'To: Recipient'}{formData.company ? ` @ ${formData.company}` : ''}
              </p>
              <p className="text-xs font-semibold text-ink-700 dark:text-ink-200 capitalize truncate">
                {formData.role ? `${formData.role} · ` : ''}{formData.tag}{(formData.employmentTypes ?? []).length > 0 ? ` · ${formatEmployment(formData.employmentTypes ?? [])}` : ''}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={onRegenerate}
              disabled={isRegenerating}
              className="btn-ghost flex items-center gap-1.5"
              title="Regenerate variation"
            >
              <RefreshCw className={clsx('w-3.5 h-3.5', isRegenerating && 'animate-spin')} />
              <span className="hidden sm:block">Regenerate</span>
            </button>
            <button
              onClick={() => onSave(editedBody)}
              disabled={isSaving}
              className="btn-secondary flex items-center gap-1.5 !py-2 !px-3"
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              <span className="hidden sm:block">{isSaving ? 'Saving…' : 'Save'}</span>
            </button>
            <button
              onClick={() => copyText(fullEmail, 'all')}
              className="btn-primary flex items-center gap-1.5 !py-2 !px-3"
            >
              <AnimatePresence mode="wait" initial={false}>
                {copied === 'all' ? (
                  <motion.div key="check" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                    <Check className="w-3.5 h-3.5" />
                  </motion.div>
                ) : (
                  <motion.div key="copy" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                    <Copy className="w-3.5 h-3.5" />
                  </motion.div>
                )}
              </AnimatePresence>
              <span className="hidden sm:block">{copied === 'all' ? 'Copied!' : 'Copy All'}</span>
            </button>
          </div>
        </div>

        {/* Subject — editable */}
        <div className="px-5 sm:px-6 py-4 border-b border-ink-100 dark:border-ink-800 bg-ink-50/50 dark:bg-ink-800/30">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <p className="label mb-1.5">Subject Line</p>
              {isEditingSubject ? (
                <div className="flex gap-2 items-center">
                  <input
                    autoFocus
                    className="input-field text-sm font-medium flex-1"
                    value={editedSubject}
                    onChange={e => setEditedSubject(e.target.value)}
                    onBlur={() => setIsEditingSubject(false)}
                    onKeyDown={e => e.key === 'Enter' && setIsEditingSubject(false)}
                  />
                  <button onClick={() => setIsEditingSubject(false)} className="btn-ghost !p-1.5">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <p className="text-sm font-semibold text-ink-900 dark:text-ink-50 leading-relaxed">
                  {editedSubject}
                </p>
              )}
            </div>
            <div className="flex items-center gap-1 flex-shrink-0 mt-4">
              <button
                onClick={() => setIsEditingSubject(v => !v)}
                className="btn-ghost !p-1.5"
                title="Edit subject"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => copyText(editedSubject, 'subject')} className="btn-ghost !p-1.5">
                {copied === 'subject' ? <Check className="w-3.5 h-3.5 text-sage-500" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Body — editable */}
        <div className="px-5 sm:px-6 py-5">
          <div className="flex items-center justify-between gap-3 mb-3">
            <p className="label">Email Body</p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsEditingBody(v => !v)}
                className={clsx('btn-ghost !p-1.5 flex items-center gap-1.5 text-xs', isEditingBody && '!text-amber-600 !bg-amber-50 dark:!bg-amber-950/20')}
                title={isEditingBody ? 'Done editing' : 'Edit email'}
              >
                <Pencil className="w-3.5 h-3.5" />
                <span className="hidden sm:block">{isEditingBody ? 'Done' : 'Edit'}</span>
              </button>
              <button onClick={() => copyText(editedBody, 'body')} className="btn-ghost !p-1.5">
                {copied === 'body' ? <Check className="w-3.5 h-3.5 text-sage-500" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {isEditingBody ? (
              <motion.textarea
                key="editing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                autoFocus
                className="input-field w-full min-h-[380px] text-sm leading-[1.8] font-medium font-sans"
                value={editedBody}
                onChange={e => setEditedBody(e.target.value)}
              />
            ) : (
              <motion.div key="viewing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <EmailBodyRenderer body={editedBody} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>

      {/* Suggestions */}
      {email.suggestions.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="card p-5 sm:p-6"
        >
          <h3 className="font-display text-lg text-ink-800 dark:text-ink-200 mb-4">
            Smart Suggestions
          </h3>
          <div className="space-y-2.5">
            {email.suggestions.map((s, i) => (
              <SuggestionCard key={i} suggestion={s} />
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
