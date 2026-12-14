import { useEffect, useRef } from 'react';
import { hudBus } from './hudBus';

/** Skyrim-style heading strip at the top of the screen, with live directional tour beacon. */
const PX_PER_DEG = 2.4;
const WIDTH = 300;
const EDGE_PAD = 18;

const MARKS: { deg: number; label: string; cardinal?: boolean }[] = [];
for (let d = 0; d < 360; d += 15) {
  const names: Record<number, string> = {
    0: 'N',
    90: 'E',
    180: 'S',
    270: 'W',
    45: 'NE',
    135: 'SE',
    225: 'SW',
    315: 'NW',
  };
  MARKS.push({ deg: d, label: names[d] ?? '', cardinal: d % 90 === 0 });
}

export function Compass() {
  const trackRef = useRef<HTMLDivElement>(null);
  const beaconRef = useRef<HTMLDivElement>(null);
  const beaconDiamondRef = useRef<HTMLSpanElement>(null);
  const beaconLeftRef = useRef<HTMLSpanElement>(null);
  const beaconRightRef = useRef<HTMLSpanElement>(null);
  const beaconDistRef = useRef<HTMLSpanElement>(null);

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

      if (beaconRef.current) {
        if (hudBus.beaconActive) {
          const dx = hudBus.beaconX - hudBus.playerX;
          const dz = hudBus.beaconZ - hudBus.playerZ;
          const dist = Math.hypot(dx, dz);

          // 0 deg = North (-Z), 90 deg = East (+X), 180 deg = South (+Z), 270 deg = West (-X)
          const bearingDeg = ((Math.atan2(dx, -dz) * 180) / Math.PI + 360) % 360;
          const delta = ((bearingDeg - heading + 540) % 360) - 180;
          const rawX = WIDTH / 2 + delta * PX_PER_DEG;
          const clampedX = Math.max(EDGE_PAD, Math.min(WIDTH - EDGE_PAD, rawX));
          const color = hudBus.beaconColor || '#f5b84a';

          beaconRef.current.style.display = 'flex';
          beaconRef.current.style.transform = `translateX(${clampedX}px)`;

          if (beaconDiamondRef.current) {
            beaconDiamondRef.current.style.backgroundColor = color;
            beaconDiamondRef.current.style.boxShadow = `0 0 10px ${color}, 0 1px 2px rgba(0,0,0,0.8)`;
          }
          if (beaconLeftRef.current) {
            beaconLeftRef.current.style.opacity = rawX < EDGE_PAD ? '1' : '0';
          }
          if (beaconRightRef.current) {
            beaconRightRef.current.style.opacity = rawX > WIDTH - EDGE_PAD ? '1' : '0';
          }
          if (beaconDistRef.current) {
            beaconDistRef.current.textContent = `${Math.max(1, Math.round(dist))}m`;
          }
        } else {
          beaconRef.current.style.display = 'none';
        }
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Three copies of the ring so the strip wraps seamlessly
  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: WIDTH }}>
        <div className="hud-compass" aria-hidden="true">
          <div className="hud-compass-track" ref={trackRef}>
            {[0, 1, 2].flatMap((lap) =>
              MARKS.map((m) => (
                <span
                  key={`${lap}-${m.deg}`}
                  className={`hud-compass-mark g-outline ${
                    m.cardinal ? 'cardinal' : m.label ? '' : 'tick'
                  }`}
                  style={{ left: (lap * 360 + m.deg) * PX_PER_DEG }}
                >
                  {m.label}
                </span>
              ))
            )}
          </div>
        </div>

        {/* Live Tour Beacon overlay (outside fade mask so clamped edges stay crisp) */}
        <div
          ref={beaconRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 -ml-5 hidden w-10 flex-col items-center"
          style={{ willChange: 'transform' }}
        >
          <div className="flex items-center gap-0.5 pt-[7px]">
            <span
              ref={beaconLeftRef}
              className="g-outline text-xs font-extrabold leading-none text-amber-200 transition-opacity"
              style={{ opacity: 0 }}
            >
              ‹
            </span>
            <span
              ref={beaconDiamondRef}
              className="block h-3 w-3 rotate-45 border-[1.5px] border-[#2a1a08]"
              style={{ backgroundColor: '#f5b84a' }}
            />
            <span
              ref={beaconRightRef}
              className="g-outline text-xs font-extrabold leading-none text-amber-200 transition-opacity"
              style={{ opacity: 0 }}
            >
              ›
            </span>
          </div>
          <span
            ref={beaconDistRef}
            className="g-outline mt-1 text-[10px] font-extrabold leading-none text-amber-200"
          />
        </div>
      </div>

      <div
        className="-mt-1 h-0 w-0 border-x-[6px] border-t-[7px] border-x-transparent"
        style={{
          borderTopColor: 'var(--brass-hi)',
          filter: 'drop-shadow(0 1px 1px rgba(0,0,0,.6))',
        }}
      />
    </div>
  );
}
