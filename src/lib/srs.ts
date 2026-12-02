import type {
  CardProgress,
  EnergyLevel,
  MomentumState,
  Rating,
  StudyCard,
  TrackId,
} from '../types/study';

export const DAY_MS = 24 * 60 * 60 * 1000;
export const MINUTE_MS = 60 * 1000;

export const ENERGY_PRESETS: Record<
  EnergyLevel,
  { label: string; minutes: number; cap: number; subtitle: string }
> = {
  low: {
    label: 'Low Fog',
    minutes: 3,
    cap: 5,
    subtitle: '5 quick-win cards · zero pressure',
  },
  steady: {
    label: 'Steady',
    minutes: 7,
    cap: 10,
    subtitle: '10 cards · Learn-then-Recall mix',
  },
  hyperfocus: {
    label: 'Hyperfocus',
    minutes: 15,
    cap: 20,
    subtitle: '20 cards · deep multi-concept sprint',
  },
};

export function toLocalDateKey(ts: number): string {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function diffCalendarDays(fromDateKey: string, toDateKey: string): number {
  const [fy, fm, fd] = fromDateKey.split('-').map(Number);
  const [ty, tm, td] = toDateKey.split('-').map(Number);
  const fromUtc = Date.UTC(fy, fm - 1, fd);
  const toUtc = Date.UTC(ty, tm - 1, td);
  return Math.round((toUtc - fromUtc) / DAY_MS);
}

/**
 * Schedules the next review interval using a gentle SM-2 variant.
 */
export function scheduleCard(
  prev: CardProgress | undefined,
  cardId: string,
  rating: Rating,
  now: number = Date.now(),
): CardProgress {
  const baseEase = prev?.easeFactor ?? 2.5;
  const prevReps = prev?.repetitions ?? 0;
  const prevInterval = prev?.intervalDays ?? 0;
  const prevLapses = prev?.lapses ?? 0;

  let repetitions = prevReps;
  let intervalDays = prevInterval;
  let easeFactor = baseEase;
  let lapses = prevLapses;
  let nextReviewAt = now;

  if (rating === 'again') {
    repetitions = 0;
    intervalDays = 0;
    easeFactor = Math.max(1.3, Number((baseEase - 0.2).toFixed(2)));
    lapses += 1;
    nextReviewAt = now + 10 * MINUTE_MS;
  } else if (rating === 'hard') {
    repetitions = prevReps + 1;
    if (prevReps === 0) {
      intervalDays = 1;
    } else {
      intervalDays = Math.max(1, Math.round(Math.max(1, prevInterval) * 1.2));
    }
    easeFactor = Math.max(1.3, Number((baseEase - 0.14).toFixed(2)));
    nextReviewAt = now + intervalDays * DAY_MS;
  } else if (rating === 'good') {
    repetitions = prevReps + 1;
    if (prevReps === 0) {
      intervalDays = 1;
    } else if (prevReps === 1) {
      intervalDays = 3;
    } else {
      intervalDays = Math.max(2, Math.round(prevInterval * baseEase));
    }
    nextReviewAt = now + intervalDays * DAY_MS;
  } else {
    // easy
    repetitions = prevReps + 1;
    if (prevReps === 0) {
      intervalDays = 3;
    } else if (prevReps === 1) {
      intervalDays = 6;
    } else {
      intervalDays = Math.max(4, Math.round(prevInterval * baseEase * 1.3));
    }
    easeFactor = Math.min(2.8, Number((baseEase + 0.1).toFixed(2)));
    nextReviewAt = now + intervalDays * DAY_MS;
  }

  return {
    cardId,
    seenMicroNote: true,
    repetitions,
    easeFactor,
    intervalDays,
    nextReviewAt,
    lastReviewedAt: now,
    lapses,
    lastRating: rating,
  };
}

export function previewRatingInterval(
  prev: CardProgress | undefined,
  rating: Rating,
): string {
  if (rating === 'again') return '10m';
  const simulated = scheduleCard(prev, prev?.cardId ?? 'preview', rating, 0);
  const days = Math.max(1, simulated.intervalDays);
  return `${days}d`;
}

export function getOverdueCards(
  cards: StudyCard[],
  progress: Record<string, CardProgress>,
  now: number = Date.now(),
): StudyCard[] {
  return cards
    .filter((card) => {
      const p = progress[card.id];
      return Boolean(p && p.lastReviewedAt > 0 && p.nextReviewAt <= now);
    })
    .sort((a, b) => progress[a.id].nextReviewAt - progress[b.id].nextReviewAt);
}

/**
 * ADHD wall-of-doom prevention: keeps at most `maxDueToday` overdue cards due now
 * and gently spreads the rest across the next 1..5 days.
 */
export function trimOverdueBacklog(
  progress: Record<string, CardProgress>,
  maxDueToday: number = 8,
  now: number = Date.now(),
): Record<string, CardProgress> {
  const overdueEntries = Object.values(progress)
    .filter((p) => p.lastReviewedAt > 0 && p.nextReviewAt <= now)
    .sort((a, b) => a.nextReviewAt - b.nextReviewAt);

  if (overdueEntries.length <= maxDueToday) {
    return progress;
  }

  const nextProgress: Record<string, CardProgress> = { ...progress };
  const excess = overdueEntries.slice(maxDueToday);

  excess.forEach((entry, index) => {
    const spreadDays = (index % 5) + 1;
    nextProgress[entry.cardId] = {
      ...entry,
      nextReviewAt: now + spreadDays * DAY_MS,
    };
  });

  return nextProgress;
}

function interleaveByTrack(cards: StudyCard[]): StudyCard[] {
  const buckets = new Map<TrackId, StudyCard[]>();
  for (const card of cards) {
    const list = buckets.get(card.track) ?? [];
    list.push(card);
    buckets.set(card.track, list);
  }
  const result: StudyCard[] = [];
  let added = true;
  while (added) {
    added = false;
    for (const [, list] of buckets) {
      const next = list.shift();
      if (next) {
        result.push(next);
        added = true;
      }
    }
  }
  return result;
}

/**
 * Builds an energy-capped focus queue balancing due reviews (~60%) and fresh cards (~40%).
 */
export function buildSessionQueue(
  allCards: StudyCard[],
  progress: Record<string, CardProgress>,
  options: {
    trackFilter: TrackId | 'all';
    energy: EnergyLevel;
    now?: number;
    priorityCardIds?: string[];
  },
): StudyCard[] {
  const now = options.now ?? Date.now();
  const cap = ENERGY_PRESETS[options.energy].cap;

  const pool =
    options.trackFilter === 'all'
      ? allCards
      : allCards.filter((c) => c.track === options.trackFilter);

  if (pool.length === 0) return [];

  const chosenIds = new Set<string>();
  const picked: StudyCard[] = [];

  if (options.priorityCardIds && options.priorityCardIds.length > 0) {
    const byId = new Map(pool.map((c) => [c.id, c]));
    for (const id of options.priorityCardIds) {
      const card = byId.get(id);
      if (card && !chosenIds.has(card.id) && picked.length < cap) {
        picked.push(card);
        chosenIds.add(card.id);
      }
    }
  }

  const remainingCap = cap - picked.length;
  if (remainingCap <= 0) return picked;

  let due = pool
    .filter((c) => {
      if (chosenIds.has(c.id)) return false;
      const p = progress[c.id];
      return Boolean(p && p.lastReviewedAt > 0 && p.nextReviewAt <= now);
    })
    .sort((a, b) => progress[a.id].nextReviewAt - progress[b.id].nextReviewAt);

  let fresh = pool.filter((c) => {
    if (chosenIds.has(c.id)) return false;
    const p = progress[c.id];
    return !p || p.lastReviewedAt === 0;
  });

  // On Low Fog energy, prefer non-coding or foundational quick-win cards first
  if (options.energy === 'low') {
    const scoreLightness = (c: StudyCard) =>
      (c.codeChallenge ? 2 : 0) + (c.difficulty === 'foundations' ? 0 : 1);
    due = [...due].sort((a, b) => scoreLightness(a) - scoreLightness(b));
    fresh = [...fresh].sort((a, b) => scoreLightness(a) - scoreLightness(b));
  }

  if (options.trackFilter === 'all') {
    due = interleaveByTrack(due);
    fresh = interleaveByTrack(fresh);
  }

  const targetDue = Math.min(due.length, Math.ceil(remainingCap * 0.6));
  const selectedDue = due.slice(0, targetDue);
  selectedDue.forEach((c) => chosenIds.add(c.id));

  const slotsLeftAfterDue = remainingCap - selectedDue.length;
  const selectedFresh = fresh.slice(0, slotsLeftAfterDue);
  selectedFresh.forEach((c) => chosenIds.add(c.id));

  const combined = [...selectedDue, ...selectedFresh];

  // Fill any leftover slots from remaining due or upcoming scheduled cards so user gets a full sprint if desired
  if (combined.length < remainingCap) {
    const overflowDue = due.slice(targetDue);
    for (const c of overflowDue) {
      if (combined.length >= remainingCap) break;
      if (!chosenIds.has(c.id)) {
        combined.push(c);
        chosenIds.add(c.id);
      }
    }
  }

  if (combined.length < remainingCap) {
    const upcoming = pool
      .filter((c) => !chosenIds.has(c.id))
      .sort((a, b) => {
        const pa = progress[a.id]?.nextReviewAt ?? Number.MAX_SAFE_INTEGER;
        const pb = progress[b.id]?.nextReviewAt ?? Number.MAX_SAFE_INTEGER;
        return pa - pb;
      });
    for (const c of upcoming) {
      if (combined.length >= remainingCap) break;
      combined.push(c);
      chosenIds.add(c.id);
    }
  }

  return [...picked, ...combined];
}

/**
 * Powers the ADHD "Bored? Switch Track" novelty swap without ending the session.
 */
export function pickNoveltySwapCard(
  allCards: StudyCard[],
  progress: Record<string, CardProgress>,
  currentTrack: TrackId,
  excludeIds: Set<string>,
  now: number = Date.now(),
): StudyCard | null {
  const otherTrackCards = allCards.filter(
    (c) => c.track !== currentTrack && !excludeIds.has(c.id),
  );
  if (otherTrackCards.length === 0) return null;

  const due = otherTrackCards.find((c) => {
    const p = progress[c.id];
    return Boolean(p && p.lastReviewedAt > 0 && p.nextReviewAt <= now);
  });
  if (due) return due;

  const fresh = otherTrackCards.find((c) => !progress[c.id]);
  if (fresh) return fresh;

  return otherTrackCards[0];
}

/**
 * Guilt-free streak & momentum update: auto-applies freeze shields for 1-2 missed days,
 * earns a new freeze shield every 3 active days (up to 5).
 */
export function updateMomentumOnReview(
  momentum: MomentumState,
  xpGain: number,
  now: number = Date.now(),
): { momentum: MomentumState; usedFreeze: boolean; earnedFreeze: boolean } {
  const today = toLocalDateKey(now);
  const activeSet = new Set(momentum.activeDays);
  const alreadyActiveToday = activeSet.has(today);

  let streakCount = momentum.streakCount;
  let streakFreezes = momentum.streakFreezes;
  let cardsReviewedToday = alreadyActiveToday ? momentum.cardsReviewedToday + 1 : 1;
  let usedFreeze = false;
  let earnedFreeze = false;

  if (!alreadyActiveToday) {
    activeSet.add(today);
    if (!momentum.lastActiveDate) {
      streakCount = 1;
    } else {
      const gap = diffCalendarDays(momentum.lastActiveDate, today);
      if (gap <= 1) {
        streakCount = momentum.streakCount + 1;
      } else {
        const missedDays = gap - 1;
        if (streakFreezes >= missedDays) {
          streakFreezes -= missedDays;
          streakCount = momentum.streakCount + 1;
          usedFreeze = true;
        } else {
          // Gentle restart at 1 without negative counters
          streakCount = 1;
        }
      }
    }

    if (activeSet.size % 3 === 0 && streakFreezes < 5) {
      streakFreezes += 1;
      earnedFreeze = true;
    }
  }

  return {
    momentum: {
      ...momentum,
      activeDays: Array.from(activeSet).sort(),
      streakCount,
      streakFreezes,
      xp: momentum.xp + xpGain,
      cardsReviewedToday,
      lastActiveDate: today,
    },
    usedFreeze,
    earnedFreeze,
  };
}
