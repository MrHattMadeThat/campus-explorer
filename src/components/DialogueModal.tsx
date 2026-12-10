import { useEffect, useMemo, useState } from 'react';
import {
  BookMarked,
  CheckCircle2,
  MessageCircle,
  RotateCcw,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { GLOSSARY_TERMS } from '../data/glossary';
import { NPCS } from '../data/npcs';
import { useGameStore } from '../store/gameStore';

const GLOSSARY_BY_ID = Object.fromEntries(
  GLOSSARY_TERMS.map((t) => [t.id, t])
);

export function DialogueModal() {
  const activeNpcId = useGameStore((s) => s.activeNpcId);
  const askedQaIds = useGameStore((s) => s.askedQaIds);
  const unlockedGlossaryIds = useGameStore((s) => s.unlockedGlossaryIds);
  const markQaAsked = useGameStore((s) => s.markQaAsked);
  const closeAllModals = useGameStore((s) => s.closeAllModals);

  const [selectedQaId, setSelectedQaId] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const npc = activeNpcId ? NPCS[activeNpcId] : null;

  // Reset selected question & stop speech whenever NPC changes
  useEffect(() => {
    setSelectedQaId(null);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, [activeNpcId]);

  // Cancel speech on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const activeQa = useMemo(() => {
    if (!npc || !selectedQaId) return null;
    return npc.qa.find((q) => q.id === selectedQaId) ?? null;
  }, [npc, selectedQaId]);

  // Collect glossary terms unlocked by this NPC & any asked Q&As
  const npcUnlockedTerms = useMemo(() => {
    if (!npc) return [];
    const ids = new Set<string>();
    npc.unlocksGlossary?.forEach((id) => ids.add(id));
    npc.qa.forEach((qa) => {
      if (askedQaIds.includes(`${npc.id}:${qa.id}`)) {
        qa.unlocksGlossary?.forEach((id) => ids.add(id));
      }
    });
    return Array.from(ids)
      .filter((id) => unlockedGlossaryIds.includes(id) && GLOSSARY_BY_ID[id])
      .map((id) => GLOSSARY_BY_ID[id]);
  }, [npc, askedQaIds, unlockedGlossaryIds]);

  if (!npc) return null;

  const isUniversity = npc.campus === 'university';
  const currentSpeechText = activeQa ? activeQa.answer : npc.introGreeting;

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
    const utterance = new SpeechSynthesisUtterance(currentSpeechText);
    utterance.rate = 0.98;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleSelectQa = (qaId: string, glossaryIds?: string[]) => {
    stopSpeech();
    setSelectedQaId(qaId);
    markQaAsked(npc.id, qaId, glossaryIds);
  };

  const handleBackToIntro = () => {
    stopSpeech();
    setSelectedQaId(null);
  };

  const askedCount = npc.qa.filter((q) =>
    askedQaIds.includes(`${npc.id}:${q.id}`)
  ).length;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          stopSpeech();
          closeAllModals();
        }
      }}
    >
      <div className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-slate-700/80 bg-gradient-to-b from-slate-900/98 to-slate-950/98 shadow-2xl shadow-black/70 text-white">
        {/* Header with Stylized NPC Avatar & Identity */}
        <div
          className="relative flex flex-wrap items-center justify-between gap-4 border-b border-slate-700/70 px-6 py-5"
          style={{
            background: `linear-gradient(135deg, ${npc.outfitColor}33 0%, rgba(15, 23, 42, 0.92) 70%)`,
          }}
        >
          <div className="flex items-center gap-4">
            {/* Stylized RPG Portrait Avatar */}
            <div
              className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 shadow-lg overflow-hidden"
              style={{
                backgroundColor: npc.outfitColor,
                borderColor: npc.accentColor,
              }}
            >
              {/* Stylized bust SVG */}
              <svg viewBox="0 0 64 64" className="h-16 w-16" aria-hidden="true">
                <rect width="64" height="64" fill={npc.outfitColor} opacity="0.25" />
                {/* Shoulders */}
                <path
                  d="M10 64 C10 47, 54 47, 54 64 Z"
                  fill={npc.outfitColor}
                  stroke={npc.accentColor}
                  strokeWidth="2"
                />
                {/* Head */}
                <circle cx="32" cy="27" r="13" fill={npc.skinColor} />
                {/* Hair */}
                <path
                  d="M19 26 C19 14, 45 14, 45 26 C42 20, 22 20, 19 26 Z"
                  fill={npc.hairColor}
                />
                {/* Eyes */}
                <circle cx="27.5" cy="27" r="1.7" fill="#0f172a" />
                <circle cx="36.5" cy="27" r="1.7" fill="#0f172a" />
                {/* Glasses if applicable */}
                {npc.hasGlasses && (
                  <g stroke="#e2e8f0" strokeWidth="1.5" fill="none">
                    <rect x="23" y="24" width="8" height="6" rx="2" />
                    <rect x="33" y="24" width="8" height="6" rx="2" />
                    <line x1="31" y1="27" x2="33" y2="27" />
                  </g>
                )}
                {/* Friendly smile */}
                <path
                  d="M27.5 33 Q32 37 36.5 33"
                  stroke="#0f172a"
                  strokeWidth="1.8"
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                    isUniversity
                      ? 'border-amber-400/50 bg-amber-500/20 text-amber-200'
                      : 'border-teal-400/50 bg-teal-500/20 text-teal-200'
                  }`}
                >
                  {isUniversity
                    ? 'Maplewood University'
                    : 'Harborview Community College'}
                </span>
                <span className="rounded-full border border-indigo-400/40 bg-indigo-500/20 px-2.5 py-0.5 text-[11px] font-bold text-indigo-200">
                  {npc.roleBadge}
                </span>
              </div>

              <h2 className="mt-1 text-xl sm:text-2xl font-black tracking-tight text-white">
                {npc.name}
              </h2>
              <p className="text-xs sm:text-sm font-medium text-slate-300">
                {npc.title}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              stopSpeech();
              closeAllModals();
            }}
            aria-label="Close dialogue"
            className="rounded-xl border border-slate-700 bg-slate-800/80 p-2 text-slate-300 transition-colors hover:border-slate-500 hover:bg-slate-700 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Speech Bubble */}
          <div className="relative rounded-2xl border border-indigo-400/35 bg-slate-800/80 p-5 shadow-inner">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
                <MessageCircle className="h-3.5 w-3.5" />
                {activeQa ? activeQa.question : 'Introduction'}
              </span>

              <button
                type="button"
                onClick={handleToggleSpeak}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition-all cursor-pointer ${
                  isSpeaking
                    ? 'border-rose-400/60 bg-rose-500/25 text-rose-200 hover:bg-rose-500/35'
                    : 'border-indigo-400/50 bg-indigo-500/20 text-indigo-100 hover:bg-indigo-500/35'
                }`}
              >
                {isSpeaking ? (
                  <>
                    <Square className="h-3 w-3 fill-current" />
                    Stop Reading
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5" />
                    Read Aloud
                  </>
                )}
              </button>
            </div>

            <p className="text-base sm:text-[17px] leading-relaxed text-slate-100 font-medium">
              &ldquo;{currentSpeechText}&rdquo;
            </p>
          </div>

          {/* Unlocked Glossary Pills */}
          {npcUnlockedTerms.length > 0 && (
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/25 px-4 py-3">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300 mb-2">
                <BookMarked className="h-3.5 w-3.5" />
                Field Notes Unlocked in This Chat
              </div>
              <div className="flex flex-wrap gap-2">
                {npcUnlockedTerms.map((term) => (
                  <span
                    key={term.id}
                    title={term.shortDef}
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-100"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    {term.term}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Question Buttons */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Ask {npc.name} a Question
              </h3>
              <span className="text-xs font-semibold text-slate-400">
                {askedCount} / {npc.qa.length} asked
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {npc.qa.map((qa) => {
                const isAsked = askedQaIds.includes(`${npc.id}:${qa.id}`);
                const isSelected = selectedQaId === qa.id;
                return (
                  <button
                    key={qa.id}
                    type="button"
                    onClick={() => handleSelectQa(qa.id, qa.unlocksGlossary)}
                    className={`group flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-amber-400 bg-amber-500/20 text-white shadow-md shadow-amber-950/30'
                        : isAsked
                        ? 'border-emerald-500/35 bg-slate-800/60 text-slate-200 hover:border-emerald-400/60 hover:bg-slate-800'
                        : 'border-slate-700/80 bg-slate-800/85 text-white hover:border-indigo-400/70 hover:bg-slate-800'
                    }`}
                  >
                    <span className="text-sm sm:text-[15px] font-bold leading-snug">
                      {qa.question}
                    </span>
                    <span className="shrink-0">
                      {isAsked ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                      ) : (
                        <span className="inline-block rounded-full bg-indigo-500/25 px-2.5 py-0.5 text-[11px] font-bold text-indigo-200 group-hover:bg-indigo-500/40">
                          Ask
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 bg-slate-950/80 px-6 py-4">
          <button
            type="button"
            onClick={handleBackToIntro}
            disabled={!selectedQaId}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-sm font-bold text-slate-200 transition-all hover:border-slate-500 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Back to Intro
          </button>

          <button
            type="button"
            onClick={() => {
              stopSpeech();
              closeAllModals();
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-extrabold text-white shadow-lg transition-all hover:from-indigo-500 hover:to-violet-500 active:scale-95 cursor-pointer"
          >
            Done Talking (Esc)
          </button>
        </div>
      </div>
    </div>
  );
}
