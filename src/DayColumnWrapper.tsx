import React from 'react';

export default React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(function DayColumnWrapper({ children, className, style }, ref) {
  return (
    <div className={className} style={style} ref={ref}>
      {children}
    </div>
  );
});
