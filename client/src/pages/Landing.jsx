import { Link } from 'react-router-dom';
import './Landing.css';

const Landing = () => {
  return (
    <div className="landing-page">
      <header className="landing-hero">
        <div className="hero-overlay">
          <div className="hero-content">
            <div className="logo-row">
              <img src="/wasteless-logo.png" alt="Wasteless" style={{ height: '36px', width: 'auto' }} />
              <h1>Wasteless</h1>
            </div>
            <p className="hero-sub">Track your food, reduce waste, and save money with intelligent expiry alerts.</p>
            <div className="hero-ctas">
              <Link to="/register" className="btn primary">Get Started</Link>
              <Link to="/login" className="btn outline">Sign In</Link>
            </div>
          </div>
        </div>
      </header>

      <main className="landing-main">
        <section className="features">
          <div className="container">
            <h2>Features that save food</h2>
            <div className="feature-grid">
              <div className="feature">
                <h3>Inventory Tracking</h3>
                <p>Add items quickly and see everything in one place.</p>
              </div>
              <div className="feature">
                <h3>Expiry Alerts</h3>
                <p>Get notified 7 days before expiry so nothing goes to waste.</p>
              </div>
              <div className="feature">
                <h3>Quick Actions</h3>
                <p>Mark items used or wasted directly from your email reminders.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="how-it-works">
          <div className="container">
            <h2>How it works</h2>
            <ol className="steps">
              <li>Add items with expiry dates.</li>
              <li>Receive alerts 7 days before expiry.</li>
              <li>Confirm whether you used or wasted the item via email.</li>
            </ol>
          </div>
        </section>

        <footer className="landing-footer">
          <div className="container">
            <p>© {new Date().getFullYear()} Wasteless — Built to reduce food waste.</p>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default Landing;
