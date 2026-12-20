import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMountainCrestGeometry,
  computeMagneticOffset,
  MOTION_DURATION,
  MOTION_EASE,
} from './motion';

test('motion durations stay strictly within ErerTech motion timing guidelines', () => {
  assert.ok(MOTION_DURATION.micro >= 0.15 && MOTION_DURATION.micro <= 0.3);
  assert.ok(MOTION_DURATION.reveal >= 0.4 && MOTION_DURATION.reveal <= 0.8);
  assert.ok(MOTION_DURATION.section >= 0.6 && MOTION_DURATION.section <= 1.0);
  assert.ok(MOTION_DURATION.page >= 0.35 && MOTION_DURATION.page <= 0.6);
  assert.equal(MOTION_EASE.primary.includes('bounce'), false);
  assert.equal(MOTION_EASE.primary.includes('elastic'), false);
});

test('computeMagneticOffset returns zero at element center and clamps extreme pointers', () => {
  const rect = { left: 100, top: 200, width: 160, height: 50 };

  // Center of rect (180, 225) -> (0, 0)
  assert.deepEqual(computeMagneticOffset(180, 225, rect, 7, 0.25), { x: 0, y: 0 });

  // Slight offset within bounds
  const mild = computeMagneticOffset(200, 235, rect, 7, 0.25);
  assert.equal(mild.x, 5);
  assert.equal(mild.y, 2.5);

  // Extreme pointer far outside element clamps strictly to maxPull
  const far = computeMagneticOffset(900, -500, rect, 7, 0.25);
  assert.equal(far.x, 7);
  assert.equal(far.y, -7);
});

test('computeMagneticOffset handles invalid or zero-size bounds safely', () => {
  assert.deepEqual(
    computeMagneticOffset(100, 100, { left: 0, top: 0, width: 0, height: 40 }, 7, 0.2),
    { x: 0, y: 0 },
  );
  assert.deepEqual(
    computeMagneticOffset(Number.NaN, 100, { left: 0, top: 0, width: 100, height: 40 }, 7, 0.2),
    { x: 0, y: 0 },
  );
});

test('buildMountainCrestGeometry preserves ErerTech twin-peak silhouette ordering', () => {
  const geom = buildMountainCrestGeometry(1000, 360);
  assert.ok(geom.p1Apex.x < geom.saddle.x);
  assert.ok(geom.saddle.x < geom.p2Apex.x);
  assert.ok(geom.p1Apex.y < geom.saddle.y);
  assert.ok(geom.p2Apex.y < geom.saddle.y);
  assert.ok(geom.silhouettePolygon.includes(`${geom.p1Apex.x},${geom.p1Apex.y}`));
  assert.ok(geom.ridgePolyline.includes(`${geom.p2Apex.x},${geom.p2Apex.y}`));
});
