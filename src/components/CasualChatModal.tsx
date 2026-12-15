import { useEffect, useState } from 'react';
import { Calendar, MessageCircle, Pin, X } from 'lucide-react';
import {
  BULLETIN_BOARD_ID,
  CAMPUS_FLYERS,
  CASUAL_STUDENTS_BY_ID,
  CC_BULLETIN_BOARD_ID,
  CC_FLYERS,
} from '../data/casualStudents';
import { useGameStore } from '../store/gameStore';
import type { CasualStudentData } from '../types/game';

function StudentPortrait({ student }: { student: CasualStudentData }) {
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id={`bg-casual-${student.id}`} cx="50%" cy="35%" r="75%">
          <stop offset="0%" stopColor="#fff4d6" />
          <stop offset="100%" stopColor={student.accentColor} />
        </radialGradient>
      </defs>
      <rect width="64" height="64" fill={`url(#bg-casual-${student.id})`} />
      <path
        d="M8 64 C8 46, 56 46, 56 64 Z"
        fill={student.outfitColor}
        stroke="#120c08"
        strokeWidth="1.5"
      />
      <rect x="28" y="38" width="8" height="8" fill={student.skinColor} />
      <circle
        cx="32"
        cy="28"
        r="13"
        fill={student.skinColor}
        stroke="#120c08"
        strokeWidth="1.2"
      />
      <path
        d="M18.5 27 C18 13, 46 13, 45.5 27 C42 20, 23 20, 18.5 27 Z"
        fill={student.hairColor}
        stroke="#120c08"
        strokeWidth="1"
      />
      <circle cx="27.5" cy="28" r="1.8" fill="#120c08" />
      <circle cx="36.5" cy="28" r="1.8" fill="#120c08" />
      <circle cx="24.5" cy="32" r="2" fill="#f28b82" opacity="0.35" />
      <circle cx="39.5" cy="32" r="2" fill="#f28b82" opacity="0.35" />
      {student.hasGlasses && (
        <g stroke="#120c08" strokeWidth="1.3" fill="rgba(255,255,255,.25)">
          <rect x="23" y="25" width="8" height="6" rx="2" />
          <rect x="33" y="25" width="8" height="6" rx="2" />
          <line x1="31" y1="28" x2="33" y2="28" />
        </g>
      )}
      <path
        d="M28 34 Q32 37.5 36 34"
        stroke="#120c08"
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CasualChatModal() {
  const activeCasualId = useGameStore((s) => s.activeCasualId);
  const closeAllModals = useGameStore((s) => s.closeAllModals);

  const [replied, setReplied] = useState(false);

  useEffect(() => {
    setReplied(false);
  }, [activeCasualId]);

  useEffect(() => {
    if (!activeCasualId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        closeAllModals();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeCasualId, closeAllModals]);

  if (!activeCasualId) return null;

  // 1. Campus Noticeboard view (Maplewood or Harborview CC)
  if (activeCasualId === BULLETIN_BOARD_ID || activeCasualId === CC_BULLETIN_BOARD_ID) {
    const isHarborview = activeCasualId === CC_BULLETIN_BOARD_ID;
    const flyers = isHarborview ? CC_FLYERS : CAMPUS_FLYERS;

    return (
      <div
        className="g-dim fixed inset-0 z-40 flex items-center justify-center p-4 sm:p-6"
        onClick={(e) => {
          if (e.target === e.currentTarget) closeAllModals();
        }}
      >
        <div
          className="g-panel flex max-h-[84vh] w-full max-w-3xl flex-col overflow-hidden"
          style={{
            animation: 'prompt-in 160ms ease-out',
            ...(isHarborview ? { borderColor: '#0891b2' } : {}),
          }}
        >
          {/* Header */}
          <div
            className="g-header flex items-center justify-between gap-3 px-5 py-3.5"
            style={
              isHarborview
                ? {
                    background: 'linear-gradient(180deg, #164e63 0%, #0e3a4c 100%)',
                    borderBottomColor: 'rgba(103, 232, 249, 0.35)',
                  }
                : undefined
            }
          >
            <div className="flex items-center gap-2.5">
              <span
                className={
                  isHarborview
                    ? 'flex h-9 w-9 items-center justify-center rounded-md border border-cyan-400/50 bg-cyan-950/80 text-cyan-300'
                    : 'flex h-9 w-9 items-center justify-center rounded-md border border-[var(--brass-lo)] bg-[var(--wood-1)] text-[var(--brass-hi)]'
                }
              >
                <Pin className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-xl leading-tight text-[var(--parch)]">
                  {isHarborview
                    ? 'Harborview Community Noticeboard'
                    : 'Maplewood Campus Noticeboard'}
                </h2>
                <p
                  className={
                    isHarborview
                      ? 'text-xs font-bold text-cyan-200'
                      : 'text-xs font-bold text-slate-300'
                  }
                >
                  {isHarborview
                    ? 'Local jobs, free tutoring & campus events'
                    : 'Student clubs, weekend events & campus flyers'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={closeAllModals}
              className="g-btn g-btn-sm"
              aria-label="Close noticeboard"
            >
              <X className="h-4 w-4" />
              Close <span className="g-key ml-1">Esc</span>
            </button>
          </div>

          {/* Corkboard / Coastal board grid of pinned flyers */}
          <div
            className="overflow-y-auto p-5"
            style={{
              background: isHarborview
                ? 'radial-gradient(ellipse at 30% 10%, rgba(34,211,238,0.22), transparent 60%), #155e75'
                : 'radial-gradient(ellipse at 30% 10%, rgba(210,160,95,0.22), transparent 60%), #7b5432',
            }}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {flyers.map((flyer, idx) => (
                <div
                  key={`${flyer.title}-${idx}`}
                  className={
                    isHarborview
                      ? 'relative rounded-md border-2 border-[#0e7490]/35 p-4 text-[#0f2936] shadow-md transition-transform hover:-translate-y-0.5'
                      : 'relative rounded-md border-2 border-[#3a2716]/30 p-4 text-[#2b1b0e] shadow-md transition-transform hover:-translate-y-0.5'
                  }
                  style={{
                    backgroundColor: flyer.color,
                    transform: idx % 2 === 0 ? 'rotate(-0.6deg)' : 'rotate(0.6deg)',
                  }}
                >
                  {/* Decorative pin */}
                  <span
                    className={
                      isHarborview
                        ? 'absolute -top-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full border border-black/40 bg-cyan-600 shadow'
                        : 'absolute -top-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full border border-black/40 bg-red-600 shadow'
                    }
                    aria-hidden="true"
                  />
                  <h3 className="font-display text-lg leading-snug text-[#25150a]">
                    {flyer.title}
                  </h3>
                  <div
                    className={
                      isHarborview
                        ? 'mt-1 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0e7490]'
                        : 'mt-1 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#6b4226]'
                    }
                  >
                    <Calendar className="h-3.5 w-3.5 shrink-0" />
                    <span>{flyer.when}</span>
                  </div>
                  <p className="mt-2 text-sm font-semibold leading-relaxed text-[#3a2716]">
                    {flyer.blurb}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. Lightweight Casual Student Chat
  const student = CASUAL_STUDENTS_BY_ID[activeCasualId];
  if (!student) return null;

  const isUniversity = student.campus === 'university';

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center p-3 sm:p-6"
      style={{ background: 'linear-gradient(180deg, transparent 35%, rgba(12,8,4,0.72))' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAllModals();
      }}
    >
      <div
        className="relative w-full max-w-2xl"
        style={{ animation: 'prompt-in 150ms ease-out' }}
      >
        {/* Nameplate */}
        <div className="relative z-10 ml-[7.6rem] -mb-3 flex flex-wrap items-end gap-2 max-sm:ml-3">
          <div className="dlg-nameplate">
            <span className="font-display text-xl leading-none">{student.name}</span>
            <span className="text-xs font-extrabold opacity-80">{student.majorOrYear}</span>
          </div>
          <span className={`g-tag ${isUniversity ? 'g-tag-uni' : 'g-tag-cc'}`}>
            {student.vibeTag}
          </span>
        </div>

        {/* Wood panel */}
        <div className="g-panel p-4 pt-6 sm:p-5 sm:pt-7">
          {/* Portrait */}
          <div className="dlg-portrait absolute -top-9 left-4 hidden h-24 w-24 sm:block">
            <StudentPortrait student={student} />
          </div>

          <div className="flex flex-col gap-3 sm:pl-[6.8rem]">
            {/* Speech bubble */}
            <div className="g-parch px-4 py-3.5 text-[16px] font-semibold leading-relaxed sm:px-5 sm:py-4 sm:text-[17px]">
              {replied ? student.followUpLine : student.openingLine}
            </div>

            {/* Reply / Goodbye buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              {!replied ? (
                <button
                  type="button"
                  onClick={() => setReplied(true)}
                  className="g-btn g-btn-primary"
                >
                  <MessageCircle className="h-4 w-4" />
                  {student.replyPrompt}
                </button>
              ) : (
                <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--good)]">
                  Nice chatting with {student.name}!
                </span>
              )}

              <button
                type="button"
                onClick={closeAllModals}
                className={`g-btn ${replied ? 'g-btn-primary' : 'g-btn-sm'}`}
              >
                See ya around! <span className="g-key ml-1">Esc</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
