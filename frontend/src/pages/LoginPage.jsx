import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const data = await login({ email, password });
      if (data.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/account');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container section page-fade" style={{ maxWidth: '480px' }}>
      <div className="card">
        <div className="card-body">
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <span className="section-eyebrow">Welcome Back</span>
            <h1 className="section-title" style={{ marginBottom: '0.35rem' }}>
              Customer Login
            </h1>
            <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.92rem' }}>
              Sign in to view your orders and table reservations.
            </p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                required
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
              />
            </div>

            <button type="submit" disabled={submitting} className="btn btn-primary" style={{ width: '100%' }}>
              <LogIn size={17} /> {submitting ? 'Signing In...' : 'Login'}
            </button>
          </form>

          <div
            style={{
              marginTop: '1.25rem',
              padding: '0.85rem',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              fontSize: '0.84rem',
              color: 'var(--text-secondary)'
            }}
          >
            <strong>Demo Customer Account:</strong>
            <div>Email: <code>aarav@demo.local</code> | Password: <code>Customer@123</code></div>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ marginTop: '0.5rem' }}
              onClick={() => {
                setEmail('aarav@demo.local');
                setPassword('Customer@123');
              }}
            >
              Fill Demo Credentials
            </button>
          </div>

          <div style={{ textAlign: 'center', marginTop: '1.2rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            New here?{' '}
            <Link to="/register" style={{ color: 'var(--accent-secondary)', fontWeight: 600 }}>
              Create an account
            </Link>{' '}
            &middot;{' '}
            <Link to="/admin/login" style={{ color: 'var(--accent-secondary)', fontWeight: 600 }}>
              Admin Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
