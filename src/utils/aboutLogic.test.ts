import test from 'node:test';
import assert from 'node:assert/strict';
import {
  airpodsSpan,
  clampPolaroid,
  computeChapterNumbers,
  computeConcavePanelTransform,
  computeEqBandAlpha,
  computeEqLevel,
  computePolaroidTarget,
  computeScreenCoverUV,
  computeScrollCarouselState,
  computeTargetScrollYForSlide,
  decodeGlobeBytes,
  generateGlobeCoords,
  isPlaceholderText,
  projectGlobePoint,
  shouldShowIntro,
  wrapCarouselIndex,
  wrapCarouselOffset,
} from './aboutLogic';

test('shouldShowIntro parses ?intro query parameter accurately', () => {
  assert.equal(shouldShowIntro(''), false);
  assert.equal(shouldShowIntro('?foo=1'), false);
  assert.equal(shouldShowIntro('?intro'), true);
  assert.equal(shouldShowIntro('?intro=1'), true);
  assert.equal(shouldShowIntro('?foo=1&intro&bar=2'), true);
  assert.equal(shouldShowIntro('?introduced=1'), false);
});

test('computeChapterNumbers renumbers chapters when ?intro is present or absent', () => {
  assert.deepEqual(computeChapterNumbers(false), {
    from: '01',
    timeline: '02',
    switchSec: '03',
    projects: '04',
    goals: null,
    hobby: '05',
  });
  assert.deepEqual(computeChapterNumbers(true), {
    from: '01',
    timeline: '02',
    switchSec: '03',
    projects: '04',
    goals: '05',
    hobby: '06',
  });
});

test('isPlaceholderText detects TODO and Vul aan prefixes', () => {
  assert.equal(isPlaceholderText('TODO replace me'), true);
  assert.equal(isPlaceholderText('  Vul aan hier'), true);
  assert.equal(isPlaceholderText('Java, C, Python'), false);
});

test('globe Fibonacci coordinates and projection cull far-side points', () => {
  const { lon, lat } = generateGlobeCoords(24000);
  assert.equal(lon.length, 24000);
  assert.equal(lat.length, 24000);
  // Point directly facing viewer (0, 0) when rot=(0, 0) has z = 1 and projects to center
  const front = projectGlobePoint(0, 0, 0, 0, 200, 150, 100);
  assert.ok(front !== null);
  assert.ok(Math.abs(front.x - 200) < 1e-6);
  assert.ok(Math.abs(front.y - 150) < 1e-6);
  assert.ok(Math.abs(front.z - 1) < 1e-6);
  // Point on exact opposite side (180, 0) is culled
  const back = projectGlobePoint(180, 0, 0, 0, 200, 150, 100);
  assert.equal(back, null);
});

test('decodeGlobeBytes decodes base64 cleanly', () => {
  const bytes = decodeGlobeBytes('AQID/w==');
  assert.deepEqual(Array.from(bytes), [1, 2, 3, 255]);
});

test('polaroid target clamps and maps pointer coordinates to [-1, 1]', () => {
  assert.equal(clampPolaroid(-2), -1);
  assert.equal(clampPolaroid(2), 1);
  assert.deepEqual(
    computePolaroidTarget(500, 250, { left: 100, top: 50, width: 800, height: 400 }),
    { x: 0, y: 0 },
  );
  assert.deepEqual(
    computePolaroidTarget(100, 50, { left: 100, top: 50, width: 800, height: 400 }),
    { x: -1, y: -1 },
  );
  assert.deepEqual(
    computePolaroidTarget(1200, 900, { left: 100, top: 50, width: 800, height: 400 }),
    { x: 1, y: 1 },
  );
});

test('airpodsSpan computes smoothstep progression across beats', () => {
  assert.equal(airpodsSpan(0.0, 0.3, 0.5), 0);
  assert.equal(airpodsSpan(0.3, 0.3, 0.5), 0);
  assert.ok(Math.abs(airpodsSpan(0.4, 0.3, 0.5) - 0.5) < 1e-12);
  assert.equal(airpodsSpan(0.5, 0.3, 0.5), 1);
  assert.equal(airpodsSpan(0.9, 0.3, 0.5), 1);
});

test('computeScreenCoverUV preserves 3:2 aspect crop for wider and taller photos', () => {
  const wider = computeScreenCoverUV(1600, 800, 13.19, 8.99);
  assert.equal(wider.repeatY, 1);
  assert.ok(wider.repeatX < 1 && wider.offsetX > 0);
  const square = computeScreenCoverUV(1000, 1000, 13.19, 8.99);
  assert.equal(square.repeatX, 1);
  assert.ok(square.repeatY < 1 && square.offsetY > 0);
});

test('equalizer level and band alpha stay bounded', () => {
  for (let i = 0; i < 20; i++) {
    const v = computeEqLevel(i, 1.3, 20);
    assert.ok(v >= 0.06 && v <= 1);
  }
  assert.equal(computeEqBandAlpha(0), 0.42);
  assert.equal(computeEqBandAlpha(0.5), 0.58);
  assert.equal(computeEqBandAlpha(0.7), 0.75);
  assert.equal(computeEqBandAlpha(0.9), 0.9);
});

test('concave carousel wrapping and cylindrical transform behave deterministically', () => {
  assert.equal(wrapCarouselIndex(-1, 8), 7);
  assert.equal(wrapCarouselIndex(8, 8), 0);
  assert.equal(wrapCarouselIndex(3.6, 8), 4);
  assert.equal(wrapCarouselOffset(7, 8), -1);
  assert.equal(wrapCarouselOffset(-7, 8), 1);

  const center = computeConcavePanelTransform(0, {
    cardWidth: 420,
    gap: 16,
    curvature: 0.72,
    dim: 0.35,
  });
  assert.equal(center.x, 0);
  assert.equal(center.z, 0);
  assert.equal(center.rotateYDeg, 0);
  assert.equal(center.dimOpacity, 0);
  assert.equal(center.visible, true);

  const left = computeConcavePanelTransform(-1, {
    cardWidth: 420,
    gap: 16,
    curvature: 0.72,
    dim: 0.35,
  });
  const right = computeConcavePanelTransform(1, {
    cardWidth: 420,
    gap: 16,
    curvature: 0.72,
    dim: 0.35,
  });
  // Concave wall pushes both left and right edge panels forward (+z > 0) toward viewer
  assert.ok(left.x < 0 && right.x > 0);
  assert.ok(left.z > 0 && right.z > 0);
  assert.ok(left.rotateYDeg > 0 && right.rotateYDeg < 0);
  assert.ok(left.dimOpacity > 0 && right.dimOpacity > 0);
});

test('scroll-driven concave carousel advances 1..8 and stops changing at 8/8', () => {
  const runwayH = 5000;
  const vpH = 1000; // pinnedDistance = 4000

  // Before reaching carousel
  const before = computeScrollCarouselState(200, runwayH, vpH, 8);
  assert.equal(before.position, 0);
  assert.equal(before.activeIndex, 0);
  assert.equal(before.atEnd, false);

  // Midpoint through pinned runway
  const mid = computeScrollCarouselState(-1900, runwayH, vpH, 8);
  assert.ok(mid.position > 3 && mid.position < 4.5);
  assert.equal(mid.atEnd, false);

  // Reaching 8/8 stops changing even as user scrolls past end
  const endReached = computeScrollCarouselState(-3720, runwayH, vpH, 8);
  assert.equal(endReached.position, 7);
  assert.equal(endReached.activeIndex, 7);
  assert.equal(endReached.atEnd, true);

  const scrolledPast = computeScrollCarouselState(-4400, runwayH, vpH, 8);
  assert.equal(scrolledPast.position, 7);
  assert.equal(scrolledPast.activeIndex, 7);
  assert.equal(scrolledPast.atEnd, true);

  // Round-trip target scrollY lands cleanly on requested slide
  const targetSlide4 = computeTargetScrollYForSlide(2000, runwayH, vpH, 4, 8);
  const stateAtTarget = computeScrollCarouselState(-(targetSlide4 - 2000), runwayH, vpH, 8);
  assert.equal(stateAtTarget.activeIndex, 4);
});


