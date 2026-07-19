/**
 * PROVISIONAL BENCHMARK CONSTANTS — conservative estimates, NOT measured data.
 *
 * These are the only numbers driving every figure the audit reports. Replace
 * them with real data when you have it; everything downstream updates. Keep
 * them conservative on purpose — a believable total converts better than an
 * inflated one that an informed centre owner will dismiss.
 *
 * See README.md → "Changing the benchmark constants".
 */

import type { ResponseTime, Segment } from "./types";

/**
 * Share of first-enquiry value lost at each reply speed, relative to a fast
 * (<15 min) reply. E.g. replying "next day" loses ~40% of those enquiries.
 * Provisional.
 */
export const RESPONSE_DROPOFF: Record<ResponseTime, number> = {
  under15: 0.0,
  hour: 0.08,
  sameday: 0.22,
  nextday: 0.4,
};

/**
 * Benchmark trial-to-enrolment conversion by centre size. A shortfall below
 * this is treated as recoverable trial-conversion leak. Provisional.
 */
export const BENCHMARK_TRIAL_RATE: Record<Segment, number> = {
  single: 0.55,
  small: 0.6,
  large: 0.65,
};

/** Teaching weeks per year used to annualise weekly no-shows. Provisional. */
export const NO_SHOW_WEEKS_PER_YEAR = 40;

/**
 * Default share of non-renewals considered *preventable* (the rest are moves,
 * graduations, genuine fit issues). Deliberately conservative; exposed to the
 * user as a slider on the results screen. Provisional.
 */
export const DEFAULT_PREVENTABLE_SHARE = 0.3;
export const PREVENTABLE_SHARE_MIN = 0.1;
export const PREVENTABLE_SHARE_MAX = 0.6;
