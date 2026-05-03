'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// ─── Animated envelope SVG ────────────────────────────────────────────────────

function EnvelopeAnimation() {
  return (
    <div className="relative w-20 h-20">
      {/* Envelope body */}
      <motion.div
        className="absolute inset-0 bg-white dark:bg-ink-800 rounded-xl border-2 border-amber-400 shadow-lg shadow-amber-200/40 dark:shadow-amber-900/30"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      />

      {/* Envelope flap */}
      <motion.div
        className="absolute top-0 left-0 right-0 h-10 overflow-hidden"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: [0, 1, 1, 0] }}
        transition={{ duration: 2, times: [0, 0.3, 0.7, 1], repeat: Infinity, repeatDelay: 0.5 }}
        style={{ transformOrigin: 'top' }}
      >
        <svg viewBox="0 0 80 40" className="w-full" fill="none">
          <path d="M0 0 L40 28 L80 0" fill="#f59e0b" opacity="0.9" />
        </svg>
      </motion.div>

      {/* Letter flying out */}
      <motion.div
        className="absolute left-1/2 -translate-x-1/2 w-10 h-8 bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 rounded-md"
        initial={{ y: 12, opacity: 0 }}
        animate={{ y: [-4, -28, -28, 12], opacity: [0, 1, 1, 0] }}
        transition={{ duration: 2, times: [0, 0.3, 0.7, 1], repeat: Infinity, repeatDelay: 0.5 }}
        style={{ bottom: 8 }}
      >
        {/* Lines on letter */}
        <div className="p-1.5 space-y-1">
          <div className="h-0.5 bg-amber-300/60 dark:bg-amber-600/60 rounded w-full" />
          <div className="h-0.5 bg-amber-300/60 dark:bg-amber-600/60 rounded w-4/5" />
          <div className="h-0.5 bg-amber-300/60 dark:bg-amber-600/60 rounded w-3/5" />
        </div>
      </motion.div>

      {/* Sparkle dots */}
      {[
        { x: -12, y: -8,  delay: 0.1  },
        { x:  16, y: -16, delay: 0.3  },
        { x: -16, y: -20, delay: 0.5  },
        { x:  20, y: -6,  delay: 0.7  },
      ].map((dot, i) => (
        <motion.div
          key={i}
          className="absolute w-1.5 h-1.5 rounded-full bg-amber-400"
          style={{ left: '50%', top: '30%' }}
          initial={{ opacity: 0, x: 0, y: 0, scale: 0 }}
          animate={{
            opacity: [0, 1, 0],
            x:       [0, dot.x],
            y:       [0, dot.y],
            scale:   [0, 1, 0],
          }}
          transition={{ duration: 1.2, delay: dot.delay, repeat: Infinity, repeatDelay: 1.3 }}
        />
      ))}
    </div>
  );
}

// ─── Loading messages cycling ─────────────────────────────────────────────────

const MESSAGES = [
  'Warming up the inbox…',
  'Sharpening your words…',
  'Calibrating tone engine…',
  'Almost ready to personalise…',
];

// ─── Main MailLoader component ────────────────────────────────────────────────

interface MailLoaderProps {
  /** Duration in ms before the loader hides itself. Default: 2200 */
  duration?: number;
}

export function MailLoader({ duration = 2200 }: MailLoaderProps) {
  const [visible, setVisible]   = useState(true);
  const [msgIndex, setMsgIndex] = useState(0);

  // Cycle messages
  useEffect(() => {
    const t = setInterval(() => {
      setMsgIndex(i => (i + 1) % MESSAGES.length);
    }, 600);
    return () => clearInterval(t);
  }, []);

  // Auto-dismiss
  useEffect(() => {
    const t = setTimeout(() => setVisible(false), duration);
    return () => clearTimeout(t);
  }, [duration]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="mail-loader"
          className="fixed inset-0 z-[20000] flex flex-col items-center justify-center bg-white dark:bg-ink-950"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Background pattern */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {Array.from({ length: 6 }).map((_, i) => (
              <motion.div
                key={i}
                className="absolute text-amber-100 dark:text-amber-950 select-none text-5xl"
                style={{
                  left: `${10 + i * 16}%`,
                  top:  `${15 + (i % 3) * 30}%`,
                }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: [0, 0.6, 0], y: [10, -10] }}
                transition={{ duration: 3, delay: i * 0.4, repeat: Infinity }}
              >
                ✉
              </motion.div>
            ))}
          </div>

          {/* Centre content */}
          <div className="relative flex flex-col items-center gap-6">
            <EnvelopeAnimation />

            {/* Brand */}
            <div className="text-center">
              <h1 className="font-display text-xl font-bold text-ink-900 dark:text-ink-50 mb-1">
                Cold Email <span className="text-amber-500">Personalizer</span>
              </h1>

              {/* Cycling message */}
              <div className="h-5 overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={msgIndex}
                    className="text-sm text-ink-500 dark:text-ink-400"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25 }}
                  >
                    {MESSAGES[msgIndex]}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>

            {/* Progress bar */}
            <div className="w-36 h-0.5 rounded-full bg-ink-100 dark:bg-ink-800 overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-400"
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: duration / 1000, ease: 'linear' }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
