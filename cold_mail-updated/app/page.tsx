'use client';
import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EmailForm } from '@/components/EmailForm';
import { EmailOutput } from '@/components/EmailOutput';
import { EmailOutputSkeleton } from '@/components/Skeleton';
import { generateEmail, regenerateEmail } from '@/lib/emailGenerator';
import { moderateOutput } from '@/lib/moderation';
import { saveEmail } from '@/lib/storage';
import { useAnalytics } from '@/hooks/useAnalytics';
import toast from 'react-hot-toast';
import type { EmailFormData, GeneratedEmail } from '@/types';
import { AppTour, useAppTour } from '@/components/AppTour';

export default function HomePage() {
  const [generatedEmail, setGeneratedEmail] = useState<GeneratedEmail | null>(null);
  const [currentFormData, setCurrentFormData] = useState<EmailFormData | null>(null);
  const [variation, setVariation] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const { trackGeneration, trackSave } = useAnalytics();
  const tour = useAppTour();

  const handleGenerate = useCallback(async (data: EmailFormData) => {
    setIsLoading(true);
    setCurrentFormData(data);
    await new Promise(r => setTimeout(r, 550));

    const email = generateEmail(data, 0);

    // Output moderation
    const check = moderateOutput(email.body);
    if (!check.safe) {
      toast.error(check.reason ?? 'Content flagged. Please adjust your inputs.');
      setIsLoading(false);
      return;
    }

    setGeneratedEmail(email);
    setVariation(0);
    setIsLoading(false);
    await trackGeneration(data.tone, data.tag);
    toast.success('Email generated!');
  }, [trackGeneration]);

  const handleRegenerate = useCallback(async () => {
    if (!currentFormData) return;
    setIsRegenerating(true);
    await new Promise(r => setTimeout(r, 350));
    const newVariation = (variation + 1) % 8;
    const email = regenerateEmail(currentFormData, variation);
    setGeneratedEmail(email);
    setVariation(newVariation);
    setIsRegenerating(false);
    toast.success('New variation ready!');
  }, [currentFormData, variation]);

  const handleSave = useCallback(async (overrideBody?: string) => {
    if (!generatedEmail || !currentFormData) return;
    setIsSaving(true);
    await saveEmail({
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      subject: generatedEmail.subject,
      body: overrideBody ?? generatedEmail.body,
      formData: currentFormData,
      createdAt: Date.now(),
      tag: currentFormData.tag,
    });
    await trackSave(currentFormData.tag);
    setIsSaving(false);
    toast.success('Saved to your library!');
  }, [generatedEmail, currentFormData, trackSave]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <AppTour isOpen={tour.open} step={tour.step} total={tour.total} onNext={tour.next} onBack={tour.back} onClose={tour.close} />
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="text-center mb-10 sm:mb-14"
      >
        <div className="inline-flex items-center gap-2 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs font-medium px-3 py-1.5 rounded-full mb-5">
          <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse-soft" />
          Offline-Ready · No Account · Instant Results
        </div>
        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-ink-900 dark:text-ink-50 mb-4 leading-tight tracking-tight">
          Cold emails that<br />
          <em className="not-italic text-amber-600 dark:text-amber-400">actually get replies</em>
        </h1>
        <p className="text-base sm:text-lg text-ink-600 dark:text-ink-300 max-w-xl mx-auto leading-relaxed">
          Generate highly personalised cold emails for job applications, internships, and freelance outreach — in under 30 seconds.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-start">
        <div className="lg:sticky lg:top-24">
          <EmailForm onGenerate={handleGenerate} isLoading={isLoading} />
        </div>

        <div className="min-h-[400px]">
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div key="skeleton" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <EmailOutputSkeleton />
              </motion.div>
            ) : generatedEmail ? (
              <EmailOutput
                key="output"
                email={generatedEmail}
                formData={currentFormData!}
                onRegenerate={handleRegenerate}
                onSave={handleSave}
                isSaving={isSaving}
                isRegenerating={isRegenerating}
              />
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="card p-10 lg:p-14 flex flex-col items-center justify-center text-center min-h-[400px]"
              >
                <div className="relative mb-5">
                  <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-ink-100 to-ink-200 dark:from-ink-800 dark:to-ink-700 flex items-center justify-center">
                    <span className="text-4xl">✉️</span>
                  </div>
                  <div className="absolute -top-1 -right-1 w-6 h-6 bg-amber-400 rounded-full flex items-center justify-center">
                    <span className="text-xs font-bold text-white">✦</span>
                  </div>
                </div>
                <h3 className="font-display text-xl text-ink-800 dark:text-ink-200 mb-2">
                  Your email will appear here
                </h3>
                <p className="text-sm text-ink-600 dark:text-ink-300 max-w-xs leading-relaxed">
                  Fill in your details on the left and click Generate — or press{' '}
                  <kbd className="px-1.5 py-0.5 bg-ink-100 dark:bg-ink-800 rounded font-mono text-[11px] text-ink-600 dark:text-ink-400">
                    ⌘ Enter
                  </kbd>
                </p>
                <div className="mt-8 grid grid-cols-3 gap-3 w-full max-w-xs opacity-60">
                  {['Professional', 'Friendly', 'Bold'].map(t => (
                    <div key={t} className="card p-3 text-center">
                      <p className="text-xs font-medium text-ink-500 dark:text-ink-400">{t}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
