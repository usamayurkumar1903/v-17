'use client';
import {
  useState, useEffect, useCallback, useRef,
  type CSSProperties,
} from 'react';
import { motion, AnimatePresence, useSpring, useMotionValue } from 'framer-motion';
import { X, ArrowRight, ArrowLeft, Sparkles } from 'lucide-react';

// ─── Constants ────────────────────────────────────────────────────────────────

const TOUR_KEY = 'tour_seen';
const PAD      = 10;
const TIP_W    = 340;

// ─── Step definitions (15 steps, generate-button is last) ─────────────────────

interface Step {
  target:         string;
  title:          string;
  body:           string;
  hint?:          string;
  needsExpDemo?:  boolean;
  needsAdvanced?: boolean;
}

const STEPS: Step[] = [
  {
    target: 'email-type',
    title:  'Job Type — Job, Internship, or Freelance',
    body:   'Pick the category that matches your outreach. "Job" targets full-time roles, "Internship" is for short-term placements, and "Freelance" is for project-based work. Each type shapes the subject line and the value propositions in the email body.',
    hint:   '1 of 15',
  },
  {
    target: 'employment-type',
    title:  'Employment Type — what arrangement works for you?',
    body:   'Select one or more: Full-time, Part-time, Remote, Contract. You can combine them. The email will say "I am seeking a full-time remote position." Only appears in the email when you select a non-standard combination.',
    hint:   '2 of 15',
  },
  {
    target: 'name-input',
    title:  'Your Name — the only required field',
    body:   'The single field you must fill in. It appears in the subject line and the signature. Everything else is completely optional — the more you fill in, the more targeted your email becomes.',
    hint:   'Required',
  },
  {
    target: 'recipient-name',
    title:  'Recipient Name — personalise the greeting',
    body:   'Enter the hiring manager\'s name if you know it. The greeting changes from "Hello," to "Dear Priya," — a small detail that noticeably improves open and reply rates. Leave blank for a generic greeting.',
    hint:   'Optional',
  },
  {
    target: 'company-name',
    title:  'Company Name — target a specific organisation',
    body:   'Enter the company you\'re writing to. The email references it in the opening sentence and in the company-fit paragraph. Leave blank for a completely generic outreach email.',
    hint:   'Optional',
  },
  {
    target: 'role-input',
    title:  'Target Role — what position are you after?',
    body:   'Type the exact job title you want. The email will say "I am writing to enquire about Software Engineer opportunities at TCS." Leave blank and the email asks about any available openings — great for speculative applications.',
    hint:   'Optional',
  },
  {
    target: 'job-source-toggle',
    title:  'Job Source — where did you find this listing?',
    body:   'Toggle ON if you found the job on LinkedIn, Naukri, Indeed, or any portal. Type the portal name and the opening line becomes: "I came across the Developer opening at Infosys on LinkedIn and would like to be considered." Toggle OFF and the email proactively asks for opportunities.',
    hint:   'Optional',
  },
  {
    target: 'skills-input',
    title:  'Your Skills — make the email targeted',
    body:   'Enter a comma-separated list: "React, TypeScript, Node.js". The email adds a dedicated paragraph listing your toolkit. Leave blank and this paragraph is omitted entirely. You need at least 2 skills for the section to appear.',
    hint:   'Optional',
  },
  {
    target: 'experience-section',
    title:  'Years of Experience — set your level',
    body:   'Use the two dropdowns to set years (0–10+) and months (0–11). Setting both to 0 generates early-career phrasing. Any value above 0 reveals the Previous Experience panel below where you can add your job title and type.',
    hint:   '9 of 15',
  },
  {
    target:       'previous-experience',
    title:        'Previous Experience — adds credibility',
    body:         'Appears automatically when experience > 0. Add your most recent job title and employment type. The email becomes: "I have 3 years of experience as a full-time Software Developer" — specific, credible, and natural.',
    hint:         'Auto-appears',
    needsExpDemo: true,
  },
  {
    target: 'writing-tone',
    title:  'Writing Tone — match your personality',
    body:   'Professional: formal and precise, ideal for corporate roles. Friendly: warm and approachable, great for startups. Bold: direct and confident, best when backed by a strong portfolio. The tone changes every sentence in the email.',
    hint:   '11 of 15',
  },
  {
    target:        'linkedin-url',
    title:         'LinkedIn URL — let them verify you instantly',
    body:          'Paste your LinkedIn profile link. Validated in real time — must be a linkedin.com/in/ URL. Safety redirect links are automatically cleaned. Appears in the email as a plain clickable URL that Gmail auto-hyperlinks.',
    hint:          'Advanced',
    needsAdvanced: true,
  },
  {
    target:        'portfolio-url',
    title:         'Portfolio / Projects — show your work',
    body:          'GitHub, personal site, Dribbble — any valid https:// URL. Especially effective for freelance and early-career applications. Appears alongside LinkedIn as a plain clickable URL in the email body.',
    hint:          'Advanced',
    needsAdvanced: true,
  },
  {
    target:        'job-description',
    title:         'Job Description — mirror their language',
    body:          'Paste the full job description for the biggest quality boost. The generator reads it and mirrors the employer\'s exact language back to them. Recruiters feel like the email was written specifically for their listing.',
    hint:          'Advanced',
    needsAdvanced: true,
  },
  {
    target:        'cv-toggle',
    title:         'Mention CV — confirm your CV is attached',
    body:          'Toggle this on if you plan to attach your CV or résumé. The email adds a line confirming it is attached — a small but professional touch that sets clear expectations for the recruiter.',
    hint:          'Advanced',
    needsAdvanced: true,
  },
  {
    target: 'generate-button',
    title:  'Generate — your personalised email is one click away',
    body:   'Click Generate (or press ⌘ Enter / Ctrl + Enter) to instantly build your email. Hit Regenerate for a fresh variation. Use the Refine buttons to make it shorter, more professional, or more impactful. Copy All puts clean plain text on your clipboard, ready for Gmail or Outlook.',
    hint:   'Final step',
  },
];

// ─── Geometry helpers ─────────────────────────────────────────────────────────

interface Rect { top: number; left: number; width: number; height: number }

function getRect(target: string): Rect | null {
  const el = document.querySelector<HTMLElement>(`[data-tour="${target}"]`);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return {
    top:    r.top    - PAD,
    left:   r.left   - PAD,
    width:  r.width  + PAD * 2,
    height: r.height + PAD * 2,
  };
}

type Side = 'top' | 'bottom' | 'left' | 'right';

function getTooltipStyle(rect: Rect, preferSide: Side): CSSProperties {
  const GAP      = 16;
  const MARGIN   = 12;
  const vw       = window.innerWidth;
  const vh       = window.innerHeight;
  const isMobile = vw < 640;

  if (isMobile) {
    const tipW = vw - MARGIN * 2;
    const TH   = 320;
    const belowTop = rect.top + rect.height + GAP;
    if (belowTop + TH < vh - MARGIN) {
      return { position: 'fixed', top: belowTop, left: MARGIN, width: tipW };
    }
    const aboveTop = rect.top - TH - GAP;
    if (aboveTop > MARGIN) {
      return { position: 'fixed', top: aboveTop, left: MARGIN, width: tipW };
    }
    // Pin to bottom — never overlaps spotlight
    return { position: 'fixed', bottom: MARGIN, top: 'auto', left: MARGIN, width: tipW };
  }

  const TH   = 290;
  const tipW = Math.min(TIP_W, vw - 32);
  const sides: Side[] = [preferSide, 'bottom', 'right', 'top', 'left'];
  const tried = new Set<Side>();

  for (const side of sides) {
    if (tried.has(side)) continue;
    tried.add(side);
    let top = 0, left = 0;
    if (side === 'bottom') {
      top  = rect.top + rect.height + GAP;
      left = rect.left + rect.width / 2 - tipW / 2;
      if (top + TH > vh - MARGIN) continue;
    } else if (side === 'top') {
      top  = rect.top - TH - GAP;
      left = rect.left + rect.width / 2 - tipW / 2;
      if (top < MARGIN) continue;
    } else if (side === 'right') {
      top  = rect.top + rect.height / 2 - TH / 2;
      left = rect.left + rect.width + GAP;
      if (left + tipW > vw - MARGIN) continue;
    } else {
      top  = rect.top + rect.height / 2 - TH / 2;
      left = rect.left - tipW - GAP;
      if (left < MARGIN) continue;
    }
    left = Math.max(MARGIN, Math.min(left, vw - tipW - MARGIN));
    top  = Math.max(MARGIN, Math.min(top,  vh - TH  - MARGIN));
    return { top, left, width: tipW };
  }
  return { top: vh / 2 - TH / 2, left: vw / 2 - tipW / 2, width: tipW };
}

const PREFERRED_SIDE: Side[] = [
  'right', 'right', 'right', 'right', 'right',
  'right', 'right', 'right', 'right', 'right',
  'right', 'right', 'right', 'right', 'right',
  'top',
];

// ─── Demo helpers ─────────────────────────────────────────────────────────────

function setExperienceDemo() {
  const selects = document.querySelectorAll<HTMLSelectElement>('select');
  const setter  = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value')?.set;
  if (setter && selects[0]) {
    setter.call(selects[0], '2');
    selects[0].dispatchEvent(new Event('change', { bubbles: true }));
  }
}

function clearExperienceDemo() {
  const selects = document.querySelectorAll<HTMLSelectElement>('select');
  const setter  = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value')?.set;
  if (setter && selects[0]) {
    setter.call(selects[0], '0');
    selects[0].dispatchEvent(new Event('change', { bubbles: true }));
  }
}

function openAdvancedSection() {
  const btns = document.querySelectorAll<HTMLButtonElement>('button');
  for (const btn of btns) {
    if (btn.textContent?.includes('Show advanced')) { btn.click(); break; }
  }
}

// ─── useAppTour hook ──────────────────────────────────────────────────────────

export function useAppTour() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    try {
      if (!localStorage.getItem(TOUR_KEY)) {
        const t = setTimeout(() => setOpen(true), 900);
        return () => clearTimeout(t);
      }
    } catch { /* unavailable */ }
  }, []);

  useEffect(() => {
    const h = () => { setStep(0); setOpen(true); };
    window.addEventListener('start-tour', h);
    return () => window.removeEventListener('start-tour', h);
  }, []);

  const close = useCallback(() => {
    clearExperienceDemo();
    try { localStorage.setItem(TOUR_KEY, '1'); } catch { /* noop */ }
    setOpen(false);
    setStep(0);
  }, []);

  // Last step = generate-button. "Start mailing" closes tour and focuses name input.
  const finish = useCallback(() => {
    clearExperienceDemo();
    try { localStorage.setItem(TOUR_KEY, '1'); } catch { /* noop */ }
    setOpen(false);
    setStep(0);
    setTimeout(() => {
      const el = document.querySelector<HTMLElement>('[data-tour="name-input"] input');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => el.focus(), 350);
      }
    }, 200);
  }, []);

  const next = useCallback(() => {
    const cur = STEPS[step];
    const nxt = STEPS[step + 1];
    if (cur?.needsExpDemo && !nxt?.needsExpDemo) clearExperienceDemo();
    if (nxt?.needsExpDemo) setTimeout(setExperienceDemo, 120);
    if (nxt?.needsAdvanced && !cur?.needsAdvanced) setTimeout(openAdvancedSection, 80);
    if (step < STEPS.length - 1) setStep(s => s + 1);
    else finish();
  }, [step, finish]);

  const back = useCallback(() => {
    const cur  = STEPS[step];
    const prev = STEPS[step - 1];
    if (cur?.needsExpDemo) clearExperienceDemo();
    if (prev?.needsExpDemo) setTimeout(setExperienceDemo, 120);
    if (step > 0) setStep(s => s - 1);
  }, [step]);

  useEffect(() => {
    if (!open) return;
    const s = STEPS[step];
    if (s?.needsExpDemo)  { const t = setTimeout(setExperienceDemo,   120); return () => clearTimeout(t); }
    if (s?.needsAdvanced) { const t = setTimeout(openAdvancedSection, 80);  return () => clearTimeout(t); }
  }, [step, open]);

  return { open, step, total: STEPS.length, close, next, back };
}

// ─── Animated spotlight ───────────────────────────────────────────────────────

function Spotlight({ rect }: { rect: Rect | null }) {
  const x = useMotionValue(0), y = useMotionValue(0);
  const w = useMotionValue(0), h = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 300, damping: 32 });
  const sy = useSpring(y, { stiffness: 300, damping: 32 });
  const sw = useSpring(w, { stiffness: 300, damping: 32 });
  const sh = useSpring(h, { stiffness: 300, damping: 32 });

  useEffect(() => {
    if (!rect) return;
    x.set(rect.left); y.set(rect.top); w.set(rect.width); h.set(rect.height);
  }, [rect, x, y, w, h]);

  if (!rect) return null;
  return (
    <motion.div className="fixed inset-0 pointer-events-none" style={{ zIndex: 9998 }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}>
      <motion.div className="fixed rounded-xl pointer-events-none"
        style={{ top: sy, left: sx, width: sw, height: sh,
          boxShadow: '0 0 0 9999px rgba(0,0,0,0.74)', zIndex: 9998 }} />
      <motion.div className="fixed rounded-xl pointer-events-none"
        style={{ top: sy, left: sx, width: sw, height: sh,
          outline: '2px solid rgba(245,158,11,0.9)', outlineOffset: '2px', zIndex: 9999 }} />
    </motion.div>
  );
}

// ─── Step dots ────────────────────────────────────────────────────────────────

function StepDots({ step, total }: { step: number; total: number }) {
  return (
    <div className="flex items-center gap-1 flex-wrap">
      {Array.from({ length: total }).map((_, i) => (
        <motion.div key={i}
          animate={{
            width:           i === step ? 14 : 4,
            backgroundColor: i === step ? 'rgb(245,158,11)' : i < step ? 'rgb(180,120,20)' : 'rgb(209,213,219)',
          }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="h-1 rounded-full flex-shrink-0" />
      ))}
    </div>
  );
}

// ─── Main AppTour component ───────────────────────────────────────────────────

export interface AppTourProps {
  isOpen:  boolean;
  step:    number;
  total:   number;
  onNext:  () => void;
  onBack:  () => void;
  onClose: () => void;
}

export function AppTour({ isOpen, step, total, onNext, onBack, onClose }: AppTourProps) {
  const [rect, setRect]         = useState<Rect | null>(null);
  const [tipStyle, setTipStyle] = useState<CSSProperties>({});
  const rafRef                  = useRef<number>(0);
  const current                 = STEPS[step];
  const isLast                  = step === total - 1;

  const measure = useCallback(() => {
    if (!isOpen || !current) return;
    const r = getRect(current.target);
    if (!r) return;
    setRect(r);
    setTipStyle(getTooltipStyle(r, PREFERRED_SIDE[step] ?? 'bottom'));
    document.querySelector<HTMLElement>(`[data-tour="${current.target}"]`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [isOpen, current, step]);

  useEffect(() => {
    if (!isOpen) return;
    const delay = current?.needsExpDemo ? 450 : current?.needsAdvanced ? 380 : 100;
    rafRef.current = requestAnimationFrame(() => { const t = setTimeout(measure, delay); return () => clearTimeout(t); });
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, { passive: true });
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure);
    };
  }, [isOpen, step, measure, current]);

  useEffect(() => {
    if (!isOpen) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape')                          onClose();
      if (e.key === 'ArrowRight' || e.key === 'Enter') onNext();
      if (e.key === 'ArrowLeft')                       onBack();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [isOpen, onNext, onBack, onClose]);

  return (
    <AnimatePresence>
      {isOpen && current && (
        <>
          {/* Backdrop click to close */}
          <motion.div key="bd" className="fixed inset-0 cursor-pointer" style={{ zIndex: 9997 }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }} onClick={onClose} aria-hidden />

          <Spotlight rect={rect} />

          {/* Tooltip */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`tip-${step}`}
              className="fixed z-[10000] select-none"
              style={tipStyle}
              initial={{ opacity: 0, y: 12, scale: 0.95 }}
              animate={{ opacity: 1, y: 0,  scale: 1    }}
              exit={{    opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              role="dialog"
              aria-label={`Tour step ${step + 1} of ${total}`}
            >
              <div className="bg-white dark:bg-ink-900 rounded-2xl border border-ink-100 dark:border-ink-800 shadow-2xl shadow-black/20 dark:shadow-black/50 overflow-hidden max-h-[58vh] sm:max-h-none flex flex-col">
                {/* Amber bar */}
                <div className="h-0.5 bg-gradient-to-r from-amber-400 via-amber-500 to-orange-400 flex-shrink-0" />

                <div className="p-5 overflow-y-auto">
                  {/* Header row */}
                  <div className="flex items-start justify-between mb-3 gap-2">
                    <div className="flex items-center gap-2 flex-wrap min-w-0">
                      <StepDots step={step} total={total} />
                      {current.hint && (
                        <span className="text-[10px] font-semibold tracking-wide text-ink-400 dark:text-ink-500 uppercase whitespace-nowrap">
                          {current.hint}
                        </span>
                      )}
                    </div>
                    <button onClick={onClose}
                      className="w-6 h-6 flex-shrink-0 flex items-center justify-center rounded-lg text-ink-400 dark:text-ink-500 hover:text-ink-700 dark:hover:text-ink-200 hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Title */}
                  <h3 className="text-sm font-semibold text-ink-900 dark:text-ink-50 mb-1.5 leading-snug">
                    {current.title}
                  </h3>

                  {/* Body */}
                  <p className="text-[13px] text-ink-500 dark:text-ink-400 leading-relaxed mb-4">
                    {current.body}
                  </p>

                  {/* Navigation */}
                  <div className="flex items-center justify-between gap-3">
                    <button onClick={onBack} disabled={step === 0}
                      className="flex items-center gap-1.5 text-xs font-medium text-ink-400 dark:text-ink-500 hover:text-ink-700 dark:hover:text-ink-200 disabled:opacity-0 disabled:pointer-events-none transition-all">
                      <ArrowLeft className="w-3.5 h-3.5" /> Back
                    </button>

                    <div className="flex items-center gap-3">
                      <span className="text-[11px] tabular-nums text-ink-400 dark:text-ink-500">
                        {step + 1} / {total}
                      </span>
                      <motion.button onClick={onNext}
                        whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                        className={`flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-xl transition-colors duration-150 ${
                          isLast
                            ? 'bg-amber-500 hover:bg-amber-400 text-white'
                            : 'bg-ink-900 dark:bg-ink-100 hover:bg-ink-700 dark:hover:bg-white text-white dark:text-ink-900'
                        }`}>
                        {isLast
                          ? <><Sparkles className="w-3.5 h-3.5" />Start mailing</>
                          : <>Next <ArrowRight className="w-3.5 h-3.5" /></>
                        }
                      </motion.button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── TourButton — visible on ALL screen sizes ─────────────────────────────────

export function TourButton({ onStart }: { onStart: () => void }) {
  return (
    <button
      onClick={onStart}
      className="flex items-center gap-1.5 text-xs font-medium text-ink-500 dark:text-ink-400 hover:text-ink-800 dark:hover:text-ink-200 hover:bg-ink-100 dark:hover:bg-ink-800 px-2 sm:px-3 py-2 rounded-xl transition-colors duration-150"
      aria-label="Take a tour"
    >
      <Sparkles className="w-3.5 h-3.5" />
      <span className="hidden sm:inline">Take a tour</span>
    </button>
  );
}
