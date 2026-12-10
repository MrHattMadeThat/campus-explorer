import { useEffect, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { POSTERS } from '../data/posters';
import { useGameStore } from '../store/gameStore';

export function PosterModal() {
  const activePosterId = useGameStore((s) => s.activePosterId);
  const readingLevel = useGameStore((s) => s.readingLevel);
  const exploredPosterBranches = useGameStore((s) => s.exploredPosterBranches);

  const setReadingLevel = useGameStore((s) => s.setReadingLevel);
  const markPosterBranchExplored = useGameStore(
    (s) => s.markPosterBranchExplored
  );
  const closeAllModals = useGameStore((s) => s.closeAllModals);

  // 'root' or a branch id
  const [selectedNodeId, setSelectedNodeId] = useState<string>('root');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const poster = activePosterId ? POSTERS[activePosterId] : null;

  useEffect(() => {
    setSelectedNodeId('root');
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

  if (!poster) return null;

  const selectedBranch =
    selectedNodeId === 'root'
      ? null
      : poster.branches.find((b) => b.id === selectedNodeId) ?? null;

  const activeTitle = selectedBranch ? selectedBranch.title : poster.rootTitle;
  const activeDescription = selectedBranch
    ? readingLevel === 'level1'
      ? selectedBranch.level1
      : selectedBranch.level2
    : readingLevel === 'level1'
    ? poster.rootLevel1
    : poster.rootLevel2;

  const exploredCount = poster.branches.filter((b) =>
    exploredPosterBranches.includes(`${poster.id}:${b.id}`)
  ).length;
  const isPosterComplete = exploredCount >= 2;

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
    const spokenText = selectedBranch
      ? `${selectedBranch.title}. ${activeDescription}. Example careers: ${selectedBranch.exampleCareer}.`
      : `${poster.title}. ${activeDescription}`;
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.rate = 0.98;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleSelectBranch = (branchId: string) => {
    if (selectedNodeId !== branchId) {
      stopSpeech();
    }
    setSelectedNodeId(branchId);
    markPosterBranchExplored(poster.id, branchId);
  };

  const handleSelectRoot = () => {
    if (selectedNodeId !== 'root') {
      stopSpeech();
    }
    setSelectedNodeId('root');
  };

  const branchCount = poster.branches.length;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-3 sm:p-6 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          stopSpeech();
          closeAllModals();
        }
      }}
    >
      <div className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-slate-700/80 bg-gradient-to-b from-slate-900/98 via-slate-900/98 to-indigo-950/98 shadow-2xl shadow-black/75 text-white">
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
              className="rounded-xl border border-slate-700 bg-slate-800/80 p-2 text-slate-300 transition-colors hover:border-slate-500 hover:bg-slate-700 hover:text-white cursor-pointer"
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
                    Poster Checked Off! Explored {exploredCount} / {branchCount}{' '}
                    branches
                  </span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-amber-300" />
                  <span className="text-slate-200">
                    Explored {exploredCount} / {branchCount} branches{' '}
                    <span className="text-amber-300">
                      (Explore at least 2 to check off this poster!)
                    </span>
                  </span>
                </>
              )}
            </div>
            <span className="text-xs text-slate-400">
              Hover or click any branch card to inspect it
            </span>
          </div>

          {/* Interactive Discipline Tree */}
          <div className="flex flex-col items-center">
            {/* Root Node */}
            <button
              type="button"
              onClick={handleSelectRoot}
              onMouseEnter={handleSelectRoot}
              className={`relative z-10 w-full max-w-md rounded-2xl border-2 px-6 py-4 text-center transition-all cursor-pointer ${
                selectedNodeId === 'root'
                  ? 'scale-[1.02] bg-slate-800/95 shadow-xl'
                  : 'border-slate-700 bg-slate-800/70 hover:bg-slate-800'
              }`}
              style={{
                borderColor:
                  selectedNodeId === 'root' ? poster.accentColor : undefined,
                boxShadow:
                  selectedNodeId === 'root'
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
                {poster.branches.map((branch, idx) => {
                  const cx = ((idx + 0.5) / branchCount) * 1000;
                  const isActive = selectedNodeId === branch.id;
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
              {poster.branches.map((branch) => {
                const isExplored = exploredPosterBranches.includes(
                  `${poster.id}:${branch.id}`
                );
                const isSelected = selectedNodeId === branch.id;
                return (
                  <button
                    key={branch.id}
                    type="button"
                    onClick={() => handleSelectBranch(branch.id)}
                    onMouseEnter={() => handleSelectBranch(branch.id)}
                    className={`relative flex flex-col items-center justify-between rounded-2xl border-2 p-3.5 text-center transition-all cursor-pointer ${
                      isSelected
                        ? 'scale-[1.03] border-amber-400 bg-slate-800 shadow-lg shadow-amber-950/30'
                        : isExplored
                        ? 'border-emerald-500/45 bg-slate-800/75 hover:border-amber-300/70'
                        : 'border-slate-700/80 bg-slate-900/85 hover:border-indigo-400/70 hover:bg-slate-800/90'
                    }`}
                  >
                    {isExplored && (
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

          {/* Detailed Explanation Spotlight Card */}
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
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-slate-800 bg-slate-950/80 px-6 py-3.5">
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              closeAllModals();
            }}
            className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-extrabold text-white shadow-lg transition-all hover:from-indigo-500 hover:to-violet-500 active:scale-95 cursor-pointer"
          >
            Back to Room (Esc)
          </button>
        </div>
      </div>
    </div>
  );
}
