import { useEffect, useRef, useState } from 'react';
import { BookOpen, DoorOpen, Flag, Star } from 'lucide-react';
import { LOCATIONS, LOCATION_LIST } from '../data/campuses';
import { getTourStopsForCampus, useGameStore } from '../store/gameStore';
import { Compass } from '../ui/Compass';
import { Crosshair, usePointerLocked } from '../ui/Crosshair';
import { hudBus } from '../ui/hudBus';

const ALL_TASKS = LOCATION_LIST.flatMap((loc) => loc.tasks);

const CAMPUS_NAME = {
  university: 'Maplewood University',
  'community-college': 'Harborview Community College',
} as const;

export function Hud() {
  const currentScene = useGameStore((s) => s.currentScene);
  const showWelcome = useGameStore((s) => s.showWelcome);
  const visitedScenes = useGameStore((s) => s.visitedScenes);
  const completedTaskIds = useGameStore((s) => s.completedTaskIds);
  const interactPrompt = useGameStore((s) => s.interactPrompt);
  const toastMessage = useGameStore((s) => s.toastMessage);
  const isPauseOpen = useGameStore((s) => s.isPauseOpen);
  const pauseTab = useGameStore((s) => s.pauseTab);
  const activeNpcId = useGameStore((s) => s.activeNpcId);
  const activePosterId = useGameStore((s) => s.activePosterId);
  const activeMinigameId = useGameStore((s) => s.activeMinigameId);
  const activeCasualId = useGameStore((s) => s.activeCasualId);
  const tourActive = useGameStore((s) => s.tourActive);
  const tourCampus = useGameStore((s) => s.tourCampus);
  const tourStopIndex = useGameStore((s) => s.tourStopIndex);
  const tourPhase = useGameStore((s) => s.tourPhase);

  const openPause = useGameStore((s) => s.openPause);
  const closeAllModals = useGameStore((s) => s.closeAllModals);
  const travelTo = useGameStore((s) => s.travelTo);

  const location = LOCATIONS[currentScene];
  const locked = usePointerLocked();
  const tourDistRef = useRef<HTMLSpanElement>(null);

  // Arrival card: shown once per scene change, never on modal close.
  const [arrival, setArrival] = useState<{ scene: string; n: number } | null>(null);
  useEffect(() => {
    if (showWelcome) return;
    setArrival((a) => ({ scene: currentScene, n: (a?.n ?? 0) + 1 }));
    const t = window.setTimeout(() => setArrival(null), 3300);
    return () => window.clearTimeout(t);
  }, [currentScene, showWelcome]);

  const isUniversity = location.campus === 'university';
  const anyModalOpen = Boolean(
    isPauseOpen || activeNpcId || activePosterId || activeMinigameId || activeCasualId
  );

  // Live outdoor distance readout for the Guided Tour pill (zero React re-renders)
  useEffect(() => {
    if (!tourActive || !location.isOutdoor || showWelcome || anyModalOpen) return;
    let raf = 0;
    const tick = () => {
      if (tourDistRef.current) {
        if (hudBus.beaconActive) {
          const dist = Math.hypot(
            hudBus.beaconX - hudBus.playerX,
            hudBus.beaconZ - hudBus.playerZ
          );
          tourDistRef.current.textContent = `· ${Math.max(1, Math.round(dist))} m`;
        } else {
          tourDistRef.current.textContent = '';
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [tourActive, location.isOutdoor, showWelcome, anyModalOpen]);

  // Esc: close active modal or open Pause Menu. M / Tab: checklist. J: field notes.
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
        e.preventDefault();
        if (anyModalOpen) {
          closeAllModals();
        } else {
          if (document.pointerLockElement) {
            document.exitPointerLock();
          }
          openPause('checklist');
        }
        return;
      }

      if (e.key === 'm' || e.key === 'M' || e.key === 'Tab') {
        e.preventDefault();
        if (isPauseOpen && pauseTab === 'map') closeAllModals();
        else if (!anyModalOpen || isPauseOpen) openPause('map');
        return;
      }

      if (
        (e.key === 'j' || e.key === 'J') &&
        !activeNpcId &&
        !activeMinigameId &&
        !activePosterId &&
        !activeCasualId
      ) {
        e.preventDefault();
        if (isPauseOpen && pauseTab === 'glossary') closeAllModals();
        else openPause('glossary');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    showWelcome,
    anyModalOpen,
    isPauseOpen,
    pauseTab,
    activeNpcId,
    activeMinigameId,
    activePosterId,
    activeCasualId,
    openPause,
    closeAllModals,
  ]);

  if (showWelcome) return null;

  const totalTasks = ALL_TASKS.length;
  const completedCount = ALL_TASKS.filter((t) => completedTaskIds.includes(t.id)).length;

  const activeTourStops = getTourStopsForCampus(tourCampus);
  const currentTourStopId = activeTourStops[tourStopIndex];
  const currentTourLoc = currentTourStopId ? LOCATIONS[currentTourStopId] : null;
  const isTourComplete = tourPhase === 'complete';
  const isOnTourCampus = location.campus === tourCampus;
  const guideName = tourCampus === 'university' ? 'Sam' : 'Alex';

  // Outdoors, the tracker lists this campus's buildings; in hallways, the 3 wing rooms; in rooms, the room's tasks.
  const campusBuildings = (() => {
    if (tourActive && isOnTourCampus && location.isOutdoor) {
      return activeTourStops.map((id) => LOCATIONS[id]).filter(Boolean);
    }
    return LOCATION_LIST.filter((l) => {
      if (l.campus !== location.campus || l.isOutdoor || l.parentBuildingId) return false;
      if (l.hallwayDoors) return true;
      return l.tasks.length > 0;
    });
  })();

  const questRows = location.isOutdoor
    ? campusBuildings.map((b) => {
        const wingIds = b.hallwayDoors
          ? [b.hallwayDoors.left, b.hallwayDoors.end, b.hallwayDoors.right]
          : b.connectedRooms ?? [];
        const rooms = [
          b,
          ...wingIds.map((id) => LOCATIONS[id]).filter(Boolean),
        ];
        const allLocTasks = rooms.flatMap((r) => r.tasks);
        const hasTasks = allLocTasks.length > 0;
        const doneCount = allLocTasks.filter((t) => completedTaskIds.includes(t.id)).length;
        const done = hasTasks ? doneCount === allLocTasks.length : visitedScenes.includes(b.id);
        const isCurrentStop =
          tourActive &&
          isOnTourCampus &&
          !isTourComplete &&
          tourPhase !== 'meet-guide' &&
          tourPhase !== 'opening' &&
          b.id === currentTourStopId;
        return {
          id: b.id,
          label: b.buildingName,
          done,
          highlight: isCurrentStop,
          detail: hasTasks ? `${doneCount}/${allLocTasks.length}` : '',
        };
      })
    : location.isHallway && location.hallwayDoors
      ? [
          location.hallwayDoors.left,
          location.hallwayDoors.end,
          location.hallwayDoors.right,
        ]
          .map((id) => LOCATIONS[id])
          .filter(Boolean)
          .map((room) => {
            const hasTasks = room.tasks.length > 0;
            const doneCount = room.tasks.filter((t) =>
              completedTaskIds.includes(t.id)
            ).length;
            const done = hasTasks
              ? doneCount === room.tasks.length
              : visitedScenes.includes(room.id);
            return {
              id: room.id,
              label: room.shortName,
              done,
              highlight: false,
              detail: hasTasks ? `${doneCount}/${room.tasks.length}` : '',
            };
          })
      : location.tasks.map((t) => ({
          id: t.id,
          label: t.label,
          done: completedTaskIds.includes(t.id),
          highlight: false,
          detail: '',
        }));

  const areaColor = isUniversity ? 'var(--uni)' : 'var(--cc)';

  // Indoor subtitle for Guided Tour banner
  const currentRootScene = location.parentBuildingId ?? currentScene;
  const currentRootLoc = LOCATIONS[currentRootScene];
  const buildingWingIds = currentRootLoc?.hallwayDoors
    ? [
        currentRootLoc.hallwayDoors.left,
        currentRootLoc.hallwayDoors.end,
        currentRootLoc.hallwayDoors.right,
      ]
    : currentRootLoc?.connectedRooms ?? [];
  const buildingTasks = currentRootLoc
    ? [
        currentRootLoc,
        ...buildingWingIds.map((id) => LOCATIONS[id]).filter(Boolean),
      ].flatMap((r) => r.tasks)
    : location.tasks;
  const indoorRoomAllDone =
    !location.isOutdoor &&
    (location.isHallway
      ? buildingTasks.length === 0 ||
        buildingTasks.every((t) => completedTaskIds.includes(t.id))
      : location.tasks.length === 0 ||
        location.tasks.every((t) => completedTaskIds.includes(t.id)));
  const indoorTourNote =
    currentRootScene === currentTourStopId
      ? indoorRoomAllDone
        ? location.parentBuildingId
          ? 'Room checklist done — head back to the hallway'
          : 'Building checklist done — step outside to continue'
        : location.isHallway
          ? 'Explore the 3 rooms down the hall'
          : location.parentBuildingId
            ? 'Finish the room checklist, then return to the hallway'
            : 'Finish the room checklist, then step outside'
      : 'Step outside to rejoin the tour';

  return (
    <div className="pointer-events-none fixed inset-0 z-20 select-none">
      {/* Arrival title card, re-mounted on every scene change */}
      {arrival && !anyModalOpen && (
        <div
          key={arrival.n}
          className="area-card absolute inset-x-0 top-[22%] flex flex-col items-center text-center"
        >
          <span className={`g-tag ${isUniversity ? 'g-tag-uni' : 'g-tag-cc'}`}>
            {CAMPUS_NAME[location.campus]}
          </span>
          <div className="area-rule mt-3 w-80" />
          <h1 className="g-outline mt-2 px-4 text-4xl sm:text-6xl">{location.name}</h1>
          <div className="area-rule mt-3 w-80" />
        </div>
      )}

      {/* Top-left: area + calm quest tracker */}
      <div className="absolute left-3 top-3 sm:left-4 sm:top-4 max-w-[19rem]">
        <div className="hud-area" style={{ ['--area-color' as string]: areaColor }}>
          <div
            className="text-[11px] font-extrabold uppercase tracking-[0.16em]"
            style={{ color: areaColor }}
          >
            {CAMPUS_NAME[location.campus]}
          </div>
          <div className="font-display g-outline text-xl leading-tight">
            {location.name}
          </div>
        </div>

        {questRows.length > 0 && (
          <div className="hud-tracker mt-2">
            <div className="g-outline mb-1.5 flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[var(--brass-hi)]">
              {location.isOutdoor
                ? tourActive && isOnTourCampus
                  ? 'Guided tour stops'
                  : 'Places to explore'
                : location.isHallway
                  ? 'Rooms down the hall'
                  : 'In this room'}
            </div>
            <div className="flex flex-col gap-1.5">
              {questRows.map((row) => (
                <div
                  key={row.id}
                  className={`hud-quest-row g-outline ${row.done ? 'done' : ''} ${
                    row.highlight ? 'text-amber-200' : ''
                  }`}
                >
                  <span
                    className={`hud-diamond ${row.done ? 'done' : ''}`}
                    style={
                      row.highlight && !row.done
                        ? {
                            backgroundColor: 'var(--brass)',
                            borderColor: 'var(--brass-hi)',
                          }
                        : undefined
                    }
                  />
                  <span>
                    {row.label}
                    {row.highlight && !row.done && (
                      <span className="ml-1.5 rounded bg-amber-400/25 px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-200">
                        Next
                      </span>
                    )}
                    {row.detail && !row.done && (
                      <span className="ml-1.5 text-xs opacity-70">{row.detail}</span>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Top-center: compass (outdoors) + Guided Tour indicator pill */}
      <div className="absolute left-1/2 top-3 -translate-x-1/2 flex flex-col items-center gap-1.5">
        {location.isOutdoor && (
          <div className="hidden md:block">
            <Compass />
          </div>
        )}

        {tourActive && isOnTourCampus && !anyModalOpen && (
          <div className="flex items-center gap-2 rounded-full border border-amber-400/50 bg-[#1d140e]/85 px-3.5 py-1.5 text-xs font-bold text-[#fffaf0] shadow-lg backdrop-blur-xs">
            <Flag className="h-3.5 w-3.5 shrink-0 text-amber-300" />
            {tourPhase === 'meet-guide' ? (
              <span className="flex flex-wrap items-center gap-x-1.5">
                <span className="text-amber-200 font-extrabold">Guided Tour</span>
                <span>Walk over to {guideName} &amp; the tour group</span>
                {location.isOutdoor && (
                  <span ref={tourDistRef} className="font-extrabold text-amber-300" />
                )}
              </span>
            ) : isTourComplete ? (
              <span>
                <span className="text-amber-200 font-extrabold">Guided Tour</span>
                <span className="mx-1.5 opacity-50">&middot;</span>
                <span>
                  All {activeTourStops.length}{' '}
                  {tourCampus === 'university' ? 'Maplewood' : 'Harborview'} stops complete!
                </span>
              </span>
            ) : (
              <span className="flex flex-wrap items-center gap-x-1.5">
                <span className="text-amber-200 font-extrabold">
                  Guided Tour &middot; Stop {tourStopIndex + 1}/{activeTourStops.length}:
                </span>
                <span>{currentTourLoc?.buildingName ?? currentTourLoc?.name}</span>
                {location.isOutdoor ? (
                  <span ref={tourDistRef} className="font-extrabold text-amber-300" />
                ) : (
                  <span className="text-slate-300 font-semibold">
                    &middot; {indoorTourNote}
                  </span>
                )}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Top-right: star counter, step outside (indoors), and single Pause Menu / Field Notes button */}
      <div className="pointer-events-auto absolute right-4 top-4 flex items-start gap-3.5 sm:right-5">
        <div
          className="g-outline mr-1 flex items-center gap-1.5 self-center font-display text-xl"
          title="Tasks checked off"
        >
          <Star className="h-5 w-5 fill-[var(--brass-hi)] text-[var(--brass-lo)]" />
          {completedCount}
          <span className="text-sm opacity-70">/ {totalTasks}</span>
        </div>

        {!location.isOutdoor && (
          <button
            type="button"
            onClick={() =>
              travelTo(
                location.parentBuildingId
                  ? location.parentBuildingId
                  : isUniversity
                    ? 'uni-quad'
                    : 'cc-courtyard'
              )
            }
            className="g-btn g-icon-btn"
            title={location.parentBuildingId ? 'Back to hallway' : 'Step outside'}
            aria-label={location.parentBuildingId ? 'Back to hallway' : 'Step outside'}
          >
            <DoorOpen />
          </button>
        )}

        <button
          type="button"
          onClick={() => openPause('checklist')}
          className="g-btn g-btn-primary g-icon-btn"
          title="Pause Menu & Field Notes (Esc)"
          aria-label="Pause Menu and Field Notes"
        >
          <BookOpen />
          <span className="g-key">Esc</span>
        </button>
      </div>

      {/* Toast: achievement style */}
      {toastMessage && (
        <div className="absolute left-1/2 top-24 z-40 -translate-x-1/2">
          <div className="g-panel hud-toast">
            <span className="hud-toast-icon">
              <Star className="h-5 w-5 fill-current" />
            </span>
            <div className="flex flex-col leading-tight">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[var(--brass-hi)]">
                Progress
              </span>
              <span className="font-display text-lg">
                {toastMessage.replace(/^✓\s*/, '')}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Crosshair while looking; a nudge to click when the mouse is free */}
      {!anyModalOpen && locked && <Crosshair />}
      {!anyModalOpen && !locked && !interactPrompt && (
        <div className="absolute inset-x-0 top-[58%] flex justify-center">
          <div className="look-hint g-outline">
            <span className="g-key g-key-lg">Click</span>
            <span className="font-display text-xl">to look around</span>
          </div>
        </div>
      )}

      {/* Interact prompt */}
      {interactPrompt && !anyModalOpen && (
        <div className="absolute inset-x-0 bottom-24 flex justify-center">
          <button
            type="button"
            onClick={interactPrompt.action}
            className="hud-prompt pointer-events-auto text-left"
          >
            <span className="g-key g-key-lg">E</span>
            <span className="flex flex-col">
              <span className="font-display text-lg leading-tight text-[#fffaf0]">
                {interactPrompt.label}
              </span>
              {interactPrompt.sublabel && (
                <span className="text-xs font-bold text-[var(--parch-2)] opacity-85">
                  {interactPrompt.sublabel}
                </span>
              )}
            </span>
          </button>
        </div>
      )}

      {/* Bottom-left: controls */}
      <div className="g-outline absolute bottom-4 left-4 hidden flex-col gap-1.5 text-xs font-bold sm:flex">
        <div className="flex items-center gap-1">
          <span className="g-key">W</span>
          <span className="g-key">A</span>
          <span className="g-key">S</span>
          <span className="g-key">D</span>
          <span className="ml-1.5">Walk</span>
          <span className="g-key ml-2">Shift</span>
          <span className="ml-0.5">Run</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="g-key">Mouse</span>
          <span>Look</span>
          <span className="g-key ml-2">Click</span>
          <span>/</span>
          <span className="g-key">E</span>
          <span>Use</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="g-key">Esc</span>
          <span>Pause / Notes</span>
        </div>
      </div>
    </div>
  );
}
