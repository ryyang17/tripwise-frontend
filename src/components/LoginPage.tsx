import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getLastLoggedUser } from '../services/authService';
import { useAuth } from '../context/AuthContext';

const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.from?.pathname || '/dashboard';
  const { login } = useAuth();

  // Auto-fill with last logged user for easier testing
  useEffect(() => {
    const lastUser = getLastLoggedUser();
    if (lastUser) {
      setUsername(lastUser.username);
      console.log('Last logged user:', lastUser);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      // Navigate to dashboard after successful login
      navigate('/dashboard', { replace: true });
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const containerStyle: React.CSSProperties = {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
    padding: '20px'
  };

  const formStyle: React.CSSProperties = {
    background: 'white',
    padding: '40px',
    borderRadius: '12px',
    boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
    width: '100%',
    maxWidth: '400px'
  };

  const titleStyle: React.CSSProperties = {
    fontSize: '28px',
    fontWeight: 'bold',
    marginBottom: '30px',
    textAlign: 'center',
    color: '#333'
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '12px',
    marginBottom: '16px',
    border: '2px solid #e1e5e9',
    borderRadius: '8px',
    fontSize: '16px',
    transition: 'border-color 0.3s',
    color: '#333'
  };

  const buttonStyle: React.CSSProperties = {
    width: '100%',
    padding: '12px',
    backgroundColor: loading ? '#ccc' : '#764ba2',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: loading ? 'not-allowed' : 'pointer',
    transition: 'background-color 0.3s'
  };

  const errorStyle: React.CSSProperties = {
    color: '#e53e3e',
    backgroundColor: '#fed7d7',
    padding: '10px',
    borderRadius: '6px',
    marginTop: '16px',
    textAlign: 'center'
  };

  const linkStyle: React.CSSProperties = {
    textAlign: 'center',
    marginTop: '20px',
    color: '#764ba2',
    textDecoration: 'none',
    cursor: 'pointer'
  };

  return (
    <div style={containerStyle}>
      <div style={formStyle}>
        <h2 style={titleStyle}>Inloggen</h2>
        <form onSubmit={handleSubmit}>
          <input
            style={inputStyle}
            type="text"
            placeholder="Gebruikersnaam"
            value={username}
            onChange={e => setUsername(e.target.value)}
            required
            disabled={loading}
          />
          <input
            style={inputStyle}
            type="password"
            placeholder="Wachtwoord"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            disabled={loading}
          />
          <button 
            style={buttonStyle} 
            type="submit" 
            disabled={loading}
          >
            {loading ? 'Bezig met inloggen...' : 'Inloggen'}
          </button>
        </form>
        {error && <div style={errorStyle}>{error}</div>}
        <div style={linkStyle} onClick={() => navigate('/register')}>
          Nog geen account? Registreren
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
