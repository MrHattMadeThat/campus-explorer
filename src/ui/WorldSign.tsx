import type { ReactNode } from 'react';

/**
 * In-world floating label (render it inside drei's <Html>).
 * One look for every sign in the 3D world, styled in index.css (.ws-*).
 * Scene files own WHERE a sign goes; this file owns how it looks.
 */
export type SignTone = 'uni' | 'cc' | 'shuttle' | 'neutral' | 'exit';

export interface WorldSignProps {
  icon?: ReactNode;
  title: string;
  subtitle?: string;
  tone?: SignTone;
  /** Task progress for a building. Shows pips; turns gold when complete. */
  progress?: { done: number; total: number };
  hovered?: boolean;
  /** Small signs (props, posters, NPC names) */
  size?: 'sm' | 'md';
}

export function WorldSign({
  icon,
  title,
  subtitle,
  tone = 'neutral',
  progress,
  hovered = false,
  size = 'md',
}: WorldSignProps) {
  const complete = progress && progress.total > 0 && progress.done >= progress.total;
  return (
    <div
      className={`ws ws-${tone} ws-${size} ${hovered ? 'ws-hover' : ''} ${complete ? 'ws-complete' : ''}`}
    >
      <div className="ws-board">
        {icon && <span className="ws-icon">{icon}</span>}
        <span className="ws-text">
          <span className="ws-title">{title}</span>
          {subtitle && <span className="ws-sub">{subtitle}</span>}
        </span>
        {progress && progress.total > 0 && (
          <span className="ws-pips" aria-label={`${progress.done} of ${progress.total} done`}>
            {Array.from({ length: progress.total }, (_, i) => (
              <span key={i} className={i < progress.done ? 'ws-pip on' : 'ws-pip'} />
            ))}
          </span>
        )}
      </div>
      <div className="ws-post" />
    </div>
  );
}
