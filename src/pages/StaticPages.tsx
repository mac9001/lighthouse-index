import { Link } from 'react-router-dom';
import { dataset } from '../data/db';

const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL ?? 'maciej.ciupa@dinoindex.fun';

export function AboutPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Reference Charter &amp; Methodology</p>
        <h1>About Lighthouses Index</h1>
        <p>
          Lighthouses Index is an open-data global reference atlas profiling{' '}
          <strong>{dataset.counts.lighthouses} iconic coastal, wave-swept rock, and Great Lakes lighthouses</strong>{' '}
          across <strong>{dataset.counts.countries} countries</strong> and seven maritime regions. Built as part of the{' '}
          <a href="https://mainindex.fun">mainindex.fun</a> network, it documents beacons as measurable optical and
          civil-engineering systems—not just coastal postcards.
        </p>

        <h2>Normalized Relational Dataset</h2>
        <p>
          Every lighthouse originates inside structured CSV seed tables compiled into SQLite with strict foreign-key
          and numeric range checks via Node 22 <code>node:sqlite</code>. Records distinguish structural tower height
          from focal plane elevation above mean high water, nominal luminous range in nautical miles, IALA flash
          characteristics, Fresnel lens order, historical era, operational status, build and automation years, UNESCO
          status, Wikipedia references, and WGS-84 coordinates. Every lookup category—seven coastal regions, six
          structural architectures, seven lens classes, five eras, four operational statuses, and {dataset.counts.countries}{' '}
          countries—is populated and strictly verified during every automated build.
        </p>

        <h2>Live IALA Flash-Pattern Engine &amp; Accessibility</h2>
        <p>
          Every card, detail dossier, and side-by-side comparison translates standard IALA notation (such as{' '}
          <code>Fl(2) W 15s</code>, <code>Oc(2+1) W 12s</code>, <code>Iso W 4s</code>, <code>Q W</code>, and{' '}
          <code>Al WR 30s</code>) into accurate lit-and-eclipse phase timing strips. Animations run strictly via the Web
          Animations API on compositor-friendly properties, pause smoothly on detail pages with an explicit Play/Pause
          control, cap visual quick-flash speeds well below 3 flashes per second for visual safety, and render crisp
          static phase diagrams whenever <code>prefers-reduced-motion: reduce</code> is enabled.
        </p>

        <h2>Horizon-Range Calculator, Mapping &amp; Network Links</h2>
        <p>
          Interactive range estimates use the standard maritime formula{' '}
          <code>D = 2.08 &times; (&radic;h_focal + &radic;h_observer)</code> nautical miles accounting for average
          atmospheric refraction (<code>k &approx; 1.08</code>), illustrating the interplay between cliffside elevation,
          observer eye height from beach to bridge wing, and lamp brightness. Global and regional coastal maps render
          client-side from public-domain Natural Earth 110m geometry via <code>d3-geo</code> and{' '}
          <code>topojson-client</code>, with direct links to OpenStreetMap and Wikipedia for deeper exploration.
          Curated cross-links connect overlapping stations to Landmark Index, Castle Index, and Shipwreck Index.
        </p>

        <h2>Educational Purpose &amp; Maintenance</h2>
        <p>
          This atlas is curated strictly for historical study, architectural comparison, and coastal geography
          enthusiasts; it is never intended as a live maritime navigation resource. Notice an updated light
          characteristic, lens restoration, or automation date? Please reach out via our{' '}
          <Link to="/contact/">Contact page</Link> or browse the complete{' '}
          <Link to="/lighthouses/">100-beacon directory</Link>.
        </p>
      </article>
    </div>
  );
}

export function ContactPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Corrections &amp; Nominations</p>
        <h1>Contact Lighthouses Index</h1>
        <p>
          We welcome updates to IALA light characteristics, LED optic conversions, restoration statuses, tower or focal
          heights, broken cross-links, and nominations for notable coastal, riverine, Great Lakes, or offshore rock
          beacons worldwide. Because coastal agencies regularly modernize fog signals, replace historic lamps with solar
          LED units, or shift station access, reader reports help keep our reference records accurate.
        </p>
        <h2>How to Reach Us</h2>
        <ul>
          <li>
            Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </li>
          <li>
            GitHub Issues:{' '}
            <a href="https://github.com/mac9001/lighthouse-index/issues" target="_blank" rel="noreferrer">
              mac9001/lighthouse-index
            </a>
          </li>
        </ul>
        <h2>What Helps Speed Up Verification</h2>
        <p>
          Every page across Lighthouses Index builds deterministically from our normalized CSV tables under{' '}
          <code>db/seed/</code>. To help us review and verify a correction quickly, please include the lighthouse URL
          slug (for example, <code>eddystone-lighthouse</code>), the specific field requiring update (such as{' '}
          <code>light_characteristic</code>, <code>flash_period_s</code>, <code>range_nm</code>,{' '}
          <code>focal_height_m</code>, <code>automated_year</code>, or <code>lens_class_id</code>), and a public
          authoritative source such as an Admiralty List of Lights, U.S. Coast Guard Light List, Trinity House station
          profile, Canadian List of Lights, or national maritime agency bulletin.
        </p>
        <h2>Editorial Scope &amp; Inclusion Guidelines</h2>
        <p>
          Lighthouses Index focuses on historically or architecturally significant permanent masonry, granite, brick,
          cast-iron, timber, and sculpted concrete lighthouses across global coasts and Great Lakes basins. Automated
          steel skeleton harbor poles, floating buoys, temporary range marks, and private decorative replicas fall
          outside the scope of this 100-beacon atlas, though we welcome nominations from underrepresented regions across
          Africa, Latin America, Asia, and Oceania for future editions.
        </p>
        <h2>Data Network &amp; Privacy</h2>
        <p>
          Feedback is reviewed in periodic batches alongside sibling projects across the{' '}
          <a href="https://mainindex.fun">mainindex.fun</a> reference network, including Landmark Index, Castle Index,
          and Shipwreck Index. All correspondence sent by email is used solely to evaluate and answer your submission;
          we never sell, share, or enroll reader addresses in mailing lists. Remember that this website is strictly an
          educational reference and must never be used for active marine navigation. Read our{' '}
          <Link to="/privacy/">Privacy Policy</Link> and <Link to="/terms/">Terms of Use</Link> for full details, or
          explore the <Link to="/lighthouses/">complete lighthouse directory</Link>.
        </p>
      </article>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Site Policies</p>
        <h1>Privacy Policy</h1>
        <p>
          <em>Last updated: December 2026.</em>
        </p>
        <p>
          Lighthouses Index is a static informational reference website operated as part of the{' '}
          <a href="https://mainindex.fun">mainindex.fun</a> network. We do not offer user accounts, login portals,
          comment sections, interactive checkout flows, or personal data collection forms anywhere inside the site
          interface. All beacon filtering, flash-pattern simulation, comparison views, and horizon-range calculations
          execute locally inside your web browser.
        </p>
        <h2>Log Files &amp; Hosting Infrastructure</h2>
        <p>
          Our static HTML pages, stylesheets, bundled JavaScript, and Natural Earth vector map assets are delivered
          through Cloudflare Workers static assets. Like virtually all modern web hosts, Cloudflare may process standard
          transient network metadata—including IP addresses, requested URLs, browser user-agent strings, referral
          headers, and timestamps—strictly to deliver pages reliably, prevent abusive or automated attack traffic,
          diagnose delivery errors, and maintain network security.
        </p>
        <h2>Analytics &amp; Advertising Services</h2>
        <p>
          When enabled via build-time environment variables on the production domain, this website may load Google Tag
          Manager, Google Analytics 4, and Google AdSense. Those third-party services may place cookies or read local
          browser identifiers to measure aggregate page visits, improve reference coverage, and display contextual or
          personalized advertisements under Google’s own privacy policies. Readers can control, restrict, or clear
          cookies directly within browser privacy settings or manage ad personalization preferences through Google’s
          account controls.
        </p>
        <h2>External Reference Links</h2>
        <p>
          Lighthouse dossiers include outbound links to Wikipedia, OpenStreetMap, GitHub, and companion sites within
          the mainindex.fun network. Selecting an external link takes you to a separate origin governed by that
          service’s independent privacy policy and terms of service. We do not control third-party cookies or data
          collection outside our domain.
        </p>
        <h2>Children’s Privacy, Regional Rights &amp; Contact</h2>
        <p>
          Because Lighthouses Index maintains no user profiles, uploads, or newsletter subscriptions, we do not
          knowingly collect personal information from children. Visitors located in jurisdictions with privacy statutes
          such as the EEA, United Kingdom, or California may block third-party cookies directly via browser settings or
          request deletion of any voluntary correction emails sent to us. If you email us about a lighthouse update or
          technical issue, your address and message are retained solely to respond and verify the cited historical
          record. We may revise this policy when hosting or analytics configurations change, updating the date at the
          top of this page. Questions may be sent via our <Link to="/contact/">Contact page</Link>.
        </p>
      </article>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Site Policies</p>
        <h1>Terms of Use</h1>
        <p>
          <em>Last updated: December 2026.</em>
        </p>
        <p>
          Welcome to Lighthouses Index. By accessing or browsing this website, you agree to use its contents solely for
          lawful educational, historical, architectural, travel-planning, and informational reference purposes. If you
          do not agree with these terms, please discontinue use of the site.
        </p>
        <h2>CRITICAL: Not For Maritime Navigation</h2>
        <p>
          <strong>Never use Lighthouses Index for real-world marine navigation or vessel routing.</strong> Coastal
          aids to navigation change frequently because of storm damage, structural stabilization, LED optic conversions,
          temporary outages, altered sector boundaries, or official decommissioning. Animated flash patterns and
          horizon-range estimates are illustrative simulations only. Always consult official hydrographic charts,
          Notices to Mariners, and national Coast Guard, Trinity House, or Admiralty light lists when operating any
          watercraft or planning sea passages.
        </p>
        <h2>Accuracy, Measurements &amp; Sources</h2>
        <p>
          Tower heights, focal plane elevations, nominal luminous ranges, foundation dates, automation years, lens
          orders, and historical summaries are synthesized from public maritime agencies and encyclopedic records for
          comparative study. Published references occasionally vary based on measurement methodology—for example,
          measuring masonry shafts versus lightning finials, mean high water versus mean sea level, or differing
          meteorological visibility assumptions—so values should be treated as informed reference figures rather than
          certified engineering surveys.
        </p>
        <h2>Site Safety &amp; Coastal Access</h2>
        <p>
          Lighthouses Index does not provide live opening hours, guided climb reservations, tidal causeway windows, or
          cliff-safety advisories. Always confirm access permissions, weather warnings, and structural closures with
          local parks, heritage trusts, or maritime authorities before visiting any coastal beacon or offshore island.
        </p>
        <h2>Intellectual Property, Reuse &amp; Limitation of Liability</h2>
        <p>
          The website source code is licensed under the MIT License (Copyright &copy; 2026 Maciej / mac9001). Natural
          Earth map geometries are in the public domain, and compiled historical facts draw from public knowledge. You
          may link freely to any route or dossier, quote brief factual excerpts with clear attribution, or review the
          repository for educational purposes. Automated scraping that degrades hosting performance or misrepresents
          simulated diagrams as official maritime publications is prohibited. This website is provided “as is” without
          warranties of any kind, express or implied. Send inquiries via our <Link to="/contact/">Contact page</Link>,
          or review our <Link to="/privacy/">Privacy Policy</Link> and <Link to="/about/">About page</Link>.
        </p>
      </article>
    </div>
  );
}
