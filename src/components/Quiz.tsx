import { useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  useQuiz,
  TOTAL_QUESTIONS,
  RUNNING_TOTAL_FROM,
  type Step,
} from "../quiz/useQuiz";
import { SEGMENTS, RESPONSE_OPTIONS, COMPLIANCE_ITEMS } from "../quiz/config";
import { Slider } from "./Slider";
import { useCountUp } from "./CountUp";
import { money } from "../lib/format";
import { ltv, trialToEnrolRate, totalLeak } from "../lib/calc";
import type { QuizAnswers } from "../lib/types";
import { Results } from "./Results";

const BTN_INK =
  "inline-flex min-h-12 items-center justify-center rounded-lg bg-ink px-7 " +
  "font-semibold text-paper transition hover:opacity-90";

function optionClass(selected: boolean) {
  return (
    "flex min-h-[56px] w-full items-center rounded-xl border px-5 text-left text-lg " +
    "transition " +
    (selected
      ? "border-ink bg-ink/5 font-semibold text-ink"
      : "border-line bg-paper text-ink hover:border-ink/40")
  );
}

/** Accessible single-select: radiogroup, roving focus, arrows move, Enter/click commit. */
function SingleSelect<T extends string>({
  groupLabel,
  options,
  value,
  onSelect,
}: {
  groupLabel: string;
  options: { value: T; label: string }[];
  value: T;
  onSelect: (v: T) => void;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  function key(e: React.KeyboardEvent, i: number) {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      refs.current[(i + 1) % options.length]?.focus();
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      refs.current[(i - 1 + options.length) % options.length]?.focus();
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect(options[i].value);
    }
  }
  return (
    <div role="radiogroup" aria-label={groupLabel} className="grid gap-3">
      {options.map((o, i) => (
        <button
          key={o.value}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          tabIndex={i === current ? 0 : -1}
          onClick={() => onSelect(o.value)}
          onKeyDown={(e) => key(e, i)}
          className={optionClass(value === o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Prompt({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-8">
      <h2 className="text-3xl font-bold text-ink sm:text-4xl">{title}</h2>
      {sub && <p className="mt-3 text-muted">{sub}</p>}
    </div>
  );
}

function RunningTotal({ amount }: { amount: number }) {
  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-center sm:inset-x-auto sm:bottom-6 sm:right-6"
      aria-live="polite"
    >
      <div className="flex items-baseline gap-2 rounded-t-xl border border-line bg-paper/95 px-4 py-2 shadow-lg backdrop-blur sm:rounded-xl">
        <span className="text-xs uppercase tracking-wide text-muted">
          Running estimate
        </span>
        <span className="tnum text-lg font-bold text-accent">{money(amount)}</span>
      </div>
    </div>
  );
}

function LtvCallout({ a }: { a: QuizAnswers }) {
  const value = useCountUp(ltv(a), 900);
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
      className="mt-8 rounded-xl border border-line bg-panel p-5"
    >
      <p className="text-sm uppercase tracking-wide text-muted">
        One student is worth
      </p>
      <p className="tnum mt-2 text-2xl font-bold text-ink sm:text-3xl">
        {money(a.monthlyFee)} × {a.retentionMonths} months ={" "}
        <span className="text-accent">{money(value)}</span>
      </p>
      <p className="mt-2 text-sm text-muted">
        That lifetime value is the anchor for every figure that follows.
      </p>
    </motion.div>
  );
}

export function Quiz() {
  const q = useQuiz();
  const reduce = useReducedMotion();
  const a = q.answers;

  if (q.isResults) {
    return <Results answers={a} onRestart={q.restart} />;
  }

  const step = q.step as Step;
  const slide = reduce ? 0 : 44;

  const content = () => {
    switch (step.id) {
      case "segment":
        return (
          <>
            <Prompt title="Which best describes your centre?" />
            <SingleSelect
              groupLabel="Which best describes your centre?"
              options={SEGMENTS}
              value={a.segment}
              onSelect={(v) => {
                q.setAnswer({ segment: v });
                q.next();
              }}
            />
          </>
        );
      case "enquiries":
        return (
          <SliderStep
            title="Roughly how many enquiries did you receive during your last enrolment window?"
            id="enquiries"
            label="Number of enquiries"
            value={a.enquiries}
            min={0}
            max={500}
            step={5}
            onChange={(n) => q.setAnswer({ enquiries: n })}
            onContinue={q.next}
          />
        );
      case "trials":
        return (
          <SliderStep
            title="How many of those became trial classes?"
            id="trials"
            label="Number of trials"
            value={a.trials}
            min={0}
            max={a.enquiries}
            step={1}
            onChange={(n) => q.setAnswer({ trials: n })}
            onContinue={q.next}
          />
        );
      case "enrolments":
        return (
          <SliderStep
            title="How many trials became paying students?"
            id="enrolments"
            label="Number of enrolments"
            value={a.enrolments}
            min={0}
            max={a.trials}
            step={1}
            onChange={(n) => q.setAnswer({ enrolments: n })}
            onContinue={q.next}
          />
        );
      case "reveal1":
        return <Reveal1 a={a} onContinue={q.next} />;
      case "fee":
        return (
          <SliderStep
            title="Average monthly fee per student"
            id="fee"
            label="Average monthly fee in SGD"
            value={a.monthlyFee}
            min={100}
            max={1200}
            step={25}
            format={money}
            onChange={(n) => q.setAnswer({ monthlyFee: n })}
            onContinue={q.next}
          />
        );
      case "retention":
        return (
          <SliderStep
            title="On average, how many months does a student stay?"
            id="retention"
            label="Average months retained"
            value={a.retentionMonths}
            min={1}
            max={48}
            step={1}
            format={(n) => `${n} months`}
            onChange={(n) => q.setAnswer({ retentionMonths: n })}
            onContinue={q.next}
            extra={<LtvCallout a={a} />}
          />
        );
      case "response":
        return (
          <>
            <Prompt title="How quickly do you typically reply to a first WhatsApp enquiry?" />
            <SingleSelect
              groupLabel="How quickly do you typically reply to a first WhatsApp enquiry?"
              options={RESPONSE_OPTIONS}
              value={a.responseTime}
              onSelect={(v) => {
                q.setAnswer({ responseTime: v });
                q.next();
              }}
            />
          </>
        );
      case "nonRenewals":
        return (
          <SliderStep
            title="How many students didn't return last term?"
            id="nonRenewals"
            label="Number of non-renewals"
            value={a.nonRenewals}
            min={0}
            max={100}
            step={1}
            onChange={(n) => q.setAnswer({ nonRenewals: n })}
            onContinue={q.next}
          />
        );
      case "noShows":
        return (
          <SliderStep
            title="Roughly how many class no-shows per week, across all classes?"
            id="noShows"
            label="No-shows per week"
            value={a.noShowsPerWeek}
            min={0}
            max={50}
            step={1}
            onChange={(n) => q.setAnswer({ noShowsPerWeek: n })}
            onContinue={q.next}
          />
        );
      case "prediction":
        return (
          <SliderStep
            title="Before we calculate — what do you think last year's leak cost you?"
            sub="A guess is fine. We'll compare it to the figure at the end."
            id="prediction"
            label="Your guess in SGD"
            value={a.prediction}
            min={0}
            max={150000}
            step={1000}
            format={money}
            onChange={(n) => q.setAnswer({ prediction: n })}
            onContinue={q.next}
          />
        );
      case "compliance":
        return <ComplianceStep a={a} onToggle={(c) => q.setAnswer({ compliance: c })} onContinue={q.next} />;
    }
  };

  return (
    <div
      onKeyDown={(e) => {
        if (e.key === "Escape" && q.index > 0) {
          e.preventDefault();
          q.back();
        }
      }}
    >
      <div className="mx-auto max-w-2xl rounded-2xl border border-line bg-paper p-6 shadow-sm sm:p-10">
        <div className="mb-8 flex min-h-6 items-center justify-between text-sm">
          {q.index > 0 ? (
            <button
              type="button"
              onClick={q.back}
              className="text-muted hover:text-ink"
            >
              ← Back
            </button>
          ) : (
            <span />
          )}
          {step.num ? (
            <span className="tnum text-muted">
              {step.num} of {TOTAL_QUESTIONS}
            </span>
          ) : (
            <span />
          )}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step.id}
            initial={{ x: slide, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -slide, opacity: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
          >
            {content()}
          </motion.div>
        </AnimatePresence>
      </div>

      {step.num && step.num >= RUNNING_TOTAL_FROM ? (
        <RunningTotal amount={totalLeak(a)} />
      ) : null}
    </div>
  );
}

function SliderStep({
  title,
  sub,
  id,
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
  onContinue,
  extra,
}: {
  title: string;
  sub?: string;
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format?: (n: number) => string;
  onChange: (n: number) => void;
  onContinue: () => void;
  extra?: React.ReactNode;
}) {
  return (
    <>
      <Prompt title={title} sub={sub} />
      <Slider
        id={id}
        label={label}
        value={value}
        min={min}
        max={max}
        step={step}
        format={format}
        onChange={onChange}
      />
      {extra}
      <div className="mt-10">
        <button type="button" onClick={onContinue} className={BTN_INK}>
          Continue
        </button>
      </div>
    </>
  );
}

function Reveal1({ a, onContinue }: { a: QuizAnswers; onContinue: () => void }) {
  const rate = trialToEnrolRate(a);
  const shown = useCountUp(rate * 100, 1100);
  return (
    <div className="py-6 text-center">
      <p className="text-muted">Your trial-to-enrolment rate is</p>
      <p className="tnum my-4 text-6xl font-bold text-ink sm:text-7xl">
        {Math.round(shown)}%
      </p>
      <p className="mx-auto max-w-md text-muted">
        That's the share of trials that turn into paying students. Hold that
        number in mind — we'll come back to it.
      </p>
      <div className="mt-10">
        <button type="button" onClick={onContinue} className={BTN_INK}>
          Continue
        </button>
      </div>
    </div>
  );
}

function ComplianceStep({
  a,
  onToggle,
  onContinue,
}: {
  a: QuizAnswers;
  onToggle: (c: QuizAnswers["compliance"]) => void;
  onContinue: () => void;
}) {
  return (
    <>
      <Prompt
        title="Which of these does your centre currently have in place?"
        sub="Tick all that apply. Leave the rest — it's fine if some are missing."
      />
      <fieldset className="grid gap-3">
        <legend className="sr-only">
          Compliance measures currently in place
        </legend>
        {COMPLIANCE_ITEMS.map((item) => {
          const checked = a.compliance[item.key];
          return (
            <label
              key={item.key}
              className={
                "flex min-h-[56px] cursor-pointer items-center gap-4 rounded-xl border px-5 " +
                (checked ? "border-ink bg-ink/5" : "border-line bg-paper")
              }
            >
              <input
                type="checkbox"
                className="size-5 accent-ink"
                checked={checked}
                onChange={(e) =>
                  onToggle({ ...a.compliance, [item.key]: e.target.checked })
                }
              />
              <span className="text-ink">{item.label}</span>
            </label>
          );
        })}
      </fieldset>
      <div className="mt-10">
        <button type="button" onClick={onContinue} className={BTN_INK}>
          See my result
        </button>
      </div>
    </>
  );
}
