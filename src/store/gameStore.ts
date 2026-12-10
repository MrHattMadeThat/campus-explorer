import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { MinigameId, ReadingLevel, SceneId } from '../types/game';
import { LOCATIONS } from '../data/campuses';
import { NPCS } from '../data/npcs';

export interface InteractPrompt {
  label: string;
  sublabel?: string;
  action: () => void;
}

interface GameState {
  currentScene: SceneId;
  showWelcome: boolean;
  isTransitioning: boolean;

  // Modals
  activeNpcId: string | null;
  activePosterId: string | null;
  activeMinigameId: MinigameId | null;
  isMapOpen: boolean;
  mapTab: 'map' | 'glossary';

  // Preferences
  readingLevel: ReadingLevel;

  // Persistent Progress
  visitedScenes: SceneId[];
  completedTaskIds: string[];
  askedQaIds: string[];
  exploredPosterBranches: string[];
  unlockedGlossaryIds: string[];

  // Transient UI
  interactPrompt: InteractPrompt | null;
  toastMessage: string | null;

  // Actions
  dismissWelcome: (startScene?: SceneId) => void;
  travelTo: (sceneId: SceneId) => void;
  openNpc: (npcId: string) => void;
  openPoster: (posterId: string) => void;
  openMinigame: (minigameId: MinigameId) => void;
  openMap: (tab?: 'map' | 'glossary') => void;
  closeAllModals: () => void;
  setReadingLevel: (level: ReadingLevel) => void;
  setInteractPrompt: (prompt: InteractPrompt | null) => void;
  showToast: (msg: string) => void;
  completeTask: (taskId: string, toast?: string) => void;
  markQaAsked: (npcId: string, qaId: string, glossaryIds?: string[]) => void;
  markPosterBranchExplored: (posterId: string, branchId: string) => void;
  unlockGlossary: (ids: string[]) => void;
  resetProgress: () => void;
}

let toastTimer: number | undefined;

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      currentScene: 'uni-quad',
      showWelcome: true,
      isTransitioning: false,

      activeNpcId: null,
      activePosterId: null,
      activeMinigameId: null,
      isMapOpen: false,
      mapTab: 'map',

      readingLevel: 'level1',

      visitedScenes: ['uni-quad'],
      completedTaskIds: [],
      askedQaIds: [],
      exploredPosterBranches: [],
      unlockedGlossaryIds: [],

      interactPrompt: null,
      toastMessage: null,

      dismissWelcome: (startScene) => {
        if (startScene) {
          set((state) => ({
            showWelcome: false,
            currentScene: startScene,
            visitedScenes: state.visitedScenes.includes(startScene)
              ? state.visitedScenes
              : [...state.visitedScenes, startScene],
          }));
        } else {
          set({ showWelcome: false });
        }
      },

      travelTo: (sceneId) => {
        if (get().isTransitioning) return;
        set({
          isTransitioning: true,
          activeNpcId: null,
          activePosterId: null,
          activeMinigameId: null,
          isMapOpen: false,
          interactPrompt: null,
        });
        window.setTimeout(() => {
          set((state) => ({
            currentScene: sceneId,
            visitedScenes: state.visitedScenes.includes(sceneId)
              ? state.visitedScenes
              : [...state.visitedScenes, sceneId],
          }));
          window.setTimeout(() => {
            set({ isTransitioning: false });
          }, 140);
        }, 180);
      },

      openNpc: (npcId) => {
        const npc = NPCS[npcId];
        if (!npc) return;
        const loc = LOCATIONS[npc.sceneId];
        const talkTask = loc?.tasks.find((t) => t.type === 'talk');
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
          isMapOpen: false,
        });
      },

      openPoster: (posterId) => {
        set({
          activePosterId: posterId,
          activeNpcId: null,
          activeMinigameId: null,
          isMapOpen: false,
        });
      },

      openMinigame: (minigameId) => {
        set({
          activeMinigameId: minigameId,
          activeNpcId: null,
          activePosterId: null,
          isMapOpen: false,
        });
      },

      openMap: (tab = 'map') => {
        set({
          isMapOpen: true,
          mapTab: tab,
          activeNpcId: null,
          activePosterId: null,
          activeMinigameId: null,
        });
      },

      closeAllModals: () => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
        set({
          activeNpcId: null,
          activePosterId: null,
          activeMinigameId: null,
          isMapOpen: false,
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

        // Count how many branches of this poster have been explored
        const count = next.filter((k) => k.startsWith(`${posterId}:`)).length;
        if (count >= 2) {
          // Find the scene with this posterId and complete its poster task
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

      resetProgress: () => {
        set({
          currentScene: 'uni-quad',
          visitedScenes: ['uni-quad'],
          completedTaskIds: [],
          askedQaIds: [],
          exploredPosterBranches: [],
          unlockedGlossaryIds: [],
          activeNpcId: null,
          activePosterId: null,
          activeMinigameId: null,
          isMapOpen: false,
          showWelcome: false,
        });
        get().showToast('Progress reset! Ready for a fresh tour.');
      },
    }),
    {
      name: 'campus-explorer-save-v1',
      partialize: (state) => ({
        currentScene: state.currentScene,
        readingLevel: state.readingLevel,
        visitedScenes: state.visitedScenes,
        completedTaskIds: state.completedTaskIds,
        askedQaIds: state.askedQaIds,
        exploredPosterBranches: state.exploredPosterBranches,
        unlockedGlossaryIds: state.unlockedGlossaryIds,
      }),
    }
  )
);
