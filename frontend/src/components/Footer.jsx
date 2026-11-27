import { Link } from 'react-router-dom';
import { Coffee, Clock, MapPin, Phone, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand-logo" style={{ marginBottom: '0.75rem' }}>
              <span className="brand-icon">
                <Coffee size={18} />
              </span>
              <span>SCOOBY DOOBY DOO</span>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', margin: 0 }}>
              Coffee, Comfort &amp; A Little Mystery. A full-stack café &amp; coffee house college
              demonstration project featuring Espresso, Synthwave &amp; Cyberpunk visual modes.
            </p>
          </div>

          <div>
            <h4 style={{ marginTop: 0, color: 'var(--accent-secondary)' }}>Explore</h4>
            <div style={{ display: 'grid', gap: '0.45rem', fontSize: '0.92rem' }}>
              <Link to="/menu" className="nav-link">Our Menu</Link>
              <Link to="/reservations" className="nav-link">Book a Table</Link>
              <Link to="/gallery" className="nav-link">Café Gallery</Link>
              <Link to="/about" className="nav-link">About Us</Link>
              <Link to="/admin/login" className="nav-link">Admin Portal</Link>
            </div>
          </div>

          <div>
            <h4 style={{ marginTop: 0, color: 'var(--accent-secondary)' }}>Opening Hours</h4>
            <div style={{ display: 'grid', gap: '0.45rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Clock size={15} /> Mon – Fri: 8:00 AM – 10:30 PM
              </span>
              <span>Sat – Sun: 9:00 AM – 11:30 PM</span>
              <span>Late-Night Synth Lounge: Fri &amp; Sat</span>
            </div>
          </div>

          <div>
            <h4 style={{ marginTop: 0, color: 'var(--accent-secondary)' }}>Demo Contact Info</h4>
            <div style={{ display: 'grid', gap: '0.45rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <MapPin size={15} /> 221B Roast Lane, Demo Campus Square
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Phone size={15} /> +91 90000 12345 (Demo)
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Mail size={15} /> hello@scoobydoobydoo.demo
              </span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            &copy; {new Date().getFullYear()} SCOOBY DOOBY DOO Café &amp; Coffee House (College Project Demo).
          </span>
          <span>Built with React, Vite, Node.js, Express &amp; SQLite.</span>
        </div>
      </div>
    </footer>
  );
}
