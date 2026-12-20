import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMountainExpansionClipPath,
  computeReadinessTarget,
  formatPreloaderPercent,
  getCursorLabel,
  getPreloaderStatusLabel,
  normalizeCursorVariant,
  PRELOADER_FAILSAFE_MS,
  shouldShowPreloader,
  stepPreloaderProgress,
} from './experience';

describe('ErerTech Experience System pure helpers', () => {
  it('bypasses preloader for reduced motion, seen sessions, or autostart flags', () => {
    assert.equal(
      shouldShowPreloader({ prefersReducedMotion: false, sessionSeen: false, search: '' }),
      true,
    );
    assert.equal(
      shouldShowPreloader({ prefersReducedMotion: true, sessionSeen: false, search: '' }),
      false,
    );
    assert.equal(
      shouldShowPreloader({ prefersReducedMotion: false, sessionSeen: true, search: '' }),
      false,
    );
    assert.equal(
      shouldShowPreloader({
        prefersReducedMotion: false,
        sessionSeen: false,
        search: '?autostart=1',
      }),
      false,
    );
    assert.equal(
      shouldShowPreloader({
        prefersReducedMotion: false,
        sessionSeen: false,
        search: '?skipIntro=1',
      }),
      false,
    );
  });

  it('computes monotonic readiness target and honors failsafe timeout', () => {
    const start = computeReadinessTarget({
      mounted: true,
      fontsReady: false,
      brandAssetReady: false,
      elapsedMs: 120,
    });
    const half = computeReadinessTarget({
      mounted: true,
      fontsReady: true,
      brandAssetReady: false,
      elapsedMs: 320,
    });
    const done = computeReadinessTarget({
      mounted: true,
      fontsReady: true,
      brandAssetReady: true,
      elapsedMs: 420,
    });
    const failsafe = computeReadinessTarget({
      mounted: false,
      fontsReady: false,
      brandAssetReady: false,
      elapsedMs: PRELOADER_FAILSAFE_MS,
    });

    assert.ok(start > 0 && start < half);
    assert.ok(half > start && half < 100);
    assert.equal(done, 100);
    assert.equal(failsafe, 100);
  });

  it('smoothly advances progress toward target without overshooting', () => {
    let value = 0;
    for (let i = 0; i < 120; i += 1) {
      const next = stepPreloaderProgress(value, 100, 16);
      assert.ok(next >= value, 'progress must be monotonically non-decreasing');
      assert.ok(next <= 100, 'progress must not overshoot 100');
      value = next;
    }
    assert.equal(value, 100);
  });

  it('formats tabular percentage strings and status labels accurately', () => {
    assert.equal(formatPreloaderPercent(0), '000');
    assert.equal(formatPreloaderPercent(7.4), '007');
    assert.equal(formatPreloaderPercent(64.6), '065');
    assert.equal(formatPreloaderPercent(100), '100');

    assert.equal(getPreloaderStatusLabel(12), 'LOADING EXPERIENCE');
    assert.equal(getPreloaderStatusLabel(55), 'INITIALIZING');
    assert.equal(getPreloaderStatusLabel(100), 'READY');
  });

  it('interpolates mountain expansion clip-path from twin-peak chevron to full rectangle', () => {
    const start = buildMountainExpansionClipPath(0);
    const mid = buildMountainExpansionClipPath(0.5);
    const end = buildMountainExpansionClipPath(1);

    assert.ok(start.startsWith('polygon('));
    assert.ok(start.includes('38.6% 24%'));
    assert.ok(start.includes('50.2% 58%'));
    assert.ok(start.includes('64.6% 26%'));
    assert.notEqual(mid, start);
    assert.notEqual(mid, end);
    assert.equal(
      end,
      'polygon(0% 0%, 38.6% 0%, 50.2% 0%, 64.6% 0%, 100% 0%, 100% 100%, 0% 100%)',
    );
  });

  it('normalizes cursor variants and maps contextual labels', () => {
    assert.equal(normalizeCursorVariant('project'), 'project');
    assert.equal(normalizeCursorVariant('SERVICE'), 'service');
    assert.equal(normalizeCursorVariant('unknown'), 'default');
    assert.equal(getCursorLabel('project'), 'VIEW');
    assert.equal(getCursorLabel('service'), 'EXPLORE');
    assert.equal(getCursorLabel('contact'), "LET'S TALK");
    assert.equal(getCursorLabel('drag'), 'DRAG');
    assert.equal(getCursorLabel('link'), '');
  });
});
