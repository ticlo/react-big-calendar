export function getSlotMetrics({
  min: start,
  max: end,
  step,
  timeslots,
  localizer,
}) {
  // DST differences are handled inside the localizer
  const totalMin = 1 + localizer.getTotalMin(start, end);
  const minutesFromMidnight = localizer.getMinutesFromMidnight(start);
  const numGroups = Math.ceil((totalMin - 1) / (step * timeslots));
  const numSlots = numGroups * timeslots;

  const groups = new Array(numGroups);
  const slots = new Array(numSlots);
  // Each slot date is created from "zero", instead of adding `step` to
  // the previous one, in order to avoid DST oddities
  for (let grp = 0; grp < numGroups; grp++) {
    groups[grp] = new Array(timeslots);

    for (let slot = 0; slot < timeslots; slot++) {
      const slotIdx = grp * timeslots + slot;
      const minFromStart = slotIdx * step;
      // A date with total minutes calculated from the start of the day
      slots[slotIdx] = groups[grp][slot] = localizer.getSlotDate(
        start,
        minutesFromMidnight,
        minFromStart
      );
    }
  }

  // Necessary to be able to select up until the last timeslot in a day
  const lastSlotMinFromStart = slots.length * step;
  slots.push(
    localizer.getSlotDate(start, minutesFromMidnight, lastSlotMinFromStart)
  );

  function positionFromDate(date) {
    const diff =
      localizer.diff(start, date, 'minutes') +
      localizer.getDstOffset(start, date);
    return Math.min(diff, totalMin);
  }

  return {
    groups,
    update(args) {
      if (
        +args.min === +start &&
        +args.max === +end &&
        args.min.zoneName === start.zoneName &&
        args.max.zoneName === end.zoneName &&
        args.step === step &&
        args.timeslots === timeslots &&
        args.localizer === localizer
      )
        return this;
      return getSlotMetrics(args);
    },

    dateIsInGroup(date, groupIndex) {
      const nextGroup = groups[groupIndex + 1];
      return (
        localizer.gte(date, groups[groupIndex][0], 'minutes') &&
        (nextGroup
          ? localizer.lt(date, nextGroup[0], 'minutes')
          : localizer.lte(date, end, 'minutes'))
      );
    },

    nextSlot(slot) {
      // We cannot guarantee that the slot object must be in slots,
      // because after each update, a new slots array will be created.
      let next =
        slots[
          Math.min(
            slots.findIndex((s) => s === slot || localizer.eq(s, slot)) + 1,
            slots.length - 1
          )
        ];
      // in the case of the last slot we won't a long enough range so manually get it
      if (localizer.eq(next, slot)) next = localizer.add(slot, step, 'minutes');
      return next;
    },
    closestSlotToPosition(percent) {
      const slot = Math.min(
        slots.length - 1,
        Math.max(0, Math.floor(percent * numSlots))
      );
      return slots[slot];
    },

    closestSlotFromPoint(point, boundaryRect) {
      let range = Math.abs(boundaryRect.top - boundaryRect.bottom);
      return this.closestSlotToPosition((point.y - boundaryRect.top) / range);
    },

    closestSlotFromDate(date, offset = 0) {
      if (localizer.lt(date, start, 'minutes')) return slots[0];
      if (localizer.gt(date, end, 'minutes')) return slots[slots.length - 1];

      const diffMins = localizer.diff(start, date, 'minutes');
      return slots[(diffMins - (diffMins % step)) / step + offset];
    },

    startsBeforeDay(date) {
      return localizer.lt(date, start, 'day');
    },

    startsAfterDay(date) {
      return localizer.gt(date, end, 'day');
    },

    startsBefore(date) {
      return localizer.lt(localizer.merge(start, date), start, 'minutes');
    },

    startsAfter(date) {
      return localizer.gt(localizer.merge(end, date), end, 'minutes');
    },

    getRange(rangeStart, rangeEnd, ignoreMin, ignoreMax) {
      if (!ignoreMin)
        rangeStart = localizer.min(end, localizer.max(start, rangeStart));
      if (!ignoreMax)
        rangeEnd = localizer.min(end, localizer.max(start, rangeEnd));

      const rangeStartMin = positionFromDate(rangeStart);
      const rangeEndMin = positionFromDate(rangeEnd);
      const top =
        rangeEndMin > step * numSlots && !localizer.eq(end, rangeEnd)
          ? ((rangeStartMin - step) / (step * numSlots)) * 100
          : (rangeStartMin / (step * numSlots)) * 100;

      return {
        top,
        height: (rangeEndMin / (step * numSlots)) * 100 - top,
        start: rangeStartMin,
        startDate: rangeStart,
        end: rangeEndMin,
        endDate: rangeEnd,
      };
    },

    getCurrentTimePosition(rangeStart) {
      const rangeStartMin = positionFromDate(rangeStart);
      const top = (rangeStartMin / (step * numSlots)) * 100;

      return top;
    },
  };
}
