import { MotionConfig } from "framer-motion";
import {
  Hero,
  Problem,
  Credibility,
  ComplianceSection,
  Footer,
} from "./sections";
import { Quiz } from "./components/Quiz";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Hero />
      <Problem />

      <section id="quiz" className="scroll-mt-6 bg-panel py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-5">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <h2 className="text-2xl font-bold text-ink sm:text-3xl">
              The audit
            </h2>
            <p className="mt-2 text-muted">
              Ten questions, about three minutes. Nothing is shared, and you see
              your figure before any email.
            </p>
          </div>
          <Quiz />
        </div>
      </section>

      <Credibility />
      <ComplianceSection />
      <Footer />
    </MotionConfig>
  );
}
