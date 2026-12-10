import { useEffect, useMemo, useState } from 'react';
import { BookMarked, Check, ChevronRight, Square, Volume2 } from 'lucide-react';
import { GLOSSARY_TERMS } from '../data/glossary';
import { NPCS } from '../data/npcs';
import { useGameStore } from '../store/gameStore';

const GLOSSARY_BY_ID = Object.fromEntries(
  GLOSSARY_TERMS.map((t) => [t.id, t])
);

/** Reveals text quickly, letter by letter. Click to skip. */
function useTypewriter(text: string, cps = 80) {
  const [shown, setShown] = useState(text.length);
  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setShown(text.length);
      return;
    }
    setShown(0);
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const n = Math.min(text.length, Math.floor(((now - start) / 1000) * cps));
      setShown(n);
      if (n < text.length) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, cps]);
  return { visible: text.slice(0, shown), done: shown >= text.length, skip: () => setShown(text.length) };
}

function Portrait({ npc }: { npc: (typeof NPCS)[string] }) {
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id={`bg-${npc.id}`} cx="50%" cy="35%" r="75%">
          <stop offset="0%" stopColor="#fff4d6" />
          <stop offset="100%" stopColor={npc.accentColor} />
        </radialGradient>
      </defs>
      <rect width="64" height="64" fill={`url(#bg-${npc.id})`} />
      <path d="M8 64 C8 46, 56 46, 56 64 Z" fill={npc.outfitColor} stroke="#120c08" strokeWidth="1.5" />
      <rect x="28" y="38" width="8" height="8" fill={npc.skinColor} />
      <circle cx="32" cy="28" r="13" fill={npc.skinColor} stroke="#120c08" strokeWidth="1.2" />
      <path d="M18.5 27 C18 13, 46 13, 45.5 27 C42 20, 23 20, 18.5 27 Z" fill={npc.hairColor} stroke="#120c08" strokeWidth="1" />
      <circle cx="27.5" cy="28" r="1.8" fill="#120c08" />
      <circle cx="36.5" cy="28" r="1.8" fill="#120c08" />
      <circle cx="24.5" cy="32" r="2" fill="#f28b82" opacity="0.35" />
      <circle cx="39.5" cy="32" r="2" fill="#f28b82" opacity="0.35" />
      {npc.hasGlasses && (
        <g stroke="#120c08" strokeWidth="1.3" fill="rgba(255,255,255,.25)">
          <rect x="23" y="25" width="8" height="6" rx="2" />
          <rect x="33" y="25" width="8" height="6" rx="2" />
          <line x1="31" y1="28" x2="33" y2="28" />
        </g>
      )}
      <path d="M28 34 Q32 37.5 36 34" stroke="#120c08" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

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

  const speech = npc ? (activeQa ? activeQa.answer : npc.introGreeting) : '';
  const typed = useTypewriter(speech);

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

  const close = () => {
    stopSpeech();
    closeAllModals();
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center p-3 sm:p-6"
      style={{ background: 'linear-gradient(180deg, transparent 30%, rgba(12,8,4,0.75))' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="relative w-full max-w-5xl" style={{ animation: 'prompt-in 160ms ease-out' }}>
        {/* Nameplate */}
        <div className="relative z-10 ml-[9.5rem] -mb-3 flex flex-wrap items-end gap-2 max-sm:ml-4">
          <div className="dlg-nameplate">
            <span className="font-display text-xl leading-none">{npc.name}</span>
            <span className="text-xs font-extrabold opacity-80">{npc.title}</span>
          </div>
          <span className={`g-tag ${isUniversity ? 'g-tag-uni' : 'g-tag-cc'}`}>{npc.roleBadge}</span>
        </div>

        <div className="g-panel flex max-h-[min(78vh,640px)] flex-col gap-4 p-4 pt-6 sm:flex-row sm:p-5 sm:pt-7">
          {/* Portrait */}
          <div className="dlg-portrait absolute -top-10 left-5 hidden h-32 w-32 sm:block">
            <Portrait npc={npc} />
          </div>

          {/* Left: what they say */}
          <div className="flex min-w-0 flex-1 flex-col sm:pl-[8.5rem]">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[var(--brass-hi)]">
                {activeQa ? activeQa.question : 'Hello!'}
              </span>
              <button
                type="button"
                onClick={handleToggleSpeak}
                className="g-btn g-btn-sm"
                title="Read this out loud"
              >
                {isSpeaking ? <Square className="h-3.5 w-3.5 fill-current" /> : <Volume2 className="h-4 w-4" />}
                {isSpeaking ? 'Stop' : 'Listen'}
              </button>
            </div>

            <div
              className="g-parch min-h-[7.5rem] flex-1 overflow-y-auto px-5 py-4 text-[17px] font-semibold leading-relaxed sm:text-lg"
              onClick={typed.skip}
            >
              {typed.visible}
              {!typed.done && <span className="opacity-0">{speech.slice(typed.visible.length)}</span>}
            </div>

            {npcUnlockedTerms.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[var(--good)]">
                  <BookMarked className="h-3.5 w-3.5" /> Field notes
                </span>
                {npcUnlockedTerms.map((term) => (
                  <span
                    key={term.id}
                    title={term.shortDef}
                    className="rounded border border-[#3e6b2a] bg-[#24401a] px-2 py-0.5 text-xs font-bold text-[#d9f7c4]"
                  >
                    {term.term}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Right: what you can ask */}
          <div className="flex w-full shrink-0 flex-col sm:w-[21rem]">
            <div className="mb-1.5 flex items-center justify-between text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-300">
              <span>Ask about…</span>
              <span>{askedCount}/{npc.qa.length}</span>
            </div>
            <div className="-mx-1 flex-1 space-y-1 overflow-y-auto px-1">
              {npc.qa.map((qa) => {
                const isAsked = askedQaIds.includes(`${npc.id}:${qa.id}`);
                const isSelected = selectedQaId === qa.id;
                return (
                  <button
                    key={qa.id}
                    type="button"
                    onClick={() => handleSelectQa(qa.id, qa.unlocksGlossary)}
                    className={`dlg-choice ${isSelected ? 'selected' : ''} ${isAsked && !isSelected ? 'asked' : ''}`}
                  >
                    <ChevronRight className="arrow" />
                    <span className="flex-1 text-[15px] leading-snug">{qa.question}</span>
                    {isAsked && <Check className="h-4 w-4 shrink-0 text-[var(--good)]" />}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex items-center justify-between gap-2 border-t border-black/40 pt-3">
              <button
                type="button"
                onClick={handleBackToIntro}
                disabled={!selectedQaId}
                className="g-btn g-btn-sm"
              >
                Start over
              </button>
              <button type="button" onClick={close} className="g-btn g-btn-primary g-btn-sm">
                Goodbye <span className="g-key ml-1">Esc</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
