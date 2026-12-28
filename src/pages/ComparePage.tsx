import { FaqAccordion } from '../components/FaqAccordion';
import { HorizonRangeCalculator } from '../components/HorizonRangeCalculator';
import { LighthouseComparer } from '../components/LighthouseComparer';
import { HOME_FAQS } from '../data/prose';

export function ComparePage() {
  return (
    <div className="container page-flow">
      <header className="group-header">
        <p className="eyebrow">Interactive Comparison &amp; Horizon Lab</p>
        <h1>Compare Any Two Lighthouses</h1>
        <p className="hero-lead">
          Place two coastal beacons side by side to synchronize their live IALA flash patterns from zero seconds,
          compare nominal luminous ranges, and inspect true-scale tower heights above sea level alongside cliffside
          focal planes.
        </p>
      </header>

      <LighthouseComparer />

      <HorizonRangeCalculator initialFocalHeightM={60} />

      <article className="editorial-card">
        <h2>Why Side-by-Side Comparison Reveals Coastal Engineering Trade-Offs</h2>
        <p>
          Comparing a flat-coast barrier giant like Cape Hatteras against an offshore reef spire like Fastnet or Ar-Men
          highlights two distinct traditions in marine architecture. Low coastal plains demand massive brick or iron
          towers just to push light above Earth’s curvature, whereas cliffside headlands like Cape Reinga or Cabo da
          Roca achieve sweeping 165-meter focal planes with compact masonry cylinders.
        </p>
        <p>
          Synchronized flash-pattern comparisons also show why maritime authorities assign distinct IALA rhythms to
          neighboring stations. In busy corridors like the English Channel or Oregon coast, unique group flashes such
          as <code>Fl(2) W 10s</code>, <code>Fl(3) R 15s</code>, and alternating white-and-red beams prevent crews from
          confusing one dangerous reef with another in poor nighttime visibility.
        </p>
      </article>

      <FaqAccordion items={HOME_FAQS} />
    </div>
  );
}
