const PROBLEMS = [
  {
    title: "Slow first replies",
    body: "During an enrolment window a parent messages three centres. The one that replies first usually wins. Minutes matter — yet most first replies take hours.",
  },
  {
    title: "Trials that don't convert",
    body: "A trial class is your most expensive lead. When the follow-up is ad hoc, ready-to-enrol families quietly drift to the centre that actually asked for the sign-up.",
  },
  {
    title: "Silent non-renewal",
    body: "Students don't announce they're leaving. They just don't register next term — and by the time you notice, the seat and the revenue are already gone.",
  },
];

export function Hero() {
  return (
    <header className="mx-auto max-w-5xl px-5 pt-20 pb-16 sm:pt-28 sm:pb-24">
      <p className="mb-5 text-sm font-semibold uppercase tracking-widest text-accent">
        For Singapore tuition &amp; enrichment centres
      </p>
      <h1 className="max-w-3xl text-4xl font-extrabold leading-[1.05] text-ink sm:text-6xl">
        See what your enrolment leak is really costing you.
      </h1>
      <p className="mt-6 max-w-2xl text-xl text-muted">
        A free three-minute diagnostic. Answer ten questions and get a dollar
        figure for the enquiries, trials, and renewals slipping through — plus
        the three fixes that close the most.
      </p>
      <div className="mt-9 flex flex-col items-start gap-3">
        <a
          href="#quiz"
          className="inline-flex min-h-14 items-center rounded-xl bg-accent px-8 text-lg font-semibold text-paper transition hover:opacity-90"
        >
          Start the audit →
        </a>
        <span className="text-sm text-muted">
          No email needed to see your result.
        </span>
      </div>
    </header>
  );
}

export function Problem() {
  return (
    <section className="mx-auto max-w-5xl px-5 pb-16 sm:pb-24">
      <h2 className="mb-3 text-2xl font-bold text-ink sm:text-3xl">
        Enrolment rarely fails loudly. It leaks.
      </h2>
      <p className="mb-10 max-w-2xl text-muted">
        Three quiet failures cost centres more than any ad budget ever wins
        back.
      </p>
      <div className="grid gap-5 sm:grid-cols-3">
        {PROBLEMS.map((p) => (
          <div
            key={p.title}
            className="rounded-2xl border border-line bg-paper p-6"
          >
            <h3 className="text-lg font-bold text-ink">{p.title}</h3>
            <p className="mt-3 text-muted">{p.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Credibility() {
  return (
    <section className="mx-auto max-w-5xl px-5 py-16 sm:py-24">
      <p className="mb-6 text-center text-sm uppercase tracking-widest text-muted">
        Placeholder — swap in real centres once you have permission
      </p>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="flex h-16 items-center justify-center rounded-lg border border-dashed border-line text-sm text-muted"
          >
            [ logo ]
          </div>
        ))}
      </div>
      <blockquote className="mx-auto mt-10 max-w-2xl rounded-2xl border border-dashed border-line p-6 text-center text-muted">
        “[ Testimonial placeholder — a real quote from a centre owner goes here
        once approved. ]”
      </blockquote>
    </section>
  );
}

export function ComplianceSection() {
  return (
    <section className="bg-panel">
      <div className="mx-auto max-w-3xl px-5 py-16 sm:py-20">
        <h2 className="text-2xl font-bold text-ink sm:text-3xl">
          A note on WhatsApp and the DNC Registry
        </h2>
        <p className="mt-4 text-muted">
          Messaging parents on WhatsApp is effective — and in Singapore it is
          regulated. The Personal Data Protection Act's Do Not Call provisions
          apply to marketing messages, including those sent over WhatsApp.
        </p>
        <p className="mt-4 text-muted">
          Capturing a clear marketing opt-in at registration, screening your
          contact list against the DNC Registry before broadcasts, and offering
          an easy opt-out keeps your outreach both effective and compliant. The
          audit flags which of these you're missing — it does not put a dollar
          figure on compliance, because the risk there isn't a leak, it's a
          fine.
        </p>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="mx-auto max-w-5xl px-5 py-12">
      <div className="flex flex-col justify-between gap-4 border-t border-line pt-8 text-sm text-muted sm:flex-row">
        <p className="font-semibold text-ink">The Enrolment Leak Audit</p>
        <p>
          Questions? <span className="text-ink">hello@[your-domain]</span>{" "}
          · © 2026
        </p>
      </div>
    </footer>
  );
}
