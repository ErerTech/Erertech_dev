import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMountainExpansionClipPath,
  buildMountainSweepOutClipPath,
  computeReadinessTarget,
  formatPreloaderPercent,
  getCursorLabel,
  getPreloaderStatusLabel,
  isHeroRevealPhase,
  isIntroActivePhase,
  normalizeCursorVariant,
  PRELOADER_FAILSAFE_MS,
  PRELOADER_PENDING_CAP,
  shouldShowPreloader,
  splitPercentDigits,
  stepPreloaderProgress,
} from './experience';

describe('ErerTech Experience System pure helpers', () => {
  it('bypasses preloader for reduced motion, seen sessions, or skip flags and supports dev-only ?intro=1 replay', () => {
    assert.equal(
      shouldShowPreloader({
        prefersReducedMotion: false,
        sessionSeen: false,
        search: '',
        isDev: false,
      }),
      true,
    );
    assert.equal(
      shouldShowPreloader({
        prefersReducedMotion: true,
        sessionSeen: false,
        search: '?intro=1',
        isDev: true,
      }),
      false,
      'reduced motion must always win over dev replay flag',
    );
    assert.equal(
      shouldShowPreloader({
        prefersReducedMotion: false,
        sessionSeen: true,
        search: '',
        isDev: true,
      }),
      false,
    );
    assert.equal(
      shouldShowPreloader({
        prefersReducedMotion: false,
        sessionSeen: true,
        search: '?intro=1',
        isDev: true,
      }),
      true,
      '?intro=1 must force replay in development even when session already saw intro',
    );
    assert.equal(
      shouldShowPreloader({
        prefersReducedMotion: false,
        sessionSeen: true,
        search: '?intro=1',
        isDev: false,
      }),
      false,
      '?intro=1 must be ignored in production builds',
    );
    assert.equal(
      shouldShowPreloader({
        prefersReducedMotion: false,
        sessionSeen: false,
        search: '?autostart=1',
        isDev: true,
      }),
      false,
    );
    assert.equal(
      shouldShowPreloader({
        prefersReducedMotion: false,
        sessionSeen: false,
        search: '?skipIntro=1',
        isDev: true,
      }),
      false,
    );
  });

  it('tracks the 5-stage readiness state machine cleanly for intro & hero coordination', () => {
    assert.equal(isIntroActivePhase('initializing'), true);
    assert.equal(isIntroActivePhase('loading'), true);
    assert.equal(isIntroActivePhase('ready'), true);
    assert.equal(isIntroActivePhase('exiting'), true);
    assert.equal(isIntroActivePhase('complete'), false);

    assert.equal(isHeroRevealPhase('initializing'), false);
    assert.equal(isHeroRevealPhase('loading'), false);
    assert.equal(isHeroRevealPhase('ready'), false);
    assert.equal(isHeroRevealPhase('exiting'), true);
    assert.equal(isHeroRevealPhase('complete'), true);
  });

  it('never reaches 100% before critical readiness unless failsafe timeout elapses', () => {
    const start = computeReadinessTarget({
      domReady: true,
      fontsReady: false,
      brandAssetReady: false,
      elapsedMs: 120,
    });
    const partial = computeReadinessTarget({
      domReady: true,
      fontsReady: true,
      brandAssetReady: false,
      elapsedMs: 320,
    });
    const almostReady = computeReadinessTarget({
      domReady: true,
      fontsReady: true,
      brandAssetReady: true,
      heroFrameReady: false,
      elapsedMs: 400,
    });
    const done = computeReadinessTarget({
      domReady: true,
      fontsReady: true,
      brandAssetReady: true,
      heroFrameReady: true,
      elapsedMs: 420,
    });
    const failsafe = computeReadinessTarget({
      domReady: false,
      fontsReady: false,
      brandAssetReady: false,
      heroFrameReady: false,
      elapsedMs: PRELOADER_FAILSAFE_MS,
    });

    assert.ok(start > 0 && start < partial);
    assert.ok(partial > start && partial <= PRELOADER_PENDING_CAP);
    assert.ok(almostReady <= PRELOADER_PENDING_CAP, 'must cap below 100 while any critical signal is pending');
    assert.equal(done, 100);
    assert.equal(failsafe, 100);
  });

  it('smoothly advances progress toward target without overshooting or stalling', () => {
    let pendingVal = 0;
    for (let i = 0; i < 160; i += 1) {
      pendingVal = stepPreloaderProgress(pendingVal, PRELOADER_PENDING_CAP, 16);
      assert.ok(pendingVal <= PRELOADER_PENDING_CAP);
    }
    assert.equal(pendingVal, PRELOADER_PENDING_CAP);

    let fullVal = pendingVal;
    for (let i = 0; i < 120; i += 1) {
      const next = stepPreloaderProgress(fullVal, 100, 16);
      assert.ok(next >= fullVal, 'progress must be monotonically non-decreasing');
      assert.ok(next <= 100, 'progress must not overshoot 100');
      fullVal = next;
    }
    assert.equal(fullVal, 100);
  });

  it('formats tabular numerals, splits 3-column digits, and maps status copy accurately', () => {
    assert.equal(formatPreloaderPercent(0), '000');
    assert.equal(formatPreloaderPercent(7.4), '007');
    assert.equal(formatPreloaderPercent(64.6), '065');
    assert.equal(formatPreloaderPercent(100), '100');

    assert.deepEqual(splitPercentDigits(0), [0, 0, 0]);
    assert.deepEqual(splitPercentDigits(9), [0, 0, 9]);
    assert.deepEqual(splitPercentDigits(47), [0, 4, 7]);
    assert.deepEqual(splitPercentDigits(99.6), [1, 0, 0]);
    assert.deepEqual(splitPercentDigits(100), [1, 0, 0]);

    assert.equal(getPreloaderStatusLabel(4, 'initializing'), 'INITIALIZING');
    assert.equal(getPreloaderStatusLabel(38, 'loading'), 'LOADING ASSETS');
    assert.equal(getPreloaderStatusLabel(82, 'loading'), 'SYNCHRONIZING');
    assert.equal(getPreloaderStatusLabel(100, 'ready'), 'READY');
  });

  it('interpolates mountain expansion and sweep-out clip-paths cleanly', () => {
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

    const sweepStart = buildMountainSweepOutClipPath(0);
    const sweepMid = buildMountainSweepOutClipPath(0.5);
    const sweepEnd = buildMountainSweepOutClipPath(1);
    assert.equal(
      sweepStart,
      'polygon(0% 0%, 100% 0%, 100% 100%, 64.6% 100%, 50.2% 100%, 38.6% 100%, 0% 100%)',
    );
    assert.notEqual(sweepMid, sweepStart);
    assert.notEqual(sweepMid, sweepEnd);
    assert.equal(
      sweepEnd,
      'polygon(0% 0%, 100% 0%, 100% 0%, 64.6% 0%, 50.2% 0%, 38.6% 0%, 0% 0%)',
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
