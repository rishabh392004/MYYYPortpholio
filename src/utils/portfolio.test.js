import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildHeatmapMonths,
  buildHeatmapWeeks,
  buildMailtoHref,
  filterProjects,
  getNextTheme,
  resolveInitialTheme,
  validateContactForm,
} from './portfolio.js';
import {
  contactSchema,
  createRateLimiter,
  createTtlCache,
  sanitizeHeaderText,
} from '../../server/validators.ts';

test('filterProjects returns all projects when category is All or empty', () => {
  const sample = [
    { id: '1', category: 'Backend' },
    { id: '2', category: 'AI / ML' },
  ];
  assert.equal(filterProjects(sample, 'All').length, 2);
  assert.equal(filterProjects(sample, '').length, 2);
});

test('filterProjects filters strictly by category', () => {
  const sample = [
    { id: '1', category: 'Backend' },
    { id: '2', category: 'AI / ML' },
  ];
  const result = filterProjects(sample, 'Backend');
  assert.equal(result.length, 1);
  assert.equal(result[0].id, '1');
});

test('validateContactForm rejects invalid fields with clear messages', () => {
  const res = validateContactForm({ name: 'A', email: 'bad', message: 'short' });
  assert.equal(res.valid, false);
  assert.ok(res.errors.name);
  assert.ok(res.errors.email);
  assert.ok(res.errors.message);
});

test('validateContactForm accepts valid trimmed inputs', () => {
  const res = validateContactForm({
    name: 'Rishabh',
    email: 'test@example.com',
    message: 'Interested in discussing a backend internship opportunity.',
  });
  assert.equal(res.valid, true);
  assert.deepEqual(res.errors, {});
});

test('buildMailtoHref creates encoded mailto link with percent-encoded spaces', () => {
  const href = buildMailtoHref('rishabhguptkd@gmail.com', {
    name: 'Jane Doe',
    email: 'jane@example.com',
    message: 'Hello there',
  });
  assert.ok(href.startsWith('mailto:rishabhguptkd@gmail.com?'));
  assert.ok(href.includes('Jane%20Doe'));
  assert.ok(!href.includes('+'));
});

test('resolveInitialTheme honors saved preference before system preference', () => {
  assert.equal(resolveInitialTheme('dark', false), 'dark');
  assert.equal(resolveInitialTheme('light', true), 'light');
  assert.equal(resolveInitialTheme(null, true), 'dark');
  assert.equal(resolveInitialTheme(null, false), 'light');
});

test('getNextTheme toggles cleanly between light and dark', () => {
  assert.equal(getNextTheme('light'), 'dark');
  assert.equal(getNextTheme('dark'), 'light');
});

test('buildHeatmapWeeks produces requested week columns with day counts', () => {
  const now = new Date('2026-12-30T00:00:00Z');
  const ts = Math.floor(new Date('2026-12-29T00:00:00Z').getTime() / 1000);
  const weeks = buildHeatmapWeeks({ [String(ts)]: 4 }, 4, now);
  assert.equal(weeks.length, 4);
  assert.equal(weeks[0].length, 7);
  const matched = weeks.flat().find((d) => d.date === '2026-12-29');
  assert.equal(matched?.count, 4);
});

test('contactSchema validates inputs and rejects short messages', () => {
  const ok = contactSchema.safeParse({
    name: 'Recruiter',
    email: 'recruiter@company.com',
    message: 'We have a backend internship opening.',
  });
  assert.equal(ok.success, true);

  const bad = contactSchema.safeParse({
    name: 'X',
    email: 'not-an-email',
    message: 'hi',
  });
  assert.equal(bad.success, false);
});

test('sanitizeHeaderText strips CRLF injection characters', () => {
  assert.equal(sanitizeHeaderText('Jane\r\nBcc: evil@example.com'), 'Jane Bcc: evil@example.com');
});

test('createRateLimiter enforces maxRequests per window and recovers after expiry', () => {
  const limiter = createRateLimiter({ maxRequests: 2, windowMs: 10000 });
  assert.equal(limiter.check('1.2.3.4', 1000).allowed, true);
  assert.equal(limiter.check('1.2.3.4', 2000).allowed, true);
  const blocked = limiter.check('1.2.3.4', 3000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds > 0);
  assert.equal(limiter.check('1.2.3.4', 12000).allowed, true);
});

test('createTtlCache tracks freshness correctly', () => {
  const cache = createTtlCache(5000);
  assert.equal(cache.get(0), null);
  cache.set({ ok: true }, 1000);
  assert.equal(cache.get(3000)?.fresh, true);
  assert.equal(cache.get(7000)?.fresh, false);
});

test('buildHeatmapMonths returns calendar month blocks with Sun-Sat alignment', () => {
  const now = new Date('2026-12-30T00:00:00Z');
  const ts = Math.floor(new Date('2026-12-15T00:00:00Z').getTime() / 1000);
  const months = buildHeatmapMonths({ [String(ts)]: 5 }, 3, now);
  assert.equal(months.length, 3);
  assert.equal(months[2].label, 'Dec');
  assert.equal(months[2].weeks[0].length, 7);
  const dec15 = months[2].weeks.flat().find((d) => d?.date === '2026-12-15');
  assert.equal(dec15?.count, 5);
});

