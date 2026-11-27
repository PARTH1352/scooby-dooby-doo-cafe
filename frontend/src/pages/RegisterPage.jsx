import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    confirm_password: ''
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (form.password !== form.confirm_password) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register(form);
      navigate('/account');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container section page-fade" style={{ maxWidth: '540px' }}>
      <div className="card">
        <div className="card-body">
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <span className="section-eyebrow">Join The Café</span>
            <h1 className="section-title" style={{ marginBottom: '0.35rem' }}>
              Create Account
            </h1>
            <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.92rem' }}>
              Register to track orders and table reservations.
            </p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-name">
                Full Name *
              </label>
              <input
                id="reg-name"
                name="full_name"
                type="text"
                required
                className="form-control"
                value={form.full_name}
                onChange={handleChange}
                placeholder="Enter your full name"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">
                Email Address *
              </label>
              <input
                id="reg-email"
                name="email"
                type="email"
                required
                className="form-control"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-phone">
                Phone Number *
              </label>
              <input
                id="reg-phone"
                name="phone"
                type="tel"
                required
                className="form-control"
                value={form.phone}
                onChange={handleChange}
                placeholder="10-digit mobile number"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-pass">
                Password (min 6 characters) *
              </label>
              <input
                id="reg-pass"
                name="password"
                type="password"
                required
                className="form-control"
                value={form.password}
                onChange={handleChange}
                placeholder="Create a secure password"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-confirm">
                Confirm Password *
              </label>
              <input
                id="reg-confirm"
                name="confirm_password"
                type="password"
                required
                className="form-control"
                value={form.confirm_password}
                onChange={handleChange}
                placeholder="Re-enter password"
              />
            </div>

            <button type="submit" disabled={submitting} className="btn btn-primary" style={{ width: '100%' }}>
              <UserPlus size={17} /> {submitting ? 'Creating Account...' : 'Register'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '1.25rem', marginBottom: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--accent-secondary)', fontWeight: 600 }}>
              Login here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
