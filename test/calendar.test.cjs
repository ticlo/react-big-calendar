const assert = require('node:assert/strict');
const test = require('node:test');
const { DateTime } = require('luxon');
const { Calendar, luxonLocalizer } = require('../es');
const Week = require('../es/Week').default;
const { eventSegments } = require('../es/utils/eventLevels');
const { getSlotMetrics } = require('../es/utils/TimeSlots');

test('week and month ranges honor every possible first weekday across DST', () => {
  const timezone = 'America/New_York';
  const sunday = DateTime.fromISO('2026-03-08', { zone: timezone });
  for (let firstDayOfWeek = 1; firstDayOfWeek <= 7; firstDayOfWeek++) {
    const localizer = luxonLocalizer(DateTime, { timezone, firstDayOfWeek });
    for (let i = 0; i < 7; i++) {
      const date = sunday.plus({ days: i });
      const range = Week.range(date, { localizer });
      assert.equal(range.length, 7);
      assert.equal(range.start.weekday, firstDayOfWeek);
      assert.ok(range.start <= date && date <= range.end);
      assert.ok(range.end.equals(range.start.plus({ days: 6 }).endOf('day')));
    }
    const month = localizer.visibleDays(sunday);
    assert.equal(month.length % 7, 0);
    assert.ok(month[0] <= sunday.startOf('month'));
    assert.ok(month[0].plus({ days: 7 }) > sunday.startOf('month'));
    const end = month.at(-1).endOf('day');
    assert.ok(end >= sunday.endOf('month'));
    assert.ok(end.minus({ days: 7 }) < sunday.endOf('month'));
  }
});

test('multi-day event spans count calendar days in the schedule timezone', (t) => {
  t.mock.method(Date.prototype, 'getTimezoneOffset', () => 0);
  const timezone = 'Pacific/Kiritimati';
  const localizer = luxonLocalizer(DateTime, { timezone });
  const start = DateTime.fromISO('2026-03-08', { zone: timezone });
  const range = Week.range(start, { localizer });
  const event = { start, end: start.plus({ days: 3 }) };
  const accessors = { start: (e) => e.start, end: (e) => e.end };
  const { span, left, right } = eventSegments(
    event,
    range,
    accessors,
    localizer
  );
  assert.deepEqual([span, left, right], [3, 1, 3]);
});

test('time slots reuse equivalent bounds and follow changes to the grid', () => {
  const min = DateTime.utc(2026, 3, 8);
  const options = {
    localizer: luxonLocalizer(DateTime),
    min,
    max: min.endOf('day'),
    step: 30,
    timeslots: 2,
  };
  const grid = getSlotMetrics(options);
  assert.equal(grid.update({ ...options, min: min.plus(0) }), grid);
  const hour = min.plus({ hours: 1 });
  assert.equal(grid.dateIsInGroup(hour, 0), false);
  assert.equal(grid.dateIsInGroup(hour, 1), true);
  const zone = 'Europe/Paris';
  const moved = grid.update({
    ...options,
    min: min.setZone(zone),
    max: options.max.setZone(zone),
  });
  assert.equal(moved.groups[0][0].zoneName, zone);
  const finer = grid.update({ ...options, step: 15 });
  assert.equal(finer.groups.length, 48);
  assert.equal(finer.groups[0][1].minute, 15);
  assert.equal(grid.update({ ...options, timeslots: 4 }).groups[0].length, 4);
  assert.equal(
    grid.update({ ...options, max: min.plus({ hours: 2 }) }).groups.length,
    2
  );
  const localizer = luxonLocalizer(DateTime, { timezone: 'Asia/Tokyo' });
  assert.equal(
    grid.update({ ...options, localizer }).groups[0][0].zoneName,
    'Asia/Tokyo'
  );
});

test('reports the committed view range on mount, drilldown and localizer changes', () => {
  const ranges = [];
  const date = DateTime.utc(2026, 3, 8);
  const props = {
    ...Calendar.defaultProps,
    date,
    view: 'week',
    localizer: luxonLocalizer(DateTime, { firstDayOfWeek: 6 }),
    onRangeChange: (range, view) =>
      ranges.push([range.start.toISODate(), range.length, view]),
  };
  const calendar = new Calendar(props);
  calendar.componentDidMount();
  calendar.handleViewChange('week'); // Ticlo's existing toolbar calls this on mount.
  assert.deepEqual(ranges, [['2026-03-07', 7, 'week']]);

  calendar.props = {
    ...props,
    localizer: luxonLocalizer(DateTime, { firstDayOfWeek: 4 }),
  };
  calendar.componentDidUpdate();
  assert.deepEqual(ranges[1], ['2026-03-05', 7, undefined]);

  const target = date.minus({ days: 2 });
  calendar.handleDrillDown(target, 'day');
  calendar.props = { ...calendar.props, date: target, view: 'day' };
  calendar.componentDidUpdate();
  calendar.componentDidUpdate();
  assert.deepEqual(ranges.slice(2), [['2026-03-06', 1, 'day']]);
});
