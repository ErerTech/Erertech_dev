/**
 * Exact geometric model of the official ErerTech twin-peak brand mark.
 *
 * Normalized 2D coordinates are measured directly from the supplied ErerTech
 * symbol (viewBox 0..1 x 0..1, Y pointing down in 2D, mapped to right-handed
 * 3D architectural space with +Y up and controlled Z depth).
 *
 * Pure TypeScript module with zero Three.js/DOM imports so it can be shared
 * by the Three.js 3D sculpture, the static SVG fallback, and unit tests.
 */

export interface Vec2 {
  readonly x: number;
  readonly y: number;
}

export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/**
 * Normalized logo landmarks (0..1 x 0..1, origin top-left, matching logo black.png).
 *
 * Key geometric signatures of the official ErerTech symbol:
 * - Peak 1 (left main peak) base tips sit on a level baseline (y = 0.94).
 * - Peak 1 summit (x = 0.386) leans asymmetrically right of midpoint (0.338).
 * - Peak 2 emerges cleanly from Peak 1's descending right flank at the saddle (S).
 * - Peak 2 summit (y = 0.062) nearly matches Peak 1 summit height (y = 0.060).
 * - Peak 2 far-right base terminates higher (y = 0.842) than Peak 1's baseline.
 */
export const LOGO_LANDMARKS_2D = {
  // Peak 1 (Left main chevron blade)
  p1LeftBase: { x: 0.04, y: 0.94 } as Vec2,
  p1Apex: { x: 0.386, y: 0.06 } as Vec2,
  p1InnerApex: { x: 0.372, y: 0.218 } as Vec2,
  p1RightBase: { x: 0.636, y: 0.94 } as Vec2,

  // Saddle junction on Peak 1's descending outer-right slope (t ≈ 0.464 along p1Apex -> p1RightBase)
  saddle: { x: 0.502, y: 0.468 } as Vec2,

  // Peak 2 (Right interlocking chevron blade)
  p2Apex: { x: 0.646, y: 0.062 } as Vec2,
  p2InnerApex: { x: 0.642, y: 0.178 } as Vec2,
  p2RightBase: { x: 0.952, y: 0.842 } as Vec2,
} as const;

export interface Peak3DVertices {
  // Peak 1
  p1LeftBase: Vec3;
  p1Apex: Vec3;
  p1InnerApex: Vec3;
  p1RightBase: Vec3;
  p1BackSpine: Vec3;
  p1LeftMid: Vec3;
  p1RightMid: Vec3;

  // Saddle
  saddle: Vec3;

  // Peak 2
  p2Apex: Vec3;
  p2InnerApex: Vec3;
  p2RightBase: Vec3;
  p2BackSpine: Vec3;
  p2RightMid: Vec3;
}

export const WORLD_BOUNDS = {
  width: 6.4,
  height: 4.55,
  baseY: -1.82,
} as const;

/**
 * Maps a normalized 2D logo point (0..1, top-left origin) into centered 3D space.
 */
export function logoToWorld(pt: Vec2, z: number): Vec3 {
  const x = (pt.x - 0.496) * WORLD_BOUNDS.width;
  const y = (0.94 - pt.y) * WORLD_BOUNDS.height + WORLD_BOUNDS.baseY;
  return { x, y, z };
}

export function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t,
  };
}

/**
 * Generates the exact 3D vertex set for the twin-peak architectural sculpture.
 */
export function buildPeak3DVertices(): Peak3DVertices {
  const p1LeftBase = logoToWorld(LOGO_LANDMARKS_2D.p1LeftBase, 0.34);
  const p1Apex = logoToWorld(LOGO_LANDMARKS_2D.p1Apex, 0.22);
  const p1InnerApex = logoToWorld(LOGO_LANDMARKS_2D.p1InnerApex, 0.66);
  const p1RightBase = logoToWorld(LOGO_LANDMARKS_2D.p1RightBase, 0.42);
  const p1BackSpine = logoToWorld({ x: 0.376, y: 0.42 }, -1.18);

  // Saddle lies precisely on Peak 1's outer right edge (p1Apex -> p1RightBase, t = 0.464)
  const saddle = lerpVec3(p1Apex, p1RightBase, 0.464);

  const p2Apex = logoToWorld(LOGO_LANDMARKS_2D.p2Apex, -0.06);
  const p2InnerApex = logoToWorld(LOGO_LANDMARKS_2D.p2InnerApex, 0.46);
  const p2RightBase = logoToWorld(LOGO_LANDMARKS_2D.p2RightBase, 0.16);
  const p2BackSpine = logoToWorld({ x: 0.662, y: 0.41 }, -1.32);

  // Structural subdivision midpoints along outer slopes for crisp engineering triangulation
  const p1LeftMid = lerpVec3(p1LeftBase, p1Apex, 0.52);
  const p1RightMid = lerpVec3(p1Apex, p1RightBase, 0.72);
  const p2RightMid = lerpVec3(p2Apex, p2RightBase, 0.54);

  return {
    p1LeftBase,
    p1Apex,
    p1InnerApex,
    p1RightBase,
    p1BackSpine,
    p1LeftMid,
    p1RightMid,
    saddle,
    p2Apex,
    p2InnerApex,
    p2RightBase,
    p2BackSpine,
    p2RightMid,
  };
}

/**
 * Computes horizontal contour slice segments intersecting the twin-peak outer ridges
 * at evenly spaced architectural elevation fractions (0..1 from base to summit).
 */
export function buildElevationContours(
  verts: Peak3DVertices,
  levels: readonly number[] = [0.22, 0.44, 0.66, 0.84],
): Array<[Vec3, Vec3]> {
  const segments: Array<[Vec3, Vec3]> = [];
  const baseY = verts.p1LeftBase.y;
  const maxY = Math.max(verts.p1Apex.y, verts.p2Apex.y);

  const intersectEdgeY = (a: Vec3, b: Vec3, y: number): Vec3 | null => {
    const dy = b.y - a.y;
    if (Math.abs(dy) < 1e-6) return null;
    const t = (y - a.y) / dy;
    if (t < 0 || t > 1) return null;
    return lerpVec3(a, b, t);
  };

  for (const frac of levels) {
    const y = baseY + (maxY - baseY) * frac;

    // Peak 1 front contour across left & right flanks + recessed rear plane
    const p1L = intersectEdgeY(verts.p1LeftBase, verts.p1Apex, y);
    const p1R = intersectEdgeY(verts.p1RightBase, verts.p1Apex, y);
    const p1B =
      intersectEdgeY(verts.p1BackSpine, verts.p1Apex, y) ??
      intersectEdgeY(verts.p1LeftBase, verts.p1BackSpine, y);
    if (p1L && p1R) {
      segments.push([p1L, p1R]);
    }
    if (p1L && p1B) {
      segments.push([p1L, p1B]);
    }
    if (p1R && p1B) {
      segments.push([p1R, p1B]);
    }

    // Peak 2 front contour across saddle-to-apex & right flank + rear plane
    const p2L = intersectEdgeY(verts.saddle, verts.p2Apex, y);
    const p2R = intersectEdgeY(verts.p2RightBase, verts.p2Apex, y);
    const p2B =
      intersectEdgeY(verts.p2BackSpine, verts.p2Apex, y) ??
      intersectEdgeY(verts.p2RightBase, verts.p2BackSpine, y);
    if (p2L && p2R) {
      segments.push([p2L, p2R]);
    }
    if (p2R && p2B) {
      segments.push([p2R, p2B]);
    }
  }

  return segments;
}

/**
 * Evaluates a point along a polyline by normalized arc-length parameter t in [0, 1].
 */
export function samplePolyline(points: readonly Vec3[], t: number): Vec3 {
  if (points.length === 0) return { x: 0, y: 0, z: 0 };
  if (points.length === 1) return points[0];

  const clamped = Math.max(0, Math.min(1, t));
  const lengths: number[] = [];
  let total = 0;

  for (let i = 0; i < points.length - 1; i += 1) {
    const dx = points[i + 1].x - points[i].x;
    const dy = points[i + 1].y - points[i].y;
    const dz = points[i + 1].z - points[i].z;
    const len = Math.hypot(dx, dy, dz);
    lengths.push(len);
    total += len;
  }

  if (total <= 1e-6) return points[0];

  let target = clamped * total;
  for (let i = 0; i < lengths.length; i += 1) {
    if (target <= lengths[i] || i === lengths.length - 1) {
      const segT = lengths[i] > 1e-6 ? target / lengths[i] : 0;
      return lerpVec3(points[i], points[i + 1], Math.max(0, Math.min(1, segT)));
    }
    target -= lengths[i];
  }

  return points[points.length - 1];
}

/**
 * Smooth cubic-out easing for controlled geometric entry reconstruction.
 */
export function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

/**
 * Computes staggered phase progress for the multi-stage architectural entry sequence.
 */
export function getReconstructionPhases(elapsedSeconds: number, totalDuration = 1.65) {
  const p = Math.max(0, Math.min(1, elapsedSeconds / totalDuration));
  const phase = (start: number, end: number) =>
    easeOutCubic(Math.max(0, Math.min(1, (p - start) / (end - start))));

  return {
    overall: p,
    datumGrid: phase(0.0, 0.42),
    wireframeRise: phase(0.1, 0.72),
    facetsAndMarkers: phase(0.48, 0.9),
    signalTrace: phase(0.65, 1.0),
  };
}

/**
 * Maps normalized 2D logo coordinates to an SVG viewBox (default 640x520)
 * so the static SVG fallback matches the 3D sculpture's exact proportions.
 */
export function logoToSvg(
  pt: Vec2,
  viewWidth = 640,
  viewHeight = 520,
  padX = 48,
  padY = 44,
): Vec2 {
  const usableW = viewWidth - padX * 2;
  const usableH = viewHeight - padY * 2;
  return {
    x: Number((padX + pt.x * usableW).toFixed(1)),
    y: Number((padY + pt.y * usableH).toFixed(1)),
  };
}
