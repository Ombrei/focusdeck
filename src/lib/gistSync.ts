import type {
  AppState,
  CardProgress,
  ExamAttempt,
  StudyCard,
  TargetApplicationState,
} from '../types/study';

const GIST_FILENAME = 'focusdeck-progress.json';

/**
 * Deterministic conflict-free merge between local and remote AppState.
 * Latest review wins per card; active days, custom cards, and exam history union cleanly.
 */
export function mergeAppStates(local: AppState, remote: AppState): AppState {
  const mergedProgress: Record<string, CardProgress> = { ...local.progress };
  for (const [cardId, remoteP] of Object.entries(remote.progress ?? {})) {
    const localP = mergedProgress[cardId];
    if (!localP || remoteP.lastReviewedAt > localP.lastReviewedAt) {
      mergedProgress[cardId] = remoteP;
    }
  }

  const activeDays = Array.from(
    new Set([
      ...(local.momentum?.activeDays ?? []),
      ...(remote.momentum?.activeDays ?? []),
    ]),
  ).sort();

  const lastActiveDate =
    activeDays.length > 0 ? activeDays[activeDays.length - 1] : null;

  const customMap = new Map<string, StudyCard>();
  for (const c of local.customCards ?? []) customMap.set(c.id, c);
  for (const c of remote.customCards ?? []) {
    if (!customMap.has(c.id)) customMap.set(c.id, c);
  }

  const examMap = new Map<string, ExamAttempt>();
  for (const e of local.examHistory ?? []) examMap.set(e.id, e);
  for (const e of remote.examHistory ?? []) {
    if (!examMap.has(e.id)) examMap.set(e.id, e);
  }

  const mergedTargets: Record<string, TargetApplicationState> = {
    ...(local.targetApplications ?? {}),
  };
  for (const [targetId, remoteTarget] of Object.entries(
    remote.targetApplications ?? {},
  )) {
    const localTarget = mergedTargets[targetId];
    if (!localTarget || remoteTarget.updatedAt > localTarget.updatedAt) {
      mergedTargets[targetId] = remoteTarget;
    }
  }

  const localLast = local.momentum?.lastActiveDate ?? '';
  const remoteLast = remote.momentum?.lastActiveDate ?? '';
  const newerStreak =
    remoteLast > localLast
      ? remote.momentum?.streakCount ?? local.momentum.streakCount
      : local.momentum.streakCount;

  return {
    version: 1,
    progress: mergedProgress,
    momentum: {
      activeDays,
      streakCount: Math.max(newerStreak, local.momentum.streakCount),
      streakFreezes: Math.max(
        local.momentum?.streakFreezes ?? 0,
        remote.momentum?.streakFreezes ?? 0,
      ),
      xp: Math.max(local.momentum?.xp ?? 0, remote.momentum?.xp ?? 0),
      sessionsCompleted: Math.max(
        local.momentum?.sessionsCompleted ?? 0,
        remote.momentum?.sessionsCompleted ?? 0,
      ),
      cardsReviewedToday:
        localLast >= remoteLast
          ? local.momentum?.cardsReviewedToday ?? 0
          : remote.momentum?.cardsReviewedToday ?? 0,
      lastActiveDate,
    },
    customCards: Array.from(customMap.values()),
    settings: local.settings,
    examHistory: Array.from(examMap.values()).sort((a, b) => b.date - a.date),
    targetApplications: mergedTargets,
  };
}

function sanitizeForRemoteSync(state: AppState): AppState {
  // Never store the user's GitHub PAT inside the Gist itself
  const { gistSync: _omitGistSync, ...safeSettings } = state.settings;
  return {
    ...state,
    settings: {
      ...safeSettings,
    },
  };
}

function gistHeaders(token: string): Record<string, string> {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token.trim()}`,
    'Content-Type': 'application/json',
  };
}

export async function createSyncGist(
  token: string,
  state: AppState,
): Promise<{ gistId: string }> {
  const response = await fetch('https://api.github.com/gists', {
    method: 'POST',
    headers: gistHeaders(token),
    body: JSON.stringify({
      description: 'FocusDeck study progress & custom decks (auto-synced)',
      public: false,
      files: {
        [GIST_FILENAME]: {
          content: JSON.stringify(sanitizeForRemoteSync(state), null, 2),
        },
      },
    }),
  });

  if (!response.ok) {
    throw new Error(
      response.status === 401
        ? 'GitHub token rejected (401). Make sure it has the "gist" scope.'
        : `GitHub API error (${response.status}) while creating Gist.`,
    );
  }

  const data = (await response.json()) as { id: string };
  return { gistId: data.id };
}

export async function pullFromGist(
  token: string,
  gistId: string,
): Promise<AppState> {
  const response = await fetch(
    `https://api.github.com/gists/${encodeURIComponent(gistId.trim())}`,
    {
      method: 'GET',
      headers: gistHeaders(token),
    },
  );

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('GitHub token rejected (401). Check token & "gist" scope.');
    }
    if (response.status === 404) {
      throw new Error('Gist ID not found (404). Double-check the Gist ID.');
    }
    throw new Error(`GitHub API error (${response.status}) while pulling Gist.`);
  }

  const data = (await response.json()) as {
    files?: Record<string, { content?: string }>;
  };
  const fileContent = data.files?.[GIST_FILENAME]?.content;
  if (!fileContent) {
    throw new Error(`Gist exists, but "${GIST_FILENAME}" was not found inside it.`);
  }

  const parsed = JSON.parse(fileContent) as AppState;
  return parsed;
}

export async function pushToGist(
  token: string,
  gistId: string,
  state: AppState,
): Promise<void> {
  const response = await fetch(
    `https://api.github.com/gists/${encodeURIComponent(gistId.trim())}`,
    {
      method: 'PATCH',
      headers: gistHeaders(token),
      body: JSON.stringify({
        files: {
          [GIST_FILENAME]: {
            content: JSON.stringify(sanitizeForRemoteSync(state), null, 2),
          },
        },
      }),
    },
  );

  if (!response.ok) {
    throw new Error(
      response.status === 401
        ? 'GitHub token rejected (401) while pushing progress.'
        : `GitHub API error (${response.status}) while pushing Gist.`,
    );
  }
}
