import { useEffect } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  DoorOpen,
  Map as MapIcon,
  Sparkles,
} from 'lucide-react';
import { LOCATIONS, LOCATION_LIST } from '../data/campuses';
import { GLOSSARY_TERMS } from '../data/glossary';
import { useGameStore } from '../store/gameStore';
import type { TaskType } from '../types/game';

const ALL_TASKS = LOCATION_LIST.flatMap((loc) => loc.tasks);

const TASK_SHORT_LABEL: Record<TaskType, string> = {
  talk: 'Talk',
  poster: 'Poster',
  activity: 'Activity',
};

export function Hud() {
  const currentScene = useGameStore((s) => s.currentScene);
  const showWelcome = useGameStore((s) => s.showWelcome);
  const completedTaskIds = useGameStore((s) => s.completedTaskIds);
  const unlockedGlossaryIds = useGameStore((s) => s.unlockedGlossaryIds);
  const interactPrompt = useGameStore((s) => s.interactPrompt);
  const toastMessage = useGameStore((s) => s.toastMessage);
  const isMapOpen = useGameStore((s) => s.isMapOpen);
  const activeNpcId = useGameStore((s) => s.activeNpcId);
  const activePosterId = useGameStore((s) => s.activePosterId);
  const activeMinigameId = useGameStore((s) => s.activeMinigameId);

  const openMap = useGameStore((s) => s.openMap);
  const closeAllModals = useGameStore((s) => s.closeAllModals);
  const travelTo = useGameStore((s) => s.travelTo);

  const location = LOCATIONS[currentScene];
  const isUniversity = location.campus === 'university';
  const anyModalOpen = Boolean(
    isMapOpen || activeNpcId || activePosterId || activeMinigameId
  );

  // Global keyboard shortcuts: M / Tab toggles Map & Progress, Escape closes modals
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (showWelcome) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'Escape') {
        if (anyModalOpen) {
          e.preventDefault();
          closeAllModals();
        }
        return;
      }

      if (e.key === 'm' || e.key === 'M' || e.key === 'Tab') {
        e.preventDefault();
        if (isMapOpen) {
          closeAllModals();
        } else {
          openMap('map');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showWelcome, anyModalOpen, isMapOpen, openMap, closeAllModals]);

  if (showWelcome) return null;

  const totalTasks = ALL_TASKS.length;
  const completedCount = ALL_TASKS.filter((t) =>
    completedTaskIds.includes(t.id)
  ).length;

  const campusBadgeClasses = isUniversity
    ? 'bg-gradient-to-r from-amber-500/25 to-rose-500/25 border-amber-400/45 text-amber-200'
    : 'bg-gradient-to-r from-teal-500/25 to-sky-500/25 border-teal-400/45 text-teal-200';

  const campusDotClasses = isUniversity ? 'bg-amber-400' : 'bg-teal-400';

  const handleStepOutside = () => {
    travelTo(isUniversity ? 'uni-quad' : 'cc-courtyard');
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-5 select-none">
      {/* Top Bar */}
      <div className="flex items-start justify-between gap-2">
        {/* Top-Left: Campus pill + Current Room + Room Checklist */}
        <div className="pointer-events-auto flex flex-col gap-2 max-w-xs sm:max-w-sm shrink">
          <div className="rounded-2xl border border-slate-700/70 bg-slate-950/75 px-4 py-3 shadow-xl backdrop-blur-md">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold tracking-wide uppercase ${campusBadgeClasses}`}
              >
                <span className={`h-2 w-2 rounded-full ${campusDotClasses}`} />
                {isUniversity
                  ? 'Maplewood University'
                  : 'Harborview Community College'}
              </span>
              <span className="rounded-full bg-slate-800/80 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                {location.disciplineGroup}
              </span>
            </div>

            <div className="mt-1.5 flex items-center gap-2">
              <span className="text-xl leading-none" aria-hidden="true">
                {location.icon}
              </span>
              <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-white leading-tight">
                {location.name}
              </h1>
            </div>

            {/* Quick Room Task Checklist Pills */}
            {location.tasks.length > 0 && (
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                {location.tasks.map((task) => {
                  const done = completedTaskIds.includes(task.id);
                  return (
                    <span
                      key={task.id}
                      title={task.label}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-all ${
                        done
                          ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                          : 'border-slate-600/70 bg-slate-800/80 text-slate-300'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Circle className="h-3.5 w-3.5 text-slate-400" />
                      )}
                      {TASK_SHORT_LABEL[task.type]}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Top-Right: Map & Progress, Field Notes, Step Outside */}
        <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-2">
          {!location.isOutdoor && (
            <button
              type="button"
              onClick={handleStepOutside}
              className="group flex items-center gap-2 rounded-2xl border border-slate-600/80 bg-slate-900/85 px-3.5 py-2.5 text-sm font-bold text-slate-100 shadow-lg backdrop-blur-md transition-all hover:border-slate-400 hover:bg-slate-800 active:scale-95 cursor-pointer"
            >
              <DoorOpen className="h-4 w-4 text-amber-300 transition-transform group-hover:-translate-x-0.5" />
              <span>Step Outside</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => openMap('glossary')}
            className="flex items-center gap-2 rounded-2xl border border-indigo-400/40 bg-slate-950/80 px-3.5 py-2.5 text-sm font-bold text-indigo-100 shadow-lg backdrop-blur-md transition-all hover:border-indigo-400 hover:bg-indigo-950/80 active:scale-95 cursor-pointer"
          >
            <BookOpen className="h-4 w-4 text-indigo-300" />
            <span>Field Notes</span>
            <span className="rounded-full bg-indigo-500/30 px-2 py-0.5 text-xs font-extrabold text-indigo-200">
              {unlockedGlossaryIds.length} / {GLOSSARY_TERMS.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => openMap('map')}
            className="flex items-center gap-2.5 rounded-2xl border border-amber-400/50 bg-gradient-to-r from-indigo-600/95 to-violet-600/95 px-4 py-2.5 text-sm font-extrabold text-white shadow-xl shadow-indigo-950/40 backdrop-blur-md transition-all hover:from-indigo-500 hover:to-violet-500 hover:scale-[1.02] active:scale-95 cursor-pointer"
          >
            <MapIcon className="h-4 w-4 text-amber-200" />
            <span>Map &amp; Progress</span>
            <span className="hidden sm:inline rounded-md bg-white/15 px-1.5 py-0.5 text-[11px] font-bold text-amber-100">
              M
            </span>
            <span className="rounded-full bg-slate-950/45 px-2.5 py-0.5 text-xs font-extrabold text-emerald-300">
              {completedCount} / {totalTasks} Done
            </span>
          </button>
        </div>
      </div>

      {/* Top-Center Animated Toast Notification */}
      {toastMessage && (
        <div className="pointer-events-none fixed top-20 left-1/2 z-40 -translate-x-1/2 animate-bounce">
          <div className="flex items-center gap-2 rounded-full border border-emerald-400/60 bg-slate-950/90 px-5 py-2.5 text-sm font-bold text-emerald-200 shadow-2xl shadow-emerald-950/60 backdrop-blur-md">
            <Sparkles className="h-4 w-4 text-emerald-400" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* Bottom-Center: Interact Prompt + Controls Hint */}
      <div className="flex flex-col items-center gap-2.5 pb-1">
        {interactPrompt && !anyModalOpen && (
          <button
            type="button"
            onClick={interactPrompt.action}
            className="pointer-events-auto animate-pulse-soft flex items-center gap-3 rounded-2xl border-2 border-amber-300/80 bg-slate-950/90 px-5 py-3 text-left shadow-2xl shadow-amber-950/40 backdrop-blur-md transition-transform hover:scale-105 active:scale-95 cursor-pointer"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400 text-sm font-black text-slate-950 shadow-inner">
              E
            </span>
            <div className="flex flex-col">
              <span className="text-sm sm:text-base font-extrabold text-white leading-tight">
                {interactPrompt.label}
              </span>
              {interactPrompt.sublabel && (
                <span className="text-xs font-medium text-amber-200/90">
                  {interactPrompt.sublabel}
                </span>
              )}
            </div>
          </button>
        )}

        <div className="rounded-full border border-slate-700/60 bg-slate-950/70 px-4 py-1.5 text-[11px] sm:text-xs font-medium text-slate-300 shadow-md backdrop-blur-md">
          WASD / Arrows: Walk &bull; Drag Mouse: Look &bull; Click or [E]: Interact &bull; [M]: Map &amp; Checklist
        </div>
      </div>
    </div>
  );
}
