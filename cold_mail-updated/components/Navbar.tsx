'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { Mail, BookMarked, BarChart3 } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { TourButton } from './AppTour';
import { clsx } from 'clsx';

const NAV_LINKS = [
  { href: '/', label: 'Generate', icon: Mail },
  { href: '/saved', label: 'Saved', icon: BookMarked },
  { href: '/analytics', label: 'Analytics', icon: BarChart3 },
];

export function Navbar() {
  const pathname = usePathname();

  const handleTourStart = () => {
    try { localStorage.removeItem('cold_email_tour_seen'); } catch { /* noop */ }
    window.dispatchEvent(new CustomEvent('start-tour'));
  };

  return (
    <header className="sticky top-0 z-50 bg-ink-50/80 dark:bg-ink-950/80 backdrop-blur-xl border-b border-ink-100 dark:border-ink-800/60">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-xl bg-ink-900 dark:bg-amber-500 flex items-center justify-center transition-colors duration-200">
            <Mail className="w-4 h-4 text-white dark:text-ink-900" strokeWidth={2} />
          </div>
          <span className="font-display text-lg text-ink-900 dark:text-ink-50 hidden sm:block">
            Cold Email <span className="text-amber-600 dark:text-amber-400">Personalizer</span>
          </span>
        </Link>

        {/* Nav */}
        <nav className="flex items-center gap-1">
          {NAV_LINKS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={clsx(
                  'relative flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors duration-150',
                  active
                    ? 'text-ink-900 dark:text-ink-50'
                    : 'text-ink-500 dark:text-ink-400 hover:text-ink-800 dark:hover:text-ink-200 hover:bg-ink-100 dark:hover:bg-ink-800'
                )}
              >
                <Icon className="w-4 h-4" strokeWidth={active ? 2.5 : 2} />
                <span className="hidden sm:block">{label}</span>
                {active && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute inset-0 bg-ink-100 dark:bg-ink-800 rounded-xl -z-10"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1">
          <TourButton onStart={handleTourStart} />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
