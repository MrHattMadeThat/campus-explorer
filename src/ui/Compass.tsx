import { useEffect, useRef } from 'react';
import { hudBus } from './hudBus';

/** Skyrim-style heading strip at the top of the screen. */
const PX_PER_DEG = 2.4;
const WIDTH = 300;

const MARKS: { deg: number; label: string; cardinal?: boolean }[] = [];
for (let d = 0; d < 360; d += 15) {
  const names: Record<number, string> = { 0: 'N', 90: 'E', 180: 'S', 270: 'W', 45: 'NE', 135: 'SE', 225: 'SW', 315: 'NW' };
  MARKS.push({ deg: d, label: names[d] ?? '', cardinal: d % 90 === 0 });
}

export function Compass() {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      // yaw increases turning left; heading increases turning right
      let heading = (-hudBus.yaw * 180) / Math.PI;
      heading = ((heading % 360) + 360) % 360;
      if (trackRef.current) {
        const offset = WIDTH / 2 - (heading + 360) * PX_PER_DEG;
        trackRef.current.style.transform = `translateX(${offset}px)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Three copies of the ring so the strip wraps seamlessly
  return (
    <div className="flex flex-col items-center">
      <div className="hud-compass" aria-hidden="true">
        <div className="hud-compass-track" ref={trackRef}>
          {[0, 1, 2].flatMap((lap) =>
            MARKS.map((m) => (
              <span
                key={`${lap}-${m.deg}`}
                className={`hud-compass-mark g-outline ${m.cardinal ? 'cardinal' : m.label ? '' : 'tick'}`}
                style={{ left: (lap * 360 + m.deg) * PX_PER_DEG }}
              >
                {m.label}
              </span>
            ))
          )}
        </div>
      </div>
      <div
        className="-mt-1 h-0 w-0 border-x-[6px] border-t-[7px] border-x-transparent"
        style={{ borderTopColor: 'var(--brass-hi)', filter: 'drop-shadow(0 1px 1px rgba(0,0,0,.6))' }}
      />
    </div>
  );
}
