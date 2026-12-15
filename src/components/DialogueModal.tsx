import { useEffect, useMemo, useState } from 'react';
import {
  BookMarked,
  Check,
  CheckCircle2,
  ChevronRight,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { LOCATIONS } from '../data/campuses';
import { GLOSSARY_TERMS } from '../data/glossary';
import { NPCS } from '../data/npcs';
import { useGameStore } from '../store/gameStore';
import { shuffleArray } from '../utils/shuffle';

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
  const hasLongerHair =
    npc.castModel === 'ped_elder_a' ||
    npc.castModel === 'ped_adult_c' ||
    npc.castModel === 'char_pilot';
  const bgId = `bg-${npc.id}`;
  const shadeId = `shade-${npc.id}`;
  const shadowId = `shadow-${npc.id}`;

  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id={bgId} cx="50%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#fde9c2" />
          <stop offset="55%" stopColor={npc.accentColor} />
          <stop offset="100%" stopColor={npc.outfitColor} stopOpacity="0.88" />
        </radialGradient>
        <linearGradient id={shadeId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0" />
          <stop offset="100%" stopColor="#2a1608" stopOpacity="0.24" />
        </linearGradient>
        <filter id={shadowId} x="-15%" y="-10%" width="130%" height="130%">
          <feDropShadow dx="0" dy="2" stdDeviation="1.6" floodColor="#1c1108" floodOpacity="0.32" />
        </filter>
      </defs>

      {/* Warm layered studio backdrop */}
      <rect width="64" height="64" fill="#3a281c" />
      <rect width="64" height="64" fill={`url(#${bgId})`} />
      <circle cx="32" cy="27" r="21" fill="#fff7e6" opacity="0.28" />
      <rect width="64" height="64" fill={`url(#${shadeId})`} />

      <g filter={`url(#${shadowId})`}>
        {/* Back hair silhouette for fullness */}
        {hasLongerHair ? (
          <path
            d="M16.5 29 C16 14, 48 14, 47.5 29 C48.2 38, 45.5 44, 42.5 46 L21.5 46 C18.5 44, 15.8 38, 16.5 29 Z"
            fill={npc.hairColor}
            stroke="#1a110b"
            strokeWidth="1.2"
          />
        ) : (
          <path
            d="M17.5 28 C17 13.5, 47 13.5, 46.5 28 C46.5 32.5, 44.8 35.5, 43 37 L21 37 C19.2 35.5, 17.5 32.5, 17.5 28 Z"
            fill={npc.hairColor}
            stroke="#1a110b"
            strokeWidth="1.2"
          />
        )}

        {/* Shoulders & outfit */}
        <path
          d="M7 64 C7.5 47.5, 18.5 43.5, 32 43.5 C45.5 43.5, 56.5 47.5, 57 64 Z"
          fill={npc.outfitColor}
          stroke="#1a110b"
          strokeWidth="1.5"
        />
        {/* Inner shirt neckline */}
        <path d="M25.5 44 L32 54.5 L38.5 44 Z" fill="#f7f1e6" stroke="#1a110b" strokeWidth="1" />
        {/* Jacket / cardigan lapels */}
        <path
          d="M25 44 L21 49.5 L26.5 52.5 L32 55.5 L26.5 44 Z"
          fill="#1a110b"
          opacity="0.16"
        />
        <path
          d="M39 44 L43 49.5 L37.5 52.5 L32 55.5 L37.5 44 Z"
          fill="#1a110b"
          opacity="0.16"
        />
        <path
          d="M25 44.2 L22 49.2 L27 51.8 L32 55.5 L37 51.8 L42 49.2 L39 44.2"
          fill="none"
          stroke="#1a110b"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        {/* Subtle center button detail */}
        <circle cx="32" cy="59.2" r="1.1" fill="#1a110b" opacity="0.45" />

        {/* Stethoscope draped around collar for nursing / EMS */}
        {(npc.id === 'prof-brooks' || npc.id === 'paramedic-luis') && (
          <g>
            <path
              d="M23.5 44.5 C21.8 49.5, 22.8 55.5, 26.2 58.2"
              fill="none"
              stroke="#1e293b"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M40.5 44.5 C42.2 49.5, 41.2 55.2, 37.8 57.6"
              fill="none"
              stroke="#1e293b"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="37.8" cy="58.2" r="3.1" fill="#e2e8f0" stroke="#1a110b" strokeWidth="1" />
            <circle cx="37.8" cy="58.2" r="1.5" fill="#475569" />
            <circle cx="26.4" cy="58.2" r="1.35" fill="#cbd5e1" stroke="#1a110b" strokeWidth="0.7" />
          </g>
        )}

        {/* Neck & warm chin cast shadow */}
        <path
          d="M27.6 38.5 L27.6 45.2 Q32 47.8 36.4 45.2 L36.4 38.5 Z"
          fill={npc.skinColor}
          stroke="#1a110b"
          strokeWidth="1.1"
        />
        <path d="M27.8 39.2 Q32 43.2 36.2 39.2 L36.2 41.8 Q32 44.5 27.8 41.8 Z" fill="#6b3416" opacity="0.24" />

        {/* Soft ears */}
        <ellipse cx="19.3" cy="29.5" rx="2.4" ry="3.2" fill={npc.skinColor} stroke="#1a110b" strokeWidth="1.1" />
        <ellipse cx="44.7" cy="29.5" rx="2.4" ry="3.2" fill={npc.skinColor} stroke="#1a110b" strokeWidth="1.1" />
        <path d="M19 28.4 Q20.1 29.5 19.2 30.8" stroke="#6b3416" strokeWidth="0.9" opacity="0.35" fill="none" />
        <path d="M45 28.4 Q43.9 29.5 44.8 30.8" stroke="#6b3416" strokeWidth="0.9" opacity="0.35" fill="none" />

        {/* Head with subtle lower-chin warmth */}
        <ellipse cx="32" cy="28.2" rx="12.6" ry="13.2" fill={npc.skinColor} stroke="#1a110b" strokeWidth="1.25" />
        <path
          d="M21 33.8 Q32 42.8 43 33.8 Q39.5 40.6 32 41.1 Q24.5 40.6 21 33.8 Z"
          fill="#7c3a1a"
          opacity="0.14"
        />

        {/* Soft rosy cheek blush */}
        <ellipse cx="24.2" cy="32.2" rx="2.5" ry="1.5" fill="#e56b60" opacity="0.32" />
        <ellipse cx="39.8" cy="32.2" rx="2.5" ry="1.5" fill="#e56b60" opacity="0.32" />

        {/* Expressive eyebrows */}
        <path
          d="M24.6 24.7 Q27.4 23.4 29.9 24.4"
          stroke={npc.hairColor}
          strokeWidth="1.45"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M34.1 24.4 Q36.6 23.4 39.4 24.7"
          stroke={npc.hairColor}
          strokeWidth="1.45"
          fill="none"
          strokeLinecap="round"
        />

        {/* Eyes with crisp white catchlights */}
        <ellipse cx="27.3" cy="28.2" rx="1.85" ry="2.05" fill="#1a120d" />
        <ellipse cx="36.7" cy="28.2" rx="1.85" ry="2.05" fill="#1a120d" />
        <circle cx="28" cy="27.4" r="0.72" fill="#ffffff" />
        <circle cx="37.4" cy="27.4" r="0.72" fill="#ffffff" />
        <circle cx="26.7" cy="29" r="0.35" fill="#ffffff" opacity="0.6" />
        <circle cx="36.1" cy="29" r="0.35" fill="#ffffff" opacity="0.6" />

        {/* Gentle nose & friendly smile */}
        <path d="M31.4 30.8 Q32.2 31.8 32.9 30.8" stroke="#6b3416" strokeWidth="1" opacity="0.45" fill="none" strokeLinecap="round" />
        <path d="M27.8 34.4 Q32 38.2 36.2 34.4" stroke="#1a110b" strokeWidth="1.55" fill="none" strokeLinecap="round" />
        <path d="M30.5 37.3 Q32 37.9 33.5 37.3" stroke="#6b3416" strokeWidth="0.75" opacity="0.35" fill="none" strokeLinecap="round" />

        {/* Layered front hair bangs & temple strands */}
        <path
          d="M18.6 27.6 C18.2 13.8, 45.8 13.8, 45.4 27.6 C44.2 23.2, 41.2 21.4, 38.4 20.5 C34.8 22.4, 27.5 22.8, 23.6 20.8 C21.2 22.4, 19.8 24.8, 18.6 27.6 Z"
          fill={npc.hairColor}
          stroke="#1a110b"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        {/* Side framing hair wisps */}
        <path
          d="M19 25.2 Q19.5 29 21 31.2 Q20.4 27.5 20.8 24.5 Z"
          fill={npc.hairColor}
        />
        <path
          d="M45 25.2 Q44.5 29 43 31.2 Q43.6 27.5 43.2 24.5 Z"
          fill={npc.hairColor}
        />
        {/* Subtle hair crown highlight */}
        <path
          d="M24.2 18.2 Q31.5 15.2 38.8 17.8"
          stroke="#ffffff"
          strokeWidth="1.4"
          strokeLinecap="round"
          fill="none"
          opacity="0.22"
        />

        {/* Glasses with subtle lens sheen */}
        {npc.hasGlasses && (
          <g>
            <g stroke="#1a110b" strokeWidth="1.35" fill="rgba(255,255,255,0.22)">
              <rect x="22.6" y="25.2" width="8.3" height="6.2" rx="2.2" />
              <rect x="33.1" y="25.2" width="8.3" height="6.2" rx="2.2" />
              <line x1="30.9" y1="28" x2="33.1" y2="28" />
              <line x1="19.6" y1="27.6" x2="22.6" y2="27.6" />
              <line x1="41.4" y1="27.6" x2="44.4" y2="27.6" />
            </g>
            <line x1="24.4" y1="26.6" x2="26.2" y2="29.6" stroke="#ffffff" strokeWidth="0.9" opacity="0.45" strokeLinecap="round" />
            <line x1="34.9" y1="26.6" x2="36.7" y2="29.6" stroke="#ffffff" strokeWidth="0.9" opacity="0.45" strokeLinecap="round" />
          </g>
        )}

        {/* Signature role headwear & accessories */}
        {npc.id === 'chef-dante' && (
          <g>
            {/* Pleated white chef's toque peeking at top of head */}
            <path
              d="M21 15.5 C17.5 12.2, 19.2 6.8, 24.2 7.2 C25.8 4.2, 30.2 3.4, 32 5.4 C33.8 3.4, 38.2 4.2, 39.8 7.2 C44.8 6.8, 46.5 12.2, 43 15.5 Z"
              fill="#ffffff"
              stroke="#1a110b"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
            <path d="M26.5 9.2 L27.4 14.4 M32 8.4 L32 14.4 M37.5 9.2 L36.6 14.4" stroke="#cbd5e1" strokeWidth="1" strokeLinecap="round" />
            <rect x="20.6" y="13.8" width="22.8" height="4.4" rx="1.4" fill="#f8fafc" stroke="#1a110b" strokeWidth="1.1" />
          </g>
        )}

        {(npc.id === 'inst-reyes' || npc.id === 'inst-ray') && (
          <g>
            {/* Safety-yellow construction hard hat */}
            <path
              d="M17.8 20.4 C18.2 10.4, 24.4 7.4, 32 7.4 C39.6 7.4, 45.8 10.4, 46.2 20.4 Z"
              fill="#facc15"
              stroke="#1a110b"
              strokeWidth="1.2"
            />
            <path
              d="M29.4 7.6 L29.8 17.6 L34.2 17.6 L34.6 7.6 Z"
              fill="#eab308"
              stroke="#1a110b"
              strokeWidth="0.9"
            />
            <path
              d="M15.8 20.2 Q32 17.6 48.2 20.2 Q32 22.8 15.8 20.2 Z"
              fill="#fde047"
              stroke="#1a110b"
              strokeWidth="1.15"
            />
          </g>
        )}

        {npc.id === 'capt-hannah' && (
          <g>
            {/* Navy & white marine captain's cap with gold band */}
            <path
              d="M17.2 13.8 C19.5 8.2, 44.5 8.2, 46.8 13.8 L43.4 18.2 L20.6 18.2 Z"
              fill="#f8fafc"
              stroke="#1a110b"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
            <rect x="20.2" y="16.4" width="23.6" height="3.8" rx="0.9" fill="#1e3a5f" stroke="#1a110b" strokeWidth="1.05" />
            <rect x="20.4" y="19.1" width="23.2" height="1.5" fill="#f59e0b" />
            <path d="M18.6 20.5 Q32 18.8 45.4 20.5 Q32 23.4 18.6 20.5 Z" fill="#0f172a" stroke="#1a110b" strokeWidth="1" />
            <circle cx="32" cy="14.2" r="2.1" fill="#fbbf24" stroke="#1a110b" strokeWidth="0.8" />
          </g>
        )}

        {npc.id === 'inst-tanya' && (
          <g>
            {/* Sleek tech over-ear headset with glowing cyan accents */}
            <path
              d="M17.8 28.5 C17.4 11.2, 46.6 11.2, 46.2 28.5"
              fill="none"
              stroke="#111827"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <rect x="15.2" y="25.2" width="4.4" height="8.6" rx="2.1" fill="#111827" stroke="#1a110b" strokeWidth="0.9" />
            <rect x="44.4" y="25.2" width="4.4" height="8.6" rx="2.1" fill="#111827" stroke="#1a110b" strokeWidth="0.9" />
            <rect x="16.2" y="27.2" width="1.6" height="4.6" rx="0.8" fill="#38bdf8" />
            <rect x="46.2" y="27.2" width="1.6" height="4.6" rx="0.8" fill="#38bdf8" />
            <path
              d="M18.2 32.8 Q21.5 36.2 27.6 35.4"
              fill="none"
              stroke="#1f2937"
              strokeWidth="1.35"
              strokeLinecap="round"
            />
            <circle cx="28.1" cy="35.3" r="1.2" fill="#38bdf8" stroke="#111827" strokeWidth="0.5" />
          </g>
        )}
      </g>
    </svg>
  );
}

export function DialogueModal() {
  const activeNpcId = useGameStore((s) => s.activeNpcId);
  const askedQaIds = useGameStore((s) => s.askedQaIds);
  const completedTaskIds = useGameStore((s) => s.completedTaskIds);
  const unlockedGlossaryIds = useGameStore((s) => s.unlockedGlossaryIds);
  const markQaAsked = useGameStore((s) => s.markQaAsked);
  const completeNpcCheck = useGameStore((s) => s.completeNpcCheck);
  const closeAllModals = useGameStore((s) => s.closeAllModals);

  const [selectedQaId, setSelectedQaId] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Quick Check comprehension state
  const [checkMode, setCheckMode] = useState(false);
  const [shuffledQaOrder, setShuffledQaOrder] = useState<string[]>([]);
  const [shuffledOptOrder, setShuffledOptOrder] = useState<number[]>([0, 1, 2]);
  const [pickedOptIdx, setPickedOptIdx] = useState<number | null>(null);
  const [hadWrongAttempt, setHadWrongAttempt] = useState(false);
  const [mustReviewAfterWrong, setMustReviewAfterWrong] = useState(false);
  const [hintQaIdToHighlight, setHintQaIdToHighlight] = useState<string | null>(null);
  const [wrongCooldown, setWrongCooldown] = useState(false);

  const npc = activeNpcId ? NPCS[activeNpcId] : null;

  // Reset state & shuffle Q&A order whenever NPC changes
  useEffect(() => {
    setSelectedQaId(null);
    setCheckMode(false);
    setPickedOptIdx(null);
    setHadWrongAttempt(false);
    setMustReviewAfterWrong(false);
    setHintQaIdToHighlight(null);
    setWrongCooldown(false);
    if (activeNpcId && NPCS[activeNpcId]) {
      setShuffledQaOrder(shuffleArray(NPCS[activeNpcId].qa.map((q) => q.id)));
    } else {
      setShuffledQaOrder([]);
    }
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

  const orderedQa = useMemo(() => {
    if (!npc) return [];
    if (shuffledQaOrder.length !== npc.qa.length) return npc.qa;
    const byId = Object.fromEntries(npc.qa.map((q) => [q.id, q]));
    return shuffledQaOrder.map((id) => byId[id]).filter(Boolean);
  }, [npc, shuffledQaOrder]);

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

  const checkQ = npc?.checkQuestion ?? null;
  const checkSpeech = checkQ
    ? pickedOptIdx === null
      ? checkQ.question
      : pickedOptIdx === checkQ.correctIndex
      ? checkQ.feedback
      : `Not quite! Take a quick look at my answer to "${
          npc?.qa.find((q) => q.id === checkQ.hintQaId)?.question ?? 'my earlier explanation'
        }" and then give it another shot.`
    : '';

  const speech = npc
    ? checkMode && checkQ
      ? checkSpeech
      : activeQa
      ? activeQa.answer
      : npc.introGreeting
    : '';
  const typed = useTypewriter(speech);

  if (!npc) return null;

  const loc = LOCATIONS[npc.sceneId];
  const talkTask =
    loc?.tasks.find((t) => t.type === 'talk' && t.npcId === npc.id) ??
    loc?.tasks.find((t) => t.type === 'talk' && !t.npcId);
  const isTalkTaskDone = talkTask ? completedTaskIds.includes(talkTask.id) : true;

  const isUniversity = npc.campus === 'university';
  const currentSpeechText = speech;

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
    setCheckMode(false);
    markQaAsked(npc.id, qaId, glossaryIds);
    // Once they review any Q&A (especially the hinted one), let them retry the check
    if (mustReviewAfterWrong) {
      setMustReviewAfterWrong(false);
    }
    if (qaId === hintQaIdToHighlight) {
      setHintQaIdToHighlight(null);
    }
  };

  const handleStartCheck = () => {
    if (!checkQ) return;
    stopSpeech();
    setShuffledOptOrder(shuffleArray([0, 1, 2]));
    setPickedOptIdx(null);
    setWrongCooldown(false);
    setCheckMode(true);
  };

  const handlePickCheckOption = (origIdx: number) => {
    if (!checkQ || pickedOptIdx !== null) return;
    stopSpeech();
    setPickedOptIdx(origIdx);
    if (origIdx === checkQ.correctIndex) {
      completeNpcCheck(npc.id, !hadWrongAttempt);
    } else {
      setHadWrongAttempt(true);
      setMustReviewAfterWrong(true);
      setHintQaIdToHighlight(checkQ.hintQaId);
      setWrongCooldown(true);
      window.setTimeout(() => setWrongCooldown(false), 1800);
    }
  };

  const handleReviewFromWrong = () => {
    stopSpeech();
    setCheckMode(false);
    setPickedOptIdx(null);
  };

  const handleBackToIntro = () => {
    stopSpeech();
    setCheckMode(false);
    setSelectedQaId(null);
  };

  const askedCount = npc.qa.filter((q) =>
    askedQaIds.includes(`${npc.id}:${q.id}`)
  ).length;
  const minQuestionsNeeded = Math.min(2, npc.qa.length);
  const canStartCheck = Boolean(
    checkQ && askedCount >= minQuestionsNeeded && !mustReviewAfterWrong
  );
  const checkPassed = Boolean(
    checkMode && checkQ && pickedOptIdx === checkQ.correctIndex
  );
  const checkMissed = Boolean(
    checkMode && checkQ && pickedOptIdx !== null && pickedOptIdx !== checkQ.correctIndex
  );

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
                {checkMode
                  ? checkPassed
                    ? 'Quick Check Passed!'
                    : checkMissed
                    ? 'Take a Second Look'
                    : 'Quick Check Before You Go!'
                  : activeQa
                  ? activeQa.question
                  : 'Hello!'}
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

          {/* Right: what you can ask OR Quick Check choices */}
          <div className="flex w-full shrink-0 flex-col sm:w-[22rem]">
            {checkMode && checkQ ? (
              <>
                <div className="mb-2 flex items-center justify-between text-[11px] font-extrabold uppercase tracking-[0.16em] text-amber-300">
                  <span className="flex items-center gap-1.5">
                    <HelpCircle className="h-3.5 w-3.5" />
                    Pick the best answer
                  </span>
                  {isTalkTaskDone && (
                    <span className="flex items-center gap-1 text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Done
                    </span>
                  )}
                </div>

                <div className="-mx-1 flex-1 space-y-2 overflow-y-auto px-1">
                  {shuffledOptOrder.map((origIdx) => {
                    const text = checkQ.options[origIdx];
                    const isPicked = pickedOptIdx === origIdx;
                    const isRight = origIdx === checkQ.correctIndex;
                    const showResult = pickedOptIdx !== null;
                    return (
                      <button
                        key={origIdx}
                        type="button"
                        disabled={showResult}
                        onClick={() => handlePickCheckOption(origIdx)}
                        className={`w-full rounded-xl border-2 px-3.5 py-3 text-left text-[14px] font-bold leading-snug transition-all cursor-pointer ${
                          showResult
                            ? isPicked && isRight
                              ? 'border-emerald-400 bg-emerald-500/25 text-emerald-100'
                              : isPicked && !isRight
                              ? 'border-rose-400 bg-rose-500/20 text-rose-100'
                              : 'border-slate-700/60 bg-slate-900/50 text-slate-400'
                            : 'border-amber-500/40 bg-slate-900/80 text-slate-100 hover:border-amber-300 hover:bg-slate-800'
                        }`}
                      >
                        {text}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-black/40 pt-3">
                  {checkMissed ? (
                    <button
                      type="button"
                      disabled={wrongCooldown}
                      onClick={handleReviewFromWrong}
                      className="g-btn g-btn-primary g-btn-sm w-full justify-center disabled:opacity-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      {wrongCooldown ? 'Read the hint above…' : 'Review Q&A to Try Again'}
                    </button>
                  ) : checkPassed ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setCheckMode(false);
                          setPickedOptIdx(null);
                        }}
                        className="g-btn g-btn-sm"
                      >
                        Keep chatting
                      </button>
                      <button type="button" onClick={close} className="g-btn g-btn-primary g-btn-sm">
                        Done! <span className="g-key ml-1">Esc</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setCheckMode(false)}
                        className="g-btn g-btn-sm"
                      >
                        Back to Q&amp;A
                      </button>
                      <button type="button" onClick={close} className="g-btn g-btn-sm">
                        Goodbye <span className="g-key ml-1">Esc</span>
                      </button>
                    </>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="mb-1.5 flex items-center justify-between text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-300">
                  <span>Ask about…</span>
                  <span>
                    {askedCount}/{npc.qa.length}
                    {isTalkTaskDone && (
                      <span className="ml-1.5 text-emerald-300">✓ Checked off</span>
                    )}
                  </span>
                </div>
                <div className="-mx-1 flex-1 space-y-1 overflow-y-auto px-1">
                  {orderedQa.map((qa) => {
                    const isAsked = askedQaIds.includes(`${npc.id}:${qa.id}`);
                    const isSelected = selectedQaId === qa.id;
                    const isHinted = hintQaIdToHighlight === qa.id;
                    return (
                      <button
                        key={qa.id}
                        type="button"
                        onClick={() => handleSelectQa(qa.id, qa.unlocksGlossary)}
                        className={`dlg-choice ${isSelected ? 'selected' : ''} ${
                          isAsked && !isSelected ? 'asked' : ''
                        } ${isHinted ? 'ring-2 ring-amber-400/90' : ''}`}
                      >
                        <ChevronRight className="arrow" />
                        <span className="flex-1 text-[15px] leading-snug">{qa.question}</span>
                        {isHinted ? (
                          <span className="shrink-0 rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-black uppercase text-amber-300">
                            Hint
                          </span>
                        ) : (
                          isAsked && <Check className="h-4 w-4 shrink-0 text-[var(--good)]" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Quick Check unlock bar */}
                {checkQ && !isTalkTaskDone && (
                  <div className="mt-2.5 rounded-xl border border-amber-400/35 bg-amber-950/30 p-2.5">
                    {canStartCheck ? (
                      <button
                        type="button"
                        onClick={handleStartCheck}
                        className="g-btn g-btn-primary g-btn-sm w-full justify-center"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        {hadWrongAttempt ? 'Retry Quick Check' : 'Take Quick Check to Check Off'}
                      </button>
                    ) : mustReviewAfterWrong ? (
                      <p className="text-center text-xs font-bold text-amber-200">
                        Click the highlighted Q&amp;A above to review, then retry the Quick Check!
                      </p>
                    ) : (
                      <p className="text-center text-xs font-bold text-amber-200/90">
                        Ask {minQuestionsNeeded - askedCount} more{' '}
                        {minQuestionsNeeded - askedCount === 1 ? 'question' : 'questions'} to unlock
                        the Quick Check!
                      </p>
                    )}
                  </div>
                )}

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
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
