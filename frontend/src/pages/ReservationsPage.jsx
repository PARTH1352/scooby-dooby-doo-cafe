import { useEffect, useState } from 'react';
import { CalendarDays, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { reservationAPI } from '../services/api';

export default function ReservationsPage() {
  const { user } = useAuth();
  const todayStr = new Date().toISOString().slice(0, 10);

  const [form, setForm] = useState({
    customer_name: '',
    email: '',
    phone: '',
    reservation_date: todayStr,
    reservation_time: '19:00',
    guests: 2,
    special_request: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        customer_name: prev.customer_name || user.full_name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || ''
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await reservationAPI.create({
        ...form,
        guests: Number(form.guests)
      });
      setConfirmation(res.data.reservation);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to book table right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container section page-fade" style={{ maxWidth: '780px' }}>
      <div className="section-header">
        <span className="section-eyebrow">Reserve Your Spot</span>
        <h1 className="section-title">Book a Table</h1>
        <p className="section-subtitle">
          Planning a coffee catch-up, study jam, or evening hangout? Reserve your table in seconds.
        </p>
      </div>

      {confirmation ? (
        <div className="card">
          <div className="card-body" style={{ textAlign: 'center', padding: '2.5rem' }}>
            <CheckCircle2 size={50} color="#34d399" style={{ margin: '0 auto 1rem' }} />
            <h2 style={{ fontFamily: 'var(--font-display)', marginTop: 0 }}>
              Reservation Confirmed!
            </h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              We&apos;ve saved your table request in our database. Reference ID:{' '}
              <strong style={{ color: 'var(--accent-secondary)' }}>
                {confirmation.reservation_code}
              </strong>
            </p>
            <div
              style={{
                background: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-md)',
                padding: '1rem',
                margin: '1.25rem auto',
                maxWidth: '420px',
                textAlign: 'left',
                border: '1px solid var(--border-color)'
              }}
            >
              <div>
                <strong>Guest:</strong> {confirmation.customer_name}
              </div>
              <div>
                <strong>Date &amp; Time:</strong> {confirmation.reservation_date} at{' '}
                {confirmation.reservation_time}
              </div>
              <div>
                <strong>Party Size:</strong> {confirmation.guests} guests
              </div>
              <div>
                <strong>Status:</strong>{' '}
                <span className="badge badge-warning">{confirmation.status}</span>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setConfirmation(null)}
            >
              Book Another Table
            </button>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="card-body">
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="res-name">
                    Customer Name *
                  </label>
                  <input
                    id="res-name"
                    name="customer_name"
                    type="text"
                    required
                    className="form-control"
                    value={form.customer_name}
                    onChange={handleChange}
                    placeholder="Full name"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="res-email">
                    Email *
                  </label>
                  <input
                    id="res-email"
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
                  <label className="form-label" htmlFor="res-phone">
                    Phone *
                  </label>
                  <input
                    id="res-phone"
                    name="phone"
                    type="tel"
                    required
                    className="form-control"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="10-digit phone number"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="res-guests">
                    Number of Guests *
                  </label>
                  <input
                    id="res-guests"
                    name="guests"
                    type="number"
                    min="1"
                    max="20"
                    required
                    className="form-control"
                    value={form.guests}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="res-date">
                    Date *
                  </label>
                  <input
                    id="res-date"
                    name="reservation_date"
                    type="date"
                    min={todayStr}
                    required
                    className="form-control"
                    value={form.reservation_date}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="res-time">
                    Time *
                  </label>
                  <input
                    id="res-time"
                    name="reservation_time"
                    type="time"
                    required
                    className="form-control"
                    value={form.reservation_time}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="res-notes">
                  Special Request (Optional)
                </label>
                <textarea
                  id="res-notes"
                  name="special_request"
                  rows={3}
                  className="form-control"
                  value={form.special_request}
                  onChange={handleChange}
                  placeholder="Window seat, birthday celebration, power outlets, etc."
                />
              </div>

              <button type="submit" disabled={submitting} className="btn btn-primary" style={{ width: '100%' }}>
                <CalendarDays size={17} /> {submitting ? 'Booking...' : 'Book Table'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
