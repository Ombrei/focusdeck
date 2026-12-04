import type { AppState, StudyCard, TrackId } from '../types/study';

const STORAGE_KEY = 'focusdeck_state_v1';

export function createDefaultState(): AppState {
  return {
    version: 1,
    progress: {},
    momentum: {
      activeDays: [],
      streakCount: 0,
      streakFreezes: 2,
      xp: 0,
      sessionsCompleted: 0,
      cardsReviewedToday: 0,
      lastActiveDate: null,
    },
    customCards: [],
    settings: {
      theme: 'dark',
      reducedMotion: false,
      deviceModePref: 'auto',
      preferredCodeLang: 'javascript',
    },
    examHistory: [],
    targetApplications: {},
  };
}

export function loadAppState(): AppState {
  const defaults = createDefaultState();
  if (typeof window === 'undefined') return defaults;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      version: 1,
      progress: parsed.progress ?? defaults.progress,
      momentum: {
        ...defaults.momentum,
        ...(parsed.momentum ?? {}),
        activeDays: Array.isArray(parsed.momentum?.activeDays)
          ? parsed.momentum.activeDays
          : defaults.momentum.activeDays,
      },
      customCards: Array.isArray(parsed.customCards) ? parsed.customCards : [],
      settings: {
        ...defaults.settings,
        ...(parsed.settings ?? {}),
      },
      examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
      targetApplications:
        parsed.targetApplications && typeof parsed.targetApplications === 'object'
          ? parsed.targetApplications
          : {},
    };
  } catch {
    return defaults;
  }
}

export function saveAppState(state: AppState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors cleanly
  }
}

export function parseImportedJsonState(jsonText: string): AppState | null {
  try {
    const parsed = JSON.parse(jsonText) as Partial<AppState>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (!parsed.progress && !parsed.momentum && !parsed.customCards) return null;
    const defaults = createDefaultState();
    return {
      version: 1,
      progress: parsed.progress ?? {},
      momentum: { ...defaults.momentum, ...(parsed.momentum ?? {}) },
      customCards: Array.isArray(parsed.customCards) ? parsed.customCards : [],
      settings: { ...defaults.settings, ...(parsed.settings ?? {}) },
      examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
      targetApplications:
        parsed.targetApplications && typeof parsed.targetApplications === 'object'
          ? parsed.targetApplications
          : {},
    };
  } catch {
    return null;
  }
}

/**
 * Parses a simple Markdown deck into StudyCards.
 * Format:
 * ## Card Title
 * Domain: Security
 * TLDR: One-sentence summary
 * Q: Question prompt
 * A: Flashcard answer
 * (or MCQ options:)
 * - [ ] Wrong option
 * - [x] Correct option
 */
export function parseMarkdownDeck(
  markdown: string,
  track: TrackId = 'custom',
): StudyCard[] {
  const sections = markdown
    .split(/^##\s+/m)
    .map((s) => s.trim())
    .filter(Boolean);

  const cards: StudyCard[] = [];
  const baseStamp = Date.now();

  sections.forEach((section, idx) => {
    const lines = section.split(/\r?\n/);
    const title = lines[0]?.trim();
    if (!title) return;

    let domain = 'Custom Notes';
    let tldr = '';
    let question = '';
    let answer = '';
    let explanation = '';
    const mcqOptions: { text: string; correct: boolean }[] = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      if (/^Domain:/i.test(line)) {
        domain = line.replace(/^Domain:/i, '').trim() || domain;
      } else if (/^TLDR:/i.test(line)) {
        tldr = line.replace(/^TLDR:/i, '').trim();
      } else if (/^Q:/i.test(line)) {
        question = line.replace(/^Q:/i, '').trim();
      } else if (/^A:/i.test(line)) {
        answer = line.replace(/^A:/i, '').trim();
      } else if (/^Explanation:/i.test(line)) {
        explanation = line.replace(/^Explanation:/i, '').trim();
      } else {
        const mcqMatch = line.match(/^-\s*\[([ xX])\]\s*(.+)$/);
        if (mcqMatch) {
          mcqOptions.push({
            correct: mcqMatch[1].toLowerCase() === 'x',
            text: mcqMatch[2].trim(),
          });
        }
      }
    }

    if (!question && !tldr && !answer) return;

    const id = `custom-${baseStamp}-${idx}-${title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 24)}`;

    const safeTldr = tldr || answer || title;
    const safeQuestion = question || `Explain the key idea behind: ${title}`;

    if (mcqOptions.length >= 2 && mcqOptions.some((o) => o.correct)) {
      const correctIndex = mcqOptions.findIndex((o) => o.correct);
      cards.push({
        id,
        track,
        domain,
        title,
        difficulty: 'foundations',
        isCustom: true,
        microNote: {
          tldr: safeTldr,
          mentalModel: safeTldr,
          keyPoints: [safeTldr],
          example: explanation || `Focus on: ${mcqOptions[correctIndex].text}`,
        },
        recall: {
          kind: 'mcq',
          prompt: safeQuestion,
          options: mcqOptions.map((o) => o.text),
          correctIndex,
          explanation:
            explanation || `Correct choice: ${mcqOptions[correctIndex].text}`,
          hints: [`Check domain: ${domain}`],
        },
      });
    } else {
      const safeAnswer = answer || safeTldr;
      cards.push({
        id,
        track,
        domain,
        title,
        difficulty: 'foundations',
        isCustom: true,
        microNote: {
          tldr: safeTldr,
          mentalModel: safeTldr,
          keyPoints: [safeAnswer],
          example: explanation || safeAnswer,
        },
        recall: {
          kind: 'flashcard',
          prompt: safeQuestion,
          answer: safeAnswer,
          explanation: explanation || safeAnswer,
          hints: [`Domain: ${domain}`],
        },
      });
    }
  });

  return cards;
}
