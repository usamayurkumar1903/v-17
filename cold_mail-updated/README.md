# Cold Email Personalizer

A production-grade PWA for generating highly personalized cold emails for job applications, internships, and freelance outreach.

## ✨ Features

- **Smart Email Generator** — Template engine with 4 variation slots per tone × experience level combination. No external API required.
- **Three Tones** — Professional, Friendly, and Bold — each with distinct opening hooks, value propositions, and CTAs.
- **Smart Suggestions** — Detects weak inputs (too few skills, missing JD, generic terms) and gives actionable tips.
- **IndexedDB Storage** — Offline-first email library with tag + search filtering.
- **Analytics Dashboard** — Activity charts, tone usage, streak counter, powered by Recharts.
- **Progressive Web App** — Installable, offline-capable, Lighthouse PWA 90+ ready.
- **Dark Mode** — No-FOUC theme system persisted to localStorage.
- **Keyboard Shortcut** — `⌘ Enter` / `Ctrl+Enter` to generate.

## 🚀 Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Open http://localhost:3000
```

## 🏗️ Production Build

```bash
npm run build
npm start
```

## ☁️ Deploy to Vercel

```bash
# Option 1: Vercel CLI
npx vercel --prod

# Option 2: Push to GitHub and import at vercel.com
```

## 📁 Project Structure

```
cold-email-personalizer/
├── app/
│   ├── layout.tsx          # Root layout, fonts, theme, SW registration
│   ├── globals.css         # Design tokens, Tailwind components
│   ├── page.tsx            # Email generator (home)
│   ├── saved/page.tsx      # Saved email library
│   └── analytics/page.tsx  # Analytics dashboard
│
├── components/
│   ├── EmailForm.tsx        # Full generator form
│   ├── EmailOutput.tsx      # Email display + actions
│   ├── SavedCard.tsx        # Library card component
│   ├── ChartComponent.tsx   # Recharts wrapper
│   ├── Skeleton.tsx         # Loading states
│   ├── Navbar.tsx           # Navigation with animated indicator
│   ├── ThemeToggle.tsx      # Animated sun/moon button
│   └── ThemeProvider.tsx    # Dark mode context
│
├── lib/
│   ├── emailGenerator.ts   # Core template engine (no API)
│   ├── storage.ts          # IndexedDB via idb
│   ├── analytics.ts        # Streak, 7-day, tone helpers
│   └── utils.ts            # cn() utility
│
├── hooks/
│   ├── useLocalStorage.ts  # SSR-safe localStorage hook
│   └── useAnalytics.ts     # Analytics read/write hook
│
├── types/index.ts          # All TypeScript types
│
└── public/
    ├── manifest.json       # PWA manifest
    ├── sw.js               # Service worker
    └── icons/              # App icons 192 + 512px
```

## 🎨 Design System

- **Fonts**: DM Serif Display (headings) + DM Sans (body) + DM Mono (code)
- **Palette**: Ink (neutral), Amber (accent/CTA), Sage (success/friendly)
- **Radius**: 2xl–5xl rounded cards
- **Motion**: Framer Motion for page transitions and micro-interactions

## 🔧 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 App Router |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Animation | Framer Motion |
| Charts | Recharts |
| Storage | IndexedDB (idb) |
| Notifications | react-hot-toast |
| Icons | Lucide React |
| Date Utils | date-fns |
| PWA | Custom Service Worker |

## 📱 PWA Installation

On mobile: tap the browser menu → "Add to Home Screen"  
On desktop (Chrome/Edge): click the install icon in the address bar

## 🔒 Privacy

All data is stored locally in your browser's IndexedDB. Nothing is sent to any server.
