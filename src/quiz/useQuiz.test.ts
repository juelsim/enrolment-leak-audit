import { describe, it, expect } from "vitest";
import { quizReducer, STEPS, type QuizState } from "./useQuiz";
import { INITIAL_ANSWERS } from "./config";

const start: QuizState = { index: 0, answers: INITIAL_ANSWERS };

describe("quiz navigation", () => {
  it("advances and goes back, clamped to bounds", () => {
    const s1 = quizReducer(start, { type: "NEXT" });
    expect(s1.index).toBe(1);
    const s0 = quizReducer(s1, { type: "BACK" });
    expect(s0.index).toBe(0);
    // can't go before the first step
    expect(quizReducer(start, { type: "BACK" }).index).toBe(0);
  });

  it("stops at the results boundary (index === STEPS.length)", () => {
    let s = { index: STEPS.length, answers: INITIAL_ANSWERS };
    s = quizReducer(s, { type: "NEXT" });
    expect(s.index).toBe(STEPS.length);
  });

  it("preserves answers when navigating back", () => {
    let s = quizReducer(start, { type: "SET", patch: { monthlyFee: 700 } });
    s = quizReducer(s, { type: "NEXT" });
    s = quizReducer(s, { type: "BACK" });
    expect(s.answers.monthlyFee).toBe(700);
  });
});

describe("funnel clamping + dependent defaults", () => {
  it("resets trials to 40% and enrolments to 50% when enquiries changes", () => {
    const s = quizReducer(start, { type: "SET", patch: { enquiries: 200 } });
    expect(s.answers.trials).toBe(80); // 40% of 200
    expect(s.answers.enrolments).toBe(40); // 50% of 80
  });

  it("never lets trials exceed enquiries or enrolments exceed trials", () => {
    let s = quizReducer(start, { type: "SET", patch: { enquiries: 10 } });
    s = quizReducer(s, { type: "SET", patch: { trials: 999 } });
    expect(s.answers.trials).toBe(10);
    s = quizReducer(s, { type: "SET", patch: { enrolments: 999 } });
    expect(s.answers.enrolments).toBe(10);
  });
});
