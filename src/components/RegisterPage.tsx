import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { register } from '../services/authService';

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


  // Inline styles grouped for clarity
  const styles = {
    container: {
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '20px',
    },
    form: {
      background: 'white',
      padding: '40px',
      borderRadius: '12px',
      boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
      width: '100%',
      maxWidth: '400px',
    },
    title: {
      fontSize: '28px',
      fontWeight: 'bold',
      marginBottom: '30px',
      textAlign: 'center' as React.CSSProperties['textAlign'],
      color: '#333',
    },
    input: {
      width: '100%',
      padding: '12px',
      marginBottom: '16px',
      border: '2px solid #e1e5e9',
      borderRadius: '8px',
      fontSize: '16px',
      transition: 'border-color 0.3s',
      color: '#333',
    },
    button: {
      width: '100%',
      padding: '12px',
      backgroundColor: loading ? '#ccc' : '#667eea',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      fontSize: '16px',
      fontWeight: 'bold',
      cursor: loading ? 'not-allowed' : 'pointer',
      transition: 'background-color 0.3s',
    },
    error: {
      color: '#e53e3e',
      backgroundColor: '#fed7d7',
      padding: '10px',
      borderRadius: '6px',
      marginTop: '16px',
      textAlign: 'center' as React.CSSProperties['textAlign'],
    },
    link: {
      textAlign: 'center' as React.CSSProperties['textAlign'],
      marginTop: '20px',
      color: '#667eea',
      textDecoration: 'none',
      cursor: 'pointer',
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.form}>
        <h2 style={styles.title}>Registreren</h2>
        <form onSubmit={handleSubmit}>
          <input
            style={styles.input}
            type="text"
            placeholder="Gebruikersnaam"
            value={username}
            onChange={e => setUsername(e.target.value)}
            required
            disabled={loading}
          />
          <input
            style={styles.input}
            type="email"
            placeholder="E-mail"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            disabled={loading}
          />
          <input
            style={styles.input}
            type="password"
            placeholder="Wachtwoord"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            disabled={loading}
          />
          <button 
            style={styles.button} 
            type="submit" 
            disabled={loading}
          >
            {loading ? 'Bezig met registreren...' : 'Registreren'}
          </button>
        </form>
        {error && <div style={styles.error}>{error}</div>}
        <div style={styles.link} onClick={() => navigate('/login')}>
          Heb je al een account? Inloggen
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
