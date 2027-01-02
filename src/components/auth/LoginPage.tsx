import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getLastLoggedUser } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import Logo from '../../Logo.png';
import './LoginPage.css';

const SLOW_LOGIN_DELAY_MS = 3000;

const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [slowLogin, setSlowLogin] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  // Auto-fill with last logged user for easier testing
  useEffect(() => {
    const lastUser = getLastLoggedUser();
    if (lastUser) {
      setUsername(lastUser.username);
      console.log('Last logged user:', lastUser);
    }
  }, []);

  // Explain the wait when the server has to wake up first
  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setSlowLogin(true), SLOW_LOGIN_DELAY_MS);
    return () => {
      clearTimeout(timer);
      setSlowLogin(false);
    };
  }, [loading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      // Navigate to dashboard after successful login
      navigate('/dashboard', { replace: true });
    } catch (err: any) {
      // Toon een duidelijke foutmelding als de sessie verlopen is of refresh token ontbreekt
      const msg = err.message ? err.message.toLowerCase() : '';
      if (
        msg.includes('sessie is verlopen') ||
        msg.includes('inloggegevens zijn onjuist') ||
        msg.includes('refresh token not found')
      ) {
        setError('Your username or password is incorrect. Please try again.');
      } else {
        setError(err.message || 'Login mislukt');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-hero">
        <div className="hero-background" />
        <div className="hero-splash hero-splash--sun" />
        <div className="hero-splash hero-splash--wave" />
        <div className="login-card">
          <img src={Logo} alt="TripWise logo" className="login-card__logo" />
          <div className="login-card__welcome">
            <p className="overline">Welcome</p>
            <h1>Login</h1>
          </div>
          <form className="login-form" onSubmit={handleSubmit}>
            <label htmlFor="username" className="input-label">Username</label>
            <input
              id="username"
              className="input"
              type="text"
              placeholder="Enter email or username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
              disabled={loading}
            />
            <label htmlFor="password" className="input-label">Password</label>
            <input
              id="password"
              className="input"
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              disabled={loading}
            />
            <div className="login-form__aux">
              <button
                type="button"
                className="text-link"
                onClick={() => navigate('/forgot-password')}
              >
                Forgot your password?
              </button>
            </div>
            <button className="primary-btn" type="submit" disabled={loading}>
              {loading ? 'Logging...' : 'Login'}
            </button>
          </form>
          {slowLogin && (
            <div className="login-waiting" role="status">
              The server is starting up, please wait. This can take up to a minute.
            </div>
          )}
          {error && <div className="login-error">{error}</div>}
          <div className="login-register">
            <span>Don’t have account?</span>
            <button type="button" onClick={() => navigate('/register')}>
              Register Now
            </button>
          </div>
          <div className="login-back-home">
            <button type="button" onClick={() => navigate('/')}>Back to Home</button>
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

export default LoginPage;
