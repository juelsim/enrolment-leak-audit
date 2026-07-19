export type Segment = "single" | "small" | "large"; // 1 location / 2-4 / 5+
export type ResponseTime = "under15" | "hour" | "sameday" | "nextday";

export type Compliance = {
  optIn: boolean; // written marketing opt-in at registration
  dncScreen: boolean; // list screened against DNC Registry before broadcasts
  optOut: boolean; // documented opt-out process
};

export type QuizAnswers = {
  segment: Segment;
  enquiries: number; // Q1
  trials: number; // Q2
  enrolments: number; // Q3
  monthlyFee: number; // Q4 (SGD)
  retentionMonths: number; // Q5
  responseTime: ResponseTime; // Q6
  nonRenewals: number; // Q7
  noShowsPerWeek: number; // Q8
  prediction: number; // Q9 — for comparison only, NEVER an input to the calc
  compliance: Compliance; // Q10
};
