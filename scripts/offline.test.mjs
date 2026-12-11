import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { AcademicUnavailable, createDemoAdapter, loadAcademic } from '../src/core/academic.ts';
import { calendarWeeks, groupAgenda, monthOffset, overlaps, plannedMinutes, validatePlan } from '../src/core/planner.ts';

const fixture = JSON.parse(readFileSync(new URL('../demo-academic-data.json', import.meta.url)));
const { period } = fixture;

test('the bundled course preview is synthetic and has the expected totals', async () => {
  assert.equal(fixture.source, 'synthetic-demo');
  const demo = createDemoAdapter(fixture);
  const result = await loadAcademic(demo);
  assert.equal(result.status, 'loaded');
  assert.equal(result.period, period);
  assert.equal(result.courses.length, 3);
  assert.equal(result.courses.reduce((sum, course) => sum + course.credits, 0), 8);
  assert.equal(new Set(result.courses.map(course => course.id)).size, result.courses.length);
  assert.deepEqual(result.courses[0].days, ['Monday', 'Wednesday']);
  assert.equal(result.courses[2].room, undefined);
  await assert.rejects(demo.getRegisteredCourses({ ...period, id: 'different-period' }));
});

test('academic states never look up courses if there is no period', async () => {
  assert.deepEqual(await loadAcademic(), { status: 'notConfigured' });
  const unusedCourses = () => assert.fail('course lookup must not run');
  assert.deepEqual(await loadAcademic({
    getCurrentPeriod: async () => null,
    getRegisteredCourses: unusedCourses,
  }), { status: 'empty', period: null });
  assert.deepEqual(await loadAcademic({
    getCurrentPeriod: async () => { throw new AcademicUnavailable(); },
    getRegisteredCourses: unusedCourses,
  }), { status: 'unavailable' });
  assert.deepEqual(await loadAcademic(createDemoAdapter({ period, registeredCourses: [] })),
    { status: 'empty', period });
  assert.deepEqual(await loadAcademic({
    getCurrentPeriod: async () => period,
    getRegisteredCourses: async () => { throw new Error('Synthetic failure'); },
  }), { status: 'error' });
});

const draft = { kind: 'Study task', title: 'Read', date: '2028-02-29', start: '08:00', end: '09:00' };

test('the month grid puts Monday first, handles leap days, and crosses year boundaries', () => {
  const weeks = calendarWeeks('2028-02-29');
  assert.equal(weeks[0][0], null);
  assert.equal(weeks[0][1], '2028-02-01');
  assert.equal(weeks.at(-1)[1], '2028-02-29');
  assert.equal(weeks.at(-1)[2], null);
  assert.equal(weeks.flat().filter(Boolean).length, 29);
  assert.equal(monthOffset('2028-12-31', 1), '2029-01-01');
  assert.equal(monthOffset('2028-01-31', -1), '2027-12-01');
  assert.equal(monthOffset('1000-01-01', -1), undefined);
});

test('planner validates nonempty titles, calendar dates, and same-day time ranges', () => {
  assert.equal(validatePlan(draft), undefined);
  assert.ok(validatePlan({ ...draft, title: ' ' }));
  assert.ok(validatePlan({ ...draft, date: '2029-02-29' }));
  assert.ok(validatePlan({ ...draft, start: '8:00' }));
  assert.ok(validatePlan({ ...draft, end: '24:00' }));
  assert.ok(validatePlan({ ...draft, end: '08:00' }));
  assert.equal(plannedMinutes({ start: '09:45', end: '11:15' }), 90);
});

test('agenda sorts by day and start time and treats adjacent entries as non-overlapping', () => {
  const first = { ...draft, id: 1 };
  const second = { ...draft, id: 2, start: '09:00', end: '09:30' };
  const otherDay = { ...draft, id: 3, date: '2028-03-01' };
  const intersecting = { ...draft, id: 4, start: '08:30', end: '09:15' };
  assert.deepEqual([...groupAgenda([otherDay, second, first])],
    [[first.date, [first, second]], [otherDay.date, [otherDay]]]);
  assert.equal(overlaps(first, [first, second, otherDay]), false);
  assert.equal(overlaps(first, [first, intersecting]), true);
  assert.equal(overlaps(second, [second, intersecting]), true);
});
