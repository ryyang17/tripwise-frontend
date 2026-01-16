import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, User, ArrowLeft, Loader, Check, Copy } from 'lucide-react';
import { forgotPassword } from '../../services/authService';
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
      setError(err.message || 'Failed to request password reset');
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
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <Check size={48} className="auth-icon" style={{ color: 'green' }} />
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

          <div className="auth-form">
            <button
              onClick={handleGoToReset}
              className="auth-button"
              type="button"
            >
              Continue to Reset Password
            </button>

            <div className="auth-footer">
              <Link to="/login" className="auth-link">
                Back to Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <Mail size={48} className="auth-icon" />
          <h1 className="auth-title">Forgot Password</h1>
          <p className="auth-subtitle">
            Enter your username and email to receive a password reset token
          </p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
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
