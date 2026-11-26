import overlap from './layout-algorithms/overlap';
import noOverlap from './layout-algorithms/no-overlap';

const DefaultAlgorithms = {
  overlap: overlap,
  'no-overlap': noOverlap,
};

export function getStyledEvents(options) {
  const { dayLayoutAlgorithm } = options;
  const algorithm =
    typeof dayLayoutAlgorithm === 'function'
      ? dayLayoutAlgorithm
      : DefaultAlgorithms[dayLayoutAlgorithm];
  return typeof algorithm === 'function' ? algorithm.call(this, options) : [];
}
