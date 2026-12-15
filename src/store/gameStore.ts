import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  CampusId,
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
  'uni-humanities-hall',
  'uni-library',
  'uni-science-hall',
  'uni-engineering-hall',
  'uni-rec-center',
];

export const CC_TOUR_STOP_IDS: SceneId[] = [
  'cc-student-center',
  'cc-health-hall',
  'cc-tech-hall',
  'cc-culinary',
  'cc-marine',
];

export function getTourStopsForCampus(campus: CampusId): SceneId[] {
  return campus === 'university' ? UNI_TOUR_STOP_IDS : CC_TOUR_STOP_IDS;
}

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

  // Guided Campus Tour (supports both University & Community College)
  tourActive: boolean;
  tourCampus: CampusId;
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
  checkAttempts: Record<string, { passed: boolean; firstTry: boolean }>;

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
  completeNpcCheck: (npcId: string, firstTry: boolean) => void;
  completePosterCheck: (posterId: string, firstTry: boolean) => void;
  recordMinigameResult: (minigameId: MinigameId, firstTry: boolean) => void;
  markQaAsked: (npcId: string, qaId: string, glossaryIds?: string[]) => void;
  markPosterBranchExplored: (posterId: string, branchId: string) => void;
  unlockGlossary: (ids: string[]) => void;

  // Guided Tour actions
  startTour: (fromStart?: boolean, campus?: CampusId) => void;
  beginTourWalk: () => void;
  stopTour: () => void;
  setTourPhase: (phase: TourPhase) => void;
  advanceTourStop: () => void;
  jumpToTourStop: (index: number, campus?: CampusId) => void;

  resetProgress: () => void;
}

let toastTimer: number | undefined;

function getBuildingRootId(sceneId: SceneId): SceneId {
  const loc = LOCATIONS[sceneId];
  return loc?.parentBuildingId ?? sceneId;
}

function areBuildingTasksComplete(rootId: SceneId, completedTaskIds: string[]): boolean {
  const rootLoc = LOCATIONS[rootId];
  if (!rootLoc) return true;
  const wingIds = rootLoc.hallwayDoors
    ? [rootLoc.hallwayDoors.left, rootLoc.hallwayDoors.end, rootLoc.hallwayDoors.right]
    : rootLoc.connectedRooms ?? [];
  const allLocs = [
    rootLoc,
    ...wingIds.map((id) => LOCATIONS[id]).filter(Boolean),
  ];
  const tasks = allLocs.flatMap((l) => l.tasks);
  if (tasks.length === 0) return true;
  return tasks.every((t) => completedTaskIds.includes(t.id));
}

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
      tourCampus: 'university',
      tourStopIndex: 0,
      tourPhase: 'idle',

      readingLevel: 'level1',

      visitedScenes: ['uni-quad'],
      completedTaskIds: [],
      askedQaIds: [],
      exploredPosterBranches: [],
      unlockedGlossaryIds: [],
      talkedCasualIds: [],
      checkAttempts: {},

      interactPrompt: null,
      toastMessage: null,

      dismissWelcome: (startScene, withTour = false) => {
        const target = startScene ?? get().currentScene;
        const campus: CampusId =
          target.startsWith('cc-') ? 'community-college' : 'university';
        const enableTour = Boolean(
          withTour && (target === 'uni-quad' || target === 'cc-courtyard')
        );
        set((state) => ({
          showWelcome: false,
          currentScene: target,
          lastScene: null,
          tourActive: enableTour ? true : state.tourActive,
          tourCampus: enableTour ? campus : state.tourCampus,
          tourStopIndex: enableTour ? 0 : state.tourStopIndex,
          tourPhase: enableTour ? 'meet-guide' : state.tourPhase,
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
              const stops = getTourStopsForCampus(state.tourCampus);
              const outdoorId: SceneId =
                state.tourCampus === 'university' ? 'uni-quad' : 'cc-courtyard';
              const currentStopId = stops[state.tourStopIndex];
              const destRoot = getBuildingRootId(sceneId);
              const prevRoot = getBuildingRootId(prevScene);

              if (destRoot === currentStopId) {
                nextTourPhase = 'inside';
              } else if (
                sceneId === outdoorId &&
                prevRoot === currentStopId &&
                state.tourPhase === 'inside'
              ) {
                const allDone = areBuildingTasksComplete(
                  currentStopId,
                  state.completedTaskIds
                );

                if (allDone) {
                  if (state.tourStopIndex + 1 < stops.length) {
                    nextTourStopIndex = state.tourStopIndex + 1;
                    nextTourPhase = 'walking';
                    const nextLoc = LOCATIONS[stops[nextTourStopIndex]];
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

        if (npc.unlocksGlossary?.length) {
          get().unlockGlossary(npc.unlocksGlossary);
        }
        // Only auto-complete if an NPC has no comprehension check question
        if (!npc.checkQuestion) {
          const loc = LOCATIONS[npc.sceneId];
          const talkTask =
            loc?.tasks.find((t) => t.type === 'talk' && t.npcId === npcId) ??
            loc?.tasks.find((t) => t.type === 'talk' && !t.npcId);
          if (talkTask && !get().completedTaskIds.includes(talkTask.id)) {
            get().completeTask(talkTask.id, `Met ${npc.name}!`);
          }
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
        get().openPause(tab === 'glossary' ? 'glossary' : 'map');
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

      completeNpcCheck: (npcId, firstTry) => {
        const npc = NPCS[npcId];
        if (!npc) return;
        const key = `npc:${npcId}`;
        set((state) => ({
          checkAttempts: state.checkAttempts[key]
            ? state.checkAttempts
            : { ...state.checkAttempts, [key]: { passed: true, firstTry } },
        }));
        const loc = LOCATIONS[npc.sceneId];
        const talkTask =
          loc?.tasks.find((t) => t.type === 'talk' && t.npcId === npcId) ??
          loc?.tasks.find((t) => t.type === 'talk' && !t.npcId);
        if (talkTask && !get().completedTaskIds.includes(talkTask.id)) {
          get().completeTask(talkTask.id, `Checked in with ${npc.name}!`);
        }
      },

      completePosterCheck: (posterId, firstTry) => {
        const key = `poster:${posterId}`;
        set((state) => ({
          checkAttempts: state.checkAttempts[key]
            ? state.checkAttempts
            : { ...state.checkAttempts, [key]: { passed: true, firstTry } },
        }));
        const loc = Object.values(LOCATIONS).find((l) => l.posterId === posterId);
        const posterTask = loc?.tasks.find((t) => t.type === 'poster');
        if (posterTask && !get().completedTaskIds.includes(posterTask.id)) {
          get().completeTask(posterTask.id, `Mastered ${loc?.shortName} Poster!`);
        }
      },

      recordMinigameResult: (minigameId, firstTry) => {
        const key = `minigame:${minigameId}`;
        set((state) => ({
          checkAttempts: state.checkAttempts[key]
            ? state.checkAttempts
            : { ...state.checkAttempts, [key]: { passed: true, firstTry } },
        }));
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
        if (!prev.includes(key)) {
          set({ exploredPosterBranches: [...prev, key] });
        }
      },

      unlockGlossary: (ids) => {
        const current = get().unlockedGlossaryIds;
        const added = ids.filter((id) => !current.includes(id));
        if (added.length > 0) {
          set({ unlockedGlossaryIds: [...current, ...added] });
        }
      },

      startTour: (fromStart = false, campusArg) => {
        const state = get();
        const currentLoc = LOCATIONS[state.currentScene];
        const campus: CampusId = campusArg ?? currentLoc?.campus ?? 'university';
        const stops = getTourStopsForCampus(campus);
        const outdoorId: SceneId =
          campus === 'university' ? 'uni-quad' : 'cc-courtyard';

        let nextIndex = fromStart ? 0 : state.tourStopIndex;
        if (!fromStart) {
          const firstUnfinished = stops.findIndex(
            (stopId) => !areBuildingTasksComplete(stopId, state.completedTaskIds)
          );
          nextIndex = firstUnfinished >= 0 ? firstUnfinished : 0;
        }
        const stopId = stops[nextIndex];
        const isInsideStop = getBuildingRootId(state.currentScene) === stopId;
        const showOpening = fromStart || nextIndex === 0;

        set({
          tourActive: true,
          tourCampus: campus,
          tourStopIndex: nextIndex,
          tourPhase: isInsideStop
            ? 'inside'
            : showOpening
            ? 'opening'
            : 'walking',
          isPauseOpen: false,
        });

        if (state.currentScene !== outdoorId && !isInsideStop) {
          get().travelTo(outdoorId);
        }
        const guideName = campus === 'university' ? 'Sam' : 'Alex';
        get().showToast(`Guided Tour active! Meet ${guideName}.`);
      },

      beginTourWalk: () => {
        set({ tourPhase: 'walking' });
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
        const stops = getTourStopsForCampus(state.tourCampus);
        if (state.tourStopIndex + 1 < stops.length) {
          const nextIdx = state.tourStopIndex + 1;
          const nextLoc = LOCATIONS[stops[nextIdx]];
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

      jumpToTourStop: (index, campusArg) => {
        const state = get();
        const campus = campusArg ?? state.tourCampus;
        const stops = getTourStopsForCampus(campus);
        const outdoorId: SceneId =
          campus === 'university' ? 'uni-quad' : 'cc-courtyard';
        const clamped = Math.max(0, Math.min(stops.length - 1, index));
        set({
          tourActive: true,
          tourCampus: campus,
          tourStopIndex: clamped,
          tourPhase: 'walking',
          isPauseOpen: false,
        });
        if (get().currentScene !== outdoorId) {
          get().travelTo(outdoorId);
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
          checkAttempts: {},
          activeNpcId: null,
          activePosterId: null,
          activeMinigameId: null,
          activeCasualId: null,
          isPauseOpen: false,
          tourActive: false,
          tourCampus: 'university',
          tourStopIndex: 0,
          tourPhase: 'idle',
          showWelcome: false,
        });
        get().showToast('Progress reset! Ready for a fresh tour.');
      },
    }),
    {
      name: 'campus-explorer-save-v3',
      partialize: (state) => ({
        currentScene: state.currentScene,
        readingLevel: state.readingLevel,
        visitedScenes: state.visitedScenes,
        completedTaskIds: state.completedTaskIds,
        askedQaIds: state.askedQaIds,
        exploredPosterBranches: state.exploredPosterBranches,
        unlockedGlossaryIds: state.unlockedGlossaryIds,
        talkedCasualIds: state.talkedCasualIds,
        checkAttempts: state.checkAttempts,
        tourActive: state.tourActive,
        tourCampus: state.tourCampus,
        tourStopIndex: state.tourStopIndex,
      }),
    }
  )
);
