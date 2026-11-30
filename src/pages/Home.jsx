import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();

  return (
    <main>
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">A better community starts with us</span>
            <h1>See a problem?<br /><span>Speak up.</span></h1>
            <p>Report local issues, keep track of progress and help make your neighbourhood a better place to live.</p>
            <div className="hero-actions">
              <Link to={user ? "/create-report" : "/register"} className="button">Report a problem <span>→</span></Link>
              <Link to="/reports" className="button button-ghost">Explore reports</Link>
            </div>
            <div className="hero-note"><span className="note-dot"></span> Your voice can make a difference.</div>
          </div>
          <div className="hero-art">
            <div className="hero-photo">
              <div className="photo-label"><span className="live-dot"></span> Community action</div>
            </div>
            <div className="floating-card">
              <div className="floating-icon">✓</div>
              <div><strong>Every report matters</strong><small>Make local issues visible</small></div>
            </div>
            <div className="decor-circle"></div>
          </div>
        </div>
      </section>

      <section className="section how-section">
        <div className="section-heading">
          <span className="eyebrow">Simple steps, real impact</span>
          <h2>How it works</h2>
          <p>It only takes a few steps to bring a community issue to attention.</p>
        </div>
        <div className="steps-grid">
          <div className="step-card"><span className="step-number">01</span><div className="step-icon">◎</div><h3>Spot an issue</h3><p>Notice a pothole, water leak, broken light or another local problem.</p></div>
          <div className="step-card"><span className="step-number">02</span><div className="step-icon">↥</div><h3>Submit a report</h3><p>Add a short description, location and a photo to help explain the issue.</p></div>
          <div className="step-card"><span className="step-number">03</span><div className="step-icon">✓</div><h3>Track progress</h3><p>Check the report status and see when an issue has been marked resolved.</p></div>
        </div>
      </section>

      <section className="callout section">
        <div><span className="eyebrow">Take the first step</span><h2>Let's improve our community together.</h2><p>Small actions can help bring attention to problems that matter.</p></div>
        <Link to={user ? "/create-report" : "/register"} className="button button-light">Get started →</Link>
      </section>
    </main>
  );
}
