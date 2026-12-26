import assert from 'node:assert/strict';
import { test } from 'node:test';
import { computeStreak, localDate, previousDate, visibleStreak } from './streak';

test('midnight and timezones', () => {
  assert.equal(localDate(new Date('2026-03-01T18:29:59Z'), 'Asia/Kolkata'), '2026-03-01');
  assert.equal(localDate(new Date('2026-03-01T18:30:00Z'), 'Asia/Kolkata'), '2026-03-02');
  assert.equal(localDate(new Date('2026-03-01T03:00:00Z'), 'America/New_York'), '2026-02-28');
  assert.equal(previousDate('2026-03-01'), '2026-02-28');
});

test('missed days reset the streak', () => {
  const s = computeStreak(['2026-01-01', '2026-01-02', '2026-01-04']);
  assert.deepEqual(s, { current: 1, longest: 2, lastGoalDate: '2026-01-04' });
  assert.equal(visibleStreak(s, '2026-01-05'), 1);
  assert.equal(visibleStreak(s, '2026-01-06'), 0);
});

test('late grading fills a gap', () => {
  assert.equal(computeStreak(['2026-01-01', '2026-01-03', '2026-01-02']).current, 3);
});
