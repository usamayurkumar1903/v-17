import type { ModerationResult } from '@/types';

// ─── Blocked term lists ───────────────────────────────────────────────────────
const EXPLICIT_TERMS: string[] = [
  'sex', 'sexy', 'porn', 'nude', 'naked', 'xxx', 'adult content',
  'escort', 'prostitut', 'OnlyFans', 'cam girl', 'strip club',
  'fuck', 'shit', 'asshole', 'bitch', 'cunt', 'dick', 'cock', 'pussy',
  'nigger', 'faggot', 'kike', 'spic', 'chink',
];

const ILLEGAL_TERMS: string[] = [
  'drug dealer', 'sell drugs', 'cocaine', 'heroin', 'meth', 'fentanyl',
  'money laundering', 'wire fraud', 'ponzi', 'scam', 'phishing',
  'hack', 'malware', 'ransomware', 'steal data', 'data theft',
  'weapon', 'bomb', 'explosive', 'assassin', 'murder', 'kill',
  'child porn', 'CSAM', 'underage',
];

const SPAM_PATTERNS: string[] = [
  'make money fast', 'get rich quick', 'guaranteed income',
  'work from home instantly', 'no experience needed earn',
  'click here now', 'limited time offer',
];

function normalize(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function containsAny(text: string, terms: string[]): string | null {
  const norm = normalize(text);
  for (const term of terms) {
    if (norm.includes(normalize(term))) return term;
  }
  return null;
}

export function moderateInput(data: {
  name?: string;
  company?: string;
  role?: string;
  skills?: string;
  jobDescription?: string;
  hiringManagerName?: string; // kept for backward compat — maps to recipientName
}): ModerationResult {
  const fields = [
    data.name ?? '',
    data.company ?? '',
    data.role ?? '',
    data.skills ?? '',
    data.jobDescription ?? '',
    data.hiringManagerName ?? '',
  ];

  const combined = fields.join(' ');

  const explicit = containsAny(combined, EXPLICIT_TERMS);
  if (explicit) {
    return {
      safe: false,
      reason: 'Please enter professional and appropriate content. Explicit language is not permitted.',
    };
  }

  const illegal = containsAny(combined, ILLEGAL_TERMS);
  if (illegal) {
    return {
      safe: false,
      reason: 'Please enter professional and appropriate content. This tool is for legitimate job outreach only.',
    };
  }

  const spam = containsAny(combined, SPAM_PATTERNS);
  if (spam) {
    return {
      safe: false,
      reason: 'This content resembles spam patterns. Please describe a real role and company.',
    };
  }

  // Minimum field quality checks
  if (data.role && data.role.trim().length < 2) {
    return { safe: false, reason: 'Role must be at least 2 characters.' };
  }

  if (data.company && data.company.trim().length < 2) {
    return { safe: false, reason: 'Company name must be at least 2 characters.' };
  }

  return { safe: true };
}

export function moderateOutput(body: string): ModerationResult {
  const explicit = containsAny(body, EXPLICIT_TERMS);
  if (explicit) {
    return {
      safe: false,
      reason: 'Generated content was flagged. Please adjust your inputs and try again.',
    };
  }
  return { safe: true };
}
