'use client';
import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, ChevronDown, ChevronUp,
  Briefcase, GraduationCap, Laptop, AlertCircle, Link2,
} from 'lucide-react';
import { clsx } from 'clsx';
import { moderateInput } from '@/lib/moderation';
import { isValidLinkedInUrl, isValidPortfolioUrl, normaliseUrl, cleanLinkedInUrl } from '@/lib/validation';
import type { EmailFormData, Tone, EmailTag, EmploymentType, ExperienceDuration } from '@/types';

interface EmailFormProps {
  onGenerate: (data: EmailFormData) => void;
  isLoading: boolean;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const TONES: { value: Tone; label: string; desc: string }[] = [
  { value: 'professional', label: 'Professional', desc: 'Formal & precise'    },
  { value: 'friendly',     label: 'Friendly',     desc: 'Warm & approachable' },
  { value: 'bold',         label: 'Bold',          desc: 'Direct & confident' },
];

const TONE_ACTIVE: Record<Tone, string> = {
  professional: 'bg-ink-900 dark:bg-ink-100 text-white dark:text-ink-900 border-transparent',
  friendly:     'bg-sage-600 text-white border-transparent',
  bold:         'bg-amber-500 text-white border-transparent',
};

const TAGS: {
  value: EmailTag;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { value: 'job',        label: 'Job',        icon: Briefcase     },
  { value: 'internship', label: 'Internship', icon: GraduationCap },
  { value: 'freelance',  label: 'Freelance',  icon: Laptop        },
];

const EMPLOYMENT_TYPES: { value: EmploymentType; label: string }[] = [
  { value: 'full-time', label: 'Full-time' },
  { value: 'part-time', label: 'Part-time' },
  { value: 'remote',    label: 'Remote'    },
  { value: 'contract',  label: 'Contract'  },
];

// Years 0–10 (10 represents "10+")
const YEAR_OPTIONS: { value: number; label: string }[] = [
  { value: 0, label: '0 yrs' },
  ...Array.from({ length: 10 }, (_, i) => ({
    value: i + 1,
    label: i + 1 === 10 ? '10+ yrs' : `${i + 1} yr${i + 1 === 1 ? '' : 's'}`,
  })),
];

// Months 0–11
const MONTH_OPTIONS: { value: number; label: string }[] = [
  { value: 0, label: '0 months' },
  ...Array.from({ length: 11 }, (_, i) => ({
    value: i + 1,
    label: `${i + 1} month${i + 1 === 1 ? '' : 's'}`,
  })),
];

// ─── Default form state ────────────────────────────────────────────────────────

const DEFAULT_FORM: EmailFormData = {
  name: '',
  recipientName: '',
  company: '',
  role: '',
  skills: '',
  experience: { years: 0, months: 0 },
  tone: 'professional',
  tag: 'job',
  employmentTypes: ['full-time'],
  jobDescription: '',
  jobSource: '',
  previousRole: '',
  previousJobType: '',
  linkedinUrl: '',
  portfolioUrl: '',
  attachCv: false,
};

// ─── Field error keys ─────────────────────────────────────────────────────────
type FieldErrorKey =
  | 'name' | 'recipientName' | 'company' | 'role' | 'skills'
  | 'linkedinUrl' | 'portfolioUrl';

type FieldErrors = Partial<Record<FieldErrorKey, string>>;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function validateLinkedIn(raw: string): string | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  // FIX 3: clean contact-info overlay URLs before validation
  const cleaned = cleanLinkedInUrl(normaliseUrl(trimmed));
  if (!isValidLinkedInUrl(cleaned)) {
    return 'Must be a valid LinkedIn URL: https://linkedin.com/in/your-handle';
  }
  return undefined;
}

function validatePortfolio(raw: string): string | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const normalised = normaliseUrl(trimmed);
  if (!isValidPortfolioUrl(normalised)) {
    return 'Must be a valid URL starting with https://';
  }
  return undefined;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function EmailForm({ onGenerate, isLoading }: EmailFormProps) {
  const [form, setForm]                 = useState<EmailFormData>(DEFAULT_FORM);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [globalError, setGlobalError]   = useState<string | null>(null);
  const [fieldErrors, setFieldErrors]   = useState<FieldErrors>({});

  // ── Generic text field handler ─────────────────────────────────────────────
  const handleTextField =
    (field: 'name' | 'recipientName' | 'company' | 'role' | 'skills' | 'jobDescription') =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm(f => ({ ...f, [field]: e.target.value }));
      if (field !== 'jobDescription') {
        setFieldErrors(prev => ({ ...prev, [field]: undefined }));
      }
      setGlobalError(null);
    };

  // ── Real-time LinkedIn validation (onChange) ───────────────────────────────
  const handleLinkedInChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setForm(f => ({ ...f, linkedinUrl: raw }));
    setGlobalError(null);
    const err = validateLinkedIn(raw);
    setFieldErrors(prev => ({ ...prev, linkedinUrl: err }));
  };

  // ── Real-time portfolio validation (onChange) ──────────────────────────────
  const handlePortfolioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setForm(f => ({ ...f, portfolioUrl: raw }));
    setGlobalError(null);
    const err = validatePortfolio(raw);
    setFieldErrors(prev => ({ ...prev, portfolioUrl: err }));
  };

  // ── Experience dropdowns ───────────────────────────────────────────────────
  const handleExperience =
    (field: keyof ExperienceDuration) =>
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const val = parseInt(e.target.value, 10);
      setForm(f => {
        const newExp = { ...f.experience, [field]: val };
        // Clear previousRole when both years and months drop to 0
        const isFresher = newExp.years === 0 && newExp.months === 0;
        return {
          ...f,
          experience: newExp,
          ...(isFresher ? { previousRole: '', previousJobType: '' } : {}),
        };
      });
    };

  // ── Employment type multi-select ───────────────────────────────────────────
  const toggleEmploymentType = useCallback((type: EmploymentType) => {
    setForm(f => {
      const current = f.employmentTypes ?? [];
      const next = current.includes(type)
        ? current.filter(t => t !== type)
        : [...current, type];
      return { ...f, employmentTypes: next.length > 0 ? next : current };
    });
  }, []);

  // ── Full validation (on submit) ────────────────────────────────────────────
  const validateAll = useCallback((): boolean => {
    const errors: FieldErrors = {};

    if (!form.name.trim()) {
      errors.name = 'Your name is required.';
    }
    // company is optional — only validate format when provided
    if (form.company.trim() && form.company.trim().length < 2) {
      errors.company = 'Company name must be at least 2 characters.';
    }
    // role is optional — only validate format when provided
    if (form.role.trim() && form.role.trim().length < 2) {
      errors.role = 'Role must be at least 2 characters.';
    }
    // skills optional — min 2 items when provided
    if (form.skills.trim()) {
      const tokens = form.skills.split(',').map(s => s.trim()).filter(Boolean);
      if (tokens.length < 2) {
        errors.skills = 'Enter at least 2 skills, separated by commas.';
      }
    }

    const linkedinErr = validateLinkedIn(form.linkedinUrl ?? '');
    if (linkedinErr) errors.linkedinUrl = linkedinErr;

    const portfolioErr = validatePortfolio(form.portfolioUrl ?? '');
    if (portfolioErr) errors.portfolioUrl = portfolioErr;

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }, [form]);

  const handleSubmit = useCallback((e?: React.FormEvent) => {
    e?.preventDefault();
    setGlobalError(null);
    if (!validateAll()) return;

    const normalisedForm: EmailFormData = {
      ...form,
      // FIX 3: clean LinkedIn contact-info overlay URLs before submit
      linkedinUrl:  form.linkedinUrl?.trim()
        ? cleanLinkedInUrl(normaliseUrl(form.linkedinUrl.trim()))
        : '',
      portfolioUrl: form.portfolioUrl?.trim() ? normaliseUrl(form.portfolioUrl.trim()) : '',
      jobSource: form.jobSource?.trim() || undefined,
    };

    const modResult = moderateInput({
      name:           normalisedForm.name,
      company:        normalisedForm.company,
      role:           normalisedForm.role,
      skills:         normalisedForm.skills,
      jobDescription: normalisedForm.jobDescription,
      hiringManagerName: normalisedForm.recipientName,
    });
    if (!modResult.safe) {
      setGlobalError(modResult.reason ?? 'Please enter professional and appropriate content.');
      return;
    }

    onGenerate(normalisedForm);
  }, [form, onGenerate, validateAll]);

  // ⌘ Enter / Ctrl+Enter shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') handleSubmit();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handleSubmit]);

  // ── Derived state ──────────────────────────────────────────────────────────
  const hasLinkedInError  = !!fieldErrors.linkedinUrl;
  const hasPortfolioError = !!fieldErrors.portfolioUrl;

  // Only name is strictly required; disable if URL fields have active errors
  const isFormValid =
    !!form.name.trim() &&
    !hasLinkedInError &&
    !hasPortfolioError;

  const skillCount = form.skills.split(',').filter(s => s.trim()).length;

  const inactiveChip =
    'border-ink-200 dark:border-ink-700 text-ink-800 dark:text-ink-200 ' +
    'hover:border-ink-400 dark:hover:border-ink-500 hover:bg-ink-50 dark:hover:bg-ink-800/60';

  const selectClass =
    'input-field appearance-none bg-no-repeat pr-8 cursor-pointer ' +
    'bg-[url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 20 20\'%3E%3Cpath stroke=\'%236B7280\' stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'1.5\' d=\'M6 8l4 4 4-4\'/%3E%3C/svg%3E")] bg-[right_0.5rem_center] bg-[length:1.25rem]';

  return (
    <motion.div
      className="card p-6 sm:p-8"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="mb-6">
        <h2 className="font-display text-2xl text-ink-900 dark:text-ink-50 mb-1">
          Craft your email
        </h2>
        <p className="text-sm text-ink-600 dark:text-ink-300">
          Only your name is required, everything else is optional.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>

        {/* ── Email type ────────────────────────────────────────── */}
        <div data-tour="email-type">
          <label className="label">Job Type</label>
          <div className="flex gap-2">
            {TAGS.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                onClick={() => setForm(f => ({ ...f, tag: value }))}
                className={clsx(
                  'flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-2xl border',
                  'text-sm font-medium transition-all duration-150',
                  form.tag === value
                    ? 'bg-ink-900 dark:bg-amber-500 text-white dark:text-ink-900 border-transparent'
                    : inactiveChip
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Employment type ───────────────────────────────────── */}
        <div data-tour="employment-type">
          <label className="label">
            Employment Type
            <span className="normal-case font-normal text-ink-500 dark:text-ink-400 ml-1">
              (select all that apply)
            </span>
          </label>
          <div className="grid grid-cols-4 gap-1.5">
            {EMPLOYMENT_TYPES.map(({ value, label }) => {
              const isActive = (form.employmentTypes ?? []).includes(value);
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => toggleEmploymentType(value)}
                  aria-pressed={isActive}
                  className={clsx(
                    'py-2.5 rounded-xl border text-xs font-semibold transition-all duration-150 text-center',
                    'focus:outline-none focus:ring-2 focus:ring-amber-400',
                    isActive
                      ? 'bg-ink-900 dark:bg-amber-500 text-white dark:text-ink-900 border-transparent shadow-sm'
                      : inactiveChip
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
          {(form.employmentTypes ?? []).length > 1 && (
            <p className="text-xs text-ink-500 dark:text-ink-400 mt-2">
              Selected:{' '}
              <span className="font-medium text-ink-700 dark:text-ink-300">
                {(form.employmentTypes ?? []).join(' + ')}
              </span>
            </p>
          )}
        </div>

        {/* ── Your Name (required) + Recipient Name (optional) ─── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div data-tour="name-input">
            <label className="label">Your Name *</label>
            <input
              className={clsx('input-field', fieldErrors.name && 'ring-2 ring-red-400 border-transparent')}
              placeholder="Arjun Sharma"
              value={form.name}
              onChange={handleTextField('name')}
              autoComplete="name"
            />
            {fieldErrors.name && <p className="field-error">{fieldErrors.name}</p>}
          </div>
          <div data-tour="recipient-name">
            <label className="label">
              Recipient Name
              <span className="normal-case font-normal text-ink-500 dark:text-ink-400 ml-1">(optional)</span>
            </label>
            <input
              className="input-field"
              placeholder="Priya Mehta, personalises the greeting"
              value={form.recipientName}
              onChange={handleTextField('recipientName')}
            />
          </div>
        </div>

        {/* ── Company Name (optional) ───────────────────────────── */}
        <div data-tour="company-name">
          <label className="label">
            Company Name
            <span className="normal-case font-normal text-ink-500 dark:text-ink-400 ml-1">(optional)</span>
          </label>
          <input
            className={clsx('input-field', fieldErrors.company && 'ring-2 ring-red-400 border-transparent')}
            placeholder="Infosys, TCS, Zomato… or leave blank for generic outreach"
            value={form.company}
            onChange={handleTextField('company')}
          />
          {fieldErrors.company ? (
            <p className="field-error">{fieldErrors.company}</p>
          ) : (
            <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">
              Leave blank to generate a company-agnostic outreach email
            </p>
          )}
        </div>

        {/* ── Role (optional) ───────────────────────────────────── */}
        <div data-tour="role-input">
          <label className="label">
            Target Role
            <span className="normal-case font-normal text-ink-500 dark:text-ink-400 ml-1">(optional)</span>
          </label>
          <input
            className={clsx('input-field', fieldErrors.role && 'ring-2 ring-red-400 border-transparent')}
            placeholder="Software Engineer, Data Analyst… or leave blank for open outreach"
            value={form.role}
            onChange={handleTextField('role')}
          />
          {fieldErrors.role ? (
            <p className="field-error">{fieldErrors.role}</p>
          ) : (
            <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">
              Leave blank to explore any openings generically
            </p>
          )}
        </div>

        {/* ── Job source toggle — below Target Role ─────────────── */}
        <div data-tour="job-source-toggle">
          <div className="flex items-center justify-between">
            <span className="label mb-0">Did you find this job posting somewhere?</span>
            <button
              type="button"
              onClick={() =>
                setForm(f => ({
                  ...f,
                  jobSource: f.jobSource !== undefined ? undefined : '',
                }))
              }
              className="relative flex-shrink-0 ml-3 focus:outline-none focus:ring-2 focus:ring-amber-400 rounded-full"
              aria-pressed={form.jobSource !== undefined}
            >
              <div className={clsx(
                'w-10 h-6 rounded-full transition-colors duration-200',
                form.jobSource !== undefined
                  ? 'bg-ink-900 dark:bg-amber-500'
                  : 'bg-ink-200 dark:bg-ink-700'
              )} />
              <div className={clsx(
                'absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200',
                form.jobSource !== undefined ? 'translate-x-5' : 'translate-x-1'
              )} />
            </button>
          </div>
          {form.jobSource !== undefined && (
            <div className="mt-2">
              <input
                className="input-field"
                placeholder="e.g. LinkedIn, Indeed, AngelList, company website…"
                value={form.jobSource ?? ''}
                onChange={e => setForm(f => ({ ...f, jobSource: e.target.value }))}
                autoFocus
              />
              <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">
                Will appear as: &ldquo;I came across the opening on{' '}
                <em>{form.jobSource || 'LinkedIn'}</em>&rdquo;
              </p>
            </div>
          )}
        </div>

        {/* ── Skills (optional) ─────────────────────────────────── */}
        <div data-tour="skills-input">
          <label className="label">
            Your Skills
            <span className="normal-case font-normal text-ink-500 dark:text-ink-400 ml-1">
              (optional, comma-separated)
            </span>
          </label>
          <input
            className={clsx('input-field', fieldErrors.skills && 'ring-2 ring-red-400 border-transparent')}
            placeholder="React, TypeScript, Node.js… or leave blank to skip skills section"
            value={form.skills}
            onChange={handleTextField('skills')}
          />
          {fieldErrors.skills ? (
            <p className="field-error">{fieldErrors.skills}</p>
          ) : (
            <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">
              {skillCount > 0
                ? <>
                    {skillCount} skill{skillCount !== 1 ? 's' : ''} entered
                    {skillCount >= 2 && (
                      <span className="ml-1.5 text-sage-500 dark:text-sage-400 font-semibold">✓</span>
                    )}
                  </>
                : 'Skills paragraph will be omitted if left blank'}
            </p>
          )}
        </div>

        {/* ── Experience — Years + Months dropdowns ─────────────── */}
        <div data-tour="experience-section">
          <label className="label">Years of Experience</label>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-ink-500 dark:text-ink-400 mb-1 block">Years</label>
              <select
                className={selectClass}
                value={form.experience.years}
                onChange={handleExperience('years')}
              >
                {YEAR_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-ink-500 dark:text-ink-400 mb-1 block">Months</label>
              <select
                className={selectClass}
                value={form.experience.months}
                onChange={handleExperience('months')}
              >
                {MONTH_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>
          <p className="text-xs text-ink-500 dark:text-ink-400 mt-1.5">
            {form.experience.years === 0 && form.experience.months === 0
              ? 'Will be treated as early-career / no prior experience'
              : form.experience.years > 0 && form.experience.months > 0
              ? `${form.experience.years === 10 ? '10+' : form.experience.years} yr${form.experience.years === 1 ? '' : 's'} and ${form.experience.months} month${form.experience.months === 1 ? '' : 's'} of experience`
              : form.experience.years > 0
              ? `${form.experience.years === 10 ? '10+' : form.experience.years} year${form.experience.years === 1 ? '' : 's'} of experience`
              : `${form.experience.months} month${form.experience.months === 1 ? '' : 's'} of experience`}
          </p>
        </div>

        {/* ── Previous experience — shown only when experience > 0 ── */}
        <AnimatePresence initial={false}>
          {(form.experience.years > 0 || form.experience.months > 0) && (
            <motion.div
              key="previous-role"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
              data-tour="previous-experience"
            >
              <div className="rounded-2xl border border-amber-200 dark:border-amber-900/40 bg-amber-50/50 dark:bg-amber-950/10 p-4 space-y-4">
                <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wide">
                  Previous Experience
                </p>

                {/* Previous job title */}
                <div>
                  <label className="label">
                    Most Recent Job Title
                    <span className="normal-case font-normal text-ink-500 dark:text-ink-400 ml-1">(optional)</span>
                  </label>
                  <input
                    className="input-field"
                    placeholder="e.g. Software Developer, HR Manager…"
                    value={form.previousRole ?? ''}
                    onChange={e => setForm(f => ({ ...f, previousRole: e.target.value }))}
                  />
                </div>

                {/* Previous job type */}
                <div>
                  <label className="label">
                    Employment Type at Previous Role
                    <span className="normal-case font-normal text-ink-500 dark:text-ink-400 ml-1">(optional)</span>
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(
                      [
                        { value: 'full-time',  label: 'Full-time'  },
                        { value: 'part-time',  label: 'Part-time'  },
                        { value: 'internship', label: 'Internship' },
                        { value: 'contract',   label: 'Contract'   },
                      ] as const
                    ).map(({ value, label }) => {
                      const isActive = form.previousJobType === value;
                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() =>
                            setForm(f => ({
                              ...f,
                              previousJobType: f.previousJobType === value ? '' : value,
                            }))
                          }
                          className={clsx(
                            'py-2 rounded-xl border text-xs font-semibold transition-all duration-150 text-center',
                            'focus:outline-none focus:ring-2 focus:ring-amber-400',
                            isActive
                              ? 'bg-amber-500 text-white border-transparent shadow-sm'
                              : 'border-ink-200 dark:border-ink-700 text-ink-700 dark:text-ink-300 hover:border-amber-400 dark:hover:border-amber-600'
                          )}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Live preview hint */}
                {(form.previousRole || form.previousJobType) && (
                  <p className="text-xs text-amber-700 dark:text-amber-400 bg-amber-100/60 dark:bg-amber-900/20 rounded-xl px-3 py-2">
                    Will appear as: &ldquo;most recently working{' '}
                    {form.previousJobType && form.previousRole
                      ? <>as a <em>{form.previousJobType} {form.previousRole}</em></>
                      : form.previousJobType
                      ? <>in a <em>{form.previousJobType}</em> capacity</>
                      : <>as a <em>{form.previousRole}</em></>
                    }&rdquo;
                  </p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Tone ─────────────────────────────────────────────── */}
        <div data-tour="writing-tone">
          <label className="label">Writing Tone</label>
          <div className="grid grid-cols-3 gap-2">
            {TONES.map(({ value, label, desc }) => {
              const isActive = form.tone === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, tone: value }))}
                  className={clsx(
                    'py-3 px-3 rounded-2xl border text-left transition-all duration-150',
                    'focus:outline-none focus:ring-2 focus:ring-amber-400',
                    isActive ? TONE_ACTIVE[value] : inactiveChip
                  )}
                >
                  <div className={clsx('text-sm font-semibold', !isActive && 'text-ink-800 dark:text-ink-200')}>
                    {label}
                  </div>
                  <div className={clsx('text-xs mt-0.5 leading-snug', isActive ? 'text-white dark:text-ink-900/80' : 'text-ink-500 dark:text-ink-400')}>
                    {desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Advanced options toggle ──────────────────────────── */}
        <button
          type="button"
          onClick={() => setShowAdvanced(v => !v)}
          className="flex items-center gap-2 text-sm text-ink-600 dark:text-ink-300 hover:text-ink-900 dark:hover:text-ink-50 transition-colors duration-150"
        >
          {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          <span>{showAdvanced ? 'Hide' : 'Show'} advanced options</span>
          <span className="tag bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 ml-1 text-[10px]">
            Boosts quality
          </span>
        </button>

        <AnimatePresence initial={false}>
          {showAdvanced && (
            <motion.div
              key="advanced"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-4 overflow-hidden"
            >
              {/* LinkedIn — real-time validation */}
              <div data-tour="linkedin-url">
                <label className="label">
                  LinkedIn Profile URL
                  <span className="normal-case font-normal text-ink-500 dark:text-ink-400 ml-1">(optional)</span>
                </label>
                <div className="relative">
                  <Link2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400 dark:text-ink-500 pointer-events-none" />
                  <input
                    className={clsx(
                      'input-field pl-10',
                      fieldErrors.linkedinUrl && 'ring-2 ring-red-400 border-transparent'
                    )}
                    placeholder="https://linkedin.com/in/your-handle"
                    value={form.linkedinUrl ?? ''}
                    onChange={handleLinkedInChange}
                    type="url"
                    autoComplete="url"
                  />
                </div>
                {fieldErrors.linkedinUrl ? (
                  <p className="field-error">{fieldErrors.linkedinUrl}</p>
                ) : (
                  <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">
                    Accepts linkedin.com/in/ or linkedin.com/pub/ URLs
                  </p>
                )}
              </div>

              {/* Portfolio — real-time validation */}
              <div data-tour="portfolio-url">
                <label className="label">
                  Portfolio / Projects Link
                  <span className="normal-case font-normal text-ink-500 dark:text-ink-400 ml-1">(optional)</span>
                </label>
                <div className="relative">
                  <Link2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400 dark:text-ink-500 pointer-events-none" />
                  <input
                    className={clsx(
                      'input-field pl-10',
                      fieldErrors.portfolioUrl && 'ring-2 ring-red-400 border-transparent'
                    )}
                    placeholder="https://github.com/you or https://yoursite.com"
                    value={form.portfolioUrl ?? ''}
                    onChange={handlePortfolioChange}
                    type="url"
                    autoComplete="url"
                  />
                </div>
                {fieldErrors.portfolioUrl ? (
                  <p className="field-error">{fieldErrors.portfolioUrl}</p>
                ) : (
                  <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">
                    GitHub, personal website, Dribbble, etc.
                  </p>
                )}
              </div>

              {/* Job description */}
              <div data-tour="job-description">
                <label className="label">
                  Job Description
                  <span className="normal-case font-normal text-ink-500 dark:text-ink-400 ml-1">
                    (paste for best results)
                  </span>
                </label>
                <textarea
                  className="input-field min-h-[110px]"
                  placeholder="Paste the full job description, the generator will mirror their exact language…"
                  value={form.jobDescription ?? ''}
                  onChange={handleTextField('jobDescription')}
                />
              </div>

              {/* CV toggle */}
              <label data-tour="cv-toggle" className="flex items-center gap-3 cursor-pointer">
                <div className="relative flex-shrink-0">
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={form.attachCv}
                    onChange={e => setForm(f => ({ ...f, attachCv: e.target.checked }))}
                  />
                  <div className={clsx(
                    'w-10 h-6 rounded-full transition-colors duration-200',
                    form.attachCv ? 'bg-ink-900 dark:bg-amber-500' : 'bg-ink-200 dark:bg-ink-700'
                  )} />
                  <div className={clsx(
                    'absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200',
                    form.attachCv ? 'translate-x-5' : 'translate-x-1'
                  )} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink-800 dark:text-ink-200">Mention CV / Résumé</p>
                  <p className="text-xs text-ink-500 dark:text-ink-400">
                    Adds a line confirming your CV is attached
                  </p>
                </div>
              </label>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Global error ─────────────────────────────────────── */}
        <AnimatePresence>
          {globalError && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="flex items-start gap-2.5 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800/40 rounded-2xl p-3"
            >
              <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs font-medium text-red-700 dark:text-red-300 leading-relaxed">
                {globalError}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Submit ───────────────────────────────────────────── */}
        <div data-tour="generate-button" className="pt-1 flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <button
            type="submit"
            disabled={!isFormValid || isLoading}
            className="btn-primary flex items-center gap-2 min-w-[160px] justify-center"
          >
            {isLoading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Crafting…
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate Email
              </>
            )}
          </button>
          <span className="text-xs text-ink-500 dark:text-ink-400">
            <kbd className="px-1.5 py-0.5 bg-ink-100 dark:bg-ink-800 rounded font-mono text-[10px] text-ink-700 dark:text-ink-300 border border-ink-200 dark:border-ink-700">
              ⌘ Enter
            </kbd>
            {' '}to generate
          </span>
        </div>
      </form>
    </motion.div>
  );
}
