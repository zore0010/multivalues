import { AXIS_GLYPH } from '../lib/axes';

/** Hand-drawn style line glyphs, one per axis. Stroke uses currentColor. */
export function Glyph({ id, size = 22 }: { id: string; size?: number }) {
  const kind = AXIS_GLYPH[id] ?? 'beam';
  return (
    <svg
      className="glyph"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinecap="round"
      aria-hidden="true"
    >
      {kind === 'beam' && (
        <>
          <path d="M3 8h18" />
          <path d="M12 5v15" />
          <path d="M7 20h10" />
          <path d="M6 8l-2.5 6h5z" />
          <path d="M18 8l-2.5 6h5z" />
        </>
      )}
      {kind === 'column' && (
        <>
          <path d="M4 20h16" />
          <path d="M6 20V10" />
          <path d="M12 20V10" />
          <path d="M18 20V10" />
          <path d="M3.5 10h17" />
          <path d="M12 4l8.5 6h-17z" />
        </>
      )}
      {kind === 'people' && (
        <>
          <circle cx="9" cy="8.5" r="3.5" />
          <path d="M2.5 20c.4-3.6 3.1-6 6.5-6s6.1 2.4 6.5 6" />
          <circle cx="16.5" cy="9.5" r="2.6" />
          <path d="M16 14.2c2.6.2 4.7 2 5.2 4.8" />
        </>
      )}
      {kind === 'globe' && (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <ellipse cx="12" cy="12" rx="3.6" ry="8.5" />
          <path d="M3.5 12h17" />
        </>
      )}
    </svg>
  );
}
