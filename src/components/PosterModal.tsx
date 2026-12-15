import { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { LOCATIONS } from '../data/campuses';
import { POSTERS } from '../data/posters';
import { useGameStore } from '../store/gameStore';
import { shuffleArray } from '../utils/shuffle';

export function PosterModal() {
  const activePosterId = useGameStore((s) => s.activePosterId);
  const readingLevel = useGameStore((s) => s.readingLevel);
  const exploredPosterBranches = useGameStore((s) => s.exploredPosterBranches);
  const completedTaskIds = useGameStore((s) => s.completedTaskIds);

  const setReadingLevel = useGameStore((s) => s.setReadingLevel);
  const markPosterBranchExplored = useGameStore(
    (s) => s.markPosterBranchExplored
  );
  const completePosterCheck = useGameStore((s) => s.completePosterCheck);
  const closeAllModals = useGameStore((s) => s.closeAllModals);

  // 'root' or a branch id
  const [selectedNodeId, setSelectedNodeId] = useState<string>('root');
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Shuffled branch order + Quick Match Check state
  const [shuffledBranchIds, setShuffledBranchIds] = useState<string[]>([]);
  const [checkMode, setCheckMode] = useState(false);
  const [targetBranchId, setTargetBranchId] = useState<string | null>(null);
  const [pickedCheckBranchId, setPickedCheckBranchId] = useState<string | null>(null);
  const [hadWrongAttempt, setHadWrongAttempt] = useState(false);
  const [wrongCooldown, setWrongCooldown] = useState(false);

  const poster = activePosterId ? POSTERS[activePosterId] : null;

  useEffect(() => {
    setSelectedNodeId('root');
    setCheckMode(false);
    setTargetBranchId(null);
    setPickedCheckBranchId(null);
    setHadWrongAttempt(false);
    setWrongCooldown(false);
    if (activePosterId && POSTERS[activePosterId]) {
      setShuffledBranchIds(
        shuffleArray(POSTERS[activePosterId].branches.map((b) => b.id))
      );
    } else {
      setShuffledBranchIds([]);
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, [activePosterId]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const orderedBranches = useMemo(() => {
    if (!poster) return [];
    if (shuffledBranchIds.length !== poster.branches.length) return poster.branches;
    const byId = Object.fromEntries(poster.branches.map((b) => [b.id, b]));
    return shuffledBranchIds.map((id) => byId[id]).filter(Boolean);
  }, [poster, shuffledBranchIds]);

  if (!poster) return null;

  const posterLoc = Object.values(LOCATIONS).find((l) => l.posterId === poster.id);
  const posterTask = posterLoc?.tasks.find((t) => t.type === 'poster');
  const isPosterComplete = posterTask
    ? completedTaskIds.includes(posterTask.id)
    : false;

  const selectedBranch =
    selectedNodeId === 'root'
      ? null
      : poster.branches.find((b) => b.id === selectedNodeId) ?? null;

  const targetBranch = targetBranchId
    ? poster.branches.find((b) => b.id === targetBranchId) ?? null
    : null;
  const pickedCheckBranch = pickedCheckBranchId
    ? poster.branches.find((b) => b.id === pickedCheckBranchId) ?? null
    : null;

  const activeTitle = selectedBranch ? selectedBranch.title : poster.rootTitle;
  const activeDescription = selectedBranch
    ? readingLevel === 'level1'
      ? selectedBranch.level1
      : selectedBranch.level2
    : readingLevel === 'level1'
    ? poster.rootLevel1
    : poster.rootLevel2;

  const exploredBranches = poster.branches.filter((b) =>
    exploredPosterBranches.includes(`${poster.id}:${b.id}`)
  );
  const exploredCount = exploredBranches.length;
  const minBranchesToCheck = Math.min(3, poster.branches.length);
  const canStartCheck = exploredCount >= minBranchesToCheck;

  const checkPassed = Boolean(
    checkMode && targetBranch && pickedCheckBranchId === targetBranch.id
  );
  const checkMissed = Boolean(
    checkMode &&
      targetBranch &&
      pickedCheckBranchId !== null &&
      pickedCheckBranchId !== targetBranch.id
  );

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const handleToggleSpeak = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      stopSpeech();
      return;
    }
    window.speechSynthesis.cancel();
    const spokenText =
      checkMode && targetBranch
        ? `Quick Poster Check: Which branch on this poster matches these example careers: ${targetBranch.exampleCareer}? Clue: ${targetBranch.level1}`
        : selectedBranch
        ? `${selectedBranch.title}. ${activeDescription}. Example careers: ${selectedBranch.exampleCareer}.`
        : `${poster.title}. ${activeDescription}`;
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.rate = 0.98;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleStartCheck = () => {
    stopSpeech();
    const pool = exploredBranches.length > 0 ? exploredBranches : poster.branches;
    const filtered =
      targetBranchId && pool.length > 1
        ? pool.filter((b) => b.id !== targetBranchId)
        : pool;
    const chosen = filtered[Math.floor(Math.random() * filtered.length)];
    // Re-shuffle cards each time a check starts so students can't rely on muscle memory
    setShuffledBranchIds(shuffleArray(poster.branches.map((b) => b.id)));
    setTargetBranchId(chosen.id);
    setPickedCheckBranchId(null);
    setWrongCooldown(false);
    setCheckMode(true);
  };

  const handleSelectBranch = (branchId: string) => {
    if (checkMode) {
      if (pickedCheckBranchId !== null || !targetBranch) return;
      stopSpeech();
      setPickedCheckBranchId(branchId);
      if (branchId === targetBranch.id) {
        completePosterCheck(poster.id, !hadWrongAttempt);
      } else {
        setHadWrongAttempt(true);
        setWrongCooldown(true);
        window.setTimeout(() => setWrongCooldown(false), 1500);
      }
      return;
    }

    if (selectedNodeId !== branchId) {
      stopSpeech();
    }
    setSelectedNodeId(branchId);
    markPosterBranchExplored(poster.id, branchId);
  };

  const handleSelectRoot = () => {
    if (checkMode) return;
    if (selectedNodeId !== 'root') {
      stopSpeech();
    }
    setSelectedNodeId('root');
  };

  const branchCount = poster.branches.length;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center g-dim p-3 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          stopSpeech();
          closeAllModals();
        }
      }}
    >
      <div className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden g-panel text-white">
        {/* Top Bar */}
        <div
          className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-700/70 px-6 py-4"
          style={{
            background: `linear-gradient(135deg, ${poster.accentColor}30 0%, rgba(15, 23, 42, 0.94) 65%)`,
          }}
        >
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-block h-3 w-3 rounded-full"
                style={{ backgroundColor: poster.accentColor }}
              />
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                {poster.title}
              </h2>
            </div>
            <p className="mt-0.5 text-xs sm:text-sm font-medium text-slate-300">
              {poster.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Reading Level Toggle (Stigma-free) */}
            <div
              className="flex items-center rounded-2xl border border-slate-700 bg-slate-950/80 p-1"
              role="group"
              aria-label="Reading depth"
            >
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  setReadingLevel('level1');
                }}
                className={`rounded-xl px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  readingLevel === 'level1'
                    ? 'bg-amber-400 text-slate-950 shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Quick Version
              </button>
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  setReadingLevel('level2');
                }}
                className={`rounded-xl px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  readingLevel === 'level2'
                    ? 'bg-indigo-500 text-white shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Deep Dive
              </button>
            </div>

            {/* Read Aloud */}
            <button
              type="button"
              onClick={handleToggleSpeak}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                isSpeaking
                  ? 'border-rose-400/60 bg-rose-500/25 text-rose-200 hover:bg-rose-500/35'
                  : 'border-indigo-400/50 bg-indigo-500/20 text-indigo-100 hover:bg-indigo-500/35'
              }`}
            >
              {isSpeaking ? (
                <>
                  <Square className="h-3.5 w-3.5 fill-current" />
                  Stop
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4" />
                  Read Aloud
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                stopSpeech();
                closeAllModals();
              }}
              aria-label="Close poster"
              className="g-btn g-btn-sm !p-2"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-8 sm:py-6">
          {/* Progress Banner */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-700/70 bg-slate-800/50 px-4 py-2.5">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
              {isPosterComplete ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span className="text-emerald-300">
                    Poster Checked Off! Inspected {exploredCount} / {branchCount}{' '}
                    branches
                  </span>
                </>
              ) : checkMode ? (
                <>
                  <HelpCircle className="h-4 w-4 text-amber-300" />
                  <span className="text-amber-200">
                    Quick Poster Check: Click the matching branch card below!
                  </span>
                </>
              ) : canStartCheck ? (
                <>
                  <Sparkles className="h-4 w-4 text-amber-300" />
                  <span className="text-slate-200">
                    Inspected {exploredCount} / {branchCount} branches —{' '}
                    <span className="text-amber-300">
                      ready for the Quick Poster Check!
                    </span>
                  </span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-amber-300" />
                  <span className="text-slate-200">
                    Inspected {exploredCount} / {branchCount} branches{' '}
                    <span className="text-amber-300">
                      (Click at least {minBranchesToCheck} to unlock the Quick Check!)
                    </span>
                  </span>
                </>
              )}
            </div>
            {!isPosterComplete && !checkMode && canStartCheck ? (
              <button
                type="button"
                onClick={handleStartCheck}
                className="g-btn g-btn-primary g-btn-sm"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {hadWrongAttempt ? 'Try Fresh Poster Check' : 'Take Quick Poster Check'}
              </button>
            ) : checkMode ? (
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  setCheckMode(false);
                  setPickedCheckBranchId(null);
                }}
                className="g-btn g-btn-sm"
              >
                Back to Reading
              </button>
            ) : (
              <span className="text-xs text-slate-400">
                Click any branch card to read it
              </span>
            )}
          </div>

          {/* Interactive Discipline Tree */}
          <div className="flex flex-col items-center">
            {/* Root Node */}
            <button
              type="button"
              onClick={handleSelectRoot}
              className={`relative z-10 w-full max-w-md rounded-2xl border-2 px-6 py-4 text-center transition-all cursor-pointer ${
                !checkMode && selectedNodeId === 'root'
                  ? 'scale-[1.02] bg-slate-800/95 shadow-xl'
                  : 'border-slate-700 bg-slate-800/70 hover:bg-slate-800'
              }`}
              style={{
                borderColor:
                  !checkMode && selectedNodeId === 'root' ? poster.accentColor : undefined,
                boxShadow:
                  !checkMode && selectedNodeId === 'root'
                    ? `0 0 28px -6px ${poster.accentColor}88`
                    : undefined,
              }}
            >
              <span
                className="inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-white"
                style={{ backgroundColor: poster.accentColor }}
              >
                Main Discipline
              </span>
              <h3 className="mt-1.5 text-xl sm:text-2xl font-black text-white">
                {poster.rootTitle}
              </h3>
            </button>

            {/* Crisp SVG Branching Connector Lines (Desktop/Tablet) */}
            <div className="hidden sm:block w-full h-12 -my-0.5 pointer-events-none">
              <svg
                viewBox="0 0 1000 60"
                preserveAspectRatio="none"
                className="h-full w-full"
                aria-hidden="true"
              >
                {/* Vertical trunk from root */}
                <line
                  x1="500"
                  y1="0"
                  x2="500"
                  y2="28"
                  stroke={poster.accentColor}
                  strokeWidth="3"
                  strokeOpacity="0.8"
                />
                {/* Horizontal rail connecting first to last branch center */}
                {(() => {
                  const firstX = (0.5 / branchCount) * 1000;
                  const lastX = ((branchCount - 0.5) / branchCount) * 1000;
                  return (
                    <line
                      x1={firstX}
                      y1="28"
                      x2={lastX}
                      y2="28"
                      stroke={poster.accentColor}
                      strokeWidth="3"
                      strokeOpacity="0.6"
                    />
                  );
                })()}
                {/* Vertical drops to each branch */}
                {orderedBranches.map((branch, idx) => {
                  const cx = ((idx + 0.5) / branchCount) * 1000;
                  const isActive = !checkMode && selectedNodeId === branch.id;
                  return (
                    <line
                      key={branch.id}
                      x1={cx}
                      y1="28"
                      x2={cx}
                      y2="60"
                      stroke={isActive ? '#fbbf24' : poster.accentColor}
                      strokeWidth={isActive ? '4' : '2.5'}
                      strokeOpacity={isActive ? '1' : '0.65'}
                    />
                  );
                })}
              </svg>
            </div>

            {/* Mobile Vertical Connector */}
            <div
              className="sm:hidden h-6 w-0.5"
              style={{ backgroundColor: poster.accentColor }}
            />

            {/* Subdiscipline Branch Cards */}
            <div
              className={`grid w-full gap-3 ${
                branchCount === 5
                  ? 'grid-cols-2 sm:grid-cols-5'
                  : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6'
              }`}
            >
              {orderedBranches.map((branch) => {
                const isExplored = exploredPosterBranches.includes(
                  `${poster.id}:${branch.id}`
                );
                const isSelected = !checkMode && selectedNodeId === branch.id;
                const isPickedCheck = checkMode && pickedCheckBranchId === branch.id;
                const isRightCheck = checkMode && targetBranch?.id === branch.id;
                return (
                  <button
                    key={branch.id}
                    type="button"
                    disabled={checkMode && pickedCheckBranchId !== null}
                    onClick={() => handleSelectBranch(branch.id)}
                    className={`relative flex flex-col items-center justify-between rounded-2xl border-2 p-3.5 text-center transition-all cursor-pointer ${
                      checkMode
                        ? isPickedCheck && isRightCheck
                          ? 'scale-[1.03] border-emerald-400 bg-emerald-500/25 shadow-lg'
                          : isPickedCheck && !isRightCheck
                          ? 'border-rose-400 bg-rose-500/25'
                          : 'border-amber-400/50 bg-slate-900/90 hover:border-amber-300 hover:bg-slate-800'
                        : isSelected
                        ? 'scale-[1.03] border-amber-400 bg-slate-800 shadow-lg shadow-amber-950/30'
                        : isExplored
                        ? 'border-emerald-500/45 bg-slate-800/75 hover:border-amber-300/70'
                        : 'border-slate-700/80 bg-slate-900/85 hover:border-indigo-400/70 hover:bg-slate-800/90'
                    }`}
                  >
                    {!checkMode && isExplored && (
                      <CheckCircle2 className="absolute top-2 right-2 h-4 w-4 text-emerald-400" />
                    )}
                    <span className="text-3xl mb-2" aria-hidden="true">
                      {branch.emoji}
                    </span>
                    <span className="text-xs sm:text-sm font-extrabold leading-tight text-white">
                      {branch.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Detailed Explanation Spotlight Card OR Quick Poster Check Card */}
          {checkMode && targetBranch ? (
            <div
              className={`mt-6 rounded-3xl border-2 p-5 sm:p-6 shadow-xl transition-all ${
                checkPassed
                  ? 'border-emerald-400/70 bg-emerald-950/45'
                  : checkMissed
                  ? 'border-rose-400/60 bg-rose-950/35'
                  : 'border-amber-400/70 bg-slate-950/85'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm sm:text-base font-black text-amber-300">
                  <HelpCircle className="h-5 w-5" />
                  <span>
                    {checkPassed
                      ? `Spot on! That’s ${targetBranch.title}!`
                      : checkMissed
                      ? `Not quite — you clicked ${pickedCheckBranch?.title ?? 'another branch'}.`
                      : 'Quick Poster Check — Click the Matching Branch Above!'}
                  </span>
                </div>
              </div>

              {!checkPassed && !checkMissed && (
                <>
                  <p className="mt-3 text-base sm:text-lg font-semibold leading-relaxed text-slate-100">
                    Which branch on this poster matches this description?
                  </p>
                  <div className="mt-3 rounded-2xl border border-slate-700/80 bg-slate-900/80 p-4 space-y-2.5">
                    <p className="text-sm sm:text-base font-medium leading-relaxed text-white">
                      &ldquo;{targetBranch.level1}&rdquo;
                    </p>
                    <div className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-amber-400/35 bg-amber-500/15 px-3.5 py-1.5 text-xs sm:text-sm font-bold text-amber-200">
                      <Briefcase className="h-4 w-4 text-amber-300 shrink-0" />
                      <span className="uppercase tracking-wide text-[11px] text-amber-300">
                        Example Careers:
                      </span>
                      <span className="text-white">{targetBranch.exampleCareer}</span>
                    </div>
                  </div>
                </>
              )}

              {checkPassed && (
                <div className="mt-3 space-y-3">
                  <p className="text-sm sm:text-base font-medium leading-relaxed text-emerald-100">
                    ✓ Poster checked off! {targetBranch.title}: {targetBranch.level1}
                  </p>
                  <div className="flex flex-wrap justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCheckMode(false);
                        setPickedCheckBranchId(null);
                        setSelectedNodeId(targetBranch.id);
                      }}
                      className="g-btn g-btn-sm"
                    >
                      Keep Browsing Poster
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        stopSpeech();
                        closeAllModals();
                      }}
                      className="g-btn g-btn-primary g-btn-sm"
                    >
                      Done &amp; Return
                    </button>
                  </div>
                </div>
              )}

              {checkMissed && (
                <div className="mt-3 space-y-3">
                  <p className="text-sm sm:text-base font-medium leading-relaxed text-slate-100">
                    Peek back at the branch cards on the poster to see what each one covers, then
                    try a fresh match!
                  </p>
                  <div className="flex flex-wrap justify-end gap-2">
                    <button
                      type="button"
                      disabled={wrongCooldown}
                      onClick={() => {
                        setCheckMode(false);
                        setPickedCheckBranchId(null);
                      }}
                      className="g-btn g-btn-primary g-btn-sm disabled:opacity-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      {wrongCooldown ? 'Take a second to check…' : 'Back to Poster to Review'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div
              className="mt-6 rounded-3xl border-2 bg-slate-950/75 p-5 sm:p-6 shadow-xl transition-all"
              style={{ borderColor: `${poster.accentColor}88` }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl sm:text-3xl" aria-hidden="true">
                    {selectedBranch ? selectedBranch.emoji : '🌟'}
                  </span>
                  <h3 className="text-lg sm:text-xl font-black text-white">
                    {activeTitle}
                  </h3>
                </div>
                <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-bold text-slate-300">
                  {readingLevel === 'level1' ? 'Quick Version' : 'Deep Dive'}
                </span>
              </div>

              <p className="mt-3 text-base sm:text-lg leading-relaxed text-slate-100 font-medium">
                {activeDescription}
              </p>

              {selectedBranch && (
                <div className="mt-4 inline-flex flex-wrap items-center gap-2 rounded-2xl border border-amber-400/35 bg-amber-500/15 px-4 py-2 text-xs sm:text-sm font-bold text-amber-200">
                  <Briefcase className="h-4 w-4 text-amber-300 shrink-0" />
                  <span className="uppercase tracking-wide text-[11px] text-amber-300">
                    Example Careers:
                  </span>
                  <span className="text-white">{selectedBranch.exampleCareer}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-slate-800 bg-slate-950/80 px-6 py-3.5">
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              closeAllModals();
            }}
            className="g-btn g-btn-primary"
          >
            Back to Room (Esc)
          </button>
        </div>
      </div>
    </div>
  );
}
