import type { QuizAnswers, ResponseTime, Segment } from "../lib/types";

export const SEGMENTS: { value: Segment; label: string }[] = [
  { value: "single", label: "Single location" },
  { value: "small", label: "2–4 branches" },
  { value: "large", label: "5 or more branches" },
];

export const RESPONSE_OPTIONS: { value: ResponseTime; label: string }[] = [
  { value: "under15", label: "Under 15 minutes" },
  { value: "hour", label: "Within an hour" },
  { value: "sameday", label: "Same day" },
  { value: "nextday", label: "Next day or later" },
];

export const COMPLIANCE_ITEMS: {
  key: keyof QuizAnswers["compliance"];
  label: string;
}[] = [
  { key: "optIn", label: "Written marketing opt-in captured at registration" },
  {
    key: "dncScreen",
    label: "Contact list screened against the DNC Registry before broadcasts",
  },
  { key: "optOut", label: "A documented opt-out process" },
];

export const INITIAL_ANSWERS: QuizAnswers = {
  segment: "single",
  enquiries: 80,
  trials: 32, // 40% of 80
  enrolments: 16, // 50% of 32
  monthlyFee: 450,
  retentionMonths: 18,
  responseTime: "sameday",
  nonRenewals: 12,
  noShowsPerWeek: 6,
  prediction: 20000,
  compliance: { optIn: false, dncScreen: false, optOut: false },
};
