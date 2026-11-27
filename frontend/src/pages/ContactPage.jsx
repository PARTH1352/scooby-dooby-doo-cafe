import { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send } from 'lucide-react';
import { contactAPI } from '../services/api';

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });
    setSubmitting(true);

    try {
      const res = await contactAPI.submit(form);
      setStatus({ type: 'success', message: res.data.message });
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      setStatus({
        type: 'error',
        message: err.response?.data?.message || 'Failed to send your message.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container section page-fade">
      <div className="section-header">
        <span className="section-eyebrow">Get In Touch</span>
        <h1 className="section-title">Contact &amp; Feedback</h1>
        <p className="section-subtitle">
          Have feedback on our brews or want to inquire about group seating? Send us a message —
          every inquiry is saved directly in our SQLite database.
        </p>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="card-body">
            <h2 style={{ marginTop: 0, fontFamily: 'var(--font-display)' }}>Send Us a Message</h2>

            {status.message && (
              <div className={`alert ${status.type === 'success' ? 'alert-success' : 'alert-error'}`}>
                {status.message}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="c-name">
                  Full Name *
                </label>
                <input
                  id="c-name"
                  name="name"
                  type="text"
                  required
                  className="form-control"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your name"
                />
              </div>

              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="c-email">
                    Email *
                  </label>
                  <input
                    id="c-email"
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
                  <label className="form-label" htmlFor="c-phone">
                    Phone *
                  </label>
                  <input
                    id="c-phone"
                    name="phone"
                    type="tel"
                    required
                    className="form-control"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="10-digit phone"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="c-subject">
                  Subject *
                </label>
                <input
                  id="c-subject"
                  name="subject"
                  type="text"
                  required
                  className="form-control"
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="Feedback, Event Booking, Menu Question..."
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="c-message">
                  Message *
                </label>
                <textarea
                  id="c-message"
                  name="message"
                  rows={4}
                  required
                  className="form-control"
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Write your message (at least 10 characters)..."
                />
              </div>

              <button type="submit" disabled={submitting} className="btn btn-primary" style={{ width: '100%' }}>
                <Send size={16} /> {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>

        <div className="card" style={{ alignSelf: 'start' }}>
          <div className="card-body">
            <span className="badge badge-warning" style={{ marginBottom: '0.75rem' }}>
              College Project Demo Information
            </span>
            <h2 style={{ marginTop: 0, fontFamily: 'var(--font-display)' }}>
              SCOOBY DOOBY DOO Café Desk
            </h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              The address and contact details below are fictional demo details created for our
              college full-stack project presentation.
            </p>

            <div style={{ display: 'grid', gap: '1rem', marginTop: '1.25rem' }}>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <MapPin size={20} color="var(--accent-secondary)" />
                <div>
                  <strong>Fictional Demo Address</strong>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                    221B Roast Lane, Demo Campus Square, Bengaluru 560001
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <Phone size={20} color="var(--accent-secondary)" />
                <div>
                  <strong>Demo Phone</strong>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                    +91 90000 12345
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <Mail size={20} color="var(--accent-secondary)" />
                <div>
                  <strong>Demo Email</strong>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                    hello@scoobydoobydoo.demo
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <Clock size={20} color="var(--accent-secondary)" />
                <div>
                  <strong>Hours</strong>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                    Daily: 8:00 AM – 10:30 PM (Weekends until 11:30 PM)
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
