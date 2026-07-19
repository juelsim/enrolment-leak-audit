import { useReducer } from "react";
import type { QuizAnswers } from "../lib/types";
import { INITIAL_ANSWERS } from "./config";

export type StepId =
  | "segment"
  | "enquiries"
  | "trials"
  | "enrolments"
  | "reveal1"
  | "fee"
  | "retention"
  | "response"
  | "nonRenewals"
  | "noShows"
  | "prediction"
  | "compliance";

export type Step = { id: StepId; num?: number };

/** Ordered screens. `num` is the "N of 10" label; interstitials have none. */
export const STEPS: Step[] = [
  { id: "segment" },
  { id: "enquiries", num: 1 },
  { id: "trials", num: 2 },
  { id: "enrolments", num: 3 },
  { id: "reveal1" },
  { id: "fee", num: 4 },
  { id: "retention", num: 5 },
  { id: "response", num: 6 },
  { id: "nonRenewals", num: 7 },
  { id: "noShows", num: 8 },
  { id: "prediction", num: 9 },
  { id: "compliance", num: 10 },
];

export const TOTAL_QUESTIONS = 10;
/** Running total appears from this question number onward. */
export const RUNNING_TOTAL_FROM = 6;

export type QuizState = { index: number; answers: QuizAnswers };
export type QuizAction =
  | { type: "NEXT" }
  | { type: "BACK" }
  | { type: "SET"; patch: Partial<QuizAnswers> }
  | { type: "RESTART" };

function clampFunnel(a: QuizAnswers): QuizAnswers {
  const enquiries = Math.max(0, a.enquiries);
  const trials = Math.min(Math.max(0, a.trials), enquiries);
  const enrolments = Math.min(Math.max(0, a.enrolments), trials);
  return { ...a, enquiries, trials, enrolments };
}

function applyPatch(a: QuizAnswers, patch: Partial<QuizAnswers>): QuizAnswers {
  const next = { ...a, ...patch };
  // Changing a funnel parent refreshes the child defaults (Q2 = 40% of Q1,
  // Q3 = 50% of Q2), so downstream sliders start somewhere sensible.
  if (patch.enquiries !== undefined) {
    next.trials = Math.round(0.4 * next.enquiries);
    next.enrolments = Math.round(0.5 * next.trials);
  } else if (patch.trials !== undefined) {
    next.enrolments = Math.round(0.5 * next.trials);
  }
  return clampFunnel(next);
}

export function quizReducer(state: QuizState, action: QuizAction): QuizState {
  switch (action.type) {
    case "NEXT":
      return { ...state, index: Math.min(state.index + 1, STEPS.length) };
    case "BACK":
      return { ...state, index: Math.max(state.index - 1, 0) };
    case "SET":
      return { ...state, answers: applyPatch(state.answers, action.patch) };
    case "RESTART":
      return { index: 0, answers: INITIAL_ANSWERS };
    default:
      return state;
  }
}

export function useQuiz() {
  const [state, dispatch] = useReducer(quizReducer, {
    index: 0,
    answers: INITIAL_ANSWERS,
  });
  return {
    index: state.index,
    answers: state.answers,
    step: STEPS[state.index] as Step | undefined,
    isResults: state.index >= STEPS.length,
    next: () => dispatch({ type: "NEXT" }),
    back: () => dispatch({ type: "BACK" }),
    setAnswer: (patch: Partial<QuizAnswers>) => dispatch({ type: "SET", patch }),
    restart: () => dispatch({ type: "RESTART" }),
  };
}
