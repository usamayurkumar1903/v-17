import { openDB, type IDBPDatabase } from 'idb';
import type { SavedEmail, AnalyticsData, Tone, EmailTag } from '@/types';
import { getLocalDateStr } from './analytics';

const DB_NAME = 'cold-email-db';
const DB_VERSION = 1;

async function getDB(): Promise<IDBPDatabase> {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('emails')) {
        const emailStore = db.createObjectStore('emails', { keyPath: 'id' });
        emailStore.createIndex('createdAt', 'createdAt');
        emailStore.createIndex('tag', 'tag');
      }
      if (!db.objectStoreNames.contains('analytics')) {
        db.createObjectStore('analytics', { keyPath: 'id' });
      }
    },
  });
}

// ─── Emails ───────────────────────────────────────────────────────────────────
export async function saveEmail(email: SavedEmail): Promise<void> {
  const db = await getDB();
  await db.put('emails', email);
}

export async function getAllEmails(): Promise<SavedEmail[]> {
  const db = await getDB();
  const all = await db.getAll('emails');
  return all.sort((a, b) => b.createdAt - a.createdAt);
}

export async function deleteEmail(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('emails', id);
}

export async function getEmailsByTag(tag: EmailTag): Promise<SavedEmail[]> {
  const db = await getDB();
  const index = db.transaction('emails').store.index('tag');
  const all = await index.getAll(tag);
  return all.sort((a, b) => b.createdAt - a.createdAt);
}

// ─── Analytics ────────────────────────────────────────────────────────────────
const ANALYTICS_KEY = 'main';

export async function getAnalytics(): Promise<AnalyticsData> {
  const db = await getDB();
  const data = await db.get('analytics', ANALYTICS_KEY);
  if (data) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id: _id, ...analytics } = data as AnalyticsData & { id: string };
    return analytics;
  }

  const initial: AnalyticsData = {
    totalGenerated: 0,
    totalSaved: 0,
    toneUsage: { professional: 0, friendly: 0, bold: 0 },
    tagUsage: { job: 0, internship: 0, freelance: 0 },
    dailyActivity: [],
    lastUpdated: Date.now(),
  };
  await db.put('analytics', { ...initial, id: ANALYTICS_KEY });
  return initial;
}

export async function recordGeneration(tone: Tone, tag: EmailTag): Promise<void> {
  const db = await getDB();
  const analytics = await getAnalytics();
  const today = getLocalDateStr(); // ← local timezone, not UTC

  const dayIdx = analytics.dailyActivity.findIndex(d => d.date === today);
  if (dayIdx >= 0) {
    analytics.dailyActivity[dayIdx].generated += 1;
  } else {
    analytics.dailyActivity.push({ date: today, generated: 1, saved: 0 });
    if (analytics.dailyActivity.length > 30) {
      analytics.dailyActivity.sort((a, b) => a.date.localeCompare(b.date));
      analytics.dailyActivity.shift();
    }
  }

  await db.put('analytics', {
    ...analytics,
    id: ANALYTICS_KEY,
    totalGenerated: analytics.totalGenerated + 1,
    toneUsage: {
      ...analytics.toneUsage,
      [tone]: (analytics.toneUsage[tone] ?? 0) + 1,
    },
    tagUsage: {
      ...analytics.tagUsage,
      [tag]: (analytics.tagUsage[tag] ?? 0) + 1,
    },
    lastUpdated: Date.now(),
  });
}

export async function recordSave(tag: EmailTag): Promise<void> {
  const db = await getDB();
  const analytics = await getAnalytics();
  const today = getLocalDateStr(); // ← local timezone, not UTC

  const dayIdx = analytics.dailyActivity.findIndex(d => d.date === today);
  if (dayIdx >= 0) {
    analytics.dailyActivity[dayIdx].saved += 1;
  } else {
    analytics.dailyActivity.push({ date: today, generated: 0, saved: 1 });
  }

  await db.put('analytics', {
    ...analytics,
    id: ANALYTICS_KEY,
    totalSaved: analytics.totalSaved + 1,
    lastUpdated: Date.now(),
  });
}
