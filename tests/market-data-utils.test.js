const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeRateMoves, formatComparisonPeriod } = require('../scripts/market-data-utils.js');

test('reads rate movements from the provider nested data array', () => {
  const rows = [{ lane: 'FBX14', base_date: '2026-12-05', latest_date: '2026-12-15', pct_change: 125.4 }];
  assert.deepEqual(normalizeRateMoves({ data: { data: rows, count: 1 } }), rows);
});

test('supports legacy array-shaped payloads without inventing rows', () => {
  const rows = [{ lane: 'FBX03' }];
  assert.deepEqual(normalizeRateMoves({ data: rows }), rows);
  assert.deepEqual(normalizeRateMoves({ data: { count: 0 } }), []);
  assert.deepEqual(normalizeRateMoves(null), []);
});

test('labels the actual comparison dates rather than assuming a weekly interval', () => {
  assert.equal(formatComparisonPeriod('2026-12-05', '2026-12-15'), '2026-12-05 → 2026-12-15');
  assert.equal(formatComparisonPeriod(null, '2026-12-15'), 'Latest: 2026-12-15');
  assert.equal(formatComparisonPeriod(null, null), 'Comparison dates unavailable');
});
