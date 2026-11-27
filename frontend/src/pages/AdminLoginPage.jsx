import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminLoginPage() {
  const { adminLogin } = useAuth();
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
      await adminLogin({ email, password });
      navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid administrator credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container section page-fade" style={{ maxWidth: '480px' }}>
      <div className="card">
        <div className="card-body">
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <span className="badge badge-accent" style={{ marginBottom: '0.6rem' }}>
              <ShieldCheck size={14} /> Restricted Access
            </span>
            <h1 className="section-title" style={{ marginBottom: '0.35rem' }}>
              Administrator Login
            </h1>
            <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.92rem' }}>
              Sign in to manage menu items, customer orders, reservations, and messages.
            </p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="admin-email">
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@scoobydoobydoo.demo"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="admin-password">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
              />
            </div>

            <button type="submit" disabled={submitting} className="btn btn-primary" style={{ width: '100%' }}>
              <ShieldCheck size={17} /> {submitting ? 'Verifying...' : 'Access Admin Dashboard'}
            </button>
          </form>

          <div
            style={{
              marginTop: '1.25rem',
              padding: '0.9rem',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              fontSize: '0.84rem',
              color: 'var(--text-secondary)'
            }}
          >
            <strong>Development / Demo Admin Credential:</strong>
            <div>Email: <code>admin@scoobydoobydoo.demo</code></div>
            <div>Password: <code>Admin@123</code></div>
            <div style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              (Demo-only credential for college evaluation; replace in production.)
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ marginTop: '0.55rem' }}
              onClick={() => {
                setEmail('admin@scoobydoobydoo.demo');
                setPassword('Admin@123');
              }}
            >
              Fill Demo Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
