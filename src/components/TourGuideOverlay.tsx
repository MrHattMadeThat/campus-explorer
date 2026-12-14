import { useEffect } from 'react';
import { ArrowRight, Bus, Compass, DoorOpen, Flag, SkipForward, Sparkles } from 'lucide-react';
import { LOCATIONS } from '../data/campuses';
import {
  CC_TOUR_COMPLETE_PITCH,
  CC_TOUR_OPENING_SPIEL,
  CC_TOUR_STOPS,
} from '../data/ccTour';
import {
  TOUR_COMPLETE_PITCH,
  TOUR_STOPS,
  UNI_TOUR_OPENING_SPIEL,
} from '../data/tour';
import { useGameStore } from '../store/gameStore';

function SamPortrait() {
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id="bg-sam-tour" cx="50%" cy="35%" r="75%">
          <stop offset="0%" stopColor="#fff7d6" />
          <stop offset="100%" stopColor="#d97706" />
        </radialGradient>
      </defs>
      <rect width="64" height="64" fill="url(#bg-sam-tour)" />
      {/* Gold tour polo */}
      <path d="M8 64 C8 46, 56 46, 56 64 Z" fill="#f59e0b" stroke="#120c08" strokeWidth="1.5" />
      {/* Polo collar */}
      <path d="M24 47 L32 54 L40 47" fill="none" stroke="#92400e" strokeWidth="2.2" strokeLinejoin="round" />
      <rect x="28" y="38" width="8" height="8" fill="#f1c27d" />
      <circle cx="32" cy="28" r="13" fill="#f1c27d" stroke="#120c08" strokeWidth="1.2" />
      <path d="M18.5 27 C18 13, 46 13, 45.5 27 C42 20, 23 20, 18.5 27 Z" fill="#451a03" stroke="#120c08" strokeWidth="1" />
      <circle cx="27.5" cy="28" r="1.8" fill="#120c08" />
      <circle cx="36.5" cy="28" r="1.8" fill="#120c08" />
      <circle cx="24.5" cy="32" r="2" fill="#f28b82" opacity="0.35" />
      <circle cx="39.5" cy="32" r="2" fill="#f28b82" opacity="0.35" />
      <path d="M27.5 33.8 Q32 38.2 36.5 33.8" stroke="#120c08" strokeWidth="1.7" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function AlexPortrait() {
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id="bg-alex-tour" cx="50%" cy="35%" r="75%">
          <stop offset="0%" stopColor="#e0f7fa" />
          <stop offset="100%" stopColor="#0891b2" />
        </radialGradient>
      </defs>
      <rect width="64" height="64" fill="url(#bg-alex-tour)" />
      {/* Coastal teal ambassador polo */}
      <path d="M8 64 C8 46, 56 46, 56 64 Z" fill="#0891b2" stroke="#120c08" strokeWidth="1.5" />
      {/* Polo collar */}
      <path d="M24 47 L32 54 L40 47" fill="none" stroke="#164e63" strokeWidth="2.2" strokeLinejoin="round" />
      <rect x="28" y="38" width="8" height="8" fill="#d9a06c" />
      <circle cx="32" cy="28" r="13" fill="#d9a06c" stroke="#120c08" strokeWidth="1.2" />
      <path d="M18.5 27.5 C18 12.5, 46 12.5, 45.5 27.5 C42 19.5, 22 19.5, 18.5 27.5 Z" fill="#1e1b18" stroke="#120c08" strokeWidth="1" />
      <circle cx="27.5" cy="28" r="1.8" fill="#120c08" />
      <circle cx="36.5" cy="28" r="1.8" fill="#120c08" />
      <circle cx="24.5" cy="32" r="2" fill="#e57373" opacity="0.32" />
      <circle cx="39.5" cy="32" r="2" fill="#e57373" opacity="0.32" />
      <path d="M27.5 33.8 Q32 38.2 36.5 33.8" stroke="#120c08" strokeWidth="1.7" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function TourGuideOverlay() {
  const currentScene = useGameStore((s) => s.currentScene);
  const tourActive = useGameStore((s) => s.tourActive);
  const tourCampus = useGameStore((s) => s.tourCampus);
  const tourStopIndex = useGameStore((s) => s.tourStopIndex);
  const tourPhase = useGameStore((s) => s.tourPhase);
  const showWelcome = useGameStore((s) => s.showWelcome);
  const isPauseOpen = useGameStore((s) => s.isPauseOpen);
  const activeNpcId = useGameStore((s) => s.activeNpcId);
  const activePosterId = useGameStore((s) => s.activePosterId);
  const activeMinigameId = useGameStore((s) => s.activeMinigameId);
  const activeCasualId = useGameStore((s) => s.activeCasualId);
  const travelTo = useGameStore((s) => s.travelTo);
  const beginTourWalk = useGameStore((s) => s.beginTourWalk);
  const advanceTourStop = useGameStore((s) => s.advanceTourStop);
  const stopTour = useGameStore((s) => s.stopTour);

  const hasOtherModal = Boolean(
    showWelcome ||
      isPauseOpen ||
      activeNpcId ||
      activePosterId ||
      activeMinigameId ||
      activeCasualId
  );

  const isCc = tourCampus === 'community-college';
  const expectedOutdoor = isCc ? 'cc-courtyard' : 'uni-quad';

  const isVisible =
    tourActive &&
    currentScene === expectedOutdoor &&
    !hasOtherModal &&
    (tourPhase === 'opening' ||
      tourPhase === 'arrived' ||
      tourPhase === 'post-exit' ||
      tourPhase === 'complete');

  const stops = isCc ? CC_TOUR_STOPS : TOUR_STOPS;
  const openingSpiel = isCc ? CC_TOUR_OPENING_SPIEL : UNI_TOUR_OPENING_SPIEL;
  const completePitch = isCc ? CC_TOUR_COMPLETE_PITCH : TOUR_COMPLETE_PITCH;
  const stop = stops[Math.min(Math.max(0, tourStopIndex), stops.length - 1)];
  const buildingName = LOCATIONS[stop.sceneId]?.buildingName ?? stop.title;

  const guideName = isCc ? 'Alex' : 'Sam';
  const guideRole = isCc ? 'Harborview Tour Guide' : 'Maplewood Tour Guide';
  const tagClass = isCc ? 'g-tag g-tag-cc' : 'g-tag g-tag-uni';

  // Listen for KeyE or Enter in 'opening' (start walk) and 'arrived' (enter building)
  useEffect(() => {
    if (!isVisible || (tourPhase !== 'opening' && tourPhase !== 'arrived')) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.code === 'KeyE' || e.code === 'Enter') {
        e.preventDefault();
        if (tourPhase === 'opening') {
          beginTourWalk();
        } else {
          travelTo(stop.sceneId);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isVisible, tourPhase, stop.sceneId, beginTourWalk, travelTo]);

  if (!isVisible) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center p-3 sm:p-5">
      <div
        className="pointer-events-auto relative w-full max-w-3xl"
        style={{ animation: 'prompt-in 180ms ease-out' }}
      >
        {/* Nameplate & Stop badge */}
        <div className="relative z-10 ml-[7.8rem] -mb-3 flex flex-wrap items-end gap-2 max-sm:ml-3">
          <div className="dlg-nameplate">
            <span className="font-display text-lg leading-none sm:text-xl">{guideName}</span>
            <span className="text-xs font-extrabold opacity-80">{guideRole}</span>
          </div>
          {tourPhase === 'opening' ? (
            <span className={`${tagClass} flex items-center gap-1`}>
              <Sparkles className="h-3.5 w-3.5" />
              Welcome to the Campus Tour!
            </span>
          ) : tourPhase === 'complete' ? (
            <span className={`${tagClass} flex items-center gap-1`}>
              <Sparkles className="h-3.5 w-3.5" />
              Tour Complete!
            </span>
          ) : (
            <span className={`${tagClass} flex items-center gap-1`}>
              <Flag className="h-3.5 w-3.5" />
              Stop {stop.stopNumber} of {stops.length}: {stop.title}
            </span>
          )}
        </div>

        {/* Main wood panel */}
        <div className="g-panel p-4 pt-6 sm:p-5 sm:pt-7">
          {/* Portrait */}
          <div className="dlg-portrait absolute -top-9 left-4 hidden h-24 w-24 sm:block">
            {isCc ? <AlexPortrait /> : <SamPortrait />}
          </div>

          <div className="flex flex-col gap-3 sm:pl-[6.8rem]">
            {/* Parchment dialogue body */}
            <div className="g-parch px-4 py-3.5 sm:px-5 sm:py-4">
              {tourPhase === 'opening' && (
                <>
                  <p className="font-display text-base text-[#6b4226] sm:text-lg">
                    Welcome to the Campus Tour!
                  </p>
                  <p className="mt-1 text-[16px] font-bold leading-relaxed sm:text-[17px]">
                    {openingSpiel}
                  </p>
                </>
              )}

              {tourPhase === 'arrived' && (
                <>
                  <p className="text-[16px] font-bold leading-relaxed sm:text-[17px]">
                    {stop.arrivalPitch}
                  </p>
                  <p className="mt-2 border-t border-[#c9a873]/70 pt-2 text-sm font-bold text-[#6b4226]">
                    Inside tip: {stop.insideHint}
                  </p>
                </>
              )}

              {tourPhase === 'post-exit' && (
                <p className="text-[16px] font-bold leading-relaxed sm:text-[17px]">
                  {stop.postExitIncompletePitch}
                </p>
              )}

              {tourPhase === 'complete' && (
                <p className="text-[16px] font-bold leading-relaxed sm:text-[17px]">
                  {completePitch}
                </p>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              {tourPhase === 'opening' && (
                <>
                  <button
                    type="button"
                    onClick={() => beginTourWalk()}
                    className="g-btn g-btn-primary"
                  >
                    <Flag className="h-4 w-4" />
                    Let&apos;s go! Start the tour
                    <span className="g-key ml-1">E</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => stopTour()}
                    className="flex items-center gap-1 rounded px-2 py-1 text-xs font-bold text-slate-300 transition hover:text-[var(--brass-hi)]"
                  >
                    <Compass className="h-3.5 w-3.5" />
                    Explore on my own
                  </button>
                </>
              )}

              {tourPhase === 'arrived' && (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => travelTo(stop.sceneId)}
                      className="g-btn g-btn-primary"
                    >
                      <DoorOpen className="h-4 w-4" />
                      Enter {buildingName}
                      <span className="g-key ml-1">E</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => advanceTourStop()}
                      className="g-btn g-btn-sm"
                    >
                      <SkipForward className="h-3.5 w-3.5" />
                      Skip to next stop
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => stopTour()}
                    className="flex items-center gap-1 rounded px-2 py-1 text-xs font-bold text-slate-300 transition hover:text-[var(--brass-hi)]"
                  >
                    <Compass className="h-3.5 w-3.5" />
                    Explore on my own
                  </button>
                </>
              )}

              {tourPhase === 'post-exit' && (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => travelTo(stop.sceneId)}
                      className="g-btn g-btn-primary"
                    >
                      <DoorOpen className="h-4 w-4" />
                      Head back inside
                    </button>
                    <button
                      type="button"
                      onClick={() => advanceTourStop()}
                      className="g-btn g-btn-sm"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                      Continue tour to next stop
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => stopTour()}
                    className="flex items-center gap-1 rounded px-2 py-1 text-xs font-bold text-slate-300 transition hover:text-[var(--brass-hi)]"
                  >
                    <Compass className="h-3.5 w-3.5" />
                    Explore on my own
                  </button>
                </>
              )}

              {tourPhase === 'complete' && (
                <div className="flex flex-wrap items-center gap-2">
                  {isCc ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          stopTour();
                          travelTo('uni-quad');
                        }}
                        className="g-btn g-btn-primary"
                      >
                        <Bus className="h-4 w-4" />
                        Ride Shuttle to Maplewood University
                      </button>
                      <button
                        type="button"
                        onClick={() => stopTour()}
                        className="g-btn g-btn-sm"
                      >
                        <Compass className="h-3.5 w-3.5" />
                        Keep exploring Harborview
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          stopTour();
                          travelTo('cc-courtyard');
                        }}
                        className="g-btn g-btn-primary"
                      >
                        <Bus className="h-4 w-4" />
                        Ride Shuttle to Harborview CC
                      </button>
                      <button
                        type="button"
                        onClick={() => stopTour()}
                        className="g-btn g-btn-sm"
                      >
                        <Compass className="h-3.5 w-3.5" />
                        Keep exploring Maplewood
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
