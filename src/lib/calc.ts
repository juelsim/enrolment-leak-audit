import type { QuizAnswers } from "./types";
import {
  RESPONSE_DROPOFF,
  BENCHMARK_TRIAL_RATE,
  NO_SHOW_WEEKS_PER_YEAR,
  DEFAULT_PREVENTABLE_SHARE,
} from "./benchmarks";

// ---- guards: keep every figure finite and non-negative ----
const n0 = (x: number) => (Number.isFinite(x) && x > 0 ? x : 0);
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const finite = (x: number) => (Number.isFinite(x) ? x : 0);

/** Lifetime value of one student: monthly fee × months retained. */
export function ltv(a: QuizAnswers): number {
  return n0(a.monthlyFee) * n0(a.retentionMonths);
}

/** Trial → enrolment conversion (0..1). 0 when there are no trials. */
export function trialToEnrolRate(a: QuizAnswers): number {
  const trials = n0(a.trials);
  if (trials === 0) return 0;
  return clamp01(n0(a.enrolments) / trials);
}

/** Value lost because slow first replies cool enquiries before they trial. */
export function slowResponseLeak(a: QuizAnswers): number {
  const dropoff = RESPONSE_DROPOFF[a.responseTime] ?? 0;
  return finite(n0(a.enquiries) * dropoff * trialToEnrolRate(a) * ltv(a));
}

/** Value lost by converting fewer trials than the segment benchmark. */
export function trialConversionLeak(a: QuizAnswers): number {
  const shortfall = Math.max(
    0,
    (BENCHMARK_TRIAL_RATE[a.segment] ?? 0) - trialToEnrolRate(a),
  );
  return finite(shortfall * n0(a.trials) * ltv(a));
}

/** Value lost to preventable non-renewals (share is the results-screen slider). */
export function churnLeak(
  a: QuizAnswers,
  preventableShare: number = DEFAULT_PREVENTABLE_SHARE,
): number {
  return finite(n0(a.nonRenewals) * clamp01(preventableShare) * ltv(a));
}

/** Value lost to class no-shows across the year (a quarter-fee per no-show). */
export function noShowLeak(a: QuizAnswers): number {
  return finite(n0(a.noShowsPerWeek) * NO_SHOW_WEEKS_PER_YEAR * (n0(a.monthlyFee) / 4));
}

export type LeakCategory = { key: string; label: string; amount: number };

/** All four leak categories, in fixed order. Amounts are always finite ≥ 0. */
export function leakBreakdown(
  a: QuizAnswers,
  preventableShare: number = DEFAULT_PREVENTABLE_SHARE,
): LeakCategory[] {
  return [
    { key: "slow", label: "Slow first replies", amount: slowResponseLeak(a) },
    { key: "trial", label: "Weak trial conversion", amount: trialConversionLeak(a) },
    { key: "churn", label: "Preventable non-renewal", amount: churnLeak(a, preventableShare) },
    { key: "noshow", label: "Class no-shows", amount: noShowLeak(a) },
  ];
}

/** Total annual leak across all categories. */
export function totalLeak(
  a: QuizAnswers,
  preventableShare: number = DEFAULT_PREVENTABLE_SHARE,
): number {
  return leakBreakdown(a, preventableShare).reduce((sum, c) => sum + c.amount, 0);
}
