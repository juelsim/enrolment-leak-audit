import { describe, it, expect } from "vitest";
import {
  ltv,
  trialToEnrolRate,
  slowResponseLeak,
  trialConversionLeak,
  churnLeak,
  noShowLeak,
  totalLeak,
  leakBreakdown,
} from "./calc";
import type { QuizAnswers } from "./types";
import { BENCHMARK_TRIAL_RATE } from "./benchmarks";

function answers(overrides: Partial<QuizAnswers> = {}): QuizAnswers {
  return {
    segment: "single",
    enquiries: 80,
    trials: 40,
    enrolments: 20,
    monthlyFee: 450,
    retentionMonths: 18,
    responseTime: "sameday",
    nonRenewals: 12,
    noShowsPerWeek: 6,
    prediction: 20000,
    compliance: { optIn: false, dncScreen: false, optOut: false },
    ...overrides,
  };
}

describe("ltv", () => {
  it("is fee times retention", () => {
    expect(ltv(answers({ monthlyFee: 450, retentionMonths: 18 }))).toBe(8100);
  });
});

describe("trialToEnrolRate", () => {
  it("is enrolments over trials", () => {
    expect(trialToEnrolRate(answers({ trials: 40, enrolments: 20 }))).toBe(0.5);
  });
  it("is 0 (not NaN) when there are no trials", () => {
    expect(trialToEnrolRate(answers({ trials: 0, enrolments: 0 }))).toBe(0);
  });
});

describe("slowResponseLeak", () => {
  it("is zero for sub-15-minute replies", () => {
    expect(slowResponseLeak(answers({ responseTime: "under15" }))).toBe(0);
  });
  it("grows with slower replies", () => {
    const sameday = slowResponseLeak(answers({ responseTime: "sameday" }));
    const nextday = slowResponseLeak(answers({ responseTime: "nextday" }));
    expect(nextday).toBeGreaterThan(sameday);
    expect(sameday).toBeGreaterThan(0);
  });
  it("is zero with no enquiries", () => {
    expect(slowResponseLeak(answers({ enquiries: 0 }))).toBe(0);
  });
});

describe("trialConversionLeak", () => {
  it("is zero when conversion meets or beats the benchmark", () => {
    // benchmark(single)=0.55; make actual = 1.0
    const a = answers({ trials: 40, enrolments: 40, segment: "single" });
    expect(trialConversionLeak(a)).toBe(0);
  });
  it("is positive when below the benchmark", () => {
    const a = answers({ trials: 40, enrolments: 10, segment: "single" }); // 0.25 < 0.55
    const expected = (BENCHMARK_TRIAL_RATE.single - 0.25) * 40 * 8100;
    expect(trialConversionLeak(a)).toBeCloseTo(expected, 5);
  });
});

describe("churnLeak", () => {
  it("uses the preventable share", () => {
    const a = answers({ nonRenewals: 10, monthlyFee: 450, retentionMonths: 18 });
    expect(churnLeak(a, 0.3)).toBeCloseTo(10 * 0.3 * 8100, 5);
    expect(churnLeak(a, 0.6)).toBeCloseTo(10 * 0.6 * 8100, 5);
  });
});

describe("noShowLeak", () => {
  it("annualises weekly no-shows at a quarter of the monthly fee", () => {
    expect(noShowLeak(answers({ noShowsPerWeek: 6, monthlyFee: 450 }))).toBe(
      6 * 40 * (450 / 4),
    );
  });
  it("is zero with no no-shows", () => {
    expect(noShowLeak(answers({ noShowsPerWeek: 0 }))).toBe(0);
  });
});

describe("robustness", () => {
  it("never returns NaN or Infinity, even for all-zero inputs", () => {
    const a = answers({
      enquiries: 0,
      trials: 0,
      enrolments: 0,
      monthlyFee: 0,
      retentionMonths: 0,
      nonRenewals: 0,
      noShowsPerWeek: 0,
    });
    const t = totalLeak(a);
    expect(Number.isFinite(t)).toBe(true);
    expect(t).toBe(0);
  });

  it("clamps negative-ish combinations to zero and stays finite", () => {
    const a = answers({ trials: 5, enrolments: 999 }); // rate would exceed 1
    for (const c of leakBreakdown(a)) {
      expect(Number.isFinite(c.amount)).toBe(true);
      expect(c.amount).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("leakBreakdown / totalLeak", () => {
  it("totals the four categories", () => {
    const a = answers();
    const t =
      slowResponseLeak(a) +
      trialConversionLeak(a) +
      churnLeak(a) +
      noShowLeak(a);
    expect(totalLeak(a)).toBeCloseTo(t, 5);
  });
  it("breakdown carries a label and amount per category", () => {
    const rows = leakBreakdown(answers());
    expect(rows.map((r) => r.key)).toEqual(["slow", "trial", "churn", "noshow"]);
    rows.forEach((r) => expect(typeof r.label).toBe("string"));
  });
});
