import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Award,
  CheckCircle2,
  Cpu,
  HeartPulse,
  Mail,
  Microscope,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Thermometer,
  Truck,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import { LOCATION_LIST } from '../data/campuses';
import {
  BRIDGE_CHALLENGES,
  CIRCUIT_PUZZLE,
  CYBER_DEFENSE_CASES,
  MICROSCOPE_SPECIMENS,
  SYLLOGISM_QUESTIONS,
  VITALS_CASES,
} from '../data/minigames';
import { useGameStore } from '../store/gameStore';
import { shuffleArray } from '../utils/shuffle';
import type {
  BridgeOption,
  MicroscopeSpecimen,
  MinigameId,
} from '../types/game';

interface MinigameProps {
  onComplete: (toastLabel: string, firstTry?: boolean) => void;
  onClose: () => void;
  isAlreadyCompleted: boolean;
}

/* ============================================================================
   1. SILLY SYLLOGISMS MINI-LECTURE
============================================================================ */
function SyllogismsGame({ onComplete, onClose }: MinigameProps) {
  const [questions, setQuestions] = useState(() => shuffleArray(SYLLOGISM_QUESTIONS));
  const [index, setIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<boolean | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [wrongCooldown, setWrongCooldown] = useState(false);
  const [attemptNum, setAttemptNum] = useState(1);

  const q = questions[index];
  const answered = selectedChoice !== null;
  const isCorrect = answered && selectedChoice === q.isValid;
  const passThreshold = 3;
  const passed = correctCount >= passThreshold;

  const handleGuess = (guessValid: boolean) => {
    if (answered) return;
    setSelectedChoice(guessValid);
    if (guessValid === q.isValid) {
      setCorrectCount((c) => c + 1);
    } else {
      setWrongCooldown(true);
      window.setTimeout(() => setWrongCooldown(false), 1500);
    }
  };

  const handleNext = () => {
    if (wrongCooldown) return;
    if (index + 1 < questions.length) {
      setIndex((i) => i + 1);
      setSelectedChoice(null);
    } else {
      setFinished(true);
      if (correctCount >= passThreshold) {
        onComplete('Completed Silly Syllogisms Logic Challenge!', attemptNum === 1);
      }
    }
  };

  const handleReplay = () => {
    setQuestions(shuffleArray(SYLLOGISM_QUESTIONS));
    setIndex(0);
    setSelectedChoice(null);
    setCorrectCount(0);
    setFinished(false);
    setWrongCooldown(false);
    setAttemptNum((n) => n + 1);
  };

  if (finished) {
    return (
      <div className="flex flex-col items-center text-center py-6 space-y-5">
        <div
          className={`flex h-20 w-20 items-center justify-center rounded-3xl border-2 shadow-lg ${
            passed
              ? 'bg-violet-500/20 border-violet-400 text-violet-300'
              : 'bg-amber-500/20 border-amber-400 text-amber-300'
          }`}
        >
          <Award className="h-10 w-10" />
        </div>
        <div>
          <span
            className={`rounded-full border px-3 py-1 text-xs font-extrabold uppercase tracking-wider ${
              passed
                ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                : 'bg-amber-500/20 border-amber-400/50 text-amber-200'
            }`}
          >
            {passed ? 'Activity Complete!' : `Need ${passThreshold}+ Correct to Pass`}
          </span>
          <h3 className="mt-2 text-2xl sm:text-3xl font-black text-white">
            {passed ? 'Junior Philosopher Certified!' : 'Almost There — Try Again!'}
          </h3>
          <p className="mt-2 max-w-md text-sm sm:text-base text-slate-300">
            You scored{' '}
            <span className="font-black text-amber-300">
              {correctCount} / {questions.length}
            </span>{' '}
            spotting airtight logic and sneaky fallacies!
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-800 px-4 py-2.5 text-sm font-bold text-slate-200 hover:bg-slate-700 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            {passed ? 'Play Again' : 'Try Again (Shuffled)'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="g-btn g-btn-primary"
          >
            Return to Seminar Room
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold text-slate-300">
        <span>
          Argument {index + 1} of {questions.length} (Pass with {passThreshold}+)
        </span>
        <span className="rounded-full bg-violet-500/20 border border-violet-400/40 px-3 py-0.5 text-violet-200">
          Score: {correctCount}
        </span>
      </div>

      {/* Chalkboard Card */}
      <div className="rounded-3xl border-4 border-amber-800/70 bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-950 p-6 shadow-2xl">
        <div className="text-xs font-extrabold uppercase tracking-widest text-amber-300/90 mb-3">
          Dr. Vance&rsquo;s Logic Chalkboard
        </div>
        <div className="space-y-3 font-medium">
          <div className="flex items-start gap-3">
            <span className="rounded-lg bg-white/10 px-2 py-0.5 text-xs font-bold text-emerald-300 shrink-0 mt-0.5">
              Premise 1
            </span>
            <p className="text-base sm:text-lg text-white">{q.premise1}</p>
          </div>
          <div className="flex items-start gap-3">
            <span className="rounded-lg bg-white/10 px-2 py-0.5 text-xs font-bold text-emerald-300 shrink-0 mt-0.5">
              Premise 2
            </span>
            <p className="text-base sm:text-lg text-white">{q.premise2}</p>
          </div>
          <div className="my-2 border-t-2 border-dashed border-emerald-500/40" />
          <div className="flex items-start gap-3">
            <span className="rounded-lg bg-amber-400/20 px-2 py-0.5 text-xs font-extrabold text-amber-300 shrink-0 mt-0.5">
              Conclusion
            </span>
            <p className="text-lg sm:text-xl font-black text-amber-200">
              {q.conclusion}
            </p>
          </div>
        </div>
      </div>

      {/* Choice Buttons */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => handleGuess(true)}
          disabled={answered}
          className={`rounded-2xl border-2 px-5 py-4 text-center text-base font-black transition-all cursor-pointer ${
            answered
              ? q.isValid
                ? 'border-emerald-400 bg-emerald-500/25 text-emerald-100'
                : selectedChoice === true
                ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                : 'border-slate-700 bg-slate-900/50 text-slate-500'
              : 'border-emerald-500/50 bg-emerald-600/20 text-emerald-100 hover:bg-emerald-600/35 hover:scale-[1.01] active:scale-95'
          }`}
        >
          ✓ Valid Logic!
        </button>

        <button
          type="button"
          onClick={() => handleGuess(false)}
          disabled={answered}
          className={`rounded-2xl border-2 px-5 py-4 text-center text-base font-black transition-all cursor-pointer ${
            answered
              ? !q.isValid
                ? 'border-emerald-400 bg-emerald-500/25 text-emerald-100'
                : selectedChoice === false
                ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                : 'border-slate-700 bg-slate-900/50 text-slate-500'
              : 'border-rose-500/50 bg-rose-600/20 text-rose-100 hover:bg-rose-600/35 hover:scale-[1.01] active:scale-95'
          }`}
        >
          🤪 Silly Fallacy!
        </button>
      </div>

      {/* Feedback Box */}
      {answered && (
        <div
          className={`rounded-2xl border p-4 sm:p-5 ${
            isCorrect
              ? 'border-emerald-400/50 bg-emerald-950/50'
              : 'border-amber-400/50 bg-amber-950/40'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`text-sm font-black ${
                isCorrect ? 'text-emerald-300' : 'text-amber-300'
              }`}
            >
              {isCorrect ? '🎉 You nailed it!' : '💡 Good try — here’s why:'}
            </span>
            {q.fallacyName && (
              <span className="rounded-full bg-rose-500/25 border border-rose-400/50 px-3 py-0.5 text-xs font-bold text-rose-200">
                Fallacy: {q.fallacyName}
              </span>
            )}
          </div>
          <p className="mt-2 text-sm sm:text-base leading-relaxed text-slate-100">
            {q.explanation}
          </p>
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              disabled={wrongCooldown}
              onClick={handleNext}
              className="g-btn g-btn-primary disabled:opacity-50"
            >
              {wrongCooldown
                ? 'Read the explanation…'
                : index + 1 < questions.length
                ? 'Next Argument →'
                : 'Finish Logic Challenge ✓'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   2. VIRTUAL BIOLOGY MICROSCOPE
============================================================================ */
function SpecimenArtwork({ specimen }: { specimen: MicroscopeSpecimen }) {
  if (specimen.specimenType === 'plant-cell') {
    return (
      <svg viewBox="0 0 240 240" className="h-full w-full">
        <rect width="240" height="240" fill={specimen.backgroundColor} />
        {/* Brick-like onion cell walls */}
        {[0, 1, 2, 3].map((row) =>
          [0, 1, 2].map((col) => {
            const x = col * 78 + (row % 2 === 0 ? 4 : -22);
            const y = row * 58 + 6;
            return (
              <g key={`${row}-${col}`}>
                <rect
                  x={x}
                  y={y}
                  width="74"
                  height="52"
                  rx="8"
                  fill={specimen.secondaryColor}
                  fillOpacity="0.6"
                  stroke={specimen.primaryColor}
                  strokeWidth="4"
                />
                {/* Vacuole */}
                <rect
                  x={x + 10}
                  y={y + 10}
                  width="36"
                  height="32"
                  rx="6"
                  fill={specimen.primaryColor}
                  fillOpacity="0.22"
                />
                {/* Nucleus */}
                <circle
                  cx={x + 56}
                  cy={y + 26}
                  r="8"
                  fill="#bbf7d0"
                  stroke="#15803d"
                  strokeWidth="2"
                />
              </g>
            );
          })
        )}
      </svg>
    );
  }

  if (specimen.specimenType === 'amoeba') {
    return (
      <svg viewBox="0 0 240 240" className="h-full w-full">
        <rect width="240" height="240" fill={specimen.backgroundColor} />
        {/* Floating pond micro-bubbles */}
        <circle cx="42" cy="52" r="6" fill="#38bdf8" opacity="0.25" />
        <circle cx="195" cy="182" r="9" fill="#38bdf8" opacity="0.2" />
        <circle cx="185" cy="58" r="5" fill="#7dd3fc" opacity="0.3" />
        {/* Amoeba body with pseudopods */}
        <path
          d="M65,120 C50,82 88,52 118,68 C142,40 192,62 178,102 C208,125 186,174 148,162 C132,196 86,192 84,158 C48,162 42,135 65,120 Z"
          fill={specimen.secondaryColor}
          fillOpacity="0.7"
          stroke={specimen.primaryColor}
          strokeWidth="4.5"
        />
        {/* Inner cytoplasm glow */}
        <path
          d="M84,122 C76,98 102,80 122,88 C142,74 166,92 158,114 C174,132 156,154 134,148 C122,168 96,164 96,144 C78,144 74,132 84,122 Z"
          fill={specimen.primaryColor}
          fillOpacity="0.25"
        />
        {/* Nucleus */}
        <ellipse
          cx="122"
          cy="118"
          rx="18"
          ry="14"
          fill="#e0f2fe"
          stroke="#0284c7"
          strokeWidth="3"
        />
        {/* Contractile vacuole & food particles */}
        <circle cx="96" cy="100" r="7" fill="#7dd3fc" opacity="0.75" />
        <circle cx="148" cy="134" r="5" fill="#fde047" opacity="0.85" />
        <circle cx="105" cy="142" r="4" fill="#4ade80" opacity="0.85" />
      </svg>
    );
  }

  // Bioluminescent bacteria
  return (
    <svg viewBox="0 0 240 240" className="h-full w-full">
      <rect width="240" height="240" fill={specimen.backgroundColor} />
      <defs>
        <filter id="neon-glow">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {[
        { x: 65, y: 72, rot: 25, c: specimen.primaryColor },
        { x: 145, y: 65, rot: -35, c: specimen.secondaryColor },
        { x: 112, y: 120, rot: 12, c: specimen.primaryColor },
        { x: 64, y: 155, rot: -20, c: specimen.secondaryColor },
        { x: 162, y: 148, rot: 48, c: specimen.primaryColor },
        { x: 124, y: 184, rot: -10, c: specimen.secondaryColor },
      ].map((b, i) => (
        <g
          key={i}
          transform={`translate(${b.x}, ${b.y}) rotate(${b.rot})`}
          filter="url(#neon-glow)"
        >
          <rect
            x="-20"
            y="-8"
            width="40"
            height="16"
            rx="8"
            fill={b.c}
            fillOpacity="0.85"
            stroke="#ffffff"
            strokeWidth="1.5"
          />
          {/* Flagellum tail */}
          <path
            d="M20,0 Q29,-8 36,0 T52,0"
            fill="none"
            stroke={b.c}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      ))}
    </svg>
  );
}

function MicroscopeGame({ onComplete, onClose }: MinigameProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [focusValue, setFocusValue] = useState(10);
  const [solvedSpecimenIds, setSolvedSpecimenIds] = useState<string[]>([]);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [activityDone, setActivityDone] = useState(false);
  const [optOrder, setOptOrder] = useState<number[]>(() => shuffleArray([0, 1, 2]));
  const [wrongCooldown, setWrongCooldown] = useState(false);
  const [hadWrong, setHadWrong] = useState(false);

  const specimen = MICROSCOPE_SPECIMENS[selectedIdx];
  const distance = Math.abs(focusValue - specimen.optimalFocus);
  const isInFocus = distance <= specimen.tolerance;
  const blurPx = isInFocus ? 0 : Math.min(18, (distance - specimen.tolerance) * 0.45);
  const isSolved = solvedSpecimenIds.includes(specimen.id);

  const handleSelectSpecimen = (idx: number) => {
    setSelectedIdx(idx);
    setPickedOption(null);
    setWrongCooldown(false);
    setOptOrder(shuffleArray(MICROSCOPE_SPECIMENS[idx].options.map((_, i) => i)));
    // Start out of focus for fresh challenge
    const nextSpec = MICROSCOPE_SPECIMENS[idx];
    setFocusValue(nextSpec.optimalFocus > 50 ? 15 : 85);
  };

  const handleAnswer = (optIdx: number) => {
    if (wrongCooldown || isSolved) return;
    setPickedOption(optIdx);
    if (optIdx === specimen.correctIndex) {
      if (!solvedSpecimenIds.includes(specimen.id)) {
        const nextSolved = [...solvedSpecimenIds, specimen.id];
        setSolvedSpecimenIds(nextSolved);
        if (nextSolved.length >= 2 && !activityDone) {
          setActivityDone(true);
          onComplete('Completed Microscope Focus Lab!', !hadWrong);
        }
      }
    } else {
      setHadWrong(true);
      setWrongCooldown(true);
      window.setTimeout(() => {
        setWrongCooldown(false);
        setPickedOption(null);
        setOptOrder(shuffleArray(specimen.options.map((_, i) => i)));
      }, 1500);
    }
  };

  return (
    <div className="space-y-5">
      {/* Specimen Tabs + Progress */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {MICROSCOPE_SPECIMENS.map((spec, idx) => {
            const solved = solvedSpecimenIds.includes(spec.id);
            const active = idx === selectedIdx;
            return (
              <button
                key={spec.id}
                type="button"
                onClick={() => handleSelectSpecimen(idx)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  active
                    ? 'border-emerald-400 bg-emerald-500/25 text-white shadow'
                    : solved
                    ? 'border-emerald-500/40 bg-slate-800/80 text-emerald-200 hover:bg-slate-800'
                    : 'border-slate-700 bg-slate-800/60 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {solved && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                {spec.name}
              </button>
            );
          })}
        </div>

        <span className="rounded-full bg-slate-800 border border-slate-700 px-3 py-1 text-xs font-bold text-emerald-300">
          Inspected {solvedSpecimenIds.length} / {MICROSCOPE_SPECIMENS.length} (Need 2 to complete)
        </span>
      </div>

      {/* Main Split: Microscope Eyepiece + Controls/Quiz */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 items-center">
        {/* Eyepiece & Focus Knob */}
        <div className="flex flex-col items-center rounded-3xl border border-slate-700/80 bg-slate-950/80 p-5">
          <div className="relative h-56 w-56 sm:h-64 sm:w-64 overflow-hidden rounded-full border-8 border-slate-700 shadow-2xl ring-4 ring-emerald-500/20">
            <div
              className="h-full w-full transition-[filter] duration-75"
              style={{ filter: `blur(${blurPx.toFixed(1)}px)` }}
            >
              <SpecimenArtwork specimen={specimen} />
            </div>
            {/* Optical Crosshair & Vignette */}
            <div className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_36px_rgba(0,0,0,0.85)]" />
            <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-white/20" />
            <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-white/20" />
            {isInFocus && (
              <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-emerald-500/90 px-3 py-0.5 text-[11px] font-black uppercase tracking-wider text-slate-950 shadow">
                IN FOCUS!
              </div>
            )}
          </div>

          <div className="mt-4 w-full max-w-xs">
            <div className="flex items-center justify-between text-xs font-bold mb-1.5">
              <span className="text-slate-300">Focus Knob</span>
              <span
                className={
                  isInFocus ? 'text-emerald-300' : 'text-amber-300'
                }
              >
                {isInFocus ? 'Sharp Image!' : `Level: ${focusValue}`}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={focusValue}
              onChange={(e) => setFocusValue(Number(e.target.value))}
              aria-label="Microscope focus knob"
              className="w-full accent-emerald-400 cursor-pointer h-2.5 rounded-lg bg-slate-700"
            />
            <p className="mt-1.5 text-center text-[11px] text-slate-400">
              Slide the focus knob until the specimen is crystal clear!
            </p>
          </div>
        </div>

        {/* Discovery & Observation Question */}
        <div className="space-y-4">
          <div>
            <h3 className="text-xl font-black text-white">{specimen.name}</h3>
            <p className="text-xs font-semibold text-emerald-300">
              {specimen.subtitle}
            </p>
          </div>

          {!isInFocus && !isSolved ? (
            <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/60 p-5 text-center">
              <Microscope className="mx-auto h-9 w-9 text-slate-500" />
              <p className="mt-2 text-sm font-bold text-slate-300">
                Slide is too blurry to analyze!
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Adjust the Focus Knob on the left until the lens locks into focus.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-2xl border border-emerald-400/40 bg-emerald-950/40 p-4">
                <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                  Lab Discovery
                </div>
                <p className="mt-1 text-sm leading-relaxed text-emerald-50">
                  {specimen.discoveryFact}
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-extrabold text-white">
                  {specimen.question}
                </p>
                {optOrder.map((idx) => {
                  const opt = specimen.options[idx];
                  const chosen = pickedOption === idx;
                  const right = idx === specimen.correctIndex;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={wrongCooldown || isSolved}
                      onClick={() => handleAnswer(idx)}
                      className={`w-full rounded-xl border px-4 py-2.5 text-left text-xs sm:text-sm font-bold transition-all cursor-pointer disabled:cursor-default ${
                        isSolved && right
                          ? 'border-emerald-400 bg-emerald-500/25 text-emerald-100'
                          : chosen && !right
                          ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                          : 'border-slate-700 bg-slate-800/80 text-slate-100 hover:border-emerald-400/60 hover:bg-slate-800'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {isSolved && (
                <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 p-3 text-xs sm:text-sm font-semibold text-emerald-200">
                  ✓ {specimen.correctFeedback}
                </div>
              )}

              {pickedOption !== null &&
                pickedOption !== specimen.correctIndex &&
                !isSolved && (
                  <p className="text-xs font-bold text-rose-300">
                    Not quite — re-read the Lab Discovery clue above and try again!
                  </p>
                )}
            </div>
          )}

          {activityDone && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/50 bg-amber-500/15 p-4">
              <div className="flex items-center gap-2 text-sm font-extrabold text-amber-200">
                <Sparkles className="h-4 w-4 text-amber-300" />
                Biology Lab Activity Complete!
              </div>
              <button
                type="button"
                onClick={onClose}
                className="g-btn g-btn-primary g-btn-sm"
              >
                Done &amp; Return
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   3. ENGINEERING BRIDGE LOAD SIMULATOR
============================================================================ */
function BridgeGame({ onComplete, onClose }: MinigameProps) {
  const [selectedId, setSelectedId] = useState<string>(BRIDGE_CHALLENGES[0].id);
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<BridgeOption | null>(null);
  const [passedOnce, setPassedOnce] = useState(false);

  const selectedBridge =
    BRIDGE_CHALLENGES.find((b) => b.id === selectedId) ?? BRIDGE_CHALLENGES[0];

  const handleSelect = (id: string) => {
    if (testing) return;
    setSelectedId(id);
    setResult(null);
  };

  const handleRunTest = () => {
    if (testing) return;
    setResult(null);
    setTesting(true);
    window.setTimeout(() => {
      setTesting(false);
      setResult(selectedBridge);
      if (selectedBridge.passes && !passedOnce) {
        setPassedOnce(true);
        onComplete('Passed the Engineering Bridge Load Test!');
      }
    }, 1150);
  };

  const collapsed = result && result.stressOutcome === 'collapses';
  const cracked = result && result.stressOutcome === 'bends-and-cracks';
  const held = result && result.stressOutcome === 'holds-steady';

  // Truck horizontal position in SVG coordinates
  const truckX = testing ? 185 : held ? 320 : collapsed || cracked ? 185 : 32;
  const truckY = collapsed ? 148 : cracked ? 114 : 96;
  const truckRot = collapsed ? 22 : cracked ? 8 : 0;

  return (
    <div className="space-y-5">
      {/* Design Selector Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {BRIDGE_CHALLENGES.map((bridge) => {
          const active = bridge.id === selectedId;
          return (
            <button
              key={bridge.id}
              type="button"
              onClick={() => handleSelect(bridge.id)}
              disabled={testing}
              className={`flex flex-col items-start rounded-2xl border-2 p-4 text-left transition-all cursor-pointer ${
                active
                  ? 'border-sky-400 bg-sky-500/20 shadow-lg'
                  : 'border-slate-700 bg-slate-800/70 hover:border-slate-500'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="rounded-full bg-slate-950/60 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                  {bridge.costLabel}
                </span>
                <span className="text-[11px] font-bold uppercase text-slate-300">
                  {bridge.material}
                </span>
              </div>
              <h4 className="mt-2 text-sm sm:text-base font-black text-white">
                {bridge.name}
              </h4>
              <p className="mt-1 text-xs text-slate-300 leading-snug">
                {bridge.summary}
              </p>
            </button>
          );
        })}
      </div>

      {/* Animated SVG Bridge Stress Test Stage */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-700 bg-gradient-to-b from-sky-950 via-slate-900 to-slate-950 p-4">
        <div className="flex items-center justify-between text-xs font-bold text-slate-300 mb-2">
          <span className="inline-flex items-center gap-1.5">
            <Truck className="h-4 w-4 text-amber-300" />
            Test Load: 20-Ton Delivery Truck
          </span>
          <span className="text-sky-300">
            Selected: {selectedBridge.name}
          </span>
        </div>

        <svg viewBox="0 0 420 200" className="w-full h-48 sm:h-56">
          {/* River water */}
          <rect x="75" y="158" width="270" height="42" fill="#0369a1" opacity="0.6" />
          <path
            d="M80 170 Q110 164 140 170 T200 170 T260 170 T320 170"
            stroke="#7dd3fc"
            strokeWidth="2"
            fill="none"
            opacity="0.6"
          />

          {/* Left & Right Canyon Banks */}
          <path d="M0 120 L95 120 L80 200 L0 200 Z" fill="#334155" />
          <path d="M325 120 L420 120 L420 200 L340 200 Z" fill="#334155" />
          <rect x="0" y="116" width="95" height="6" fill="#22c55e" />
          <rect x="325" y="116" width="95" height="6" fill="#22c55e" />

          {/* Bridge Geometry */}
          {selectedBridge.designType === 'beam' && (
            <g>
              {collapsed ? (
                <>
                  <line
                    x1="92"
                    y1="120"
                    x2="205"
                    y2="162"
                    stroke="#b45309"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                  <line
                    x1="328"
                    y1="120"
                    x2="218"
                    y2="162"
                    stroke="#b45309"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                </>
              ) : (
                <rect
                  x="90"
                  y="115"
                  width="240"
                  height="12"
                  rx="2"
                  fill="#b45309"
                />
              )}
            </g>
          )}

          {selectedBridge.designType === 'arch' && (
            <g>
              <path
                d={
                  cracked
                    ? 'M92 152 Q210 105 328 152'
                    : 'M92 152 Q210 85 328 152'
                }
                stroke={cracked ? '#f59e0b' : '#b45309'}
                strokeWidth="10"
                fill="none"
              />
              <path
                d={
                  cracked
                    ? 'M90 119 Q210 132 330 119'
                    : 'M90 119 L330 119'
                }
                stroke="#d97706"
                strokeWidth="10"
                fill="none"
              />
              {cracked && (
                <path
                  d="M206 116 L214 128 L204 136"
                  stroke="#ef4444"
                  strokeWidth="3"
                  fill="none"
                />
              )}
            </g>
          )}

          {selectedBridge.designType === 'truss' && (
            <g stroke="#94a3b8" strokeWidth="4" fill="none">
              {/* Road deck */}
              <line x1="90" y1="120" x2="330" y2="120" stroke="#cbd5e1" strokeWidth="8" />
              {/* Top chord */}
              <line x1="120" y1="78" x2="300" y2="78" stroke="#60a5fa" strokeWidth="5" />
              {/* Interlocking steel triangles */}
              <polyline
                points="92,120 120,78 150,120 180,78 210,120 240,78 270,120 300,78 328,120"
                stroke="#38bdf8"
                strokeWidth="4.5"
              />
            </g>
          )}

          {/* 20-Ton Truck */}
          <g
            style={{
              transform: `translate(${truckX}px, ${truckY}px) rotate(${truckRot}deg)`,
              transition: 'transform 1.05s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
          >
            {/* Cargo box */}
            <rect x="0" y="0" width="38" height="19" rx="3" fill="#f59e0b" />
            <text
              x="19"
              y="13"
              textAnchor="middle"
              fontSize="9"
              fontWeight="900"
              fill="#0f172a"
            >
              20T
            </text>
            {/* Cab */}
            <path d="M39 6 L50 6 L54 12 L54 19 L39 19 Z" fill="#ef4444" />
            {/* Wheels */}
            <circle cx="11" cy="21" r="4.5" fill="#0f172a" stroke="#e2e8f0" strokeWidth="1.5" />
            <circle cx="44" cy="21" r="4.5" fill="#0f172a" stroke="#e2e8f0" strokeWidth="1.5" />
          </g>
        </svg>

        <div className="mt-3 flex justify-center">
          <button
            type="button"
            onClick={handleRunTest}
            disabled={testing}
            className="g-btn g-btn-primary inline-flex items-center gap-2"
          >
            <Play className="h-4 w-4 fill-current" />
            {testing ? 'Testing 20-Ton Truck...' : 'Test 20-Ton Truck!'}
          </button>
        </div>
      </div>

      {/* Engineering Result Explanation */}
      {result && (
        <div
          className={`rounded-2xl border p-4 sm:p-5 ${
            result.passes
              ? 'border-emerald-400/60 bg-emerald-950/50'
              : 'border-rose-400/50 bg-rose-950/40'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`text-sm sm:text-base font-black ${
                result.passes ? 'text-emerald-300' : 'text-rose-300'
              }`}
            >
              {result.passes
                ? '🎉 Bridge Passed! 20-Ton Truck Crossed Safely!'
                : '⚠️ Structural Failure — Try a Stronger Design!'}
            </span>
            <span className="rounded-full bg-slate-950/60 px-3 py-0.5 text-xs font-bold text-slate-200">
              Max Load: {result.maxLoadTons} Tons
            </span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-100">
            {result.engineeringExplanation}
          </p>

          {result.passes && (
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-emerald-400 px-5 py-2 text-sm font-black text-slate-950 hover:bg-emerald-300 cursor-pointer"
              >
                Complete Lab &amp; Return ✓
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   4. COMMUNITY COLLEGE NURSING VITALS CHECK
============================================================================ */
function VitalsGame({ onComplete, onClose }: MinigameProps) {
  const [cases, setCases] = useState(() => shuffleArray(VITALS_CASES));
  const [caseIdx, setCaseIdx] = useState(0);
  const [pickedOptionId, setPickedOptionId] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  const [optOrder, setOptOrder] = useState<number[]>(() => shuffleArray([0, 1, 2]));
  const [wrongCooldown, setWrongCooldown] = useState(false);
  const [hadWrong, setHadWrong] = useState(false);

  const currentCase = cases[caseIdx];
  const selectedOpt =
    currentCase.options.find((o) => o.id === pickedOptionId) ?? null;

  const handlePickOption = (optId: string, isCorrect: boolean) => {
    if (wrongCooldown || selectedOpt?.isCorrect) return;
    setPickedOptionId(optId);
    if (!isCorrect) {
      setHadWrong(true);
      setWrongCooldown(true);
      window.setTimeout(() => {
        setWrongCooldown(false);
        setPickedOptionId(null);
        setOptOrder(shuffleArray(currentCase.options.map((_, i) => i)));
      }, 1600);
    }
  };

  const handleNext = () => {
    if (caseIdx + 1 < cases.length) {
      const nextIdx = caseIdx + 1;
      setCaseIdx(nextIdx);
      setPickedOptionId(null);
      setWrongCooldown(false);
      setOptOrder(shuffleArray(cases[nextIdx].options.map((_, i) => i)));
    } else {
      setFinished(true);
      onComplete('Completed Nurse Vitals Checkup!', !hadWrong);
    }
  };

  const handleReplay = () => {
    const fresh = shuffleArray(VITALS_CASES);
    setCases(fresh);
    setCaseIdx(0);
    setPickedOptionId(null);
    setFinished(false);
    setWrongCooldown(false);
    setHadWrong(false);
    setOptOrder(shuffleArray(fresh[0].options.map((_, i) => i)));
  };

  if (finished) {
    return (
      <div className="flex flex-col items-center text-center py-6 space-y-5">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-teal-500/20 border-2 border-teal-400 text-teal-300 shadow-lg">
          <HeartPulse className="h-10 w-10" />
        </div>
        <div>
          <span className="rounded-full bg-emerald-500/20 border border-emerald-400/50 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-emerald-300">
            Clinical Shift Complete!
          </span>
          <h3 className="mt-2 text-2xl sm:text-3xl font-black text-white">
            Awesome Nursing Instincts!
          </h3>
          <p className="mt-2 max-w-md text-sm sm:text-base text-slate-300">
            You checked vitals and made safe clinical calls for all{' '}
            {VITALS_CASES.length} patients in Harborview&rsquo;s Nursing Simulation
            Lab!
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-800 px-4 py-2.5 text-sm font-bold text-slate-200 hover:bg-slate-700 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Practice Again
          </button>
          <button
            type="button"
            onClick={onClose}
            className="g-btn g-btn-cc"
          >
            Return to Nursing Lab
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-slate-300">
        <span>
          Patient {caseIdx + 1} of {VITALS_CASES.length}
        </span>
        <span className="rounded-full bg-teal-500/20 border border-teal-400/40 px-3 py-0.5 text-teal-200">
          Clinical Triage Simulation
        </span>
      </div>

      {/* Teal Clinical Monitor Card */}
      <div className="rounded-3xl border-2 border-teal-500/50 bg-gradient-to-br from-slate-950 via-teal-950/40 to-slate-950 p-5 shadow-xl">
        <div className="flex flex-wrap items-center gap-3 border-b border-teal-500/25 pb-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-500/20 text-3xl">
            {currentCase.avatarEmoji}
          </span>
          <div className="flex-1">
            <h3 className="text-lg sm:text-xl font-black text-white">
              {currentCase.patientName}
            </h3>
            <p className="text-xs sm:text-sm text-teal-100/90">
              {currentCase.symptoms}
            </p>
          </div>
        </div>

        {/* 3 Vitals Readouts */}
        <div className="mt-4 grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-teal-500/30 bg-slate-900/90 p-3 text-center">
            <div className="flex items-center justify-center gap-1 text-[11px] font-bold uppercase text-rose-300">
              <HeartPulse className="h-3.5 w-3.5 animate-pulse" />
              Heart Rate
            </div>
            <div className="mt-1 text-2xl sm:text-3xl font-black text-white">
              {currentCase.heartRateBpm}
              <span className="ml-1 text-xs font-semibold text-slate-400">
                bpm
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-teal-500/30 bg-slate-900/90 p-3 text-center">
            <div className="flex items-center justify-center gap-1 text-[11px] font-bold uppercase text-amber-300">
              <Thermometer className="h-3.5 w-3.5" />
              Temp
            </div>
            <div className="mt-1 text-2xl sm:text-3xl font-black text-white">
              {currentCase.tempFahrenheit}
              <span className="ml-0.5 text-xs font-semibold text-slate-400">
                °F
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-teal-500/30 bg-slate-900/90 p-3 text-center">
            <div className="flex items-center justify-center gap-1 text-[11px] font-bold uppercase text-sky-300">
              <Wind className="h-3.5 w-3.5" />
              Oxygen SpO2
            </div>
            <div className="mt-1 text-2xl sm:text-3xl font-black text-white">
              {currentCase.spo2Percent}
              <span className="ml-0.5 text-xs font-semibold text-slate-400">
                %
              </span>
            </div>
          </div>
        </div>

        <div className="mt-3 rounded-xl bg-teal-950/60 px-3 py-2 text-center text-[11px] sm:text-xs font-semibold text-teal-200">
          Reference: {currentCase.normalRangesHint}
        </div>
      </div>

      {/* Nursing Care Options */}
      <div className="space-y-2.5">
        <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
          Choose the Best Nursing Action:
        </div>
        {optOrder.map((idx) => {
          const opt = currentCase.options[idx];
          const isPicked = pickedOptionId === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              disabled={wrongCooldown || Boolean(selectedOpt?.isCorrect)}
              onClick={() => handlePickOption(opt.id, opt.isCorrect)}
              className={`w-full rounded-2xl border-2 px-4 py-3.5 text-left text-sm sm:text-[15px] font-bold transition-all cursor-pointer disabled:cursor-default ${
                isPicked
                  ? opt.isCorrect
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                    : 'border-rose-400 bg-rose-500/20 text-rose-100'
                  : 'border-slate-700 bg-slate-800/80 text-white hover:border-teal-400/70 hover:bg-slate-800'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Clinical Feedback */}
      {selectedOpt && (
        <div
          className={`rounded-2xl border p-4 ${
            selectedOpt.isCorrect
              ? 'border-emerald-400/50 bg-emerald-950/50'
              : 'border-amber-400/50 bg-amber-950/40'
          }`}
        >
          <p className="text-sm sm:text-base font-medium leading-relaxed text-slate-100">
            {selectedOpt.isCorrect ? '🩺 ' : '💡 '}
            {selectedOpt.feedback}
          </p>
          {selectedOpt.isCorrect && (
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="rounded-xl bg-teal-400 px-5 py-2 text-sm font-black text-slate-950 hover:bg-teal-300 cursor-pointer"
              >
                {caseIdx + 1 < VITALS_CASES.length
                  ? 'Next Patient →'
                  : 'Finish Clinical Shift ✓'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   5. TRADES WORKSHOP CIRCUIT BREAKER PANEL
============================================================================ */
function CircuitGame({ onComplete, onClose }: MinigameProps) {
  const [activeIds, setActiveIds] = useState<string[]>(['lights']);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'overload' | 'missing';
    text: string;
  } | null>(null);

  const totalAmps = useMemo(() => {
    return CIRCUIT_PUZZLE.circuits.reduce(
      (sum, c) => (activeIds.includes(c.id) ? sum + c.amps : sum),
      0
    );
  }, [activeIds]);

  const isOverloaded = totalAmps > CIRCUIT_PUZZLE.maxAmps;
  const loadPct = Math.min(100, Math.round((totalAmps / 60) * 100));
  const limitMarkerPct = Math.round((CIRCUIT_PUZZLE.maxAmps / 60) * 100);

  const toggleCircuit = (id: string) => {
    setStatusMessage(null);
    setActiveIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleTestPanel = () => {
    if (isOverloaded) {
      setStatusMessage({
        type: 'overload',
        text: CIRCUIT_PUZZLE.overloadMessage,
      });
      return;
    }

    const missing = CIRCUIT_PUZZLE.requiredCircuitIds.filter(
      (reqId) => !activeIds.includes(reqId)
    );
    if (missing.length > 0) {
      const missingNames = CIRCUIT_PUZZLE.circuits
        .filter((c) => missing.includes(c.id))
        .map((c) => c.name)
        .join(', ');
      setStatusMessage({
        type: 'missing',
        text: `Almost! You still need to power on: ${missingNames}.`,
      });
      return;
    }

    setStatusMessage({
      type: 'success',
      text: CIRCUIT_PUZZLE.successExplanation,
    });
    onComplete('Solved the 40-Amp Circuit Breaker Panel!');
  };

  return (
    <div className="space-y-5">
      {/* Work Order */}
      <div className="rounded-2xl border border-orange-400/40 bg-orange-950/30 p-4">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-orange-300">
          <Zap className="h-4 w-4" />
          Shop Work Order
        </div>
        <p className="mt-1 text-sm sm:text-base font-bold text-white">
          {CIRCUIT_PUZZLE.targetScenario}
        </p>
      </div>

      {/* Industrial Breaker Box */}
      <div className="rounded-3xl border-4 border-slate-600 bg-gradient-to-b from-slate-800 to-slate-900 p-5 shadow-2xl">
        {/* Live Amp Load Gauge */}
        <div className="rounded-2xl border border-slate-700 bg-slate-950 p-4 mb-5">
          <div className="flex items-center justify-between text-xs sm:text-sm font-black">
            <span className="uppercase tracking-wider text-slate-300">
              Main Breaker Load Gauge
            </span>
            <span
              className={`text-base sm:text-lg ${
                isOverloaded
                  ? 'text-rose-400 animate-pulse'
                  : totalAmps >= 32
                  ? 'text-amber-300'
                  : 'text-emerald-400'
              }`}
            >
              {totalAmps}A / {CIRCUIT_PUZZLE.maxAmps}A MAX
            </span>
          </div>

          <div className="relative mt-2.5 h-5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full transition-all duration-300 ${
                isOverloaded
                  ? 'bg-gradient-to-r from-rose-600 to-red-500'
                  : totalAmps >= 32
                  ? 'bg-gradient-to-r from-emerald-500 to-amber-400'
                  : 'bg-gradient-to-r from-emerald-500 to-teal-400'
              }`}
              style={{ width: `${loadPct}%` }}
            />
            {/* 40A Limit Marker */}
            <div
              className="absolute inset-y-0 w-1 bg-white shadow"
              style={{ left: `${limitMarkerPct}%` }}
              title="40A Breaker Limit"
            />
          </div>

          {isOverloaded && (
            <div className="mt-2 flex items-center gap-1.5 text-xs font-extrabold text-rose-400">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              OVERLOAD WARNING! Exceeds 40A limit — breaker will trip!
            </div>
          )}
        </div>

        {/* Circuit Breaker Toggle Switches */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {CIRCUIT_PUZZLE.circuits.map((circuit) => {
            const isOn = activeIds.includes(circuit.id);
            return (
              <button
                key={circuit.id}
                type="button"
                onClick={() => toggleCircuit(circuit.id)}
                className={`flex items-center justify-between gap-3 rounded-2xl border-2 p-4 text-left transition-all cursor-pointer ${
                  isOn
                    ? isOverloaded
                      ? 'border-rose-500/80 bg-rose-950/40'
                      : 'border-emerald-400/80 bg-emerald-950/35'
                    : 'border-slate-700 bg-slate-900/90 hover:border-slate-500'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl" aria-hidden="true">
                    {circuit.emoji}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black text-white">
                        {circuit.name}
                      </span>
                      <span className="rounded-md bg-slate-800 px-2 py-0.5 text-xs font-extrabold text-amber-300">
                        {circuit.amps}A
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-300 leading-snug">
                      {circuit.description}
                    </p>
                  </div>
                </div>

                {/* Tactile Breaker Switch Pill */}
                <div
                  className={`flex h-8 w-14 shrink-0 items-center rounded-full p-1 transition-colors ${
                    isOn
                      ? isOverloaded
                        ? 'bg-rose-500 justify-end'
                        : 'bg-emerald-500 justify-end'
                      : 'bg-slate-700 justify-start'
                  }`}
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[9px] font-black text-slate-900 shadow">
                    {isOn ? 'ON' : 'OFF'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={handleTestPanel}
            className="g-btn g-btn-primary inline-flex items-center gap-2"
          >
            <Zap className="h-4 w-4 fill-current" />
            Test Power Panel
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {statusMessage && (
        <div
          className={`rounded-2xl border p-4 sm:p-5 ${
            statusMessage.type === 'success'
              ? 'border-emerald-400/60 bg-emerald-950/50'
              : statusMessage.type === 'overload'
              ? 'border-rose-400/60 bg-rose-950/50'
              : 'border-amber-400/60 bg-amber-950/40'
          }`}
        >
          <p className="text-sm sm:text-base font-semibold leading-relaxed text-white">
            {statusMessage.type === 'success'
              ? '⚡ '
              : statusMessage.type === 'overload'
              ? '🚨 '
              : '🔧 '}
            {statusMessage.text}
          </p>
          {statusMessage.type === 'success' && (
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-emerald-400 px-5 py-2 text-sm font-black text-slate-950 hover:bg-emerald-300 cursor-pointer"
              >
                Complete Workshop &amp; Return ✓
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   6. CYBER PHISHING DEFENSE SIMULATOR
============================================================================ */
function CyberDefenseGame({ onComplete, onClose }: MinigameProps) {
  const [cases, setCases] = useState(() => shuffleArray(CYBER_DEFENSE_CASES));
  const [index, setIndex] = useState(0);
  const [selectedPhishing, setSelectedPhishing] = useState<boolean | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [wrongCooldown, setWrongCooldown] = useState(false);
  const [attemptNum, setAttemptNum] = useState(1);

  const currentCase = cases[index];
  const answered = selectedPhishing !== null;
  const isCorrect = answered && selectedPhishing === currentCase.isPhishing;
  const passed = correctCount >= 3;

  const handleDecision = (guessIsPhishing: boolean) => {
    if (answered) return;
    setSelectedPhishing(guessIsPhishing);
    if (guessIsPhishing === currentCase.isPhishing) {
      setCorrectCount((c) => c + 1);
    } else {
      setWrongCooldown(true);
      window.setTimeout(() => setWrongCooldown(false), 1500);
    }
  };

  const handleNext = () => {
    if (wrongCooldown) return;
    if (index + 1 < cases.length) {
      setIndex((i) => i + 1);
      setSelectedPhishing(null);
      setShowHint(false);
    } else {
      setFinished(true);
      if (correctCount >= 3) {
        onComplete('Completed Cyber Phishing Defense!', attemptNum === 1);
      }
    }
  };

  const handleReplay = () => {
    setCases(shuffleArray(CYBER_DEFENSE_CASES));
    setIndex(0);
    setSelectedPhishing(null);
    setCorrectCount(0);
    setFinished(false);
    setShowHint(false);
    setWrongCooldown(false);
    setAttemptNum((n) => n + 1);
  };

  if (finished) {
    return (
      <div className="flex flex-col items-center text-center py-6 space-y-5">
        <div
          className={`flex h-20 w-20 items-center justify-center rounded-3xl border-2 shadow-lg ${
            passed
              ? 'bg-sky-500/20 border-sky-400 text-sky-300'
              : 'bg-amber-500/20 border-amber-400 text-amber-300'
          }`}
        >
          {passed ? (
            <ShieldCheck className="h-10 w-10" />
          ) : (
            <ShieldAlert className="h-10 w-10" />
          )}
        </div>
        <div>
          <span
            className={`rounded-full border px-3 py-1 text-xs font-extrabold uppercase tracking-wider ${
              passed
                ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                : 'bg-amber-500/20 border-amber-400/50 text-amber-200'
            }`}
          >
            {passed ? 'Network Defended!' : 'Need 3+ Correct to Pass'}
          </span>
          <h3 className="mt-2 text-2xl sm:text-3xl font-black text-white">
            {passed ? 'Junior Cyber Defender Certified!' : 'Almost There — Try Again!'}
          </h3>
          <p className="mt-2 max-w-md text-sm sm:text-base text-slate-300">
            You correctly classified{' '}
            <span className="font-black text-sky-300">
              {correctCount} / {CYBER_DEFENSE_CASES.length}
            </span>{' '}
            campus &amp; hospital inbox messages!
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-800 px-4 py-2.5 text-sm font-bold text-slate-200 hover:bg-slate-700 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            {passed ? 'Play Again' : 'Try Again'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="g-btn g-btn-cc"
          >
            Return to Cyber Lab
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold text-slate-300">
        <span>
          Alert {index + 1} of {CYBER_DEFENSE_CASES.length} (Pass with 3+)
        </span>
        <span className="rounded-full bg-sky-500/20 border border-sky-400/40 px-3 py-0.5 text-sky-200">
          Score: {correctCount}
        </span>
      </div>

      {/* SOC Email Inspection Console */}
      <div className="rounded-3xl border-2 border-sky-500/50 bg-gradient-to-br from-slate-950 via-sky-950/35 to-slate-950 p-5 sm:p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-sky-500/25 pb-3">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-sky-300">
            <Mail className="h-4 w-4" />
            Harborview Security Operations Inbox
          </div>
          <span className="rounded-md bg-slate-900 border border-slate-700 px-2.5 py-0.5 text-[11px] font-bold text-slate-300">
            Inspect Carefully
          </span>
        </div>

        <div className="space-y-2.5 text-sm sm:text-base">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400 w-20 shrink-0">
              From:
            </span>
            <code className="rounded-lg bg-slate-900/90 border border-slate-700 px-2.5 py-1 text-xs sm:text-sm font-bold text-amber-200 break-all">
              {currentCase.sender}
            </code>
          </div>
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400 w-20 shrink-0">
              Subject:
            </span>
            <span className="font-black text-white">{currentCase.subject}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-700/80 bg-slate-900/85 p-4 text-sm sm:text-[15px] leading-relaxed text-slate-100">
          {currentCase.preview}
        </div>

        {showHint ? (
          <div className="rounded-xl border border-sky-400/30 bg-sky-950/45 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-sky-200">
            🔍 <span className="font-extrabold text-sky-100">Security Hint:</span>{' '}
            {currentCase.clue}
          </div>
        ) : (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowHint(true)}
              className="rounded-lg border border-sky-400/35 bg-sky-950/40 px-3 py-1 text-xs font-bold text-sky-200 hover:bg-sky-900/50 cursor-pointer"
            >
              🔍 Need a Hint?
            </button>
          </div>
        )}
      </div>

      {/* Decision Buttons */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => handleDecision(false)}
          disabled={answered}
          className={`inline-flex items-center justify-center gap-2 rounded-2xl border-2 px-5 py-4 text-base font-black transition-all cursor-pointer ${
            answered
              ? !currentCase.isPhishing
                ? 'border-emerald-400 bg-emerald-500/25 text-emerald-100'
                : selectedPhishing === false
                ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                : 'border-slate-700 bg-slate-900/50 text-slate-500'
              : 'border-emerald-500/50 bg-emerald-600/20 text-emerald-100 hover:bg-emerald-600/35 hover:scale-[1.01] active:scale-95'
          }`}
        >
          <ShieldCheck className="h-5 w-5" />
          Safe Message
        </button>

        <button
          type="button"
          onClick={() => handleDecision(true)}
          disabled={answered}
          className={`inline-flex items-center justify-center gap-2 rounded-2xl border-2 px-5 py-4 text-base font-black transition-all cursor-pointer ${
            answered
              ? currentCase.isPhishing
                ? 'border-emerald-400 bg-emerald-500/25 text-emerald-100'
                : selectedPhishing === true
                ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                : 'border-slate-700 bg-slate-900/50 text-slate-500'
              : 'border-rose-500/50 bg-rose-600/20 text-rose-100 hover:bg-rose-600/35 hover:scale-[1.01] active:scale-95'
          }`}
        >
          <ShieldAlert className="h-5 w-5" />
          Block Phishing!
        </button>
      </div>

      {/* Feedback Box */}
      {answered && (
        <div
          className={`rounded-2xl border p-4 sm:p-5 ${
            isCorrect
              ? 'border-emerald-400/50 bg-emerald-950/50'
              : 'border-amber-400/50 bg-amber-950/40'
          }`}
        >
          <div className="text-sm font-black">
            <span className={isCorrect ? 'text-emerald-300' : 'text-amber-300'}>
              {isCorrect ? '🛡️ Spot on, Defender!' : '💡 Good catch to learn from:'}
            </span>
          </div>
          <p className="mt-2 text-sm sm:text-base leading-relaxed text-slate-100">
            {currentCase.explanation}
          </p>
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              disabled={wrongCooldown}
              onClick={handleNext}
              className="g-btn g-btn-cc disabled:opacity-50"
            >
              {wrongCooldown
                ? 'Read the explanation…'
                : index + 1 < cases.length
                ? 'Next Alert →'
                : 'Finish Cyber Defense ✓'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   MAIN MINIGAME MODAL SHELL
============================================================================ */
const MINIGAME_META: Record<
  MinigameId,
  { title: string; subtitle: string; accent: string }
> = {
  syllogisms: {
    title: 'Silly Syllogisms Logic Challenge',
    subtitle: 'Humanities Hall • Philosophy Mini-Lecture',
    accent: '#7c3aed',
  },
  microscope: {
    title: 'Virtual Biology Microscope',
    subtitle: 'Science Hall • Cellular Biology Lab',
    accent: '#059669',
  },
  bridge: {
    title: 'Engineering Bridge Load Simulator',
    subtitle: 'Engineering Hall • Structural Stress Test',
    accent: '#2563eb',
  },
  vitals: {
    title: 'Nursing Vitals Checkup',
    subtitle: 'Health Sciences Building • Clinical Simulation',
    accent: '#0d9488',
  },
  circuit: {
    title: '40-Amp Circuit Breaker Panel',
    subtitle: 'Applied Technology Center • Trades Workshop',
    accent: '#ea580c',
  },
  'cyber-defense': {
    title: 'Cyber Phishing Defense',
    subtitle: 'Applied Technology Center • IT & Cybersecurity Lab',
    accent: '#0284c7',
  },
};

export function MinigameModal() {
  const activeMinigameId = useGameStore((s) => s.activeMinigameId);
  const completedTaskIds = useGameStore((s) => s.completedTaskIds);
  const completeTask = useGameStore((s) => s.completeTask);
  const recordMinigameResult = useGameStore((s) => s.recordMinigameResult);
  const closeAllModals = useGameStore((s) => s.closeAllModals);

  // Stop any stray speech synthesis if open
  useEffect(() => {
    if (activeMinigameId && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [activeMinigameId]);

  if (!activeMinigameId) return null;

  const meta = MINIGAME_META[activeMinigameId];
  const loc = LOCATION_LIST.find((l) => l.minigameId === activeMinigameId);
  const activityTask = loc?.tasks.find((t) => t.type === 'activity');
  const isAlreadyCompleted = activityTask
    ? completedTaskIds.includes(activityTask.id)
    : false;

  const handleComplete = (toastLabel: string, firstTry = true) => {
    recordMinigameResult(activeMinigameId, firstTry);
    if (activityTask) {
      completeTask(activityTask.id, toastLabel);
    }
  };

  const renderIcon = () => {
    switch (activeMinigameId) {
      case 'syllogisms':
        return <Sparkles className="h-5 w-5 text-violet-300" />;
      case 'microscope':
        return <Microscope className="h-5 w-5 text-emerald-300" />;
      case 'bridge':
        return <Cpu className="h-5 w-5 text-sky-300" />;
      case 'vitals':
        return <Activity className="h-5 w-5 text-teal-300" />;
      case 'circuit':
        return <Zap className="h-5 w-5 text-orange-300" />;
      case 'cyber-defense':
        return <ShieldCheck className="h-5 w-5 text-sky-300" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center g-dim p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAllModals();
      }}
    >
      <div className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden g-panel text-white">
        {/* Header */}
        <div
          className="flex items-center justify-between gap-4 border-b border-slate-700/70 px-6 py-4"
          style={{
            background: `linear-gradient(135deg, ${meta.accent}33 0%, rgba(15, 23, 42, 0.94) 68%)`,
          }}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950/70 border border-slate-700">
              {renderIcon()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-2xl font-black tracking-tight text-white">
                  {meta.title}
                </h2>
                {isAlreadyCompleted && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-200">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Completed
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm font-medium text-slate-300">
                {meta.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeAllModals}
            aria-label="Close activity"
            className="g-btn g-btn-sm !p-2"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6 sm:py-6">
          {activeMinigameId === 'syllogisms' && (
            <SyllogismsGame
              onComplete={handleComplete}
              onClose={closeAllModals}
              isAlreadyCompleted={isAlreadyCompleted}
            />
          )}
          {activeMinigameId === 'microscope' && (
            <MicroscopeGame
              onComplete={handleComplete}
              onClose={closeAllModals}
              isAlreadyCompleted={isAlreadyCompleted}
            />
          )}
          {activeMinigameId === 'bridge' && (
            <BridgeGame
              onComplete={handleComplete}
              onClose={closeAllModals}
              isAlreadyCompleted={isAlreadyCompleted}
            />
          )}
          {activeMinigameId === 'vitals' && (
            <VitalsGame
              onComplete={handleComplete}
              onClose={closeAllModals}
              isAlreadyCompleted={isAlreadyCompleted}
            />
          )}
          {activeMinigameId === 'circuit' && (
            <CircuitGame
              onComplete={handleComplete}
              onClose={closeAllModals}
              isAlreadyCompleted={isAlreadyCompleted}
            />
          )}
          {activeMinigameId === 'cyber-defense' && (
            <CyberDefenseGame
              onComplete={handleComplete}
              onClose={closeAllModals}
              isAlreadyCompleted={isAlreadyCompleted}
            />
          )}
        </div>
      </div>
    </div>
  );
}
