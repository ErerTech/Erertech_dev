import { LOGO_LANDMARKS_2D, logoToSvg } from '../../lib/digitalPeaksGeometry';

/**
 * High-precision zero-dependency architectural SVG fallback derived from the
 * exact same LOGO_LANDMARKS_2D coordinates as the Three.js DigitalPeaks sculpture.
 * Renders immediately on first paint (before Three.js lazy chunk loads) and
 * remains active when WebGL is unavailable, on narrow mobile screens, or when
 * prefers-reduced-motion is enabled.
 */
export function DigitalPeaksFallbackSvg({
  isDark,
  ambient = false,
}: {
  isDark: boolean;
  ambient?: boolean;
}) {
  const strokePrimary = isDark ? '#FFFFFF' : '#181818';
  const strokeSecondary = isDark ? 'rgba(255,255,255,0.22)' : 'rgba(24,24,24,0.22)';
  const strokeSubtle = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(24,24,24,0.11)';
  const fillFacetA = isDark ? 'rgba(255,255,255,0.035)' : 'rgba(24,24,24,0.03)';
  const fillFacetB = isDark ? 'rgba(255,255,255,0.065)' : 'rgba(24,24,24,0.055)';
  const accent = isDark ? '#FF640F' : '#FF5700';

  const p1L = logoToSvg(LOGO_LANDMARKS_2D.p1LeftBase);
  const p1A = logoToSvg(LOGO_LANDMARKS_2D.p1Apex);
  const p1I = logoToSvg(LOGO_LANDMARKS_2D.p1InnerApex);
  const p1R = logoToSvg(LOGO_LANDMARKS_2D.p1RightBase);
  const s = logoToSvg(LOGO_LANDMARKS_2D.saddle);
  const p2A = logoToSvg(LOGO_LANDMARKS_2D.p2Apex);
  const p2I = logoToSvg(LOGO_LANDMARKS_2D.p2InnerApex);
  const p2R = logoToSvg(LOGO_LANDMARKS_2D.p2RightBase);

  const mid1L = { x: (p1L.x + p1A.x) / 2, y: (p1L.y + p1A.y) / 2 };
  const mid2R = { x: (p2A.x + p2R.x) / 2, y: (p2A.y + p2R.y) / 2 };
  const baseY = p1L.y;

  const contourFracs = [0.24, 0.48, 0.72];

  return (
    <svg
      viewBox="0 0 640 520"
      fill="none"
      role="img"
      aria-label="Architectural wireframe geometry inspired by the ErerTech twin mountain peaks"
      className="w-full h-full select-none"
    >
      {/* Perspective engineering datum grid */}
      <g stroke={strokeSubtle} strokeWidth="0.75">
        <line x1="36" y1={baseY} x2="604" y2={baseY} />
        <line x1="68" y1={baseY - 26} x2="572" y2={baseY - 26} />
        <line x1="100" y1={baseY - 52} x2="540" y2={baseY - 52} />
        <line x1="132" y1={baseY - 78} x2="508" y2={baseY - 78} />
        <line x1="112" y1={baseY} x2="188" y2={baseY - 78} />
        <line x1="216" y1={baseY} x2="256" y2={baseY - 78} />
        <line x1="320" y1={baseY} x2="320" y2={baseY - 78} />
        <line x1="424" y1={baseY} x2="384" y2={baseY - 78} />
        <line x1="528" y1={baseY} x2="452" y2={baseY - 78} />
      </g>

      {/* Architectural vertical elevation plumb lines & summit datum bridge */}
      <g stroke={strokeSecondary} strokeWidth="0.75" strokeDasharray="3 4">
        <line x1={p1A.x} y1={p1A.y} x2={p1A.x} y2={baseY} />
        <line x1={p2A.x} y1={p2A.y} x2={p2A.x} y2={baseY} />
        <line x1={s.x} y1={s.y} x2={s.x} y2={baseY} />
        <line x1={p1A.x} y1={p1A.y} x2={p2A.x} y2={p2A.y} />
      </g>

      {/* Subtle translucent chevron facets */}
      <polygon points={`${p1L.x},${p1L.y} ${p1A.x},${p1A.y} ${p1I.x},${p1I.y}`} fill={fillFacetA} />
      <polygon points={`${p1A.x},${p1A.y} ${p1R.x},${p1R.y} ${p1I.x},${p1I.y}`} fill={fillFacetB} />
      <polygon points={`${s.x},${s.y} ${p2A.x},${p2A.y} ${p2I.x},${p2I.y}`} fill={fillFacetA} />
      <polygon points={`${p2A.x},${p2A.y} ${p2R.x},${p2R.y} ${p2I.x},${p2I.y}`} fill={fillFacetB} />

      {/* Horizontal elevation contour slices */}
      <g stroke={strokeSubtle} strokeWidth="0.9">
        {contourFracs.map((frac) => {
          const y = baseY - (baseY - p1A.y) * frac;
          const t1 = (y - p1L.y) / (p1A.y - p1L.y);
          const x1L = p1L.x + (p1A.x - p1L.x) * t1;
          const x1R = p1R.x + (p1A.x - p1R.x) * t1;
          return <line key={frac} x1={x1L} y1={y} x2={x1R} y2={y} />;
        })}
      </g>

      {/* Internal structural triangulation */}
      <g stroke={strokeSecondary} strokeWidth="0.95">
        <line x1={p1L.x} y1={p1L.y} x2={p1I.x} y2={p1I.y} />
        <line x1={p1I.x} y1={p1I.y} x2={p1R.x} y2={p1R.y} />
        <line x1={p1A.x} y1={p1A.y} x2={p1I.x} y2={p1I.y} />
        <line x1={mid1L.x} y1={mid1L.y} x2={p1I.x} y2={p1I.y} />
        <line x1={mid1L.x} y1={mid1L.y} x2={s.x} y2={s.y} />
        <line x1={s.x} y1={s.y} x2={p2I.x} y2={p2I.y} />
        <line x1={p2I.x} y1={p2I.y} x2={p2R.x} y2={p2R.y} />
        <line x1={p2A.x} y1={p2A.y} x2={p2I.x} y2={p2I.y} />
        <line x1={p2I.x} y1={p2I.y} x2={mid2R.x} y2={mid2R.y} />
      </g>

      {/* Crisp primary twin-peak ridges matching official ErerTech logo */}
      <polyline
        points={`${p1L.x},${p1L.y} ${p1A.x},${p1A.y} ${p1R.x},${p1R.y}`}
        stroke={strokePrimary}
        strokeWidth="1.9"
        strokeLinejoin="miter"
      />
      <polyline
        points={`${s.x},${s.y} ${p2A.x},${p2A.y} ${p2R.x},${p2R.y}`}
        stroke={strokePrimary}
        strokeWidth="1.9"
        strokeLinejoin="miter"
      />

      {/* Controlled orange signal path along ridge spine */}
      <polyline
        points={`${mid1L.x},${mid1L.y} ${p1A.x},${p1A.y} ${s.x},${s.y} ${p2A.x},${p2A.y} ${mid2R.x},${mid2R.y}`}
        stroke={accent}
        strokeWidth="1.75"
        strokeLinejoin="miter"
      />

      {/* Precision architectural vertices */}
      <g fill={strokePrimary}>
        <rect x={p1L.x - 2.2} y={p1L.y - 2.2} width="4.4" height="4.4" />
        <rect x={p1R.x - 2.2} y={p1R.y - 2.2} width="4.4" height="4.4" />
        <rect x={p2R.x - 2.2} y={p2R.y - 2.2} width="4.4" height="4.4" />
        <rect x={p1I.x - 1.8} y={p1I.y - 1.8} width="3.6" height="3.6" />
        <rect x={p2I.x - 1.8} y={p2I.y - 1.8} width="3.6" height="3.6" />
      </g>
      <g fill={accent}>
        <rect x={p1A.x - 3} y={p1A.y - 3} width="6" height="6" />
        <rect x={p2A.x - 3} y={p2A.y - 3} width="6" height="6" />
        <rect x={s.x - 2.5} y={s.y - 2.5} width="5" height="5" />
      </g>

      {/* Architectural registration ticks */}
      {!ambient && (
        <g
          fill={isDark ? 'rgba(255,255,255,0.42)' : 'rgba(24,24,24,0.45)'}
          fontFamily="Geist Mono, monospace"
          fontSize="9.5"
          letterSpacing="1.3"
        >
          <text x={p1A.x + 10} y={p1A.y - 4}>P01 · 386</text>
          <text x={p2A.x + 10} y={p2A.y - 4}>P02 · 646</text>
        </g>
      )}
    </svg>
  );
}
