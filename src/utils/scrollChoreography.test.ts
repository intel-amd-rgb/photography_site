import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SCROLL_CHAPTERS,
  TOTAL_SCROLL_CHAPTERS,
  PHOTO_CHAPTER_COUNT,
  clamp01,
  smoothstep,
  evaluateScrollCamera,
  getActiveChapterIndex,
  evaluateFrameChapterState,
  evaluateSculptureState,
  evaluateTitleParallaxState,
  getFinaleFramePose,
  getChapterScrollProgress,
} from './scrollChoreography';

test('clamp01 and smoothstep stay cleanly bounded', () => {
  assert.equal(clamp01(-0.5), 0);
  assert.equal(clamp01(1.8), 1);
  assert.equal(clamp01(Number.NaN), 0);
  assert.equal(smoothstep(0.2, 0.8, 0.2), 0);
  assert.equal(smoothstep(0.2, 0.8, 0.8), 1);
  assert.ok(Math.abs(smoothstep(0.2, 0.8, 0.5) - 0.5) < 1e-6);
});

test('SCROLL_CHAPTERS covers [0, 1] contiguously across all 12 celebration chapters', () => {
  assert.equal(SCROLL_CHAPTERS.length, TOTAL_SCROLL_CHAPTERS);
  assert.equal(TOTAL_SCROLL_CHAPTERS, 12);
  assert.equal(SCROLL_CHAPTERS[0].start, 0);
  assert.equal(SCROLL_CHAPTERS[SCROLL_CHAPTERS.length - 1].end, 1);

  for (let i = 0; i < SCROLL_CHAPTERS.length - 1; i++) {
    assert.ok(Math.abs(SCROLL_CHAPTERS[i].end - SCROLL_CHAPTERS[i + 1].start) < 0.0001);
  }
});

test('evaluateScrollCamera travels smoothly forward along negative Z from Arrival to Finale', () => {
  const start = evaluateScrollCamera(0);
  const mid = evaluateScrollCamera(0.5);
  const end = evaluateScrollCamera(1);

  assert.ok(start.position.z > mid.position.z);
  assert.ok(mid.position.z > end.position.z);
  assert.ok(start.position.y > 1.5 && end.position.y > 1.5);
});

test('evaluateFrameChapterState starts exploded before chapter and locks assembled at chapter center', () => {
  const chapter1Center = getChapterScrollProgress(1);
  const before = evaluateFrameChapterState(0, PHOTO_CHAPTER_COUNT, 0.01);
  const atCenter = evaluateFrameChapterState(0, PHOTO_CHAPTER_COUNT, chapter1Center);
  const reversible = evaluateFrameChapterState(0, PHOTO_CHAPTER_COUNT, 0.01);

  assert.ok(before.explode > 0.65, `expected exploded frame early in scroll, got ${before.explode}`);
  assert.equal(atCenter.explode, 0, 'frame must lock cleanly assembled at chapter center');
  assert.ok(atCenter.focusGlow > 0.8, 'frame focusGlow should peak at chapter center');
  assert.deepEqual(before, reversible, 'scroll choreography must be deterministic & reversible');
});

test('getFinaleFramePose arranges all 10 frames cleanly spaced in tiered semicircular crown', () => {
  const poses = Array.from({ length: PHOTO_CHAPTER_COUNT }, (_, i) =>
    getFinaleFramePose(i, PHOTO_CHAPTER_COUNT)
  );
  for (let i = 0; i < poses.length; i++) {
    for (let j = i + 1; j < poses.length; j++) {
      const dist = Math.hypot(
        poses[i].position.x - poses[j].position.x,
        poses[i].position.y - poses[j].position.y,
        poses[i].position.z - poses[j].position.z
      );
      assert.ok(dist > 2.0, `finale frames ${i} and ${j} too close: ${dist}`);
    }
  }
});

test('evaluateSculptureState rises from below floor into view and scales smoothly', () => {
  const center = getChapterScrollProgress(5);
  const hidden = evaluateSculptureState(center, { x: 2, y: 2.2, z: -42 }, 0.08, 1);
  const revealed = evaluateSculptureState(center, { x: 2, y: 2.2, z: -42 }, center, 1);

  assert.ok(hidden.position.y < revealed.position.y);
  assert.ok(revealed.scale > hidden.scale);
  assert.equal(revealed.visibility, 1);
});

test('evaluateTitleParallaxState peaks at chapter center and shifts laterally in parallax depth', () => {
  const center = getChapterScrollProgress(3);
  const before = evaluateTitleParallaxState(2, center - 0.04);
  const atCenter = evaluateTitleParallaxState(2, center);
  const after = evaluateTitleParallaxState(2, center + 0.04);

  assert.ok(atCenter.opacity > before.opacity);
  assert.ok(atCenter.opacity > after.opacity);
  assert.ok(before.position.x !== after.position.x, 'title must shift laterally in parallax');
  assert.ok(atCenter.position.z < -20, 'title sits deeper in Z behind frame 03');
});

test('getActiveChapterIndex returns exact chapter indices at centers', () => {
  for (let i = 0; i < SCROLL_CHAPTERS.length; i++) {
    assert.equal(getActiveChapterIndex(SCROLL_CHAPTERS[i].center), i);
  }
});
