import { useEffect, useState } from 'react';
import { BookOpen, DoorOpen, Map as MapIcon, Star } from 'lucide-react';
import { LOCATIONS, LOCATION_LIST } from '../data/campuses';
import { GLOSSARY_TERMS } from '../data/glossary';
import { useGameStore } from '../store/gameStore';
import { Compass } from '../ui/Compass';
import { Crosshair, usePointerLocked } from '../ui/Crosshair';

const ALL_TASKS = LOCATION_LIST.flatMap((loc) => loc.tasks);

const CAMPUS_NAME = {
  university: 'Maplewood University',
  'community-college': 'Harborview Community College',
} as const;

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
  const locked = usePointerLocked();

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
    isMapOpen || activeNpcId || activePosterId || activeMinigameId
  );

  // M / Tab: map. J: field notes. Esc: close.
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
        if (isMapOpen) closeAllModals();
        else if (!anyModalOpen) openMap('map');
        return;
      }

      if ((e.key === 'j' || e.key === 'J') && !activeNpcId && !activeMinigameId && !activePosterId) {
        e.preventDefault();
        if (isMapOpen) closeAllModals();
        else openMap('glossary');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showWelcome, anyModalOpen, isMapOpen, activeNpcId, activeMinigameId, activePosterId, openMap, closeAllModals]);

  if (showWelcome) return null;

  const totalTasks = ALL_TASKS.length;
  const completedCount = ALL_TASKS.filter((t) => completedTaskIds.includes(t.id)).length;

  // Outdoors, the tracker lists this campus's buildings; indoors, the room's tasks.
  const campusBuildings = LOCATION_LIST.filter(
    (l) => l.campus === location.campus && !l.isOutdoor && l.tasks.length > 0
  );
  const questRows = location.isOutdoor
    ? campusBuildings.map((b) => ({
        id: b.id,
        label: b.buildingName,
        done: b.tasks.every((t) => completedTaskIds.includes(t.id)),
        detail: `${b.tasks.filter((t) => completedTaskIds.includes(t.id)).length}/${b.tasks.length}`,
      }))
    : location.tasks.map((t) => ({
        id: t.id,
        label: t.label,
        done: completedTaskIds.includes(t.id),
        detail: '',
      }));

  const areaColor = isUniversity ? 'var(--uni)' : 'var(--cc)';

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

      {/* Top-left: area + quest tracker */}
      <div className="absolute left-3 top-3 sm:left-4 sm:top-4 max-w-[19rem]">
        <div className="hud-area" style={{ ['--area-color' as string]: areaColor }}>
          <div className="text-[11px] font-extrabold uppercase tracking-[0.16em]" style={{ color: areaColor }}>
            {CAMPUS_NAME[location.campus]}
          </div>
          <div className="font-display g-outline text-xl leading-tight">
            {location.name}
          </div>
        </div>

        {questRows.length > 0 && (
          <div className="hud-tracker mt-2">
            <div className="g-outline mb-1.5 flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[var(--brass-hi)]">
              {location.isOutdoor ? 'Places to explore' : 'In this room'}
            </div>
            <div className="flex flex-col gap-1.5">
              {questRows.map((row) => (
                <div key={row.id} className={`hud-quest-row g-outline ${row.done ? 'done' : ''}`}>
                  <span className={`hud-diamond ${row.done ? 'done' : ''}`} />
                  <span>
                    {row.label}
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

      {/* Top-center: compass (outdoors only) */}
      {location.isOutdoor && (
        <div className="absolute left-1/2 top-3 -translate-x-1/2 hidden md:block">
          <Compass />
        </div>
      )}

      {/* Top-right: menu buttons */}
      <div className="pointer-events-auto absolute right-4 top-4 flex items-start gap-4 sm:right-5">
        <div className="g-outline mr-1 flex items-center gap-1.5 self-center font-display text-xl" title="Tasks completed">
          <Star className="h-5 w-5 fill-[var(--brass-hi)] text-[var(--brass-lo)]" />
          {completedCount}
          <span className="text-sm opacity-70">/ {totalTasks}</span>
        </div>

        {!location.isOutdoor && (
          <button
            type="button"
            onClick={() => travelTo(isUniversity ? 'uni-quad' : 'cc-courtyard')}
            className="g-btn g-icon-btn"
            title="Step outside"
            aria-label="Step outside"
          >
            <DoorOpen />
          </button>
        )}

        <button
          type="button"
          onClick={() => openMap('glossary')}
          className="g-btn g-icon-btn"
          title="Field Notes (J)"
          aria-label="Field Notes"
        >
          <BookOpen />
          <span className="g-badge">{unlockedGlossaryIds.length}/{GLOSSARY_TERMS.length}</span>
          <span className="g-key">J</span>
        </button>

        <button
          type="button"
          onClick={() => openMap('map')}
          className="g-btn g-btn-primary g-icon-btn"
          title="Map & Progress (M)"
          aria-label="Map and progress"
        >
          <MapIcon />
          <span className="g-key">M</span>
        </button>
      </div>

      {/* Toast: achievement style */}
      {toastMessage && (
        <div className="absolute left-1/2 top-20 z-40 -translate-x-1/2">
          <div className="g-panel hud-toast">
            <span className="hud-toast-icon">
              <Star className="h-5 w-5 fill-current" />
            </span>
            <div className="flex flex-col leading-tight">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[var(--brass-hi)]">
                Progress
              </span>
              <span className="font-display text-lg">{toastMessage.replace(/^✓\s*/, '')}</span>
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
          <span className="g-key">W</span><span className="g-key">A</span><span className="g-key">S</span><span className="g-key">D</span>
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
        {locked && (
          <div className="flex items-center gap-1.5">
            <span className="g-key">Esc</span>
            <span>Free the mouse</span>
          </div>
        )}
      </div>
    </div>
  );
}
