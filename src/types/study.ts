export type TrackId = 'dsa' | 'github' | 'cybersec' | 'custom';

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
  examId: 'github' | 'cybersec' | 'dsa';
  date: number;
  correct: number;
  total: number;
  domainBreakdown: DomainScore[];
  missedCardIds: string[];
}

export interface AppState {
  version: 1;
  progress: Record<string, CardProgress>;
  momentum: MomentumState;
  customCards: StudyCard[];
  settings: UserSettings;
  examHistory: ExamAttempt[];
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
