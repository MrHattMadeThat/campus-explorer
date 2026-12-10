import { Compass, FlaskConical, GraduationCap, MessageSquareText, TreePine } from 'lucide-react';
import { useGameStore } from '../store/gameStore';

export function WelcomeOverlay() {
  const showWelcome = useGameStore((s) => s.showWelcome);
  const dismissWelcome = useGameStore((s) => s.dismissWelcome);

  if (!showWelcome) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-3xl rounded-3xl border border-indigo-400/35 bg-gradient-to-b from-slate-900/95 via-slate-900/95 to-indigo-950/95 p-6 sm:p-9 shadow-2xl shadow-black/60 text-white">
        {/* Decorative Accent Glow */}
        <div className="pointer-events-none absolute -top-12 left-1/2 h-24 w-72 -translate-x-1/2 rounded-full bg-amber-400/20 blur-3xl" />

        {/* Badge & Title */}
        <div className="flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/15 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-amber-200">
            <Compass className="h-3.5 w-3.5 text-amber-300" />
            Interactive 3D College Tour
          </span>

          <h1 className="mt-4 text-4xl sm:text-5xl font-black tracking-tight bg-gradient-to-r from-amber-200 via-white to-teal-200 bg-clip-text text-transparent">
            Campus Explorer
          </h1>

          <p className="mt-2.5 max-w-xl text-base sm:text-lg font-medium text-slate-200">
            Explore <span className="font-bold text-amber-300">Maplewood University</span> &amp;{' '}
            <span className="font-bold text-teal-300">Harborview Community College</span>
          </p>
        </div>

        {/* 3-Icon Explainer */}
        <div className="mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-700/70 bg-slate-800/60 p-4 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
              <MessageSquareText className="h-6 w-6" />
            </div>
            <h2 className="mt-3 text-sm font-extrabold text-white">
              Meet Professors &amp; Instructors
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              Ask real questions about college life, PhD research, 2+2 transfers, and careers.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-700/70 bg-slate-800/60 p-4 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
              <TreePine className="h-6 w-6" />
            </div>
            <h2 className="mt-3 text-sm font-extrabold text-white">
              Explore Discipline Posters
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              Click interactive subject trees to see what you can study — with Quick or Deep Dive reading!
            </p>
          </div>

          <div className="rounded-2xl border border-slate-700/70 bg-slate-800/60 p-4 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-teal-500/20 text-teal-300">
              <FlaskConical className="h-6 w-6" />
            </div>
            <h2 className="mt-3 text-sm font-extrabold text-white">
              Try Hands-On Labs &amp; Activities
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              Focus microscopes, test bridges, check patient vitals, wire breaker panels, and spot fallacies!
            </p>
          </div>
        </div>

        {/* Two Campus Launch Buttons */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => dismissWelcome('uni-quad')}
            className="group flex flex-col items-start rounded-2xl border-2 border-amber-400/60 bg-gradient-to-br from-amber-600/90 to-rose-700/90 p-5 text-left shadow-xl shadow-amber-950/40 transition-all hover:scale-[1.02] hover:border-amber-300 hover:from-amber-500 hover:to-rose-600 active:scale-[0.99] cursor-pointer"
          >
            <div className="flex w-full items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/35 px-2.5 py-0.5 text-xs font-bold text-amber-100">
                <GraduationCap className="h-3.5 w-3.5" />
                4-Year Research University
              </span>
              <span className="text-2xl" aria-hidden="true">🌳</span>
            </div>
            <span className="mt-2.5 text-lg sm:text-xl font-black text-white">
              Start at Maplewood University
            </span>
            <span className="mt-1 text-xs font-medium text-amber-100/90">
              Visit Philosophy, Biology, Engineering &amp; the Student Center
            </span>
          </button>

          <button
            type="button"
            onClick={() => dismissWelcome('cc-courtyard')}
            className="group flex flex-col items-start rounded-2xl border-2 border-teal-400/60 bg-gradient-to-br from-teal-600/90 to-sky-700/90 p-5 text-left shadow-xl shadow-teal-950/40 transition-all hover:scale-[1.02] hover:border-teal-300 hover:from-teal-500 hover:to-sky-600 active:scale-[0.99] cursor-pointer"
          >
            <div className="flex w-full items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/35 px-2.5 py-0.5 text-xs font-bold text-teal-100">
                <Compass className="h-3.5 w-3.5" />
                2-Year Community College
              </span>
              <span className="text-2xl" aria-hidden="true">🌊</span>
            </div>
            <span className="mt-2.5 text-lg sm:text-xl font-black text-white">
              Start at Harborview Community College
            </span>
            <span className="mt-1 text-xs font-medium text-teal-100/90">
              Visit the Transfer Center, Nursing Lab &amp; Trades Workshop
            </span>
          </button>
        </div>

        <p className="mt-5 text-center text-xs text-slate-400">
          You can travel between both campuses anytime using the Campus Shuttle or the Map (M).
        </p>
      </div>
    </div>
  );
}
