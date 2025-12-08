import React from 'react';
import { useNavigate } from 'react-router-dom';
import Logo from '../Logo.png';
import './HomePage.css';

const tours = [
  {
    title: 'Big Ben',
    location: 'London',
    image: 'https://images.unsplash.com/photo-1434873740857-1bc5653afda8?auto=format&fit=crop&w=900&q=60'
  },
  {
    title: 'Paris',
    location: 'France',
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=900&q=60'
  },
  {
    title: 'Bali',
    location: 'Indonesia',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=60'
  },
  {
    title: 'Phetchabun',
    location: 'Thailand',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=60'
  },
  {
    title: 'Sydney',
    location: 'Australia',
    image: 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=1100&q=60'
  },
  {
    title: 'Wuxi',
    location: 'China',
    image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=60'
  }
];

const features = [
  {
    icon: '🧳',
    title: 'Trip Planning',
    copy: 'Create and organize trips with destinations, travel dates, and transport details in a single board.'
  },
  {
    icon: '📅',
    title: 'Itinerary Builder',
    copy: 'Plan daily activities effortlessly and keep your travel schedule crystal clear.'
  },
  {
    icon: '💰',
    title: 'Smart Budget Tracking',
    copy: 'Set budgets per trip and monitor spending by category with real-time totals.'
  },
  {
    icon: '📊',
    title: 'Visual Insights',
    copy: 'View spending trends through minimalist charts and keep progress at a glance.'
  }
];

const reviews = [
  {
    quote:
      'TripWise kept our family itinerary on track. Budget alerts and route tips saved us hours of chaos.',
    name: 'John Deep',
    avatar: 'https://images.unsplash.com/photo-1504593811423-6dd665756598?auto=format&fit=crop&w=200&q=60'
  },
  {
    quote:
      'From Paris to Bali, everything lived in one place. The app feels like a calm travel concierge.',
    name: 'Ally Gomez',
    avatar: 'https://images.unsplash.com/photo-1521119989659-a83eee488004?auto=format&fit=crop&w=200&q=60'
  },
  {
    quote:
      'Loved the intuitive search and gorgeous UI. Sharing plans with friends was effortless.',
    name: 'Alex Bugg',
    avatar: 'https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=200&q=60'
  }
];

const heroCards = [
  'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=500&q=60',
  'https://images.unsplash.com/photo-1483683804023-6ccdb62f86ef?auto=format&fit=crop&w=500&q=60',
  'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=500&q=60'
];

const HomePage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="home-page">
      <header className="home-hero">
        <div className="hero-gradient" />
        <div className="hero-gradient hero-gradient--accent" />
        <nav className="login-nav">
          <img src={Logo} alt="TripWise" className="nav-logo" />
          <div className="nav-links">
            <button type="button" className="nav-btn" onClick={() => navigate('/')}>Home</button>
            <button type="button" className="nav-btn" onClick={() => navigate('/about')}>About</button>
            <button type="button" className="nav-btn" onClick={() => navigate('/login')}>Login</button>
            <button type="button" className="nav-btn nav-btn--filled" onClick={() => navigate('/register')}>
              Register
            </button>
          </div>
        </nav>

        <div className="hero-body">
          <div className="hero-content">
            <div className="pill">Know before you go</div>
            <h1>Traveling opens the door to creating memories.</h1>
            <p>
              Plan immersive trips with curated tours, collaborative itineraries, smart budgets, and reviews from
              travelers worldwide. TripWise keeps every detail serene and stylish.
            </p>
            <div className="search-bar">
              <div className="search-item">
                <span className="label">Location</span>
                <input placeholder="Where are you going?" />
              </div>
              <div className="search-item">
                <span className="label">Distance</span>
                <input placeholder="Distance km" />
              </div>
              <div className="search-item">
                <span className="label">Max People</span>
                <input placeholder="0" type="number" min="0" />
              </div>
              <button type="button" className="search-cta">Search</button>
            </div>
          </div>
          <div className="hero-media">
            {heroCards.map((card, idx) => (
              <div key={card} className={`media-card media-card--${idx}`}>
                <img src={card} alt="Destination" />
              </div>
            ))}
          </div>
        </div>
      </header>

      <section className="tours-section" id="tours">
        <div className="section-intro">
          <div className="pill">Explore</div>
          <h2>Explore Amazing Destinations</h2>
        </div>
        <div className="tours-grid">
          {tours.map(tour => (
            <article key={tour.title} className="tour-card" style={{ backgroundImage: `url(${tour.image})` }}>
              <div className="tour-overlay">
                <span>{tour.title}</span>
                <strong>{tour.location}</strong>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="features-section">
        <div className="section-intro">
          <div className="pill">Best Choice</div>
          <h2>Why Choose TripWise?</h2>
        </div>
        <div className="features-grid">
          {features.map(feature => (
            <article key={feature.title} className="feature-card">
              <div className="feature-icon">{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="reviews-section">
        <div className="section-intro">
          <div className="pill">Review</div>
          <h2>Trusted by travelers worldwide</h2>
        </div>
        <div className="reviews-grid">
          {reviews.map(review => (
            <article key={review.name} className="review-card">
              <p className="quote">“{review.quote}”</p>
              <div className="reviewer">
                <img src={review.avatar} alt={review.name} />
                <div>
                  <strong>{review.name}</strong>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <footer className="login-footer">
        <div className="footer-shell">
          <div className="footer-brand">
            <div className="footer-logo">
              <img src={Logo} alt="TripWise footer logo" />
            </div>
            <p>
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Commodi, enim.
            </p>
            <div className="footer-social">
              <button aria-label="YouTube">Yt</button>
              <button aria-label="Twitter">Tw</button>
              <button aria-label="Facebook">Fb</button>
              <button aria-label="Instagram">Ig</button>
            </div>
            <p className="footer-copy">© 2025 TripWise_designs. All Rights Reserved</p>
          </div>

          <div className="footer-column">
            <h4>Discover</h4>
            <button type="button" className="footer-link" onClick={() => navigate('/')}>Home</button>
            <button type="button" className="footer-link" onClick={() => navigate('/about')}>About</button>
            <button type="button" className="footer-link" onClick={() => navigate('/tours')}>Tours</button>
          </div>

          <div className="footer-column">
            <h4>Quick Links</h4>
            <button type="button" className="footer-link" onClick={() => navigate('/gallery')}>Gallery</button>
            <button type="button" className="footer-link" onClick={() => navigate('/login')}>Login</button>
            <button type="button" className="footer-link" onClick={() => navigate('/register')}>Register</button>
          </div>

          <div className="footer-column footer-contact">
            <h4>Contact</h4>
            <div className="contact-row">
              <span className="contact-label">Phone :</span>
              <span className="contact-value">000 222 00222</span>
            </div>
            <div className="contact-row">
              <span className="contact-label">Address :</span>
              <span className="contact-value">Lorem ipsum 123</span>
            </div>
            <div className="contact-row">
              <span className="contact-label">Email :</span>
              <span className="contact-value">info@tripwise.com</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
