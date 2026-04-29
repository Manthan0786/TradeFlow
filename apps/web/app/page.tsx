export default function Home() {
  return (
    <main>
      <div className="desktopOnly">
        <header className="hero" aria-labelledby="hero-title">
          <nav className="topNav">
            <p className="logo">TradeFlow</p>
            <a className="ghostLink" href="#cta">
              Mobile App
            </a>
          </nav>
          <div className="heroContent">
            <div>
              <p className="heroKicker">Skill exchange, made fair</p>
              <h1 id="hero-title">Trade skills, not money, with complete trust.</h1>
              <p className="heroLead">
                TradeFlow helps people exchange real-world skills in one structured flow,
                so both sides know what is offered, what is delivered, and when it is done.
              </p>
              <div className="heroActions">
                <a className="buttonPrimary" href="#cta">
                  Join Waitlist
                </a>
                <a className="buttonText" href="#problem">
                  Why this matters
                </a>
              </div>
            </div>
            <figure className="heroImageWrap">
              <img
                className="heroImage"
                src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1400&q=80"
                alt="People collaborating and exchanging expertise"
              />
            </figure>
          </div>
        </header>

        <section className="storySection mission" id="mission" aria-labelledby="mission-title">
          <p className="sectionEyebrow">Mission</p>
          <h2 id="mission-title">Build the most trusted skill-trade network for everyday people.</h2>
          <p>
            Trading skills should feel safe and simple. TradeFlow creates a clear agreement
            between people so a designer can trade with a developer, a tutor can trade with
            an editor, and value is exchanged fairly.
          </p>
          <div className="bulletColumns">
            <p>Clear offers and expectations before work starts.</p>
            <p>Milestone-based progress so both sides stay aligned.</p>
            <p>Trusted completion flow with mutual confirmation.</p>
          </div>
          <figure className="inlineImageWrap">
            <img
              className="inlineImage"
              src="https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1400&q=80"
              alt="Team discussing and exchanging skills"
            />
          </figure>
        </section>

        <section className="storySection skills" aria-labelledby="skills-title">
          <p className="sectionEyebrow">Skill Categories</p>
          <h2 id="skills-title">From electricians to tutors, trade practical skills with confidence.</h2>
          <p>
            TradeFlow supports real-world exchanges across technical, creative, home, and
            learning skills.
          </p>
          <div className="skillGallery">
            <figure>
              <img
                src="https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=1200&q=80"
                alt="Electrician working on a panel"
              />
              <figcaption>Electrical work</figcaption>
            </figure>
            <figure>
              <img
                src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1200&q=80"
                alt="Plumber repairing sink pipes"
              />
              <figcaption>Home repair</figcaption>
            </figure>
            <figure>
              <img
                src="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80"
                alt="Person teaching skills with laptop"
              />
              <figcaption>Coaching and tutoring</figcaption>
            </figure>
          </div>
        </section>

        <section className="storySection vision" id="vision" aria-labelledby="vision-title">
          <p className="sectionEyebrow">Vision</p>
          <h2 id="vision-title">A world where skills become a trusted currency.</h2>
          <div className="visionTrack">
            <article>
              <span>Now</span>
              <p>Make skill-trade agreements simple and transparent on mobile.</p>
            </article>
            <article>
              <span>Next</span>
              <p>Help people build repeatable exchange partnerships by category.</p>
            </article>
            <article>
              <span>Future</span>
              <p>Become the default platform for local and global skill exchange.</p>
            </article>
          </div>
        </section>

        <section className="storySection problem" id="problem" aria-labelledby="problem-title">
          <div>
            <p className="sectionEyebrow">The Problem</p>
            <h2 id="problem-title">Skill swaps today are informal, risky, and hard to track.</h2>
            <p>
              People currently rely on chat threads, vague promises, and manual follow-up
              when exchanging skills. Without structure, trust breaks down quickly.
            </p>
            <ul className="cleanList">
              <li>Unclear scope of work on both sides.</li>
              <li>No shared timeline or milestone visibility.</li>
              <li>Disputes over completion with no standard process.</li>
            </ul>
          </div>
          <aside className="glassPanel" aria-label="Illustrative signal panel">
            <p>Exchange Readiness</p>
            <h3>74%</h3>
            <div className="panelLine">
              <span>Skill Match</span>
              <strong>Strong</strong>
            </div>
            <div className="panelLine">
              <span>Timeline Fit</span>
              <strong>Good</strong>
            </div>
            <div className="panelLine">
              <span>Trust Score</span>
              <strong>Verified</strong>
            </div>
          </aside>
        </section>

        <section className="storySection cta" id="cta" aria-labelledby="cta-title">
          <p className="sectionEyebrow">Start Today</p>
          <h2 id="cta-title">Get early access to TradeFlow on mobile.</h2>
          <p>We are onboarding focused early users now.</p>
          <div className="heroActions">
            <a className="buttonPrimary" href="https://example.com" target="_blank" rel="noreferrer">
              Join Waitlist
            </a>
            <a className="buttonText" href="mailto:hello@tradeflow.app">
              Contact Team
            </a>
          </div>
        </section>
      </div>

      <section className="mobileFallback" aria-label="Mobile fallback">
        <h1>TradeFlow is built for skill exchange on mobile</h1>
        <p>
          This page is optimized for desktop storytelling. Join the waitlist and we will
          send mobile access for skill trading.
        </p>
        <a className="buttonPrimary" href="https://example.com" target="_blank" rel="noreferrer">
          Join Waitlist
        </a>
      </section>
    </main>
  );
}
