# ticlo-big-calendar

This fork of [react-big-calendar](https://github.com/jquense/react-big-calendar) provides the day, week, and month views in the [Ticlo](https://github.com/ticlo/ticlo) schedule editor. Ticlo supplies the calendar styles.

Install with `pnpm add ticlo-big-calendar luxon`. Pass Luxon `DateTime` values for event boundaries. The localizer accepts an IANA timezone and a first weekday from 1 (Monday) to 7 (Sunday).

```jsx
import React from 'react';
import { DateTime } from 'luxon';
import { Calendar, luxonLocalizer } from 'ticlo-big-calendar';

const localizer = luxonLocalizer(DateTime, {
  timezone: 'America/New_York',
  firstDayOfWeek: 1,
});

function Schedule({ events }) {
  const [date, setDate] = React.useState(DateTime.now());
  const [view, setView] = React.useState('week');
  return (
    <Calendar
      localizer={localizer}
      date={date}
      view={view}
      onNavigate={setDate}
      onView={setView}
      events={events}
      style={{ height: 500 }}
    />
  );
}
```

Run `pnpm test` to build the package and run its regression tests.

## Known limitation on daylight saving transitions

Day and week views count slots using elapsed minutes but place them using local clock times. In `America/New_York`, with 30-minute slots, the last slot on March 8, 2026 starts at 22:30. On November 1, 2026 the grid shows 01:30 once and extends to 00:30 the next day.
