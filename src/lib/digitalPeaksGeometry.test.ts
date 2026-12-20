import assert from 'node:assert/strict';
import test from 'node:test';
import {
  LOGO_LANDMARKS_2D,
  buildElevationContours,
  buildPeak3DVertices,
  getReconstructionPhases,
  logoToSvg,
  samplePolyline,
} from './digitalPeaksGeometry';

test('Peak 1 and Peak 2 preserve the exact ErerTech logo proportions', () => {
  const verts = buildPeak3DVertices();

  // Peak 1 base tips share the same horizontal baseline
  assert.equal(verts.p1LeftBase.y, verts.p1RightBase.y);

  // Peak 2 far-right base terminates higher than Peak 1 baseline (distinctive logo tail)
  assert.ok(verts.p2RightBase.y > verts.p1RightBase.y);

  // Twin summits share nearly identical height
  assert.ok(Math.abs(verts.p1Apex.y - verts.p2Apex.y) < 0.05);

  // Left peak is asymmetrically leaned right of midpoint between left and center base
  const p1MidX = (verts.p1LeftBase.x + verts.p1RightBase.x) / 2;
  assert.ok(verts.p1Apex.x > p1MidX);

  // Saddle lies cleanly between Peak 1 apex and right base
  assert.ok(verts.saddle.x > verts.p1Apex.x && verts.saddle.x < verts.p1RightBase.x);
  assert.ok(verts.saddle.y < verts.p1Apex.y && verts.saddle.y > verts.p1RightBase.y);
});

test('buildElevationContours produces horizontal slices within peak bounds', () => {
  const verts = buildPeak3DVertices();
  const segments = buildElevationContours(verts, [0.25, 0.5, 0.75]);

  assert.ok(segments.length >= 9);
  for (const [a, b] of segments) {
    assert.ok(Math.abs(a.y - b.y) < 1e-6, 'Contour slice must remain perfectly horizontal');
    assert.ok(a.y >= verts.p1LeftBase.y && a.y <= verts.p1Apex.y);
  }
});

test('samplePolyline interpolates smoothly from start to end of signal ridge', () => {
  const verts = buildPeak3DVertices();
  const ridge = [verts.p1LeftBase, verts.p1Apex, verts.saddle, verts.p2Apex, verts.p2RightBase];

  const start = samplePolyline(ridge, 0);
  const mid = samplePolyline(ridge, 0.5);
  const end = samplePolyline(ridge, 1);

  assert.deepEqual(start, ridge[0]);
  assert.deepEqual(end, ridge[ridge.length - 1]);
  assert.ok(mid.x > ridge[0].x && mid.x < ridge[ridge.length - 1].x);
});

test('getReconstructionPhases sequences entry cleanly from 0 to 1', () => {
  const t0 = getReconstructionPhases(0);
  const tMid = getReconstructionPhases(0.75);
  const tEnd = getReconstructionPhases(2.0);

  assert.equal(t0.datumGrid, 0);
  assert.equal(t0.signalTrace, 0);
  assert.ok(tMid.datumGrid > tMid.wireframeRise);
  assert.ok(tMid.wireframeRise > tMid.signalTrace);
  assert.equal(tEnd.overall, 1);
  assert.equal(tEnd.datumGrid, 1);
  assert.equal(tEnd.wireframeRise, 1);
  assert.equal(tEnd.facetsAndMarkers, 1);
  assert.equal(tEnd.signalTrace, 1);
});

test('logoToSvg keeps all landmarks inside the 640x520 viewBox', () => {
  for (const pt of Object.values(LOGO_LANDMARKS_2D)) {
    const svgPt = logoToSvg(pt, 640, 520);
    assert.ok(svgPt.x > 0 && svgPt.x < 640);
    assert.ok(svgPt.y > 0 && svgPt.y < 520);
  }
});
