export type TrackId =
  | 'dsa'
  | 'github'
  | 'cybersec'
  | 'resume'
  | 'fullstack'
  | 'interview'
  | 'custom';

export type EnergyLevel = 'low' | 'steady' | 'hyperfocus';

export type DeviceModePreference = 'auto' | 'mobile' | 'desktop';
export type EffectiveDeviceMode = 'mobile' | 'desktop';

export type ThemeMode = 'dark' | 'light';

export type Rating = 'again' | 'hard' | 'good' | 'easy';

export interface MicroNote {
  tldr: string;
  mentalModel: string;
  keyPoints: string[];
  example: string;
  watchOut?: string;
}

export type RecallChallenge =
  | {
      kind: 'mcq';
      prompt: string;
      codeSnippet?: string;
      options: string[];
      correctIndex: number;
      explanation: string;
      hints: string[];
    }
  | {
      kind: 'flashcard';
      prompt: string;
      answer: string;
      explanation: string;
      hints: string[];
    }
  | {
      kind: 'parsons';
      prompt: string;
      blocks: string[];
      distractorBlocks?: string[];
      explanation: string;
      hints: string[];
    }
  | {
      kind: 'interview';
      prompt: string;
      targetSeconds: 60 | 90 | 120;
      frameworkLabel?: string;
      rubricPoints: string[];
      modelAnswer: string;
      followUps: { question: string; tip: string }[];
      explanation: string;
      hints: string[];
    };

export interface CodeTestCase {
  args: unknown[];
  expected: unknown;
  label: string;
}

export interface CodeChallenge {
  prompt: string;
  fnName: string;
  starterJs: string;
  starterPy: string;
  solutionJs: string;
  solutionPy: string;
  testCases: CodeTestCase[];
  hints: string[];
  bigO: string;
}

export interface StudyCard {
  id: string;
  track: TrackId;
  domain: string;
  title: string;
  difficulty: 'foundations' | 'intermediate' | 'applied';
  microNote: MicroNote;
  recall: RecallChallenge;
  codeChallenge?: CodeChallenge;
  isCustom?: boolean;
}

export interface CardProgress {
  cardId: string;
  seenMicroNote: boolean;
  repetitions: number;
  easeFactor: number;
  intervalDays: number;
  nextReviewAt: number;
  lastReviewedAt: number;
  lapses: number;
  lastRating?: Rating;
}

export interface MomentumState {
  activeDays: string[];
  streakCount: number;
  streakFreezes: number;
  xp: number;
  sessionsCompleted: number;
  cardsReviewedToday: number;
  lastActiveDate: string | null;
}

export interface GistSyncConfig {
  token: string;
  gistId: string;
  lastSyncedAt: number | null;
  autoSync: boolean;
}

export interface UserSettings {
  theme: ThemeMode;
  reducedMotion: boolean;
  deviceModePref: DeviceModePreference;
  preferredCodeLang: 'javascript' | 'python';
  gistSync?: GistSyncConfig;
}

export interface DomainScore {
  domain: string;
  correct: number;
  total: number;
}

export interface ExamAttempt {
  id: string;
  examId: 'github' | 'cybersec' | 'dsa' | 'resume' | 'fullstack';
  date: number;
  correct: number;
  total: number;
  domainBreakdown: DomainScore[];
  missedCardIds: string[];
}

export type ApplicationStatus = 'to_apply' | 'applied' | 'interview' | 'offer';

export interface TargetApplicationState {
  status: ApplicationStatus;
  updatedAt: number;
}

export type PayConfidence = 'confirmed' | 'typically_paid' | 'verify_pay';

export interface PaidInternshipTarget {
  id: string;
  company: string;
  role: string;
  tier: 'confirmed_paid' | 'tier1_paid' | 'tier2_paid';
  payLabel: string;
  payConfidence: PayConfidence;
  setup: string;
  recommendedResume: 'swe' | 'it_sec';
  resumeDocUrl: string;
  keyValue: string;
  flag?: string;
  focusTracks: TrackId[];
  priorityCardIds: string[];
}

export interface AppState {
  version: 1;
  progress: Record<string, CardProgress>;
  momentum: MomentumState;
  customCards: StudyCard[];
  settings: UserSettings;
  examHistory: ExamAttempt[];
  targetApplications?: Record<string, TargetApplicationState>;
}

export interface ExamDomainSpec {
  name: string;
  weightPercent: number;
  description: string;
}

export interface TrackMeta {
  id: TrackId;
  label: string;
  shortLabel: string;
  description: string;
  accentHex: string;
}
