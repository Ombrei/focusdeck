import { describe, expect, it } from 'vitest';
import { BUILT_IN_CARDS } from '../../data';
import { mergeAppStates } from '../gistSync';
import {
  DAY_MS,
  buildSessionQueue,
  pickNoveltySwapCard,
  scheduleCard,
  trimOverdueBacklog,
  updateMomentumOnReview,
} from '../srs';
import { createDefaultState } from '../storage';
import type { CardProgress } from '../../types/study';

describe('SRS & ADHD Queue Engine', () => {
  it('schedules intervals smoothly across again / hard / good / easy', () => {
    const now = 1_700_000_000_000;
    const p1 = scheduleCard(undefined, 'c1', 'good', now);
    expect(p1.repetitions).toBe(1);
    expect(p1.intervalDays).toBe(1);

    const p2 = scheduleCard(p1, 'c1', 'good', now + DAY_MS);
    expect(p2.repetitions).toBe(2);
    expect(p2.intervalDays).toBe(3);

    const pEasy = scheduleCard(p2, 'c1', 'easy', now + 4 * DAY_MS);
    expect(pEasy.intervalDays).toBeGreaterThan(p2.intervalDays);

    const pAgain = scheduleCard(pEasy, 'c1', 'again', now + 10 * DAY_MS);
    expect(pAgain.repetitions).toBe(0);
    expect(pAgain.lapses).toBe(1);
    expect(pAgain.nextReviewAt).toBe(now + 10 * DAY_MS + 10 * 60 * 1000);
  });

  it('caps session queue strictly by energy level (5 / 10 / 20)', () => {
    const low = buildSessionQueue(BUILT_IN_CARDS, {}, {
      trackFilter: 'all',
      energy: 'low',
    });
    const steady = buildSessionQueue(BUILT_IN_CARDS, {}, {
      trackFilter: 'all',
      energy: 'steady',
    });
    const hyper = buildSessionQueue(BUILT_IN_CARDS, {}, {
      trackFilter: 'all',
      energy: 'hyperfocus',
    });

    expect(low).toHaveLength(5);
    expect(steady).toHaveLength(10);
    expect(hyper).toHaveLength(20);
  });

  it('trims overdue backlog across future days to prevent wall-of-doom', () => {
    const now = 1_700_000_000_000;
    const progress: Record<string, CardProgress> = {};
    for (let i = 0; i < 15; i++) {
      const id = BUILT_IN_CARDS[i].id;
      progress[id] = {
        cardId: id,
        seenMicroNote: true,
        repetitions: 2,
        easeFactor: 2.5,
        intervalDays: 3,
        lastReviewedAt: now - 5 * DAY_MS,
        nextReviewAt: now - (i + 1) * 1000,
        lapses: 0,
      };
    }

    const trimmed = trimOverdueBacklog(progress, 6, now);
    const stillDueNow = Object.values(trimmed).filter(
      (p) => p.nextReviewAt <= now,
    );
    expect(stillDueNow).toHaveLength(6);
  });

  it('picks a card from a different track for Bored? Switch Track', () => {
    const swap = pickNoveltySwapCard(
      BUILT_IN_CARDS,
      {},
      'dsa',
      new Set<string>(),
    );
    expect(swap).not.toBeNull();
    expect(swap?.track).not.toBe('dsa');
  });

  it('auto-uses streak freeze shields on missed days without resetting streak', () => {
    const day1 = new Date('2026-12-01T12:00:00').getTime();
    const day3 = new Date('2026-12-03T12:00:00').getTime(); // 1 missed day

    const step1 = updateMomentumOnReview(
      {
        activeDays: [],
        streakCount: 0,
        streakFreezes: 2,
        xp: 0,
        sessionsCompleted: 0,
        cardsReviewedToday: 0,
        lastActiveDate: null,
      },
      20,
      day1,
    );
    expect(step1.momentum.streakCount).toBe(1);

    const step2 = updateMomentumOnReview(step1.momentum, 20, day3);
    expect(step2.usedFreeze).toBe(true);
    expect(step2.momentum.streakFreezes).toBe(1);
    expect(step2.momentum.streakCount).toBe(2);
  });

  it('merges local and remote AppState keeping latest card review & unioning days', () => {
    const local = createDefaultState();
    local.momentum.activeDays = ['2026-12-01'];
    local.progress['card-a'] = {
      cardId: 'card-a',
      seenMicroNote: true,
      repetitions: 1,
      easeFactor: 2.5,
      intervalDays: 1,
      lastReviewedAt: 1000,
      nextReviewAt: 2000,
      lapses: 0,
    };

    const remote = createDefaultState();
    remote.momentum.activeDays = ['2026-12-02'];
    remote.progress['card-a'] = {
      cardId: 'card-a',
      seenMicroNote: true,
      repetitions: 3,
      easeFactor: 2.6,
      intervalDays: 6,
      lastReviewedAt: 5000,
      nextReviewAt: 9000,
      lapses: 0,
    };

    const merged = mergeAppStates(local, remote);
    expect(merged.momentum.activeDays).toEqual(['2026-12-01', '2026-12-02']);
    expect(merged.progress['card-a'].lastReviewedAt).toBe(5000);
    expect(merged.progress['card-a'].repetitions).toBe(3);
  });

  it('merges targetApplications by latest updatedAt and tolerates legacy v1 payloads', () => {
    const local = createDefaultState();
    local.targetApplications = {
      'stolt-nielsen': { status: 'applied', updatedAt: 1000 },
      'ibm-consulting': { status: 'interview', updatedAt: 4000 },
    };

    const remoteLegacy = createDefaultState();
    delete remoteLegacy.targetApplications;

    const mergedWithLegacy = mergeAppStates(local, remoteLegacy);
    expect(mergedWithLegacy.targetApplications?.['stolt-nielsen']?.status).toBe('applied');
    expect(mergedWithLegacy.targetApplications?.['ibm-consulting']?.status).toBe('interview');

    const remoteNewer = createDefaultState();
    remoteNewer.targetApplications = {
      'stolt-nielsen': { status: 'interview', updatedAt: 5000 },
      citco: { status: 'applied', updatedAt: 2000 },
    };

    const mergedNewer = mergeAppStates(local, remoteNewer);
    expect(mergedNewer.targetApplications?.['stolt-nielsen']?.status).toBe('interview');
    expect(mergedNewer.targetApplications?.['ibm-consulting']?.status).toBe('interview');
    expect(mergedNewer.targetApplications?.['citco']?.status).toBe('applied');
  });
});
