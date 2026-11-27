import { Link } from 'react-router-dom';
import { Coffee, Flame, Heart, Sparkles } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="container section page-fade">
      <div className="section-header">
        <span className="section-eyebrow">About SCOOBY DOOBY DOO</span>
        <h1 className="section-title">Coffee, Comfort &amp; A Little Mystery.</h1>
        <p className="section-subtitle">
          Built as a fictional college-project café brand uniting warm espresso craft with playful
          synthwave and cyberpunk energy.
        </p>
      </div>

      <div className="grid grid-2" style={{ marginBottom: '2rem' }}>
        <div className="card">
          <div className="card-body">
            <span className="badge badge-accent" style={{ marginBottom: '0.75rem' }}>
              <Sparkles size={13} /> Our Story
            </span>
            <h2 style={{ marginTop: 0, fontFamily: 'var(--font-display)' }}>Our Story</h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              SCOOBY DOOBY DOO began with a simple question among classmates: why should every café
              feel identical? We imagined a neighborhood coffee house where late-night coders,
              readers, and weekend friends could enjoy comforting classics in a space full of
              character—warm espresso wooden tones by morning, and glowing neon synthwave energy
              after sundown.
            </p>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <span className="badge badge-accent" style={{ marginBottom: '0.75rem' }}>
              <Coffee size={13} /> Our Coffee
            </span>
            <h2 style={{ marginTop: 0, fontFamily: 'var(--font-display)' }}>Our Coffee</h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              Every espresso shot is dialed in daily using medium-dark roasted Indian Arabica beans.
              Whether you prefer a classic velvety Cappuccino, an iced Cold Coffee, a soothing
              Matcha Green Latte, or our signature Mystery Mocha, we focus on balanced flavor and
              consistent warmth in every cup.
            </p>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <span className="badge badge-accent" style={{ marginBottom: '0.75rem' }}>
              <Flame size={13} /> Our Kitchen
            </span>
            <h2 style={{ marginTop: 0, fontFamily: 'var(--font-display)' }}>Our Kitchen</h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              Great coffee deserves equally memorable comfort food. Our kitchen prepares fresh
              avocado sourdough, crisp Classic Veg Burgers, smoky Paneer Tikka Sandwiches,
              thin-crust Margherita Pizzas, creamy White Sauce Pasta, and warm Chocolate Brownies
              made in small daily batches.
            </p>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <span className="badge badge-accent" style={{ marginBottom: '0.75rem' }}>
              <Heart size={13} /> Our Mission
            </span>
            <h2 style={{ marginTop: 0, fontFamily: 'var(--font-display)' }}>Our Mission</h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              Our mission is to make specialty café hospitality fast, welcoming, and transparent.
              Through our full-stack web platform, guests can browse live menu availability, place
              Dine In or Takeaway orders, reserve tables effortlessly, and explore our interactive
              ambience themes.
            </p>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-body" style={{ textAlign: 'center', padding: '2.25rem' }}>
          <h2 style={{ marginTop: 0, fontFamily: 'var(--font-display)' }}>
            Why SCOOBY DOOBY DOO?
          </h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '720px', margin: '0 auto 1.5rem' }}>
            The name celebrates curiosity, friendship, and solving the everyday mystery of what
            to eat or drink next! It keeps the café approachable and memorable—never overly formal,
            always cozy, and backed by reliable full-stack technology.
          </p>
          <div style={{ display: 'flex', gap: '0.85rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/menu" className="btn btn-primary">
              Explore the Menu
            </Link>
            <Link to="/reservations" className="btn btn-outline">
              Reserve a Table
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
