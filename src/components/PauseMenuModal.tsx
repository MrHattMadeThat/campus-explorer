import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Compass,
  Flag,
  Map as MapIcon,
  MapPin,
  Navigation,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { LOCATIONS, LOCATION_LIST } from '../data/campuses';
import { GLOSSARY_TERMS } from '../data/glossary';
import {
  getTourStopsForCampus,
  useGameStore,
} from '../store/gameStore';
import type { CampusId, GlossaryCategory, PauseTab } from '../types/game';
import { InteractiveCampusMap } from './InteractiveCampusMap';

const GLOSSARY_CATEGORIES: Array<'All' | GlossaryCategory> = [
  'All',
  'Degrees',
  'People',
  'Campus Life',
  'Pathways',
];

const CAMPUS_LABEL: Record<CampusId, string> = {
  university: 'Maplewood University',
  'community-college': 'Harborview Community College',
};

export function PauseMenuModal() {
  const isPauseOpen = useGameStore((s) => s.isPauseOpen);
  const pauseTab = useGameStore((s) => s.pauseTab);
  const currentScene = useGameStore((s) => s.currentScene);
  const visitedScenes = useGameStore((s) => s.visitedScenes);
  const completedTaskIds = useGameStore((s) => s.completedTaskIds);
  const checkAttempts = useGameStore((s) => s.checkAttempts);
  const unlockedGlossaryIds = useGameStore((s) => s.unlockedGlossaryIds);
  const tourActive = useGameStore((s) => s.tourActive);
  const tourCampus = useGameStore((s) => s.tourCampus);
  const tourStopIndex = useGameStore((s) => s.tourStopIndex);
  const tourPhase = useGameStore((s) => s.tourPhase);
  const readingLevel = useGameStore((s) => s.readingLevel);

  const openPause = useGameStore((s) => s.openPause);
  const closeAllModals = useGameStore((s) => s.closeAllModals);
  const travelTo = useGameStore((s) => s.travelTo);
  const setReadingLevel = useGameStore((s) => s.setReadingLevel);
  const startTour = useGameStore((s) => s.startTour);
  const stopTour = useGameStore((s) => s.stopTour);
  const jumpToTourStop = useGameStore((s) => s.jumpToTourStop);
  const resetProgress = useGameStore((s) => s.resetProgress);

  const currentLoc = LOCATIONS[currentScene];

  const [selectedCampus, setSelectedCampus] = useState<CampusId>(currentLoc.campus);
  const [glossaryFilter, setGlossaryFilter] = useState<'All' | GlossaryCategory>('All');
  const [confirmReset, setConfirmReset] = useState(false);

  // Sync campus tab to the player's current campus whenever the pause menu opens
  useEffect(() => {
    if (isPauseOpen) {
      setSelectedCampus(LOCATIONS[currentScene].campus);
      setConfirmReset(false);
    }
  }, [isPauseOpen, currentScene]);

  const allTasks = useMemo(() => LOCATION_LIST.flatMap((loc) => loc.tasks), []);
  const completedCount = useMemo(
    () => allTasks.filter((t) => completedTaskIds.includes(t.id)).length,
    [allTasks, completedTaskIds]
  );
  const totalTasks = allTasks.length;
  const progressPct = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  const { totalChecks, firstTryCount, accuracyPct } = useMemo(() => {
    const entries = Object.values(checkAttempts ?? {});
    const total = entries.length;
    const firstTry = entries.filter((e) => e.firstTry).length;
    return {
      totalChecks: total,
      firstTryCount: firstTry,
      accuracyPct: total > 0 ? Math.round((firstTry / total) * 100) : null,
    };
  }, [checkAttempts]);

  const selectedTourStops = getTourStopsForCampus(selectedCampus);
  const activeTourStops = getTourStopsForCampus(tourCampus);

  const campusBuildings = useMemo(() => {
    const list = LOCATION_LIST.filter(
      (l) => l.campus === selectedCampus && !l.isOutdoor
    );
    const stops = getTourStopsForCampus(selectedCampus);
    return [...list].sort((a, b) => {
      const ra = stops.indexOf(a.parentBuildingId ?? a.id);
      const rb = stops.indexOf(b.parentBuildingId ?? b.id);
      const oa = ra === -1 ? 999 : ra;
      const ob = rb === -1 ? 999 : rb;
      if (oa !== ob) return oa - ob;
      return (a.parentBuildingId ? 1 : 0) - (b.parentBuildingId ? 1 : 0);
    });
  }, [selectedCampus]);

  const unlockedTerms = useMemo(() => {
    const discovered = GLOSSARY_TERMS.filter((t) => unlockedGlossaryIds.includes(t.id));
    if (glossaryFilter === 'All') return discovered;
    return discovered.filter((t) => t.category === glossaryFilter);
  }, [glossaryFilter, unlockedGlossaryIds]);

  const remainingTermsCount = Math.max(
    0,
    GLOSSARY_TERMS.length - unlockedGlossaryIds.length
  );

  if (!isPauseOpen) return null;

  const outdoorSceneId = selectedCampus === 'university' ? 'uni-quad' : 'cc-courtyard';
  const isAtSelectedOutdoor = currentScene === outdoorSceneId;
  const currentTourStopId = activeTourStops[tourStopIndex];
  const currentTourLoc = currentTourStopId ? LOCATIONS[currentTourStopId] : null;
  const isTourComplete = tourPhase === 'complete';

  const tabs: Array<{ id: PauseTab; label: string; icon: typeof Compass; count?: number }> = [
    { id: 'checklist', label: 'Checklist', icon: Compass },
    { id: 'map', label: 'Campus Map', icon: MapIcon },
    {
      id: 'glossary',
      label: 'Field Notes',
      icon: BookOpen,
      count: unlockedGlossaryIds.length,
    },
    { id: 'controls', label: 'Settings & Controls', icon: SlidersHorizontal },
  ];

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center g-dim p-3 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setConfirmReset(false);
          closeAllModals();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Pause Menu"
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden g-panel text-slate-100"
      >
        {/* Calm Header */}
        <div className="g-header px-5 py-4 sm:px-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-[26px] leading-tight text-[#fffaf0]">
                Pause Menu
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm font-semibold text-slate-300">
                <span className="mr-1.5" aria-hidden="true">
                  {currentLoc.icon}
                </span>
                {currentLoc.name} &middot; {CAMPUS_LABEL[currentLoc.campus]}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setConfirmReset(false);
                closeAllModals();
              }}
              className="g-btn g-btn-primary g-btn-sm shrink-0"
            >
              <span>Resume</span>
              <span className="g-key text-[11px]">Esc</span>
            </button>
          </div>

          {/* 3 Clean Tab Pills */}
          <div className="mt-4 flex flex-wrap gap-2" role="tablist">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = pauseTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => openPause(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--brass)] text-[#2a1a08] shadow-[0_2px_0_#6b4510]'
                      : 'bg-slate-900/60 text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                  {typeof tab.count === 'number' && tab.count > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[11px] font-extrabold leading-none ${
                        active
                          ? 'bg-[#2a1a08]/20 text-[#2a1a08]'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Spacious Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6 space-y-5">
          {pauseTab === 'checklist' && (
            <>
              {/* Guided Tour Mode Card */}
              <div
                className={`rounded-2xl border p-4 transition-colors ${
                  tourActive
                    ? 'border-amber-400/45 bg-amber-950/25'
                    : 'border-slate-700/65 bg-slate-900/55'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        tourActive
                          ? 'bg-amber-400/20 text-amber-200'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      <Flag className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-extrabold text-[#fffaf0]">
                          Guided Campus Tour
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            tourActive
                              ? 'bg-amber-400/20 text-amber-200'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {tourActive ? 'On' : 'Off · Free Explore'}
                        </span>
                      </div>

                      {tourActive ? (
                        isTourComplete ? (
                          <p className="mt-1 text-xs sm:text-sm text-emerald-200/90">
                            You finished all {activeTourStops.length}{' '}
                            {tourCampus === 'university' ? 'Maplewood' : 'Harborview'} tour stops!
                          </p>
                        ) : (
                          <p className="mt-1 text-xs sm:text-sm text-slate-200">
                            {tourCampus === 'university' ? 'Maplewood' : 'Harborview'} · Stop{' '}
                            {tourStopIndex + 1} of {activeTourStops.length}:{' '}
                            <span className="font-bold text-amber-200">
                              {currentTourLoc?.buildingName ?? currentTourLoc?.name}
                            </span>
                          </p>
                        )
                      ) : (
                        <p className="mt-1 text-xs sm:text-sm text-slate-300">
                          Explore at your own pace, or join a guided group tour on either
                          Maplewood University or Harborview CC.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {tourActive && !isTourComplete && currentTourStopId && (
                      <button
                        type="button"
                        onClick={() => jumpToTourStop(tourStopIndex, tourCampus)}
                        className="rounded-lg border border-amber-400/45 bg-amber-400/15 px-3 py-1.5 text-xs font-bold text-amber-100 hover:bg-amber-400/25 transition-colors cursor-pointer"
                      >
                        Go to current stop
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        tourActive ? stopTour() : startTour(false, selectedCampus)
                      }
                      className={`rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
                        tourActive
                          ? 'border border-slate-600/80 bg-slate-800/80 text-slate-200 hover:bg-slate-700'
                          : 'bg-[var(--brass)] text-[#2a1a08] hover:brightness-110'
                      }`}
                    >
                      {tourActive
                        ? 'Switch to Free Explore'
                        : `Start ${selectedCampus === 'university' ? 'Maplewood' : 'Harborview'} Tour`}
                    </button>
                  </div>
                </div>
              </div>

              {/* Calm Overall Progress Bar + First-Try Accuracy */}
              <div className="rounded-2xl border border-slate-700/50 bg-slate-900/45 px-4 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold">
                  <span className="text-slate-200">Overall Checklist</span>
                  <div className="flex flex-wrap items-center gap-3">
                    {accuracyPct !== null && (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                          accuracyPct >= 80
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35'
                            : accuracyPct >= 60
                            ? 'bg-amber-500/20 text-amber-200 border border-amber-400/35'
                            : 'bg-rose-500/20 text-rose-200 border border-rose-400/35'
                        }`}
                        title="Percentage of NPC, Poster, and Activity checks passed on your first try"
                      >
                        First-Try Accuracy: {accuracyPct}% ({firstTryCount}/{totalChecks})
                      </span>
                    )}
                    <span className="text-emerald-300">
                      {completedCount} of {totalTasks} checked off
                    </span>
                  </div>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-300/90 to-emerald-400/90 transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {/* Campus Switcher (One campus at a time) */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCampus('university')}
                  className={`flex-1 min-w-[200px] rounded-xl border px-4 py-2.5 text-sm font-extrabold transition-colors cursor-pointer ${
                    selectedCampus === 'university'
                      ? 'border-amber-400/60 bg-amber-950/35 text-amber-100'
                      : 'border-slate-700/60 bg-slate-900/40 text-slate-300 hover:bg-slate-800/60 hover:text-white'
                  }`}
                >
                  <span className="mr-2" aria-hidden="true">
                    🍁
                  </span>
                  Maplewood University
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCampus('community-college')}
                  className={`flex-1 min-w-[200px] rounded-xl border px-4 py-2.5 text-sm font-extrabold transition-colors cursor-pointer ${
                    selectedCampus === 'community-college'
                      ? 'border-teal-400/60 bg-teal-950/35 text-teal-100'
                      : 'border-slate-700/60 bg-slate-900/40 text-slate-300 hover:bg-slate-800/60 hover:text-white'
                  }`}
                >
                  <span className="mr-2" aria-hidden="true">
                    ⚓
                  </span>
                  Harborview Community College
                </button>
              </div>

              {/* Outdoor Courtyard Fast-Travel Row */}
              <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-700/55 bg-slate-900/45 px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="text-xl" aria-hidden="true">
                    {selectedCampus === 'university' ? '🌳' : '🌊'}
                  </span>
                  <div>
                    <div className="text-sm font-extrabold text-[#fffaf0]">
                      {selectedCampus === 'university'
                        ? 'Step out to University Quad'
                        : 'Visit Harborview Courtyard'}
                    </div>
                    <div className="text-xs text-slate-400">
                      Outdoor paths, students to chat with &amp; campus shuttle
                    </div>
                  </div>
                </div>

                {isAtSelectedOutdoor ? (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-200">
                    <MapPin className="h-3.5 w-3.5" />
                    Here
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => travelTo(outdoorSceneId)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600/80 bg-slate-800/80 px-3 py-1.5 text-xs font-bold text-slate-100 hover:bg-slate-700 transition-colors cursor-pointer"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    Visit
                  </button>
                )}
              </div>

              {/* Clean Vertical List of Buildings */}
              <div className="space-y-3">
                {campusBuildings.map((loc) => {
                  const isHere = currentScene === loc.id;
                  const doneCount = loc.tasks.filter((t) =>
                    completedTaskIds.includes(t.id)
                  ).length;
                  const hasTasks = loc.tasks.length > 0;
                  const isComplete = hasTasks
                    ? doneCount === loc.tasks.length
                    : visitedScenes.includes(loc.id);

                  const tourIdx = selectedTourStops.indexOf(loc.parentBuildingId ?? loc.id);
                  const isTourStop =
                    tourActive && tourCampus === selectedCampus && tourIdx !== -1;
                  const isCurrentTourStop =
                    isTourStop && !isTourComplete && tourIdx === tourStopIndex;

                  return (
                    <div
                      key={loc.id}
                      className={`rounded-2xl border p-4 transition-colors ${
                        isCurrentTourStop
                          ? 'border-amber-400/65 bg-amber-950/25'
                          : isHere
                          ? 'border-slate-500/80 bg-slate-800/70'
                          : isComplete
                          ? 'border-emerald-500/30 bg-slate-900/45'
                          : 'border-slate-700/55 bg-slate-900/55'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <span className="mt-0.5 text-2xl leading-none" aria-hidden="true">
                            {loc.icon}
                          </span>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-display text-base sm:text-lg leading-tight text-[#fffaf0]">
                                {loc.name}
                              </h3>
                              {isTourStop && (
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                    isCurrentTourStop
                                      ? 'bg-amber-400/25 text-amber-200'
                                      : 'bg-slate-800 text-slate-300'
                                  }`}
                                >
                                  Stop {tourIdx + 1}
                                </span>
                              )}
                              {hasTasks ? (
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                    isComplete
                                      ? 'bg-emerald-500/20 text-emerald-200'
                                      : 'bg-slate-800/90 text-slate-300'
                                  }`}
                                >
                                  {isComplete
                                    ? 'Done ✓'
                                    : `${doneCount} / ${loc.tasks.length}`}
                                </span>
                              ) : (
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                    isComplete
                                      ? 'bg-emerald-500/20 text-emerald-200'
                                      : 'bg-slate-800/90 text-slate-400'
                                  }`}
                                >
                                  {isComplete ? 'Visited ✓' : 'Open to explore'}
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-xs text-slate-400">
                              {loc.buildingName} &middot; {loc.disciplineGroup}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => travelTo(loc.id)}
                          disabled={isHere}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition-colors ${
                            isHere
                              ? 'bg-emerald-500/15 text-emerald-200 cursor-default'
                              : 'bg-slate-800 text-slate-100 border border-slate-600/80 hover:bg-slate-700 cursor-pointer'
                          }`}
                        >
                          {isHere ? (
                            <>
                              <MapPin className="h-3.5 w-3.5" />
                              Here
                            </>
                          ) : (
                            <>
                              <Navigation className="h-3.5 w-3.5" />
                              Visit
                            </>
                          )}
                        </button>
                      </div>

                      {hasTasks && (
                        <ul className="mt-3 space-y-1.5 border-t border-slate-700/40 pt-2.5">
                          {loc.tasks.map((task) => {
                            const done = completedTaskIds.includes(task.id);
                            return (
                              <li
                                key={task.id}
                                className={`flex items-center gap-2 text-xs sm:text-[13px] font-semibold ${
                                  done ? 'text-emerald-200/85' : 'text-slate-300'
                                }`}
                              >
                                {done ? (
                                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                                ) : (
                                  <Circle className="h-4 w-4 shrink-0 text-slate-500" />
                                )}
                                <span className={done ? 'line-through opacity-80' : ''}>
                                  {task.label}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {pauseTab === 'map' && (
            <div className="space-y-4">
              {/* Campus Switcher for Map */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCampus('university')}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-extrabold transition-colors cursor-pointer ${
                    selectedCampus === 'university'
                      ? 'bg-amber-400/20 text-amber-100 border border-amber-400/50'
                      : 'bg-slate-900/55 text-slate-300 border border-slate-700/60 hover:bg-slate-800/70 hover:text-white'
                  }`}
                >
                  <span aria-hidden="true">🍁</span>
                  Maplewood University
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCampus('community-college')}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-extrabold transition-colors cursor-pointer ${
                    selectedCampus === 'community-college'
                      ? 'bg-teal-400/20 text-teal-100 border border-teal-400/50'
                      : 'bg-slate-900/55 text-slate-300 border border-slate-700/60 hover:bg-slate-800/70 hover:text-white'
                  }`}
                >
                  <span aria-hidden="true">⚓</span>
                  Harborview Community College
                </button>
              </div>

              <InteractiveCampusMap campus={selectedCampus} />
            </div>
          )}

          {pauseTab === 'glossary' && (
            <div className="space-y-4">
              {/* Calm Filter Row */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-slate-300">
                  College words you&apos;ve heard on campus are saved here for easy reference.
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {GLOSSARY_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setGlossaryFilter(cat)}
                      className={`rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                        glossaryFilter === cat
                          ? 'bg-[var(--brass)] text-[#2a1a08]'
                          : 'border border-slate-700/70 bg-slate-900/50 text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Discovered Terms */}
              {unlockedGlossaryIds.length === 0 ? (
                <div className="rounded-2xl border border-slate-700/55 bg-slate-900/45 px-5 py-8 text-center">
                  <Sparkles className="mx-auto h-7 w-7 text-amber-300/80" />
                  <p className="mt-3 text-sm sm:text-base font-bold text-[#fffaf0]">
                    Your field notes are ready!
                  </p>
                  <p className="mx-auto mt-1.5 max-w-md text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Chat with guides and professors around campus — college words you hear
                    will appear here automatically.
                  </p>
                </div>
              ) : unlockedTerms.length === 0 ? (
                <div className="rounded-2xl border border-slate-700/50 bg-slate-900/40 px-5 py-6 text-center text-sm text-slate-300">
                  No terms in <span className="font-bold text-slate-100">{glossaryFilter}</span>{' '}
                  yet — keep chatting with people around campus to collect them.
                </div>
              ) : (
                <div className="space-y-3">
                  {unlockedTerms.map((term) => (
                    <div
                      key={term.id}
                      className="rounded-2xl border border-slate-700/60 bg-slate-900/55 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display text-lg text-amber-200">{term.term}</h3>
                        <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-bold text-slate-300">
                          {term.category}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm font-bold text-[#fffaf0]">
                        {term.shortDef}
                      </p>
                      <p className="mt-1 text-xs sm:text-[13px] leading-relaxed text-slate-300">
                        {term.fullDef}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Subtle, Low-Pressure Remaining Summary */}
              <p className="pt-1 text-center text-xs font-semibold text-slate-400">
                {remainingTermsCount > 0
                  ? `${remainingTermsCount} more college ${
                      remainingTermsCount === 1 ? 'term' : 'terms'
                    } to discover as you explore.`
                  : "You've discovered every college term in your field notes!"}
              </p>
            </div>
          )}

          {pauseTab === 'controls' && (
            <div className="space-y-5">
              {/* Reading Level Selector */}
              <section className="space-y-2.5">
                <h3 className="font-display text-base text-amber-200">Reading Level</h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setReadingLevel('level1')}
                    className={`rounded-2xl border p-4 text-left transition-colors cursor-pointer ${
                      readingLevel === 'level1'
                        ? 'border-amber-400/70 bg-amber-950/25'
                        : 'border-slate-700/60 bg-slate-900/45 hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold text-[#fffaf0]">
                        Level 1: Plain &amp; Friendly
                      </span>
                      {readingLevel === 'level1' && (
                        <CheckCircle2 className="h-4 w-4 text-amber-300" />
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-300">
                      Short, everyday explanations great for a quick and easy overview.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setReadingLevel('level2')}
                    className={`rounded-2xl border p-4 text-left transition-colors cursor-pointer ${
                      readingLevel === 'level2'
                        ? 'border-amber-400/70 bg-amber-950/25'
                        : 'border-slate-700/60 bg-slate-900/45 hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold text-[#fffaf0]">
                        Level 2: Detailed
                      </span>
                      {readingLevel === 'level2' && (
                        <CheckCircle2 className="h-4 w-4 text-amber-300" />
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-300">
                      Deeper explanations with extra context about majors, labs, and careers.
                    </p>
                  </button>
                </div>
              </section>

              {/* Guided Tour Toggle */}
              <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-700/60 bg-slate-900/45 p-4">
                <div>
                  <div className="text-sm font-extrabold text-[#fffaf0]">
                    Guided Tour Mode
                  </div>
                  <p className="mt-0.5 text-xs text-slate-300">
                    {tourActive
                      ? 'Currently following Sam on the guided Maplewood tour.'
                      : 'Currently in Free Explore — wander anywhere at your own pace.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => (tourActive ? stopTour() : startTour(false))}
                  className={`rounded-lg px-3.5 py-2 text-xs font-extrabold transition-colors cursor-pointer ${
                    tourActive
                      ? 'border border-slate-600/80 bg-slate-800 text-slate-100 hover:bg-slate-700'
                      : 'bg-[var(--brass)] text-[#2a1a08] hover:brightness-110'
                  }`}
                >
                  {tourActive ? 'Switch to Free Explore' : 'Start Guided Tour'}
                </button>
              </section>

              {/* Controls Cheat Sheet */}
              <section className="space-y-2.5">
                <h3 className="font-display text-base text-amber-200">
                  Keyboard &amp; Mouse Controls
                </h3>
                <div className="divide-y divide-slate-800/80 rounded-2xl border border-slate-700/55 bg-slate-900/45 px-4">
                  <div className="flex items-center justify-between py-2.5 text-xs sm:text-sm">
                    <span className="font-semibold text-slate-200">Walk</span>
                    <span className="flex items-center gap-1">
                      <span className="g-key">W</span>
                      <span className="g-key">A</span>
                      <span className="g-key">S</span>
                      <span className="g-key">D</span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2.5 text-xs sm:text-sm">
                    <span className="font-semibold text-slate-200">Run</span>
                    <span className="g-key">Shift</span>
                  </div>
                  <div className="flex items-center justify-between py-2.5 text-xs sm:text-sm">
                    <span className="font-semibold text-slate-200">Look around</span>
                    <span className="g-key">Mouse</span>
                  </div>
                  <div className="flex items-center justify-between py-2.5 text-xs sm:text-sm">
                    <span className="font-semibold text-slate-200">
                      Talk, open posters &amp; labs
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="g-key">E</span>
                      <span className="text-slate-400">or</span>
                      <span className="g-key">Click</span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2.5 text-xs sm:text-sm">
                    <span className="font-semibold text-slate-200">
                      Pause Menu &amp; Field Notes
                    </span>
                    <span className="g-key">Esc</span>
                  </div>
                </div>
              </section>

              {/* Gentle 2-Step Reset */}
              <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-700/50 bg-slate-900/35 px-4 py-3">
                <div>
                  <div className="text-xs font-extrabold text-slate-200">
                    Start a fresh session
                  </div>
                  <p className="text-xs text-slate-400">
                    Clears checked-off tasks and collected field notes.
                  </p>
                </div>

                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-300 hover:border-rose-400/60 hover:text-rose-200 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset Progress
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-rose-200">Reset everything?</span>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmReset(false);
                        resetProgress();
                      }}
                      className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-rose-500 cursor-pointer"
                    >
                      Yes, Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs font-bold text-slate-300 hover:bg-slate-700 cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                      Cancel
                    </button>
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
