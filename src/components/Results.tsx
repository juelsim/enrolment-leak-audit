import { useState } from "react";
import { motion } from "framer-motion";
import type { QuizAnswers } from "../lib/types";
import {
  leakBreakdown,
  totalLeak,
  trialToEnrolRate,
  type LeakCategory,
} from "../lib/calc";
import {
  BENCHMARK_TRIAL_RATE,
  DEFAULT_PREVENTABLE_SHARE,
  PREVENTABLE_SHARE_MIN,
  PREVENTABLE_SHARE_MAX,
} from "../lib/benchmarks";
import { COMPLIANCE_ITEMS, RESPONSE_OPTIONS } from "../quiz/config";
import { money, pct } from "../lib/format";
import { useCountUp } from "./CountUp";
import { Waterfall } from "./Waterfall";

const FIX_COPY: Record<string, { title: string; body: string }> = {
  slow: {
    title: "Reply to every enquiry within 15 minutes",
    body: "An instant WhatsApp acknowledgement and a same-shift response rota keep enquiries warm while they're still deciding.",
  },
  trial: {
    title: "Tighten the trial-to-enrolment follow-up",
    body: "A structured post-trial sequence — the offer, the deadline, the nudge — recovers trials that would otherwise drift.",
  },
  churn: {
    title: "Have the renewal conversation before term ends",
    body: "A scheduled check-in a few weeks out turns silent non-renewals into deliberate decisions.",
  },
  noshow: {
    title: "Add reminders and a no-show recovery flow",
    body: "A day-before reminder plus a same-day 'we missed you' message wins back seats you've already paid to staff.",
  },
};

function Block({
  delay = 0,
  className,
  children,
}: {
  delay?: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

function Band({
  label,
  pos,
  marker,
  low,
  high,
}: {
  label: string;
  pos: number;
  marker: string;
  low: string;
  high: string;
}) {
  const clamped = Math.max(0.02, Math.min(0.98, pos));
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between">
        <span className="font-semibold text-ink">{label}</span>
        <span className="text-sm text-muted">{marker}</span>
      </div>
      <div className="relative h-3 rounded-full bg-gradient-to-r from-accent-soft to-panel">
        <div
          className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-paper bg-ink shadow"
          style={{ left: `${clamped * 100}%` }}
        />
      </div>
      <div className="mt-1 flex justify-between text-xs text-muted">
        <span>{low}</span>
        <span>{high}</span>
      </div>
    </div>
  );
}

export function Results({
  answers,
  onRestart,
}: {
  answers: QuizAnswers;
  onRestart: () => void;
}) {
  const [share, setShare] = useState(DEFAULT_PREVENTABLE_SHARE);
  const [submitted, setSubmitted] = useState(false);

  const breakdown = leakBreakdown(answers, share);
  const shown = breakdown.filter((c) => c.amount > 0);
  const total = totalLeak(answers, share);
  const headline = useCountUp(total, 1500);

  const guess = answers.prediction;
  const lower = total < guess;

  const ranked: LeakCategory[] = [...shown].sort((a, b) => b.amount - a.amount);
  const fixes = ranked.slice(0, 3);

  const gaps = COMPLIANCE_ITEMS.filter((i) => !answers.compliance[i.key]);

  // Benchmark bands (qualitative — we label the band, not a raw number).
  const responsePos: Record<string, number> = {
    under15: 0.92,
    hour: 0.68,
    sameday: 0.4,
    nextday: 0.15,
  };
  const responseLabel =
    RESPONSE_OPTIONS.find((o) => o.value === answers.responseTime)?.label ?? "";
  const actualTrial = trialToEnrolRate(answers);
  const bench = BENCHMARK_TRIAL_RATE[answers.segment];
  const r = answers.retentionMonths;
  const ns = answers.noShowsPerWeek;

  return (
    <div className="mx-auto max-w-3xl space-y-14">
      {/* 1. Headline */}
      <Block className="text-center">
        <p className="text-muted">
          Based on your answers, your centre is leaking roughly
        </p>
        <p className="tnum mt-3 text-6xl font-extrabold text-accent sm:text-7xl">
          {money(headline)}
        </p>
        <p className="mt-2 text-muted">in enrolment value each year.</p>
      </Block>

      {/* 2. Prediction comparison */}
      <Block delay={0.1} className="rounded-2xl border border-line bg-panel p-6 text-lg">
        You guessed{" "}
        <span className="tnum font-semibold text-ink">{money(guess)}</span>.{" "}
        {lower ? (
          <>
            The good news: the audit puts it lower, at{" "}
            <span className="tnum font-semibold text-ink">{money(total)}</span> —
            about{" "}
            <span className="tnum font-semibold text-ink">
              {money(guess - total)}
            </span>{" "}
            less than you feared. Still worth closing.
          </>
        ) : (
          <>
            The audit puts it at{" "}
            <span className="tnum font-semibold text-ink">{money(total)}</span> —
            about{" "}
            <span className="tnum font-semibold text-ink">
              {money(total - guess)}
            </span>{" "}
            more than you expected.
          </>
        )}
      </Block>

      {/* 3. Waterfall */}
      {shown.length > 0 && (
        <Block delay={0.2}>
          <h2 className="mb-4 text-2xl font-bold text-ink">Where it leaks</h2>
          <Waterfall categories={shown} />
        </Block>
      )}

      {/* 4. Benchmark bands */}
      <Block delay={0.3} className="space-y-5">
        <h2 className="text-2xl font-bold text-ink">How you compare</h2>
        <Band
          label="First-reply speed"
          pos={responsePos[answers.responseTime] ?? 0.4}
          marker={responseLabel}
          low="Slow"
          high="Instant"
        />
        <Band
          label="Trial → enrolment"
          pos={Math.min(1, actualTrial / (bench * 1.4))}
          marker={actualTrial >= bench ? "At or above benchmark" : "Below benchmark"}
          low="Leaking"
          high="Strong"
        />
        <Band
          label="Student retention"
          pos={Math.min(1, r / 36)}
          marker={r < 12 ? "Short stay" : r <= 24 ? "Typical" : "Sticky"}
          low="Short"
          high="Long"
        />
        <Band
          label="Weekly no-shows"
          pos={1 - Math.min(1, ns / 20)}
          marker={ns <= 2 ? "Low" : ns <= 8 ? "Moderate" : "High"}
          low="High"
          high="Low"
        />
      </Block>

      {/* 5. Compliance gaps */}
      <Block delay={0.35} className="rounded-2xl border border-line p-6">
        <h2 className="text-2xl font-bold text-ink">Compliance to close</h2>
        {gaps.length === 0 ? (
          <p className="mt-3 text-muted">
            You ticked all three — a solid PDPA footing for WhatsApp outreach.
          </p>
        ) : (
          <ul className="mt-4 space-y-2">
            {gaps.map((g) => (
              <li
                key={g.key}
                className="flex items-start gap-3 rounded-lg border border-accent/40 bg-accent-soft/50 p-3"
              >
                <span aria-hidden className="mt-0.5 font-bold text-accent">
                  !
                </span>
                <span className="text-ink">{g.label}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 text-sm text-muted">
          Singapore's Do Not Call provisions under the PDPA apply to marketing
          messages sent via WhatsApp. In one case a tuition agency and its
          director were each fined{" "}
          <span className="tnum font-semibold text-ink">$39,000</span> for
          sending unsolicited messages to DNC-registered numbers.
        </p>
      </Block>

      {/* 6. Assumption slider */}
      <Block delay={0.4} className="rounded-2xl border border-line bg-panel p-6">
        <div className="mb-2 flex items-baseline justify-between">
          <label htmlFor="preventable" className="font-semibold text-ink">
            Share of non-renewals considered preventable
          </label>
          <span className="tnum text-accent">{pct(share)}</span>
        </div>
        <input
          id="preventable"
          type="range"
          min={PREVENTABLE_SHARE_MIN}
          max={PREVENTABLE_SHARE_MAX}
          step={0.05}
          value={share}
          onChange={(e) => setShare(Number(e.target.value))}
          className="h-11 w-full cursor-pointer accent-accent"
        />
        <p className="mt-2 text-sm text-muted">
          We default to a conservative 30%. Drag it to see how the total moves —
          the rest we treat as genuine moves, graduations, or fit.
        </p>
      </Block>

      {/* 7. Prioritised fixes */}
      {fixes.length > 0 && (
        <Block delay={0.45}>
          <h2 className="mb-4 text-2xl font-bold text-ink">
            Start here — biggest leak first
          </h2>
          <ol className="space-y-4">
            {fixes.map((f, i) => (
              <li
                key={f.key}
                className="flex gap-4 rounded-2xl border border-line p-5"
              >
                <span className="tnum text-2xl font-bold text-muted">
                  {i + 1}
                </span>
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-lg font-bold text-ink">
                      {FIX_COPY[f.key]?.title ?? f.label}
                    </h3>
                    <span className="tnum font-semibold text-accent">
                      {money(f.amount)}/yr
                    </span>
                  </div>
                  <p className="mt-1 text-muted">{FIX_COPY[f.key]?.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </Block>
      )}

      {/* 8. Email capture — result already fully visible above */}
      <Block delay={0.5} className="rounded-2xl bg-ink p-6 text-paper sm:p-8">
        {submitted ? (
          <p className="text-lg">
            Done — the PDF is on its way. Check your inbox shortly.
          </p>
        ) : (
          <>
            <h2 className="text-2xl font-bold">Want this as a one-page PDF?</h2>
            <p className="mt-2 text-paper/80">
              We'll email you the full breakdown to keep or share with your team.
              Your result is already above — the email is only for the PDF.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSubmitted(true);
              }}
              className="mt-5 flex flex-col gap-3 sm:flex-row"
            >
              <label htmlFor="email" className="sr-only">
                Email address
              </label>
              <input
                id="email"
                type="email"
                required
                placeholder="you@yourcentre.sg"
                className="min-h-12 flex-1 rounded-lg border border-paper/20 bg-paper/10 px-4 text-paper placeholder:text-paper/50"
              />
              <button
                type="submit"
                className="min-h-12 rounded-lg bg-accent px-6 font-semibold text-paper transition hover:opacity-90"
              >
                Email me the PDF
              </button>
            </form>
          </>
        )}
      </Block>

      <div className="pt-2 text-center">
        <button
          type="button"
          onClick={onRestart}
          className="text-muted underline underline-offset-4 hover:text-ink"
        >
          Start over
        </button>
      </div>
    </div>
  );
}
