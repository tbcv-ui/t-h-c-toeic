import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeNextSm2,
  isCardDue,
  previewIntervalLabel,
} from './sm2';
import { calculateUpdatedStreak } from './date';

test('SM-2 progresses interval correctly across repeated Good grades', () => {
  const day0 = '2026-12-27';
  const step1 = computeNextSm2(undefined, 'v_amend', 'good', day0);
  assert.equal(step1.repetitions, 1);
  assert.equal(step1.intervalDays, 1);
  assert.equal(step1.dueDate, '2026-12-28');
  assert.equal(step1.status, 'learning');

  const step2 = computeNextSm2(step1, 'v_amend', 'good', '2026-12-28');
  assert.equal(step2.repetitions, 2);
  assert.equal(step2.intervalDays, 4);
  assert.equal(step2.status, 'review');

  const step3 = computeNextSm2(step2, 'v_amend', 'good', '2027-01-01');
  assert.equal(step3.repetitions, 3);
  assert.ok(step3.intervalDays >= 10);

  const step4 = computeNextSm2(step3, 'v_amend', 'good', '2027-01-11');
  assert.equal(step4.status, 'mastered');
});

test('SM-2 resets repetitions and schedules same-day review on Again', () => {
  const initial = computeNextSm2(undefined, 'v_rescind', 'easy', '2026-12-27');
  const lapsed = computeNextSm2(initial, 'v_rescind', 'again', '2026-12-31');
  assert.equal(lapsed.repetitions, 0);
  assert.equal(lapsed.lapses, 1);
  assert.equal(lapsed.dueDate, '2026-12-31');
  assert.equal(isCardDue(lapsed, '2026-12-31'), true);
  assert.equal(previewIntervalLabel(initial, 'v_rescind', 'again', '2026-12-31'), 'Hôm nay');
});

test('calculateUpdatedStreak increments on consecutive day and resets after gap', () => {
  assert.equal(calculateUpdatedStreak(0, undefined, '2026-12-27'), 1);
  assert.equal(calculateUpdatedStreak(3, '2026-12-27', '2026-12-27'), 3);
  assert.equal(calculateUpdatedStreak(3, '2026-12-26', '2026-12-27'), 4);
  assert.equal(calculateUpdatedStreak(5, '2026-12-20', '2026-12-27'), 1);
});
