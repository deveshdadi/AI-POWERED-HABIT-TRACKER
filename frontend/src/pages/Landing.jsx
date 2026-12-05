import { Link } from "react-router-dom";
import {
  Sparkles,
  ArrowRight,
  Target,
  Brain,
  ChartNoAxesCombined,
  CheckCircle2,
  Menu,
} from "lucide-react";

export default function Landing() {
  return (
    <div className="landing-page">

      <nav className="landing-nav">
        <Link to="/" className="landing-brand">
          <Sparkles size={23} />
          <span>DEV-HABITS</span>
        </Link>

        <div className="landing-links">
          <a href="#features">Features</a>
          <a href="#about">About</a>
        </div>

        <div className="landing-actions">
          <Link to="/login" className="login-link">Log in</Link>
          <Link to="/signup" className="primary-button">
            Get Started <ArrowRight size={16} />
          </Link>
        </div>
      </nav>

      <section className="hero-section">

        <div className="hero-content">

          <div className="hero-badge">
            <Sparkles size={14} />
            YOUR PERSONAL GROWTH COMPANION
          </div>

          <h1>
            Small Habits.
            <br />
            <span>Remarkable</span>
            <br />
            Transformations.
          </h1>

          <p>
            Build consistency, track your progress and discover
            what you're capable of. Your journey towards a better
            you starts with one small step.
          </p>

          <div className="hero-actions">
            <Link to="/signup" className="primary-button hero-button">
              Start Your Journey <ArrowRight size={18} />
            </Link>

            <Link to="/dashboard" className="secondary-button">
              Explore Dashboard
            </Link>
          </div>

          <div className="hero-trust">
            <CheckCircle2 size={16} />
            <span>Build better routines. One day at a time.</span>
          </div>

        </div>

        <div className="hero-visual">

          <div className="visual-glow"></div>

          <div className="floating-card main-preview">

            <div className="preview-heading">
              <div>
                <span>YOUR PROGRESS</span>
                <h3>Today's Overview</h3>
              </div>

              <Sparkles size={21} />
            </div>

            <div className="preview-progress">
              <div className="progress-circle">
                <strong>80%</strong>
                <span>Completed</span>
              </div>
            </div>

            <div className="preview-habits">

              <div>
                <CheckCircle2 />
                <span>Morning Workout</span>
                <small>Done</small>
              </div>

              <div>
                <CheckCircle2 />
                <span>Read 20 Pages</span>
                <small>Done</small>
              </div>

              <div>
                <Target />
                <span>Meditation</span>
                <small>Pending</small>
              </div>

            </div>

          </div>

          <div className="floating-card streak-card">
            <span>YOUR CURRENT STREAK</span>
            <h2>14 🔥</h2>
            <p>Days of consistency</p>
          </div>

        </div>

      </section>

      <section className="features-section" id="features">

        <div className="section-heading">
          <span>WHAT MAKES DEV-HABITS DIFFERENT</span>
          <h2>Everything you need to grow.</h2>
          <p>Simple tracking. Meaningful insights. Lasting change.</p>
        </div>

        <div className="features-grid">

          <div className="feature-card">
            <Target size={27} />
            <h3>Habit Tracking</h3>
            <p>Organize your daily routines and stay consistent with your goals.</p>
          </div>

          <div className="feature-card">
            <ChartNoAxesCombined size={27} />
            <h3>Progress Analytics</h3>
            <p>Understand your consistency through meaningful statistics and charts.</p>
          </div>

          <div className="feature-card">
            <Brain size={27} />
            <h3>AI Growth Coach</h3>
            <p>Receive personalized recommendations based on your actual progress.</p>
          </div>

        </div>

      </section>

      <section className="landing-cta" id="about">
        <Sparkles size={26} />
        <h2>Your next chapter starts today.</h2>
        <p>Stop waiting for motivation. Start building consistency.</p>
        <Link to="/signup" className="primary-button">
          Create Your Account <ArrowRight size={17} />
        </Link>
      </section>

      <footer className="landing-footer">
        DEV-HABITS © 2026 · Designed for growth.
      </footer>

    </div>
  );
}