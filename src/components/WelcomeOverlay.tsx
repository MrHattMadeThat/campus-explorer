import { useGameStore } from '../store/gameStore';

export function WelcomeOverlay() {
  const showWelcome = useGameStore((s) => s.showWelcome);
  const dismissWelcome = useGameStore((s) => s.dismissWelcome);

  if (!showWelcome) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-y-auto p-5"
      style={{
        background:
          'radial-gradient(ellipse at 50% 40%, rgba(30,18,8,0.15), rgba(20,12,6,0.72) 70%), linear-gradient(180deg, rgba(20,12,6,0.55), transparent 35%, rgba(20,12,6,0.6))',
      }}
    >
      <div className="flex w-full max-w-3xl flex-col items-center text-center">
        <span className="g-tag g-tag-brass">A college exploration game</span>

        <h1 className="title-logo mt-5 text-7xl sm:text-8xl">
          Campus
          <br />
          Explorer
        </h1>

        <p className="g-outline mt-6 max-w-xl text-lg font-bold">
          Two campuses. Real college life. Meet professors, advisors, and
          students — and discover which path might fit you.
        </p>

        <div className="g-outline mt-8 text-xs font-extrabold uppercase tracking-[0.22em] text-[var(--brass-hi)]">
          Choose where to begin
        </div>

        <div className="mt-3 grid w-full grid-cols-1 gap-5 sm:grid-cols-2">
          {/* Maplewood University Card: Guided Tour or Free Explore */}
          <div className="title-card title-card-uni !cursor-default">
            <span className="crest" aria-hidden="true">
              🍁
            </span>
            <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] opacity-90">
              4-year university
            </span>
            <span
              className="font-display mt-1 text-3xl leading-none"
              style={{ textShadow: '0 2px 0 rgba(0,0,0,.3)' }}
            >
              Maplewood
            </span>
            <span className="mt-2 text-sm font-bold opacity-95">
              Philosophy, Biology, Engineering, Rec Center, Scholarships &amp;
              Student Center
            </span>

            <div className="mt-4 flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => dismissWelcome('uni-quad', true)}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#ffe08a] px-3.5 py-1.5 font-display text-sm sm:text-base text-[#2a1a08] shadow-[0_2px_0_rgba(0,0,0,0.35)] transition-transform hover:brightness-105 active:translate-y-0.5 cursor-pointer"
              >
                Guided Tour ▸
                <span className="rounded bg-[#2a1a08]/15 px-1.5 py-0.5 font-sans text-[10px] font-extrabold uppercase tracking-wider">
                  Recommended
                </span>
              </button>

              <button
                type="button"
                onClick={() => dismissWelcome('uni-quad', false)}
                className="inline-flex items-center gap-1.5 rounded-md bg-black/25 px-3 py-1.5 font-display text-sm sm:text-base text-[#fffaf0] transition-colors hover:bg-black/35 active:translate-y-0.5 cursor-pointer"
              >
                Free Explore
              </button>
            </div>
          </div>

          {/* Harborview Community College Card: Guided Tour or Free Explore */}
          <div className="title-card title-card-cc !cursor-default">
            <span className="crest" aria-hidden="true">
              ⚓
            </span>
            <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] opacity-90">
              2-year community college
            </span>
            <span
              className="font-display mt-1 text-3xl leading-none"
              style={{ textShadow: '0 2px 0 rgba(0,0,0,.3)' }}
            >
              Harborview
            </span>
            <span className="mt-2 text-sm font-bold opacity-95">
              Transfer Center, Nursing &amp; Health, Trades &amp; Tech
            </span>
            <div className="mt-4 flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => dismissWelcome('cc-courtyard', true)}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#ffe08a] px-3.5 py-1.5 font-display text-sm sm:text-base text-[#2a1a08] shadow-[0_2px_0_rgba(0,0,0,0.35)] transition-transform hover:brightness-105 active:translate-y-0.5 cursor-pointer"
              >
                Guided Tour ▸
                <span className="rounded bg-[#2a1a08]/15 px-1.5 py-0.5 font-sans text-[10px] font-extrabold uppercase tracking-wider">
                  Recommended
                </span>
              </button>
              <button
                type="button"
                onClick={() => dismissWelcome('cc-courtyard', false)}
                className="inline-flex items-center gap-1.5 rounded-md bg-black/25 px-3 py-1.5 font-display text-sm sm:text-base text-[#fffaf0] transition-colors hover:bg-black/35 active:translate-y-0.5 cursor-pointer"
              >
                Free Explore
              </button>
            </div>
          </div>
        </div>

        <div className="g-outline mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm font-bold">
          <span className="flex items-center gap-1">
            <span className="g-key">W</span>
            <span className="g-key">A</span>
            <span className="g-key">S</span>
            <span className="g-key">D</span>
            <span className="ml-1">walk</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="g-key">Mouse</span> look
          </span>
          <span className="flex items-center gap-1.5">
            <span className="g-key">Shift</span> run
          </span>
          <span className="flex items-center gap-1.5">
            <span className="g-key">E</span> talk / use
          </span>
          <span className="flex items-center gap-1.5">
            <span className="g-key">Esc</span> pause &amp; notes
          </span>
        </div>
        <p className="g-outline mt-3 text-xs font-semibold opacity-80">
          Ride the shuttle bus to travel between the two campuses.
        </p>
      </div>
    </div>
  );
}
