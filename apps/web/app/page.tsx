const problemSignals = [
  "Barter agreements are usually made in DMs with no enforceable scope.",
  "People cannot verify if the other side actually delivered quality work.",
  "No neutral completion flow means disputes end in trust loss."
];

const missionPillars = [
  {
    title: "Skill contracts before work",
    detail: "Both sides lock deliverables, timelines, and exchange terms before the first task starts."
  },
  {
    title: "Proof at every milestone",
    detail: "Each milestone requires evidence and mutual check-in, so progress is visible to both parties."
  },
  {
    title: "Reputation from outcomes",
    detail: "Completed exchanges build portable trust history that improves future match quality."
  }
];

const visionTimeline = [
  {
    stage: "Now",
    detail: "Standardize one-to-one skill barter with contracts, milestone tracking, and completion confirmation."
  },
  {
    stage: "Next",
    detail: "Launch domain-specific exchange lanes (home services, creative, tutoring) with verified delivery signals."
  },
  {
    stage: "Future",
    detail: "Create a trusted skill-credit layer where proven contribution becomes measurable economic value."
  }
];

export default function Home() {
  return (
    <main className="siteShell">
      <div className="ambientGlow ambientGlowLeft" aria-hidden="true" />
      <div className="ambientGlow ambientGlowRight" aria-hidden="true" />

      <header className="hero" aria-labelledby="hero-title">
        <nav className="topNav">
          <a className="logo" href="#hero-title" aria-label="TradeFlow homepage">
            TradeFlow
          </a>
          <div className="navLinks">
            <a href="#problem">Problem</a>
            <a href="#mission">Mission</a>
            <a href="#vision">Vision</a>
            <a className="ghostCta" href="#cta">
              Get Access
            </a>
          </div>
        </nav>

        <div className="heroGrid">
          <div className="heroCopy">
            <p className="kicker">Skill Economy Infrastructure</p>
            <h1 id="hero-title">
              Trust infrastructure for real skill barter.
            </h1>
            <p className="heroLead">
              TradeFlow solves one hard problem: people want to exchange skills,
              but informal chat-based deals break because scope, proof, and
              completion are unclear. We bring structure and trust to every trade.
            </p>
            <div className="heroActions">
              <a className="primaryButton" href="#cta">
                Join Early Access
              </a>
              <a className="secondaryButton" href="#problem">
                Explore Vision
              </a>
            </div>
          </div>

          <figure className="heroVisual" aria-label="3D trust network concept">
            <div className="orbitalFrame">
              <div className="coreSphere" />
              <div className="ring ringOne" />
              <div className="ring ringTwo" />
              <div className="ring ringThree" />
              <div className="floatingCard cardTop">
                <p>Trust Score</p>
                <strong>Verified</strong>
              </div>
              <div className="floatingCard cardRight">
                <p>Exchange Match</p>
                <strong>92%</strong>
              </div>
              <div className="floatingCard cardBottom">
                <p>Milestone Sync</p>
                <strong>Live</strong>
              </div>
            </div>
          </figure>
        </div>
      </header>

      <section id="problem" className="panel problemPanel" aria-labelledby="problem-title">
        <p className="eyebrow">Problem</p>
        <h2 id="problem-title">Skill barter fails when agreements are informal.</h2>
        <div className="problemGrid">
          <p>
            People are willing to trade coding, design, repair, tutoring, and
            other high-value skills. But today most exchanges are negotiated in
            chat, tracked mentally, and settled by opinion. That creates scope
            creep, missed expectations, and broken trust.
          </p>
          <ul>
            {problemSignals.map((signal) => (
              <li key={signal}>{signal}</li>
            ))}
          </ul>
        </div>
      </section>

      <section id="mission" className="panel missionPanel" aria-labelledby="mission-title">
        <p className="eyebrow">Mission</p>
        <h2 id="mission-title">Turn informal swaps into trusted agreements.</h2>
        <div className="pillarGrid">
          {missionPillars.map((pillar) => (
            <article key={pillar.title} className="pillarCard">
              <h3>{pillar.title}</h3>
              <p>{pillar.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="vision" className="panel visionPanel" aria-labelledby="vision-title">
        <p className="eyebrow">Vision</p>
        <h2 id="vision-title">A world where delivered skill has measurable credibility.</h2>
        <div className="timeline">
          {visionTimeline.map((item) => (
            <article key={item.stage} className="timelineItem">
              <span>{item.stage}</span>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="cta" className="panel ctaPanel" aria-labelledby="cta-title">
        <p className="eyebrow">Early Access</p>
        <h2 id="cta-title">Be part of the first trusted skill-trade network.</h2>
        <p>
          We are onboarding early users who want dependable skill barter
          instead of risky, unstructured exchange.
        </p>
        <div className="heroActions">
          <a
            className="primaryButton"
            href="https://example.com"
            target="_blank"
            rel="noreferrer"
          >
            Join Waitlist
          </a>
          <a className="secondaryButton" href="mailto:hello@tradeflow.app">
            Contact Team
          </a>
        </div>
      </section>
    </main>
  );
}
