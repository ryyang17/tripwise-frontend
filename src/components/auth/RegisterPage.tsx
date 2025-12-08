import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { register } from '../../services/authService';
import Logo from '../../Logo.png';
import './RegisterPage.css';

const RegisterPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(username, email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Registratie mislukt');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-hero">
        <div className="hero-background" />
        <div className="hero-splash hero-splash--sun" />
        <div className="hero-splash hero-splash--wave" />
        <div className="register-card">
          <img src={Logo} alt="TripWise logo" className="register-card__logo" />
          <div className="register-card__welcome">
            <p className="overline">Create An Account</p>
            <h1>Join TripWise today</h1>
            <p className="terms">
              By creating an account, you agree to our Privacy Policy and Terms of Use.
            </p>
          </div>
          <form className="register-form" onSubmit={handleSubmit}>
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
              disabled={loading}
            />

            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              disabled={loading}
            />

            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              disabled={loading}
            />

            <button className="primary-btn" type="submit" disabled={loading}>
              {loading ? 'Bezig met registreren...' : 'Register'}
            </button>
          </form>
          {error && <div className="login-error">{error}</div>}
          <div className="register-back-home">
            <button type="button" onClick={() => navigate('/')}>Back to Home</button>
          </div>
          <div className="register-login-cta">
            <span>Already have an account?</span>
            <button type="button" onClick={() => navigate('/login')}>Login</button>
          </div>
        </div>
      </div>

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

export default RegisterPage;
