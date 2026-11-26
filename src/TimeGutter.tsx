import React, { useMemo } from 'react';
import type { DateTime } from 'luxon';
import { DateLocalizer } from './localizer';
import clsx from 'clsx';

import { getSlotMetrics } from './utils/TimeSlots';
import TimeSlotGroup from './TimeSlotGroup';

/**
 * Since the TimeGutter only displays the 'times' of slots in a day, and is separate
 * from the Day Columns themselves, we check to see if the range contains an offset difference
 * and, if so, change the beginning and end 'date' by a day to properly display the slots times
 * used.
 */
function adjustForDST({
  min,
  max,
  localizer,
}: {
  min: DateTime;
  max: DateTime;
  localizer: DateLocalizer;
}): { start: DateTime; end: DateTime } {
  if (localizer.getTimezoneOffset(min) !== localizer.getTimezoneOffset(max)) {
    return {
      start: localizer.add(min, -1, 'day'),
      end: localizer.add(max, -1, 'day'),
    };
  }
  return { start: min, end: max };
}

interface TimeGutterProps {
  min: DateTime;
  max: DateTime;
  date?: DateTime;
  timeslots: number;
  step: number;
  getNow: () => DateTime;
  components: {
    timeGutterWrapper: React.ComponentType<{
      slotMetrics: unknown;
      children: React.ReactNode;
    }>;
  };
  getters?: unknown;
  localizer: DateLocalizer;
  resource?: string;
  gutterRef?: React.Ref<HTMLDivElement>;
  className?: string;
}

const TimeGutter = ({
  min,
  max,
  timeslots,
  step,
  localizer,
  getNow,
  resource,
  components,
  getters,
  gutterRef,
}: TimeGutterProps) => {
  const { timeGutterWrapper: TimeGutterWrapper } = components;
  const slotMetrics = useMemo(() => {
    const { start, end } = adjustForDST({ min, max, localizer });
    return getSlotMetrics({ min: start, max: end, timeslots, step, localizer });
    // The time grid creates equivalent min and max objects on each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [+min, +max, min.zoneName, max.zoneName, timeslots, step, localizer]);

  const now = getNow();

  return (
    <TimeGutterWrapper slotMetrics={slotMetrics}>
      <div className="rbc-time-gutter rbc-time-column" ref={gutterRef}>
        {slotMetrics.groups.map((grp, idx) => {
          return (
            <TimeSlotGroup
              key={idx}
              group={grp}
              resource={resource}
              components={components}
              renderSlot={(value, slotIndex) =>
                slotIndex === 0 && (
                  <span
                    className={clsx(
                      'rbc-label',
                      slotMetrics.dateIsInGroup(now, idx) && 'rbc-now'
                    )}
                  >
                    {localizer.format(value, 'timeGutterFormat')}
                  </span>
                )
              }
              getters={getters}
            />
          );
        })}
      </div>
    </TimeGutterWrapper>
  );
};

export default React.forwardRef<HTMLDivElement, TimeGutterProps>((props, ref) => (
  <TimeGutter gutterRef={ref} {...props} />
));
