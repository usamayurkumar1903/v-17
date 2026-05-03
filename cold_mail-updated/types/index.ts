export type Tone = 'professional' | 'friendly' | 'bold';
export type EmailTag = 'job' | 'internship' | 'freelance';
export type EmploymentType = 'full-time' | 'part-time' | 'remote' | 'contract';

export interface ExperienceDuration {
  years: number;   // 0–10 (10 = "10+")
  months: number;  // 0–11
}

export interface EmailFormData {
  name: string;
  recipientName: string;
  company: string;
  role: string;
  skills: string;
  experience: ExperienceDuration;
  previousRole?: string;
  previousJobType?: 'full-time' | 'part-time' | 'internship' | 'contract' | '';
  tone: Tone;
  tag: EmailTag;
  employmentTypes: EmploymentType[];
  jobDescription?: string;
  jobSource?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  attachCv: boolean;
}

export interface GeneratedEmail {
  subject: string;
  body: string;
  suggestions: Suggestion[];
}

export interface Suggestion {
  type: 'warning' | 'tip' | 'improvement';
  message: string;
}

export interface SavedEmail {
  id: string;
  subject: string;
  body: string;
  formData: EmailFormData;
  createdAt: number;
  tag: EmailTag;
}

export interface AnalyticsData {
  totalGenerated: number;
  totalSaved: number;
  toneUsage: Record<Tone, number>;
  tagUsage: Record<EmailTag, number>;
  dailyActivity: DailyActivity[];
  lastUpdated: number;
}

export interface DailyActivity {
  date: string;
  generated: number;
  saved: number;
}

export interface ThemeContextType {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

export interface ModerationResult {
  safe: boolean;
  reason?: string;
}

