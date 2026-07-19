# The Enrolment Leak Audit

A single-page marketing site with an embedded diagnostic quiz for a consultancy
that helps Singapore tuition and enrichment centres fix communication and
enrolment problems. A centre owner answers ten questions and sees, in dollars,
what slow replies, weak trials, silent non-renewals, and no-shows are costing
them each year — plus the three fixes that close the most.

Everything runs client-side. There is no backend and no data leaves the browser.

## Stack

Vite · React + TypeScript · Tailwind CSS v4 · Framer Motion · Recharts · Vitest.

## Run it

```bash
npm install
npm run dev       # local dev server
npm run build     # type-check + production build to dist/
npm run preview   # preview the production build
npm test          # unit tests (calculation model + quiz navigation)
```

## Changing the benchmark constants

**Every number that drives a figure lives in one file: [`src/lib/benchmarks.ts`](src/lib/benchmarks.ts).**
They are conservative, clearly-labelled *provisional estimates* — replace them
with real data as you gather it, and every figure on the results screen updates.

| Constant | What it controls |
|---|---|
| `RESPONSE_DROPOFF` | Share of enquiry value lost at each reply speed |
| `BENCHMARK_TRIAL_RATE` | Target trial→enrolment conversion, by centre size |
| `NO_SHOW_WEEKS_PER_YEAR` | Weeks used to annualise weekly no-shows |
| `DEFAULT_PREVENTABLE_SHARE` | Default of the "preventable non-renewals" slider |
| `PREVENTABLE_SHARE_MIN/MAX` | Range of that slider |

The calculation itself (pure, fully unit-tested, and guarded against
NaN/Infinity) is in [`src/lib/calc.ts`](src/lib/calc.ts). Keep the constants
conservative — a believable total converts better than an inflated one.

## Deploy (static)

The build outputs a static site to `dist/`. No environment variables.

**Vercel** — import the repo. Framework preset **Vite** is auto-detected
(build `npm run build`, output `dist`). Deploy.

**Netlify** — new site from the repo. Build command `npm run build`, publish
directory `dist`.

## Structure

```
src/
  lib/        benchmarks.ts (constants) · calc.ts (leak model) · format.ts · types.ts
  quiz/       config.ts (options/copy) · useQuiz.ts (state machine)
  components/ Quiz.tsx · Results.tsx · Waterfall.tsx · Slider.tsx · CountUp.tsx
  sections.tsx  hero / problem / credibility / PDPA note / footer
  App.tsx       page assembly
```

## Notes

- Placeholder logos and the testimonial are marked as placeholders in the UI —
  swap them for real, approved content before going live.
- The results screen references Singapore PDPA / Do Not Call obligations for
  WhatsApp marketing. Treat the compliance copy as informational, not legal
  advice.
- All animations honour `prefers-reduced-motion`.
