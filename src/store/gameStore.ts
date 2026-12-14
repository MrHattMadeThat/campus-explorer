import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  MinigameId,
  PauseTab,
  ReadingLevel,
  SceneId,
  TourPhase,
} from '../types/game';
import { LOCATIONS } from '../data/campuses';
import { NPCS } from '../data/npcs';

export const UNI_TOUR_STOP_IDS: SceneId[] = [
  'uni-student-center',
  'uni-philosophy',
  'uni-library',
  'uni-biology',
  'uni-engineering',
  'uni-rec-center',
];

export interface InteractPrompt {
  label: string;
  sublabel?: string;
  action: () => void;
}

interface GameState {
  currentScene: SceneId;
  lastScene: SceneId | null;
  showWelcome: boolean;
  isTransitioning: boolean;

  // Modals
  activeNpcId: string | null;
  activePosterId: string | null;
  activeMinigameId: MinigameId | null;
  activeCasualId: string | null;
  isPauseOpen: boolean;
  pauseTab: PauseTab;

  // Guided Campus Tour
  tourActive: boolean;
  tourStopIndex: number;
  tourPhase: TourPhase;

  // Preferences
  readingLevel: ReadingLevel;

  // Persistent Progress
  visitedScenes: SceneId[];
  completedTaskIds: string[];
  askedQaIds: string[];
  exploredPosterBranches: string[];
  unlockedGlossaryIds: string[];
  talkedCasualIds: string[];

  // Transient UI
  interactPrompt: InteractPrompt | null;
  toastMessage: string | null;

  // Actions
  dismissWelcome: (startScene?: SceneId, withTour?: boolean) => void;
  travelTo: (sceneId: SceneId) => void;
  openNpc: (npcId: string) => void;
  openPoster: (posterId: string) => void;
  openMinigame: (minigameId: MinigameId) => void;
  openCasual: (casualId: string) => void;
  openPause: (tab?: PauseTab) => void;
  /** Backwards-compatible helper mapping old 'map' | 'glossary' calls to Pause Menu tabs. */
  openMap: (tab?: 'map' | 'glossary') => void;
  closeAllModals: () => void;
  setReadingLevel: (level: ReadingLevel) => void;
  setInteractPrompt: (prompt: InteractPrompt | null) => void;
  showToast: (msg: string) => void;
  completeTask: (taskId: string, toast?: string) => void;
  markQaAsked: (npcId: string, qaId: string, glossaryIds?: string[]) => void;
  markPosterBranchExplored: (posterId: string, branchId: string) => void;
  unlockGlossary: (ids: string[]) => void;

  // Guided Tour actions
  startTour: (fromStart?: boolean) => void;
  stopTour: () => void;
  setTourPhase: (phase: TourPhase) => void;
  advanceTourStop: () => void;
  jumpToTourStop: (index: number) => void;

  resetProgress: () => void;
}

let toastTimer: number | undefined;

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      currentScene: 'uni-quad',
      lastScene: null,
      showWelcome: true,
      isTransitioning: false,

      activeNpcId: null,
      activePosterId: null,
      activeMinigameId: null,
      activeCasualId: null,
      isPauseOpen: false,
      pauseTab: 'checklist',

      tourActive: false,
      tourStopIndex: 0,
      tourPhase: 'idle',

      readingLevel: 'level1',

      visitedScenes: ['uni-quad'],
      completedTaskIds: [],
      askedQaIds: [],
      exploredPosterBranches: [],
      unlockedGlossaryIds: [],
      talkedCasualIds: [],

      interactPrompt: null,
      toastMessage: null,

      dismissWelcome: (startScene, withTour = false) => {
        const target = startScene ?? get().currentScene;
        const enableTour = Boolean(withTour && target === 'uni-quad');
        set((state) => ({
          showWelcome: false,
          currentScene: target,
          lastScene: null,
          tourActive: enableTour ? true : state.tourActive,
          tourStopIndex: enableTour ? 0 : state.tourStopIndex,
          tourPhase: enableTour ? 'walking' : state.tourPhase,
          visitedScenes: state.visitedScenes.includes(target)
            ? state.visitedScenes
            : [...state.visitedScenes, target],
        }));
      },

      travelTo: (sceneId) => {
        if (get().isTransitioning) return;
        const prevScene = get().currentScene;
        set({
          isTransitioning: true,
          activeNpcId: null,
          activePosterId: null,
          activeMinigameId: null,
          activeCasualId: null,
          isPauseOpen: false,
          interactPrompt: null,
        });
        window.setTimeout(() => {
          set((state) => {
            let nextTourPhase = state.tourPhase;
            let nextTourStopIndex = state.tourStopIndex;
            let tourToast: string | null = null;

            if (state.tourActive) {
              const currentStopId = UNI_TOUR_STOP_IDS[state.tourStopIndex];
              if (sceneId === currentStopId) {
                nextTourPhase = 'inside';
              } else if (
                sceneId === 'uni-quad' &&
                prevScene === currentStopId &&
                state.tourPhase === 'inside'
              ) {
                const prevLoc = LOCATIONS[prevScene];
                const allDone =
                  !prevLoc ||
                  prevLoc.tasks.length === 0 ||
                  prevLoc.tasks.every((t) => state.completedTaskIds.includes(t.id));

                if (allDone) {
                  if (state.tourStopIndex + 1 < UNI_TOUR_STOP_IDS.length) {
                    nextTourStopIndex = state.tourStopIndex + 1;
                    nextTourPhase = 'walking';
                    const nextLoc = LOCATIONS[UNI_TOUR_STOP_IDS[nextTourStopIndex]];
                    tourToast = `Tour heading to ${nextLoc?.buildingName ?? 'next stop'}!`;
                  } else {
                    nextTourPhase = 'complete';
                  }
                } else {
                  nextTourPhase = 'post-exit';
                }
              }
            }

            if (tourToast) {
              window.setTimeout(() => get().showToast(tourToast!), 350);
            }

            return {
              currentScene: sceneId,
              lastScene: prevScene,
              tourPhase: nextTourPhase,
              tourStopIndex: nextTourStopIndex,
              visitedScenes: state.visitedScenes.includes(sceneId)
                ? state.visitedScenes
                : [...state.visitedScenes, sceneId],
            };
          });
          window.setTimeout(() => {
            set({ isTransitioning: false });
          }, 140);
        }, 180);
      },

      openNpc: (npcId) => {
        const npc = NPCS[npcId];
        if (!npc) return;
        const loc = LOCATIONS[npc.sceneId];
        // Match a talk task specifically assigned to this npcId, or fall back to the first talk task
        const talkTask =
          loc?.tasks.find((t) => t.type === 'talk' && t.npcId === npcId) ??
          loc?.tasks.find((t) => t.type === 'talk' && !t.npcId);

        if (npc.unlocksGlossary?.length) {
          get().unlockGlossary(npc.unlocksGlossary);
        }
        if (talkTask && !get().completedTaskIds.includes(talkTask.id)) {
          get().completeTask(talkTask.id, `Met ${npc.name}!`);
        }
        set({
          activeNpcId: npcId,
          activePosterId: null,
          activeMinigameId: null,
          activeCasualId: null,
          isPauseOpen: false,
        });
      },

      openPoster: (posterId) => {
        set({
          activePosterId: posterId,
          activeNpcId: null,
          activeMinigameId: null,
          activeCasualId: null,
          isPauseOpen: false,
        });
      },

      openMinigame: (minigameId) => {
        set({
          activeMinigameId: minigameId,
          activeNpcId: null,
          activePosterId: null,
          activeCasualId: null,
          isPauseOpen: false,
        });
      },

      openCasual: (casualId) => {
        set((state) => ({
          activeCasualId: casualId,
          activeNpcId: null,
          activePosterId: null,
          activeMinigameId: null,
          isPauseOpen: false,
          talkedCasualIds: state.talkedCasualIds.includes(casualId)
            ? state.talkedCasualIds
            : [...state.talkedCasualIds, casualId],
        }));
      },

      openPause: (tab = 'checklist') => {
        set({
          isPauseOpen: true,
          pauseTab: tab,
          activeNpcId: null,
          activePosterId: null,
          activeMinigameId: null,
          activeCasualId: null,
        });
      },

      openMap: (tab = 'map') => {
        get().openPause(tab === 'glossary' ? 'glossary' : 'checklist');
      },

      closeAllModals: () => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
        set({
          activeNpcId: null,
          activePosterId: null,
          activeMinigameId: null,
          activeCasualId: null,
          isPauseOpen: false,
        });
      },

      setReadingLevel: (level) => set({ readingLevel: level }),

      setInteractPrompt: (prompt) => set({ interactPrompt: prompt }),

      showToast: (msg) => {
        if (toastTimer) window.clearTimeout(toastTimer);
        set({ toastMessage: msg });
        toastTimer = window.setTimeout(() => {
          set({ toastMessage: null });
        }, 3200);
      },

      completeTask: (taskId, toast) => {
        const already = get().completedTaskIds.includes(taskId);
        if (!already) {
          set((state) => ({
            completedTaskIds: [...state.completedTaskIds, taskId],
          }));
          if (toast) get().showToast(`✓ ${toast}`);
        }
      },

      markQaAsked: (npcId, qaId, glossaryIds) => {
        const key = `${npcId}:${qaId}`;
        set((state) => ({
          askedQaIds: state.askedQaIds.includes(key)
            ? state.askedQaIds
            : [...state.askedQaIds, key],
        }));
        if (glossaryIds?.length) {
          get().unlockGlossary(glossaryIds);
        }
      },

      markPosterBranchExplored: (posterId, branchId) => {
        const key = `${posterId}:${branchId}`;
        const prev = get().exploredPosterBranches;
        const next = prev.includes(key) ? prev : [...prev, key];
        set({ exploredPosterBranches: next });

        const count = next.filter((k) => k.startsWith(`${posterId}:`)).length;
        if (count >= 2) {
          const loc = Object.values(LOCATIONS).find((l) => l.posterId === posterId);
          const posterTask = loc?.tasks.find((t) => t.type === 'poster');
          if (posterTask && !get().completedTaskIds.includes(posterTask.id)) {
            get().completeTask(posterTask.id, `Explored ${loc?.shortName} Poster!`);
          }
        }
      },

      unlockGlossary: (ids) => {
        const current = get().unlockedGlossaryIds;
        const added = ids.filter((id) => !current.includes(id));
        if (added.length > 0) {
          set({ unlockedGlossaryIds: [...current, ...added] });
        }
      },

      startTour: (fromStart = false) => {
        const state = get();
        let nextIndex = fromStart ? 0 : state.tourStopIndex;
        if (!fromStart) {
          // Pick the first stop that still has unfinished tasks
          const firstUnfinished = UNI_TOUR_STOP_IDS.findIndex((stopId) => {
            const loc = LOCATIONS[stopId];
            if (!loc) return false;
            if (loc.tasks.length === 0) return !state.visitedScenes.includes(stopId);
            return loc.tasks.some((t) => !state.completedTaskIds.includes(t.id));
          });
          if (firstUnfinished >= 0) nextIndex = firstUnfinished;
          else nextIndex = 0;
        }
        const stopId = UNI_TOUR_STOP_IDS[nextIndex];
        const isInsideStop = state.currentScene === stopId;

        set({
          tourActive: true,
          tourStopIndex: nextIndex,
          tourPhase: isInsideStop ? 'inside' : 'walking',
          isPauseOpen: false,
        });

        if (state.currentScene !== 'uni-quad' && !isInsideStop) {
          get().travelTo('uni-quad');
        }
        get().showToast('Guided Campus Tour started! Follow Sam.');
      },

      stopTour: () => {
        set({
          tourActive: false,
          tourPhase: 'idle',
        });
        get().showToast('Free Explore mode — wander at your own pace!');
      },

      setTourPhase: (phase) => set({ tourPhase: phase }),

      advanceTourStop: () => {
        const state = get();
        if (state.tourStopIndex + 1 < UNI_TOUR_STOP_IDS.length) {
          const nextIdx = state.tourStopIndex + 1;
          const nextLoc = LOCATIONS[UNI_TOUR_STOP_IDS[nextIdx]];
          set({
            tourStopIndex: nextIdx,
            tourPhase: 'walking',
          });
          if (nextLoc) {
            get().showToast(`Next stop: ${nextLoc.buildingName}`);
          }
        } else {
          set({ tourPhase: 'complete' });
        }
      },

      jumpToTourStop: (index) => {
        const clamped = Math.max(0, Math.min(UNI_TOUR_STOP_IDS.length - 1, index));
        set({
          tourActive: true,
          tourStopIndex: clamped,
          tourPhase: 'walking',
          isPauseOpen: false,
        });
        if (get().currentScene !== 'uni-quad') {
          get().travelTo('uni-quad');
        }
      },

      resetProgress: () => {
        set({
          currentScene: 'uni-quad',
          lastScene: null,
          visitedScenes: ['uni-quad'],
          completedTaskIds: [],
          askedQaIds: [],
          exploredPosterBranches: [],
          unlockedGlossaryIds: [],
          talkedCasualIds: [],
          activeNpcId: null,
          activePosterId: null,
          activeMinigameId: null,
          activeCasualId: null,
          isPauseOpen: false,
          tourActive: false,
          tourStopIndex: 0,
          tourPhase: 'idle',
          showWelcome: false,
        });
        get().showToast('Progress reset! Ready for a fresh tour.');
      },
    }),
    {
      name: 'campus-explorer-save-v2',
      partialize: (state) => ({
        currentScene: state.currentScene,
        readingLevel: state.readingLevel,
        visitedScenes: state.visitedScenes,
        completedTaskIds: state.completedTaskIds,
        askedQaIds: state.askedQaIds,
        exploredPosterBranches: state.exploredPosterBranches,
        unlockedGlossaryIds: state.unlockedGlossaryIds,
        talkedCasualIds: state.talkedCasualIds,
        tourActive: state.tourActive,
        tourStopIndex: state.tourStopIndex,
      }),
    }
  )
);
