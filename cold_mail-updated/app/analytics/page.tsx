'use client';
import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Zap, BookMarked, TrendingUp, Flame } from 'lucide-react';
import { useAnalytics } from '@/hooks/useAnalytics';
import { ChartComponent } from '@/components/ChartComponent';
import { getMostUsedTone, getLast7Days, getStreakDays } from '@/lib/analytics';
import { clsx } from 'clsx';

interface StatCardProps {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  value: string | number;
  sub?: string;
  iconBg: string;
  iconColor: string;
  index: number;
}

function StatCard({ icon: Icon, label, value, sub, iconBg, iconColor, index }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.07 }}
      className="card p-5 sm:p-6"
    >
      <div className={clsx('w-11 h-11 rounded-2xl flex items-center justify-center mb-4', iconBg)}>
        <Icon className={clsx('w-5 h-5', iconColor)} strokeWidth={2} />
      </div>
      <p className="font-display text-3xl text-ink-900 dark:text-ink-50 leading-none mb-1">
        {value}
      </p>
      <p className="text-sm font-semibold text-ink-700 dark:text-ink-200">{label}</p>
      {sub && <p className="text-xs text-ink-500 dark:text-ink-400 mt-0.5">{sub}</p>}
    </motion.div>
  );
}

function SkeletonStat() {
  return (
    <div className="card p-5 sm:p-6">
      <div className="skeleton w-11 h-11 rounded-2xl mb-4" />
      <div className="skeleton h-8 w-16 mb-2" />
      <div className="skeleton h-4 w-28" />
    </div>
  );
}

export default function AnalyticsPage() {
  const { analytics, loading } = useAnalytics();

  const mostUsedTone = useMemo(() => getMostUsedTone(analytics), [analytics]);
  const last7Days = useMemo(() => getLast7Days(analytics), [analytics]);
  const streak = useMemo(() => getStreakDays(analytics), [analytics]);

  const toneChartData = [
    { name: 'Professional', value: analytics.toneUsage.professional, fill: '#3d3835' },
    { name: 'Friendly', value: analytics.toneUsage.friendly, fill: '#4a8552' },
    { name: 'Bold', value: analytics.toneUsage.bold, fill: '#f59e0b' },
  ];

  const tagChartData = [
    { name: 'Job', value: analytics.tagUsage.job, fill: '#6b6460' },
    { name: 'Internship', value: analytics.tagUsage.internship, fill: '#68a070' },
    { name: 'Freelance', value: analytics.tagUsage.freelance, fill: '#fbbf24' },
  ];

  const toneLabel = mostUsedTone.charAt(0).toUpperCase() + mostUsedTone.slice(1);

  const hasData = analytics.totalGenerated > 0;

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
              Analytics
            </h1>
            <p className="text-sm text-ink-600 dark:text-ink-300">
              Track your email activity and writing patterns
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-ink-100 dark:bg-ink-800 flex items-center justify-center mt-1">
            <BarChart3 className="w-5 h-5 text-ink-500 dark:text-ink-400" />
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {loading ? (
            [0,1,2,3].map(i => <SkeletonStat key={i} />)
          ) : (
            <>
              <StatCard
                icon={Zap}
                label="Emails Generated"
                value={analytics.totalGenerated}
                sub="All time"
                iconBg="bg-amber-100 dark:bg-amber-900/30"
                iconColor="text-amber-600 dark:text-amber-400"
                index={0}
              />
              <StatCard
                icon={BookMarked}
                label="Emails Saved"
                value={analytics.totalSaved}
                sub="In your library"
                iconBg="bg-sage-100 dark:bg-sage-900/30"
                iconColor="text-sage-600 dark:text-sage-400"
                index={1}
              />
              <StatCard
                icon={TrendingUp}
                label="Favourite Tone"
                value={toneLabel}
                sub="Most used"
                iconBg="bg-ink-100 dark:bg-ink-800"
                iconColor="text-ink-600 dark:text-ink-400"
                index={2}
              />
              <StatCard
                icon={Flame}
                label="Day Streak"
                value={`${streak}d`}
                sub="Consecutive active days"
                iconBg="bg-red-100 dark:bg-red-900/30"
                iconColor="text-red-500 dark:text-red-400"
                index={3}
              />
            </>
          )}
        </div>

        {/* Empty state */}
        {!loading && !hasData && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card p-16 flex flex-col items-center text-center"
          >
            <span className="text-6xl mb-5">📊</span>
            <h3 className="font-display text-2xl text-ink-700 dark:text-ink-300 mb-2">
              No data yet
            </h3>
            <p className="text-sm text-ink-600 dark:text-ink-300 max-w-xs leading-relaxed">
              Head to the generator and create your first email — your activity will appear here automatically.
            </p>
          </motion.div>
        )}

        {/* Charts — only shown when there's data */}
        {!loading && hasData && (
          <div className="space-y-6">
            {/* Activity chart full width */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <ChartComponent
                type="area"
                data={last7Days}
                title="Activity — Last 7 Days"
                description="Emails generated vs saved per day"
              />
            </motion.div>

            {/* Tone + Tag side by side */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <ChartComponent
                  type="bar"
                  data={toneChartData}
                  title="Tone Usage"
                  description="Which tone you reach for most"
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45 }}
              >
                <ChartComponent
                  type="bar"
                  data={tagChartData}
                  title="Email Type Breakdown"
                  description="Job vs internship vs freelance"
                />
              </motion.div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
