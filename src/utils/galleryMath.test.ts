import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeFrameDimensions,
  computeGalleryPlacements,
  computeFocusCameraTarget,
  wrapIndex,
  toggleFavoriteId,
  filterPhotosBySaved,
  filterPhotosByCollection,
  formatFrameConfigSummary,
  DEFAULT_FRAME_CONFIG,
  validateInquiryForm,
} from './galleryMath';

test('computeFrameDimensions preserves aspect ratio within gallery bounds', () => {
  const portrait = computeFrameDimensions(0.75);
  assert.ok(portrait.height > portrait.width, 'portrait frame should be taller than wide');
  assert.ok(Math.abs(portrait.width / portrait.height - 0.75) < 0.01);

  const wide = computeFrameDimensions(16 / 9);
  assert.ok(wide.width > wide.height, 'wide frame should be wider than tall');
  assert.ok(Math.abs(wide.width / wide.height - 16 / 9) < 0.01);
});

test('computeGalleryPlacements positions all 6 frames without collisions across modes', () => {
  const ratios = [4 / 3, 3 / 4, 16 / 9, 3 / 4, 4 / 3, 4 / 3];

  for (const mode of ['rotunda', 'corridor', 'cascade'] as const) {
    const placements = computeGalleryPlacements(ratios, mode);
    assert.equal(placements.length, 6);

    for (let i = 0; i < placements.length; i++) {
      for (let j = i + 1; j < placements.length; j++) {
        const dx = placements[i].position.x - placements[j].position.x;
        const dy = placements[i].position.y - placements[j].position.y;
        const dz = placements[i].position.z - placements[j].position.z;
        const dist = Math.hypot(dx, dy, dz);
        assert.ok(dist > 2.2, `frames ${i} and ${j} in ${mode} too close: ${dist}`);
      }
    }
  }
});

test('computeFocusCameraTarget places camera along the frame front normal', () => {
  const [first] = computeGalleryPlacements([4 / 3, 3 / 4, 4 / 3], 'rotunda');
  const focus = computeFocusCameraTarget(first, 5);
  const dx = focus.position.x - first.position.x;
  const dz = focus.position.z - first.position.z;
  const horizDist = Math.hypot(dx, dz);
  assert.ok(Math.abs(horizDist - 5) < 0.02);
  // First rotunda frame sits at +Z looking inward (-Z), so camera must be closer to origin
  assert.ok(focus.position.z < first.position.z);
});

test('wrapIndex wraps safely in both directions', () => {
  assert.equal(wrapIndex(0, 6), 0);
  assert.equal(wrapIndex(-1, 6), 5);
  assert.equal(wrapIndex(6, 6), 0);
  assert.equal(wrapIndex(13, 6), 1);
  assert.equal(wrapIndex(2, 0), 0);
});

test('favorite toggling and filtering work deterministically', () => {
  const items = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  let favs = toggleFavoriteId([], 'b');
  assert.deepEqual(favs, ['b']);
  assert.deepEqual(
    filterPhotosBySaved(items, favs, 'saved').map((x) => x.id),
    ['b']
  );
  favs = toggleFavoriteId(favs, 'b');
  assert.deepEqual(favs, []);
  assert.equal(filterPhotosBySaved(items, favs, 'all').length, 3);
});

test('validateInquiryForm catches missing/invalid inputs and accepts valid data', () => {
  const emptyErrors = validateInquiryForm({
    name: '',
    email: 'invalid',
    date: '',
    location: '',
    eventType: 'Wedding',
    packageType: 'Wedding Day',
    notes: 'short',
  });
  assert.ok(emptyErrors.name);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.date);
  assert.ok(emptyErrors.location);
  assert.ok(emptyErrors.notes);

  const validErrors = validateInquiryForm({
    name: 'Clara & Matteo',
    email: 'clara@example.com',
    date: '2027-06-14',
    location: 'Lake Como, Italy',
    eventType: 'Engagement',
    packageType: 'Portrait Session',
    notes: 'Sunset cliffside engagement session with champagne toast.',
  });
  assert.deepEqual(validErrors, {});
});

test('filterPhotosByCollection and formatFrameConfigSummary work deterministically', () => {
  const items = [
    { id: 'w1', eventType: 'Wedding' },
    { id: 'e1', eventType: 'Engagement' },
    { id: 'b1', eventType: 'Birthday Party' },
  ];
  assert.deepEqual(
    filterPhotosByCollection(items, ['b1'], 'Engagement').map((x) => x.id),
    ['e1']
  );
  assert.deepEqual(
    filterPhotosByCollection(items, ['b1'], 'Birthday Party').map((x) => x.id),
    ['b1']
  );
  assert.deepEqual(
    filterPhotosByCollection(items, ['b1'], 'saved').map((x) => x.id),
    ['b1']
  );
  assert.equal(filterPhotosByCollection(items, ['b1'], 'all').length, 3);
  assert.equal(
    formatFrameConfigSummary(DEFAULT_FRAME_CONFIG),
    'Brushed Brass · Warm Linen (Classic)'
  );
});
