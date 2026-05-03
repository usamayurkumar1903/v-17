import type { AnalyticsData, Tone } from '@/types';

// ─── Local date string (fixes UTC off-by-one bug) ─────────────────────────────
export function getLocalDateStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getMostUsedTone(analytics: AnalyticsData): Tone {
  const { toneUsage } = analytics;
  const entries = Object.entries(toneUsage) as [Tone, number][];
  const sorted = entries.sort((a, b) => b[1] - a[1]);
  // If all zero, return professional
  if (sorted[0][1] === 0) return 'professional';
  return sorted[0][0];
}

export function getLast7Days(analytics: AnalyticsData) {
  const result: { date: string; generated: number; saved: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    // Use local date — not UTC — to fix the off-by-one timezone bug
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const found = analytics.dailyActivity.find(a => a.date === dateStr);
    result.push({
      date: dateStr,
      generated: found?.generated ?? 0,
      saved: found?.saved ?? 0,
    });
  }
  return result;
}

export function getStreakDays(analytics: AnalyticsData): number {
  if (!analytics.dailyActivity.length) return 0;

  const sorted = [...analytics.dailyActivity]
    .filter(a => a.generated > 0)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (!sorted.length) return 0;

  const todayStr = getLocalDateStr();
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterdayStr = `${yesterdayDate.getFullYear()}-${String(yesterdayDate.getMonth() + 1).padStart(2, '0')}-${String(yesterdayDate.getDate()).padStart(2, '0')}`;

  // Streak must start today or yesterday to be "active"
  if (sorted[0].date !== todayStr && sorted[0].date !== yesterdayStr) return 0;

  let streak = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1].date);
    const curr = new Date(sorted[i].date);
    const diff = Math.round((prev.getTime() - curr.getTime()) / (1000 * 60 * 60 * 24));
    if (diff === 1) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}
