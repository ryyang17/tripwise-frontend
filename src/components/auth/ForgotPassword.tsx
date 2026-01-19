
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, User, ArrowLeft, Loader, Check, Copy } from 'lucide-react';
import { forgotPassword } from '../../services/authService';
import Logo from '../../Logo.png';
import './Auth.css';

const ForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    email: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [copied, setCopied] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validate both fields are filled
    if (!formData.username.trim()) {
      setError('Username is required');
      return;
    }

    if (!formData.email.trim()) {
      setError('Email is required');
      return;
    }

    setLoading(true);

    try {
      const token = await forgotPassword(formData.username, formData.email);
      setResetToken(token);
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to request password reset';
      // Check if it's a user/email not found error
      if (errorMessage.toLowerCase().includes('not found') || 
          errorMessage.toLowerCase().includes('user not found') ||
          errorMessage.toLowerCase().includes('invalid')) {
        setError('Try again, user and email not found');
      } else {
        setError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCopyToken = () => {
    navigator.clipboard.writeText(resetToken);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGoToReset = () => {
    navigate('/reset-password', { state: { token: resetToken } });
  };

  if (resetToken) {
    return (
      <div className="auth-container" style={{ minHeight: '100vh', background: 'var(--page-gradient, linear-gradient(135deg, #667eea 0%, #764ba2 100%))', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
        <div className="auth-card" style={{ maxWidth: 480, width: '100%', background: '#fff', borderRadius: 16, boxShadow: '0 20px 60px rgba(0,0,0,0.3)', padding: 40, position: 'relative' }}>
          <img src={Logo} alt="TripWise logo" style={{ width: 56, height: 56, objectFit: 'contain', display: 'block', margin: '0 auto 12px' }} />
          <div className="auth-header">
            
            <h1 className="auth-title">Reset Token Generated</h1>
            <p className="auth-subtitle">
              Your password reset token has been generated. Copy it and use it to reset your password.
            </p>
          </div>
          <div className="token-display">
            <div className="token-box">
              <code className="token-text">{resetToken}</code>
            </div>
            <button
              onClick={handleCopyToken}
              className="token-copy-btn"
              type="button"
              style={{ marginBottom: 12 }}
            >
              {copied ? (
                <>
                  <Check size={16} />
                  Copied!
                </>
              ) : (
                <>
                  <Copy size={16} />
                  Copy Token
                </>
              )}
            </button>
          </div>
          <div className="auth-form" style={{ marginTop: 12 }}>
            <button
              onClick={handleGoToReset}
              className="auth-button"
              type="button"
              style={{ width: '100%', marginBottom: 8, background: 'linear-gradient(135deg, #faa935 0%, #f59520 100%)' }}
            >
              Continue to Reset Password
            </button>
            <div className="auth-footer">
              <Link to="/login" className="auth-link">
                <ArrowLeft size={16} />
                Back to Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container" style={{ minHeight: '100vh', background: 'var(--page-gradient, linear-gradient(135deg, #667eea 0%, #764ba2 100%))', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
      <div className="auth-card" style={{ maxWidth: 480, width: '100%', background: '#fff', borderRadius: 16, boxShadow: '0 20px 60px rgba(0,0,0,0.3)', padding: 40, position: 'relative' }}>
        <img src={Logo} alt="TripWise logo" style={{ width: 56, height: 56, objectFit: 'contain', display: 'block', margin: '0 auto 12px' }} />
        <div className="auth-header">
          <h1 className="auth-title">Forgot Password</h1>
          <p className="auth-subtitle">
            Enter your username and email to receive a password reset token
          </p>
        </div>
        <form onSubmit={handleSubmit} className="auth-form" style={{ marginTop: 8 }}>
          {error && (
            <div className="auth-error">
              {error}
            </div>
          )}
          <div className="auth-input-group">
            <User size={20} className="auth-input-icon" />
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleInputChange}
              placeholder="Username"
              className="auth-input"
              disabled={loading}
              autoComplete="username"
            />
          </div>
          <div className="auth-input-group">
            <Mail size={20} className="auth-input-icon" />
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="Email"
              className="auth-input"
              disabled={loading}
              autoComplete="email"
            />
          </div>
          <button
            type="submit"
            className="auth-button"
            disabled={loading}
            style={{ width: '100%', marginTop: 8, marginBottom: 8, background: 'linear-gradient(135deg, #faa935 0%, #f59520 100%)' }}
          >
            {loading ? (
              <>
                <Loader size={20} className="animate-spin" />
                Processing...
              </>
            ) : (
              'Request Reset Token'
            )}
          </button>
          <div className="auth-footer">
            <Link to="/login" className="auth-link">
              <ArrowLeft size={16} />
              Back to Login
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
