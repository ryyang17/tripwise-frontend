import React from 'react';
import { useNavigate } from 'react-router-dom';
import Logo from '../Logo.png';
import './AboutPage.css';

const stats = [
  { value: '245K+', label: 'Trips coordinated with TripWise' },
  { value: '98%', label: 'Customer satisfaction score' },
  { value: '120+', label: 'Countries represented in itineraries' }
];

const values = [
  {
    title: 'Human-centered journeys',
    copy: 'We design every interaction with travelers, creators, and planners so the flow feels calm, collaborative, and empowering.'
  },
  {
    title: 'Financial clarity',
    copy: 'Smart budgets, shared expenses, and currency insights keep every traveler aligned on money without awkward spreadsheets.'
  },
  {
    title: 'Inspired collaboration',
    copy: 'Invite friends, sync travel docs, and keep everyone on the same page—no endless message threads required.'
  }
];

type QuickLink = {
  label: string;
  href?: string;
  action?: 'login' | 'register';
};

const discoverLinks = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Tours', href: '/#tours' }
];

const quickLinks: QuickLink[] = [
  { label: 'Gallery', href: '#gallery' },
  { label: 'Login', action: 'login' },
  { label: 'Register', action: 'register' }
];

const socialLinks = [
  { label: 'YouTube', abbr: 'Yt' },
  { label: 'Twitter', abbr: 'Tw' },
  { label: 'Facebook', abbr: 'Fb' },
  { label: 'Instagram', abbr: 'Ig' }
];

const AboutPage: React.FC = () => {
  const navigate = useNavigate();

  const handleQuickLink = (link: QuickLink) => {
    if (link.action === 'login') {
      navigate('/login');
      return;
    }
    if (link.action === 'register') {
      navigate('/register');
      return;
    }
    if (link.href) {
      if (link.href.startsWith('#')) {
        const target = document.querySelector(link.href);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
        return;
      }
      navigate(link.href);
    }
  };

  return (
    <div className="about-page">
      <header className="about-hero">
        <div className="hero-backdrop hero-backdrop--one" />
        <div className="hero-backdrop hero-backdrop--two" />
        <nav className="about-nav">
          <img src={Logo} alt="TripWise" className="about-nav__logo" />
          <div className="about-nav__links">
            <button type="button" className="about-nav__btn" onClick={() => navigate('/')}>Home</button>
            <button type="button" className="about-nav__btn about-nav__btn--active">About</button>
            <button type="button" className="about-nav__btn" onClick={() => navigate('/login')}>Login</button>
            <button
              type="button"
              className="about-nav__btn about-nav__btn--cta"
              onClick={() => navigate('/register')}
            >
              Register
            </button>
          </div>
        </nav>
        <div className="about-hero__grid">
          <div className="about-hero__content">
            <p className="about-eyebrow">About</p>
            <h1>Planning a trip should be as exciting as the journey itself.</h1>
            <p className="about-hero__copy">
              We are a passionate team of travel enthusiasts and technologists who believe stress-free planning unlocks braver
              adventures. TripWise blends smart budgeting, collaborative itineraries, and curated inspiration designed for modern
              explorers.
            </p>
            <div className="about-stats">
              {stats.map(stat => (
                <article key={stat.label} className="about-stat">
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </article>
              ))}
            </div>
          </div>
          <div className="about-hero__visual">
            <div className="visual-card visual-card--primary">
              <p>Who we are</p>
              <span>Strategy, design, engineering</span>
            </div>
            <div className="visual-card visual-card--secondary">
              <p>Mission</p>
              <span>Make planning simple, enjoyable, and worry-free.</span>
            </div>
            <div className="visual-card visual-card--accent">
              <p>Community</p>
              <span>Global travelers trading tips daily.</span>
            </div>
          </div>
        </div>
      </header>

      <main className="about-main">
        <section className="about-story" id="about">
          <article className="about-card">
            <p className="about-eyebrow">Who We Are?</p>
            <h2>We turn scattered plans into immersive journeys.</h2>
            <p>
              We are a passionate team of travel enthusiasts and tech developers who believe that planning a trip should be just as
              exciting as taking one. Our platform brings together tools to help travelers stay organized, stress-free, and inspired.
            </p>
          </article>
          <article className="about-card">
            <p className="about-eyebrow">Our Mission</p>
            <h2>Travel planning made worry-free.</h2>
            <p>
              Our mission is to make travel planning simple, enjoyable, and worry-free. We aim to empower every traveler to create
              unforgettable journeys while staying on top of their budget and plans with ease.
            </p>
          </article>
        </section>

        <section className="about-values" id="values">
          <div className="section-header">
            <p className="about-eyebrow">Core Values</p>
            <h2>How we build TripWise</h2>
          </div>
          <div className="values-grid">
            {values.map(value => (
              <article key={value.title} className="value-card">
                <h3>{value.title}</h3>
                <p>{value.copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="about-contact" id="contact">
          <div className="contact-card">
            <p>
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Commodi, enim.
            </p>
            <div className="social-buttons">
              {socialLinks.map(link => (
                <button type="button" key={link.label} aria-label={link.label}>
                  {link.abbr}
                </button>
              ))}
            </div>
            <p className="contact-card__copy">© 2025 TripWise_designs. All Rights Reserved</p>
          </div>
          <div className="contact-details">
            <div className="contact-item">
              <span className="contact-label">Phone :</span>
              <span className="contact-value">000 222 00222</span>
            </div>
            <div className="contact-item">
              <span className="contact-label">Address :</span>
              <span className="contact-value">Lorem ipsum 123</span>
            </div>
            <div className="contact-item">
              <span className="contact-label">Email :</span>
              <span className="contact-value">info@tripwise.com</span>
            </div>
          </div>
        </section>
      </main>

      <footer className="about-footer">
        <div className="footer-content">
          <div className="footer-brand">
            <div className="footer-logo">
              <img src={Logo} alt="TripWise footer" />
            </div>
            <p>
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Commodi, enim.
            </p>
            <div className="footer-social">
              {socialLinks.map(link => (
                <button type="button" key={link.label} aria-label={link.label}>
                  {link.abbr}
                </button>
              ))}
            </div>
            <p className="footer-copy">© 2025 TripWise_designs. All Rights Reserved</p>
          </div>

          <div className="footer-column">
            <h4>Discover</h4>
            {discoverLinks.map(link => (
              <a
                key={link.label}
                className="footer-link"
                href={link.href}
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="footer-column">
            <h4>Quick Links</h4>
            {quickLinks.map(link => (
              <button
                type="button"
                key={link.label}
                className="footer-link"
                onClick={() => handleQuickLink(link)}
              >
                {link.label}
              </button>
            ))}
          </div>

          <div className="footer-column footer-column--contact">
            <h4>Contact</h4>
            <div className="contact-item">
              <span className="contact-label">Phone :</span>
              <span className="contact-value">000 222 00222</span>
            </div>
            <div className="contact-item">
              <span className="contact-label">Address :</span>
              <span className="contact-value">Lorem ipsum 123</span>
            </div>
            <div className="contact-item">
              <span className="contact-label">Email :</span>
              <span className="contact-value">info@tripwise.com</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AboutPage;
