import { useEffect, useRef, useState } from 'react';

/** True while the 3D view has captured the mouse. */
export function usePointerLocked() {
  const [locked, setLocked] = useState(() => Boolean(document.pointerLockElement));
  useEffect(() => {
    const on = () => setLocked(Boolean(document.pointerLockElement));
    document.addEventListener('pointerlockchange', on);
    return () => document.removeEventListener('pointerlockchange', on);
  }, []);
  return locked;
}

/**
 * Centre-screen reticle. The scenes set body.style.cursor = 'pointer' when an
 * interactive thing is under the pointer; while the mouse is captured that
 * cursor is invisible, so the reticle mirrors it instead.
 */
export function Crosshair() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      if (ref.current) {
        ref.current.classList.toggle('xh-hot', document.body.style.cursor === 'pointer');
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <div ref={ref} className="xh" aria-hidden="true" />;
}
