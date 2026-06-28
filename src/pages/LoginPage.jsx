import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { WHITE_LABEL_CONFIG } from '../config/whiteLabel';

export default function LoginPage() {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSubmitting(true);
    try {
      const result = await login(username, password);
      if (!result.ok) setError(result.error);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <div className="aura-brand-mark">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
            </svg>
          </div>
          <h1>{WHITE_LABEL_CONFIG.brandName}</h1>
          <p>Water Station POS — Secure Login</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <label className="mod-field">
            <span>Username</span>
            <input
              className="aura-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              disabled={submitting}
              required
            />
          </label>
          <label className="mod-field">
            <span>Password</span>
            <input
              type="password"
              className="aura-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              disabled={submitting}
              required
            />
          </label>
          {error && <p className="login-error">{error}</p>}
          <button
            type="submit"
            className="mod-btn mod-btn-primary login-submit"
            disabled={submitting}
          >
            {submitting ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
