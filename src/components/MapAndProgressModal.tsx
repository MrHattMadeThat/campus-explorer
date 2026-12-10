import { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Circle,
  Compass,
  Lock,
  Map as MapIcon,
  MapPin,
  Navigation,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { LOCATIONS, LOCATION_LIST } from '../data/campuses';
import { GLOSSARY_TERMS } from '../data/glossary';
import { useGameStore } from '../store/gameStore';
import type {
  CampusId,
  DisciplineGroup,
  GlossaryCategory,
  LocationInfo,
} from '../types/game';

const ALL_TASKS = LOCATION_LIST.flatMap((loc) => loc.tasks);

const DISCIPLINE_ORDER: DisciplineGroup[] = [
  'Orientation',
  'Humanities & Social Sciences',
  'STEM & Engineering',
  'Health & Skilled Trades',
];

const GLOSSARY_CATEGORIES: Array<'All' | GlossaryCategory> = [
  'All',
  'Degrees',
  'People',
  'Campus Life',
  'Pathways',
];

export function MapAndProgressModal() {
  const isMapOpen = useGameStore((s) => s.isMapOpen);
  const mapTab = useGameStore((s) => s.mapTab);
  const currentScene = useGameStore((s) => s.currentScene);
  const completedTaskIds = useGameStore((s) => s.completedTaskIds);
  const unlockedGlossaryIds = useGameStore((s) => s.unlockedGlossaryIds);

  const openMap = useGameStore((s) => s.openMap);
  const closeAllModals = useGameStore((s) => s.closeAllModals);
  const travelTo = useGameStore((s) => s.travelTo);
  const resetProgress = useGameStore((s) => s.resetProgress);

  const [glossaryFilter, setGlossaryFilter] = useState<'All' | GlossaryCategory>(
    'All'
  );
  const [confirmReset, setConfirmReset] = useState(false);

  const currentLoc = LOCATIONS[currentScene];

  // Find next suggested location with unfinished tasks (preferring current campus first)
  const nextRecommendation = useMemo(() => {
    const interiorLocations = LOCATION_LIST.filter(
      (loc) => !loc.isOutdoor && loc.tasks.length > 0
    );

    const hasUnfinished = (loc: LocationInfo) =>
      loc.tasks.some((t) => !completedTaskIds.includes(t.id));

    const sameCampus = interiorLocations.find(
      (loc) => loc.campus === currentLoc.campus && hasUnfinished(loc)
    );
    if (sameCampus) return sameCampus;

    return interiorLocations.find((loc) => hasUnfinished(loc)) ?? null;
  }, [completedTaskIds, currentLoc.campus]);

  const uniInteriorByGroup = useMemo(() => {
    const list = LOCATION_LIST.filter(
      (l) => l.campus === 'university' && !l.isOutdoor
    );
    return DISCIPLINE_ORDER.map((group) => ({
      group,
      locations: list.filter((l) => l.disciplineGroup === group),
    })).filter((g) => g.locations.length > 0);
  }, []);

  const ccInteriorByGroup = useMemo(() => {
    const list = LOCATION_LIST.filter(
      (l) => l.campus === 'community-college' && !l.isOutdoor
    );
    return DISCIPLINE_ORDER.map((group) => ({
      group,
      locations: list.filter((l) => l.disciplineGroup === group),
    })).filter((g) => g.locations.length > 0);
  }, []);

  const filteredGlossary = useMemo(() => {
    if (glossaryFilter === 'All') return GLOSSARY_TERMS;
    return GLOSSARY_TERMS.filter((t) => t.category === glossaryFilter);
  }, [glossaryFilter]);

  if (!isMapOpen) return null;

  const totalTasks = ALL_TASKS.length;
  const completedCount = ALL_TASKS.filter((t) =>
    completedTaskIds.includes(t.id)
  ).length;
  const progressPct =
    totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;
  const allDone = completedCount === totalTasks && totalTasks > 0;

  const renderCampusColumn = (
    campusId: CampusId,
    title: string,
    subtitle: string,
    outdoorSceneId: 'uni-quad' | 'cc-courtyard',
    outdoorButtonLabel: string,
    groups: Array<{ group: DisciplineGroup; locations: LocationInfo[] }>
  ) => {
    const isUni = campusId === 'university';
    const isAtOutdoor = currentScene === outdoorSceneId;

    const campusTasks = LOCATION_LIST.filter((l) => l.campus === campusId).flatMap(
      (l) => l.tasks
    );
    const campusDone = campusTasks.filter((t) =>
      completedTaskIds.includes(t.id)
    ).length;

    return (
      <div
        className={`flex flex-col rounded-3xl border p-4 sm:p-5 ${
          isUni
            ? 'border-amber-500/35 bg-gradient-to-b from-amber-950/25 to-slate-900/80'
            : 'border-teal-500/35 bg-gradient-to-b from-teal-950/25 to-slate-900/80'
        }`}
      >
        {/* Campus Column Header */}
        <div className="flex flex-wrap items-start justify-between gap-2 pb-4 border-b border-slate-700/60">
          <div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${
                isUni
                  ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                  : 'bg-teal-500/20 text-teal-200 border border-teal-400/40'
              }`}
            >
              {isUni ? '4-Year University' : '2-Year Community College'}
            </span>
            <h3 className="mt-1.5 text-lg sm:text-xl font-black text-white">
              {title}
            </h3>
            <p className="text-xs text-slate-300">{subtitle}</p>
          </div>
          <span className="rounded-xl bg-slate-950/60 px-3 py-1.5 text-xs font-extrabold text-emerald-300 border border-slate-700/70">
            {campusDone} / {campusTasks.length} Done
          </span>
        </div>

        {/* Outdoor Quad / Courtyard Fast Travel Button */}
        <button
          type="button"
          onClick={() => travelTo(outdoorSceneId)}
          className={`mt-4 flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition-all cursor-pointer ${
            isAtOutdoor
              ? isUni
                ? 'border-amber-400 bg-amber-500/20 text-amber-100'
                : 'border-teal-400 bg-teal-500/20 text-teal-100'
              : 'border-slate-700/80 bg-slate-800/70 text-white hover:border-slate-500 hover:bg-slate-800'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span className="text-xl" aria-hidden="true">
              {isUni ? '🌳' : '🌊'}
            </span>
            <div>
              <div className="text-sm font-extrabold">{outdoorButtonLabel}</div>
              <div className="text-[11px] text-slate-300">
                Walk outdoors between buildings &amp; Campus Shuttle
              </div>
            </div>
          </div>
          {isAtOutdoor ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/25 px-2.5 py-1 text-[11px] font-bold text-emerald-200">
              <MapPin className="h-3 w-3" />
              You are here
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-xl bg-slate-900/80 px-3 py-1.5 text-xs font-bold text-slate-200">
              <Navigation className="h-3.5 w-3.5" />
              Visit
            </span>
          )}
        </button>

        {/* Interior Buildings Organized by Discipline Group */}
        <div className="mt-4 space-y-4">
          {groups.map(({ group, locations }) => (
            <div key={group}>
              <div className="mb-2 flex items-center gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400">
                  {group}
                </span>
                <div className="h-px flex-1 bg-slate-700/60" />
              </div>

              <div className="space-y-3">
                {locations.map((loc) => {
                  const isHere = currentScene === loc.id;
                  const locDoneCount = loc.tasks.filter((t) =>
                    completedTaskIds.includes(t.id)
                  ).length;
                  const locAllDone =
                    loc.tasks.length > 0 && locDoneCount === loc.tasks.length;

                  return (
                    <div
                      key={loc.id}
                      className={`rounded-2xl border p-4 transition-all ${
                        isHere
                          ? isUni
                            ? 'border-amber-400/80 bg-slate-800/95 shadow-lg shadow-amber-950/30'
                            : 'border-teal-400/80 bg-slate-800/95 shadow-lg shadow-teal-950/30'
                          : locAllDone
                          ? 'border-emerald-500/40 bg-slate-900/75'
                          : 'border-slate-700/75 bg-slate-900/85'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5">
                          <span
                            className="mt-0.5 text-2xl leading-none"
                            aria-hidden="true"
                          >
                            {loc.icon}
                          </span>
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <h4 className="text-sm sm:text-base font-extrabold text-white leading-tight">
                                {loc.name}
                              </h4>
                              {isHere && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 border border-amber-400/50 px-2 py-0.5 text-[10px] font-extrabold text-amber-200">
                                  <MapPin className="h-2.5 w-2.5" />
                                  You are here
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] font-medium text-slate-400">
                              {loc.buildingName} &bull; {loc.disciplineGroup}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => travelTo(loc.id)}
                          disabled={isHere}
                          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition-all cursor-pointer ${
                            isHere
                              ? 'bg-slate-800 text-slate-400 cursor-default'
                              : isUni
                              ? 'bg-amber-500 text-slate-950 hover:bg-amber-400 active:scale-95'
                              : 'bg-teal-400 text-slate-950 hover:bg-teal-300 active:scale-95'
                          }`}
                        >
                          <Navigation className="h-3.5 w-3.5" />
                          {isHere ? 'Here' : 'Fast Travel'}
                        </button>
                      </div>

                      {/* Exact Per-Task Checklist */}
                      <ul className="mt-3 space-y-1.5 border-t border-slate-700/60 pt-2.5">
                        {loc.tasks.map((task) => {
                          const done = completedTaskIds.includes(task.id);
                          return (
                            <li
                              key={task.id}
                              className={`flex items-center gap-2 text-xs sm:text-[13px] font-semibold ${
                                done ? 'text-emerald-300' : 'text-slate-300'
                              }`}
                            >
                              {done ? (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                              ) : (
                                <Circle className="h-4 w-4 shrink-0 text-slate-500" />
                              )}
                              <span className={done ? 'line-through opacity-85' : ''}>
                                {task.label}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-3 sm:p-5 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setConfirmReset(false);
          closeAllModals();
        }
      }}
    >
      <div className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-indigo-400/35 bg-gradient-to-b from-slate-900/98 to-slate-950/98 shadow-2xl shadow-black/75 text-white">
        {/* Top Bar with Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700/80 bg-slate-900/90 px-5 py-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => openMap('map')}
              className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold transition-all cursor-pointer ${
                mapTab === 'map'
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <MapIcon className="h-4 w-4" />
              Campus Map &amp; Fast Travel
            </button>

            <button
              type="button"
              onClick={() => openMap('glossary')}
              className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold transition-all cursor-pointer ${
                mapTab === 'glossary'
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              Field Notes Glossary
              <span className="rounded-full bg-slate-950/50 px-2 py-0.5 text-xs font-bold text-indigo-200">
                {unlockedGlossaryIds.length} / {GLOSSARY_TERMS.length}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setConfirmReset(false);
              closeAllModals();
            }}
            aria-label="Close Map"
            className="rounded-xl border border-slate-700 bg-slate-800/80 p-2 text-slate-300 transition-colors hover:border-slate-500 hover:bg-slate-700 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6 space-y-5">
          {mapTab === 'map' ? (
            <>
              {/* Smart "What Should I Do Next?" Banner */}
              {allDone ? (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border-2 border-emerald-400/70 bg-gradient-to-r from-emerald-950/80 via-teal-950/80 to-indigo-950/80 p-5 shadow-xl">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-400/20 text-emerald-300">
                      <Award className="h-8 w-8" />
                    </div>
                    <div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider text-emerald-200">
                        <Sparkles className="h-3 w-3" />
                        100% Complete!
                      </span>
                      <h2 className="mt-1 text-xl font-black text-white">
                        Campus Explorer Master!
                      </h2>
                      <p className="text-sm text-emerald-100/90">
                        You explored every building, met every professor &amp; instructor,
                        and completed every hands-on lab across both campuses!
                      </p>
                    </div>
                  </div>
                </div>
              ) : nextRecommendation ? (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-indigo-400/45 bg-gradient-to-r from-indigo-950/90 via-violet-950/80 to-slate-900/90 p-4 sm:p-5 shadow-lg">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-300">
                      <Compass className="h-6 w-6" />
                    </div>
                    <div>
                      <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                        What Should I Do Next?
                      </span>
                      <h2 className="mt-0.5 text-base sm:text-lg font-black text-white">
                        Visit {nextRecommendation.icon} {nextRecommendation.name}
                      </h2>
                      <p className="mt-0.5 text-xs sm:text-sm text-slate-300">
                        Next up:{' '}
                        <span className="font-bold text-indigo-200">
                          {
                            nextRecommendation.tasks.find(
                              (t) => !completedTaskIds.includes(t.id)
                            )?.label
                          }
                        </span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => travelTo(nextRecommendation.id)}
                    className="inline-flex items-center gap-2 rounded-2xl bg-amber-400 px-5 py-2.5 text-sm font-black text-slate-950 shadow-lg transition-all hover:bg-amber-300 hover:scale-[1.02] active:scale-95 cursor-pointer"
                  >
                    <Navigation className="h-4 w-4" />
                    Fast Travel There
                  </button>
                </div>
              ) : null}

              {/* Overall Progress Bar */}
              <div className="rounded-2xl border border-slate-700/70 bg-slate-900/80 px-4 py-3.5">
                <div className="flex items-center justify-between text-xs sm:text-sm font-bold">
                  <span className="text-slate-200">Overall Tour Progress</span>
                  <span className="text-emerald-300">
                    {completedCount} / {totalTasks} activities completed (
                    {progressPct}%)
                  </span>
                </div>
                <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 via-emerald-400 to-teal-400 transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {/* Two-Column Campus Layout */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                {renderCampusColumn(
                  'university',
                  'Maplewood University',
                  '4-year Bachelor’s degrees, PhD research labs & humanities seminars',
                  'uni-quad',
                  'Visit Outdoor University Quad',
                  uniInteriorByGroup
                )}

                {renderCampusColumn(
                  'community-college',
                  'Harborview Community College',
                  '2-year Associate degrees, career certificates & 2+2 university transfer',
                  'cc-courtyard',
                  'Visit Outdoor CC Courtyard',
                  ccInteriorByGroup
                )}
              </div>
            </>
          ) : (
            /* Field Notes Glossary Tab */
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-black text-white">
                    College Field Notes Glossary
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300">
                    Unlocked{' '}
                    <span className="font-bold text-emerald-300">
                      {unlockedGlossaryIds.length} of {GLOSSARY_TERMS.length}
                    </span>{' '}
                    essential college words by talking to professors &amp; advisors.
                  </p>
                </div>

                {/* Category Filter Pills */}
                <div className="flex flex-wrap gap-1.5">
                  {GLOSSARY_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setGlossaryFilter(cat)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                        glossaryFilter === cat
                          ? 'bg-amber-400 text-slate-950 shadow'
                          : 'border border-slate-700 bg-slate-800/80 text-slate-300 hover:border-slate-500 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                {filteredGlossary.map((term) => {
                  const unlocked = unlockedGlossaryIds.includes(term.id);
                  if (!unlocked) {
                    return (
                      <div
                        key={term.id}
                        className="flex flex-col justify-between rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-4 text-slate-400"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-400">
                            <Lock className="h-4 w-4 text-slate-500" />
                            Locked Term
                          </span>
                          <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-slate-400">
                            {term.category}
                          </span>
                        </div>
                        <p className="mt-3 text-xs italic text-slate-400">
                          Talk to professors &amp; advisors to unlock this term!
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={term.id}
                      className="rounded-2xl border border-indigo-400/35 bg-gradient-to-br from-slate-800/90 to-indigo-950/60 p-4 shadow-md"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-base font-black text-amber-200">
                          {term.term}
                        </h3>
                        <span className="rounded-full border border-indigo-400/40 bg-indigo-500/20 px-2.5 py-0.5 text-[11px] font-bold text-indigo-200">
                          {term.category}
                        </span>
                      </div>
                      <p className="mt-2 text-sm font-bold text-white">
                        {term.shortDef}
                      </p>
                      <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-slate-300">
                        {term.fullDef}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer with 2-click Classroom Reset & Close */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 bg-slate-950/90 px-5 py-3.5 sm:px-6">
          <div>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-400 transition-colors hover:border-rose-500/50 hover:text-rose-300 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Progress
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-rose-300">
                  Reset all progress for a new student?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmReset(false);
                    resetProgress();
                  }}
                  className="rounded-lg bg-rose-600 px-3 py-1 text-xs font-extrabold text-white hover:bg-rose-500 cursor-pointer"
                >
                  Yes, Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-bold text-slate-300 hover:bg-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setConfirmReset(false);
              closeAllModals();
            }}
            className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2 text-sm font-extrabold text-white shadow-lg transition-all hover:from-indigo-500 hover:to-violet-500 active:scale-95 cursor-pointer"
          >
            Back to Exploring (Esc)
          </button>
        </div>
      </div>
    </div>
  );
}
