import { useEffect, useMemo, useState } from 'react';
import { FocusAudioPill } from './components/common/FocusAudioPill';
import { MockExamView } from './components/exam/MockExamView';
import { HomeView } from './components/home/HomeView';
import { TopBar, type AppTab } from './components/layout/TopBar';
import { DeckLibraryView } from './components/library/DeckLibraryView';
import { FocusSession } from './components/study/FocusSession';
import { SyncModal } from './components/sync/SyncModal';
import { PaidTargetsView } from './components/targets/PaidTargetsView';
import { BUILT_IN_CARDS, getTargetCards } from './data';
import { useDeviceMode } from './hooks/useDeviceMode';
import { mergeAppStates, pullFromGist, pushToGist } from './lib/gistSync';
import {
  buildSessionQueue,
  scheduleCard,
  trimOverdueBacklog,
  updateMomentumOnReview,
} from './lib/srs';
import { loadAppState, saveAppState } from './lib/storage';
import type {
  AppState,
  ApplicationStatus,
  DeviceModePreference,
  EnergyLevel,
  ExamAttempt,
  PaidInternshipTarget,
  Rating,
  StudyCard,
  TrackId,
} from './types/study';

export function App() {
  const [appState, setAppState] = useState<AppState>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<AppTab>('focus');
  const [selectedTrack, setSelectedTrack] = useState<TrackId | 'all'>('all');
  const [activeSessionQueue, setActiveSessionQueue] = useState<
    StudyCard[] | null
  >(null);
  const [syncOpen, setSyncOpen] = useState(false);

  const allCards = useMemo(
    () => [...BUILT_IN_CARDS, ...appState.customCards],
    [appState.customCards],
  );

  // Sync theme & reduced-motion attributes onto <html>
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', appState.settings.theme);
    root.setAttribute(
      'data-reduced-motion',
      String(appState.settings.reducedMotion),
    );
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      const bgColor = getComputedStyle(root).getPropertyValue('--bg').trim();
      if (bgColor) themeMeta.setAttribute('content', bgColor);
    }
  }, [appState.settings.theme, appState.settings.reducedMotion]);

  // Persist to localStorage
  useEffect(() => {
    saveAppState(appState);
  }, [appState]);

  const { effectiveMode, preference, setPreference } = useDeviceMode(
    appState.settings.deviceModePref,
    (pref) => {
      setAppState((prev) => ({
        ...prev,
        settings: { ...prev.settings, deviceModePref: pref },
      }));
    },
  );

  const cycleDevicePref = () => {
    const order: DeviceModePreference[] = ['auto', 'mobile', 'desktop'];
    const next = order[(order.indexOf(preference) + 1) % order.length];
    setPreference(next);
  };

  const handleStartSession = (
    energy: EnergyLevel,
    priorityCardIds?: string[],
    trackOverride?: TrackId | 'all',
  ) => {
    const queue = buildSessionQueue(allCards, appState.progress, {
      trackFilter: trackOverride ?? selectedTrack,
      energy,
      priorityCardIds,
    });
    setActiveSessionQueue(queue);
  };

  const handleMarkMicroNoteSeen = (cardId: string) => {
    setAppState((prev) => {
      const existing = prev.progress[cardId];
      if (existing?.seenMicroNote) return prev;
      return {
        ...prev,
        progress: {
          ...prev.progress,
          [cardId]: existing
            ? { ...existing, seenMicroNote: true }
            : {
                cardId,
                seenMicroNote: true,
                repetitions: 0,
                easeFactor: 2.5,
                intervalDays: 0,
                nextReviewAt: 0,
                lastReviewedAt: 0,
                lapses: 0,
              },
        },
      };
    });
  };

  const handleRateCard = (cardId: string, rating: Rating, xpGain: number) => {
    setAppState((prev) => {
      const nextCardProg = scheduleCard(prev.progress[cardId], cardId, rating);
      const { momentum } = updateMomentumOnReview(prev.momentum, xpGain);
      return {
        ...prev,
        progress: {
          ...prev.progress,
          [cardId]: nextCardProg,
        },
        momentum,
      };
    });
  };

  const handleCompleteSession = () => {
    setAppState((prev) => {
      const updated: AppState = {
        ...prev,
        momentum: {
          ...prev.momentum,
          sessionsCompleted: prev.momentum.sessionsCompleted + 1,
        },
      };
      // Optional quiet auto-sync to GitHub Gist if configured
      const gs = prev.settings.gistSync;
      if (gs?.autoSync && gs.token && gs.gistId) {
        void pullFromGist(gs.token, gs.gistId)
          .then((remote) => {
            const merged = mergeAppStates(updated, remote);
            return pushToGist(gs.token, gs.gistId, merged).then(() => merged);
          })
          .then((merged) => {
            setAppState((latest) => ({
              ...mergeAppStates(latest, merged),
              settings: {
                ...latest.settings,
                gistSync: {
                  ...gs,
                  lastSyncedAt: Date.now(),
                },
              },
            }));
          })
          .catch(() => {
            // Silent fallback: local progress is already safely saved
          });
      }
      return updated;
    });
  };

  const handleSaveExamAttempt = (attempt: ExamAttempt) => {
    setAppState((prev) => ({
      ...prev,
      examHistory: [attempt, ...prev.examHistory].slice(0, 25),
      momentum: updateMomentumOnReview(prev.momentum, 35).momentum,
    }));
  };

  const handleUpdateTargetStatus = (
    targetId: string,
    status: ApplicationStatus,
  ) => {
    setAppState((prev) => ({
      ...prev,
      targetApplications: {
        ...(prev.targetApplications ?? {}),
        [targetId]: {
          status,
          updatedAt: Date.now(),
        },
      },
    }));
  };

  const handleStartTargetSprint = (target: PaidInternshipTarget) => {
    const targetCards = getTargetCards(target, allCards);
    if (targetCards.length === 0) return;
    setActiveSessionQueue(targetCards.slice(0, 10));
  };

  return (
    <div className="min-h-dvh">
      {!activeSessionQueue && (
        <TopBar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          effectiveMode={effectiveMode}
          devicePref={preference}
          onCycleDevicePref={cycleDevicePref}
          theme={appState.settings.theme}
          onToggleTheme={() =>
            setAppState((prev) => ({
              ...prev,
              settings: {
                ...prev.settings,
                theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
              },
            }))
          }
          reducedMotion={appState.settings.reducedMotion}
          onToggleReducedMotion={() =>
            setAppState((prev) => ({
              ...prev,
              settings: {
                ...prev.settings,
                reducedMotion: !prev.settings.reducedMotion,
              },
            }))
          }
          onOpenSync={() => setSyncOpen(true)}
          hasGistConnected={Boolean(
            appState.settings.gistSync?.token &&
              appState.settings.gistSync?.gistId,
          )}
        />
      )}

      <main>
        {activeSessionQueue ? (
          <FocusSession
            initialQueue={activeSessionQueue}
            allCards={allCards}
            progress={appState.progress}
            effectiveMode={effectiveMode}
            preferredCodeLang={appState.settings.preferredCodeLang}
            onChangeCodeLang={(lang) =>
              setAppState((prev) => ({
                ...prev,
                settings: { ...prev.settings, preferredCodeLang: lang },
              }))
            }
            onMarkMicroNoteSeen={handleMarkMicroNoteSeen}
            onRateCard={handleRateCard}
            onCompleteSession={handleCompleteSession}
            onRequestExtraCards={() =>
              buildSessionQueue(allCards, appState.progress, {
                trackFilter: selectedTrack,
                energy: 'low',
              })
            }
            onExit={() => setActiveSessionQueue(null)}
          />
        ) : activeTab === 'focus' ? (
          <HomeView
            allCards={allCards}
            progress={appState.progress}
            momentum={appState.momentum}
            selectedTrack={selectedTrack}
            onSelectTrack={setSelectedTrack}
            effectiveMode={effectiveMode}
            onStartSession={(energy) => handleStartSession(energy)}
            onTrimOverdue={() =>
              setAppState((prev) => ({
                ...prev,
                progress: trimOverdueBacklog(prev.progress, 6),
              }))
            }
          />
        ) : activeTab === 'targets' ? (
          <PaidTargetsView
            allCards={allCards}
            progress={appState.progress}
            targetApplications={appState.targetApplications ?? {}}
            onUpdateStatus={handleUpdateTargetStatus}
            onStartTargetSprint={handleStartTargetSprint}
          />
        ) : activeTab === 'exam' ? (
          <MockExamView
            allCards={allCards}
            examHistory={appState.examHistory}
            onSaveAttempt={handleSaveExamAttempt}
            onPracticeWeakAreas={(cardIds) => {
              setActiveTab('focus');
              handleStartSession('steady', cardIds, 'all');
            }}
          />
        ) : (
          <DeckLibraryView
            allCards={allCards}
            progress={appState.progress}
            onStudyCard={(cardId) => {
              const target = allCards.find((c) => c.id === cardId);
              if (target) setActiveSessionQueue([target]);
            }}
            onAddCustomCards={(cards) =>
              setAppState((prev) => ({
                ...prev,
                customCards: [...cards, ...prev.customCards],
              }))
            }
            onDeleteCustomCard={(cardId) =>
              setAppState((prev) => ({
                ...prev,
                customCards: prev.customCards.filter((c) => c.id !== cardId),
              }))
            }
          />
        )}
      </main>

      <FocusAudioPill />

      <SyncModal
        isOpen={syncOpen}
        onClose={() => setSyncOpen(false)}
        appState={appState}
        onUpdateState={setAppState}
      />
    </div>
  );
}

export default App;
