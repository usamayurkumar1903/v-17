'use client';
import { useState, useEffect, useCallback } from 'react';
import { getAnalytics, recordGeneration, recordSave } from '@/lib/storage';
import type { AnalyticsData, Tone, EmailTag } from '@/types';

const DEFAULT_ANALYTICS: AnalyticsData = {
  totalGenerated: 0,
  totalSaved: 0,
  toneUsage: { professional: 0, friendly: 0, bold: 0 },
  tagUsage: { job: 0, internship: 0, freelance: 0 },
  dailyActivity: [],
  lastUpdated: Date.now(),
};

export function useAnalytics() {
  const [analytics, setAnalytics] = useState<AnalyticsData>(DEFAULT_ANALYTICS);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await getAnalytics();
      setAnalytics(data);
    } catch {
      // idb not available SSR
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const trackGeneration = useCallback(async (tone: Tone, tag: EmailTag) => {
    await recordGeneration(tone, tag);
    await refresh();
  }, [refresh]);

  const trackSave = useCallback(async (tag: EmailTag) => {
    await recordSave(tag);
    await refresh();
  }, [refresh]);

  return { analytics, loading, trackGeneration, trackSave, refresh };
}
