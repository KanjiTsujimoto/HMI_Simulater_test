// Epsilon tolerances for floating-point comparisons used across the simulation

/** Y-component threshold below which a surface normal is considered vertical (degenerate plane). */
export const NEAR_ZERO_NORMAL = 0.0001;

/** Position comparison tolerance — checks whether a point is below the target surface. */
export const POSITION_TOLERANCE = 0.0001;

/** Minimum angle delta to apply a blade-angle update (prevents jitter / infinite loop). */
export const ANGLE_THRESHOLD = 0.0001;

/** Small height offset added when reading terrain pixel data to avoid z-fighting artifacts. */
export const HEIGHT_OFFSET = 0.0001;

/** Newton-Raphson convergence criterion: stop iterating when error is within this value. */
export const NEWTON_CONVERGENCE = 0.00001;

/** Newton-Raphson derivative guard: skip update step when slope is effectively zero. */
export const NEWTON_SLOPE_MIN = 0.000001;
