import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Coffee,
  Sparkles,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  UtensilsCrossed,
  Palette,
  ArrowRight,
  Send
} from 'lucide-react';
import { menuAPI, contactAPI } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import MenuItemCard from '../components/MenuItemCard';

export default function HomePage() {
  const [featuredItems, setFeaturedItems] = useState([]);
  const [popularDrinks, setPopularDrinks] = useState([]);
  const [loadingMenu, setLoadingMenu] = useState(true);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState({ type: '', message: '' });

  const { theme, setTheme, themes } = useTheme();

  useEffect(() => {
    let active = true;
    menuAPI
      .getAll({ available: true })
      .then((res) => {
        if (!active) return;
        const all = res.data.items || [];
        const featuredDishes = all
          .filter((i) => i.is_featured && !['Coffee', 'Tea', 'Cold Beverages'].includes(i.category))
          .slice(0, 4);
        const drinks = all
          .filter((i) => ['Coffee', 'Tea', 'Cold Beverages'].includes(i.category))
          .slice(0, 4);

        setFeaturedItems(featuredDishes.length ? featuredDishes : all.slice(0, 4));
        setPopularDrinks(drinks);
      })
      .catch(() => {
        // Silently degrade if backend not reachable
      })
      .finally(() => {
        if (active) setLoadingMenu(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    setNewsletterStatus({ type: '', message: '' });
    try {
      const res = await contactAPI.subscribeNewsletter(newsletterEmail);
      setNewsletterStatus({ type: 'success', message: res.data.message });
      setNewsletterEmail('');
    } catch (err) {
      setNewsletterStatus({
        type: 'error',
        message: err.response?.data?.message || 'Unable to subscribe right now.'
      });
    }
  };

  const testimonials = [
    {
      name: 'Meera Kapoor (Demo Review)',
      role: 'Coffee Enthusiast',
      quote:
        'The Mystery Mocha and warm walnut brownie feel like a cozy hug in a mug. Switching to Synthwave mode at night is pure magic!'
    },
    {
      name: 'Siddharth Rao (Demo Review)',
      role: 'Computer Science Student',
      quote:
        'Great Wi-Fi, crispy Paneer Tikka Sandwiches, and fast table reservations before study sessions.'
    },
    {
      name: 'Nisha Kulkarni (Demo Review)',
      role: 'Designer',
      quote:
        'Love how the café blends classic warm espresso comfort with bold Cyberpunk neon energy.'
    }
  ];

  const galleryPreviews = [
    { src: '/images/cafe-interior-1.svg', title: 'Warm Espresso Counter' },
    { src: '/images/coffee.svg', title: 'Signature Artisan Lattes' },
    { src: '/images/cafe-interior-2.svg', title: 'Synthwave Night Lounge' },
    { src: '/images/dessert.svg', title: 'Baked Brownies & Tiramisu' }
  ];

  return (
    <div className="page-fade">
      {/* 1. Hero Section */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="badge badge-accent">
              <Sparkles size={14} /> Specialty Coffee &amp; Comfort Kitchen
            </span>
            <h1 className="hero-title">SCOOBY DOOBY DOO</h1>
            <p className="hero-subtitle">Coffee, Comfort &amp; A Little Mystery.</p>
            <p className="hero-description">
              Step into a warm neighborhood coffee house where small-batch Arabica roasts,
              hand-crafted comfort plates, and late-night Synthwave &amp; Cyberpunk lounge vibes
              meet under one roof.
            </p>

            <div className="hero-actions">
              <Link to="/menu" className="btn btn-primary">
                Explore Menu <ArrowRight size={17} />
              </Link>
              <Link to="/reservations" className="btn btn-outline">
                Book a Table
              </Link>
            </div>

            <div style={{ marginTop: '1.75rem' }}>
              <span
                style={{
                  display: 'block',
                  fontSize: '0.78rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  color: 'var(--text-muted)',
                  marginBottom: '0.5rem'
                }}
              >
                Live Ambience Theme Mode:
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {themes.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTheme(t.id)}
                    className={`filter-pill ${theme === t.id ? 'active' : ''}`}
                  >
                    {t.label} ({t.badge})
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="hero-visual-card">
            <img
              src={theme === 'espresso' ? '/images/cafe-interior-1.svg' : '/images/cafe-interior-2.svg'}
              alt="SCOOBY DOOBY DOO Lounge Preview"
              style={{ borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ margin: 0, fontFamily: 'var(--font-display)' }}>House Mystery Roast</h3>
                <p style={{ margin: '0.25rem 0 0', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                  Freshly brewed Cappuccino, Cold Coffee &amp; Wood-Fired Bites
                </p>
              </div>
              <span className="badge badge-accent">Open Daily</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. About Preview */}
      <section className="section">
        <div className="container grid grid-2" style={{ alignItems: 'center' }}>
          <div>
            <span className="section-eyebrow">Our Café Story</span>
            <h2 className="section-title">Where Classic Brews Meet Electric Nights</h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              SCOOBY DOOBY DOO started as a playful idea: what if your favorite cozy study café by
              day transformed into a glowing synth-coffee lounge by evening? From velvety
              Cappuccinos and Masala Chai to White Sauce Pasta and Fudgy Brownies, every item is
              cooked fresh to order.
            </p>
            <Link to="/about" className="btn btn-outline" style={{ marginTop: '0.5rem' }}>
              Read Our Full Story <ArrowRight size={16} />
            </Link>
          </div>
          <div className="card">
            <div className="card-body grid grid-2" style={{ gap: '1rem' }}>
              <div>
                <h3 style={{ margin: '0 0 0.25rem', color: 'var(--accent-secondary)', fontSize: '1.8rem' }}>
                  28+
                </h3>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                  Handcrafted Menu Creations
                </p>
              </div>
              <div>
                <h3 style={{ margin: '0 0 0.25rem', color: 'var(--accent-secondary)', fontSize: '1.8rem' }}>
                  10
                </h3>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                  Curated Food &amp; Drink Categories
                </p>
              </div>
              <div>
                <h3 style={{ margin: '0 0 0.25rem', color: 'var(--accent-secondary)', fontSize: '1.8rem' }}>
                  3
                </h3>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                  Interactive Ambience Themes
                </p>
              </div>
              <div>
                <h3 style={{ margin: '0 0 0.25rem', color: 'var(--accent-secondary)', fontSize: '1.8rem' }}>
                  100%
                </h3>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                  Fresh SQLite-Backed Ordering
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Featured Dishes */}
      <section className="section section-muted">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Chef&apos;s Highlights</span>
            <h2 className="section-title">Featured Dishes</h2>
            <p className="section-subtitle">
              Pulled live from our SQLite menu database — freshly prepared comfort favorites.
            </p>
          </div>

          {loadingMenu ? (
            <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
              Loading featured dishes...
            </p>
          ) : (
            <div className="grid grid-4">
              {featuredItems.map((item) => (
                <MenuItemCard key={item.id} item={item} />
              ))}
            </div>
          )}

          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <Link to="/menu" className="btn btn-primary">
              View Full Menu
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Popular Drinks */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Barista Picks</span>
            <h2 className="section-title">Popular Drinks</h2>
            <p className="section-subtitle">
              From velvety Cappuccino and Cold Coffee to spiced Masala Chai and Neon Coolers.
            </p>
          </div>

          {loadingMenu ? (
            <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
              Loading drinks...
            </p>
          ) : (
            <div className="grid grid-4">
              {popularDrinks.map((item) => (
                <MenuItemCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. Why Choose Us */}
      <section className="section section-muted">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">The Scooby Standard</span>
            <h2 className="section-title">Why Choose Us</h2>
          </div>

          <div className="grid grid-4">
            <div className="card card-hover">
              <div className="card-body">
                <Coffee size={28} color="var(--accent-secondary)" />
                <h3 style={{ marginBottom: '0.4rem' }}>100% Roasted Arabica</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
                  Small-batch beans ground fresh for every espresso shot and cold brew.
                </p>
              </div>
            </div>
            <div className="card card-hover">
              <div className="card-body">
                <UtensilsCrossed size={28} color="var(--accent-secondary)" />
                <h3 style={{ marginBottom: '0.4rem' }}>Scratch Kitchen</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
                  Hand-stretched pizzas, crisp burgers, and house-made pasta sauces.
                </p>
              </div>
            </div>
            <div className="card card-hover">
              <div className="card-body">
                <Palette size={28} color="var(--accent-secondary)" />
                <h3 style={{ marginBottom: '0.4rem' }}>Multi-Vibe Lounge</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
                  Switch between Warm Espresso, Synthwave Sunset, and Cyberpunk Neon anytime.
                </p>
              </div>
            </div>
            <div className="card card-hover">
              <div className="card-body">
                <ShieldCheck size={28} color="var(--accent-secondary)" />
                <h3 style={{ marginBottom: '0.4rem' }}>Seamless Ordering</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
                  Instant table booking, Dine In or Takeaway orders, and live order tracking.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Customer Testimonials */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Community Notes</span>
            <h2 className="section-title">Customer Testimonials</h2>
          </div>

          <div className="grid grid-3">
            {testimonials.map((t, idx) => (
              <div key={idx} className="card">
                <div className="card-body">
                  <p style={{ fontStyle: 'italic', color: 'var(--text-secondary)', marginTop: 0 }}>
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <div style={{ marginTop: '1rem' }}>
                    <strong>{t.name}</strong>
                    <div style={{ fontSize: '0.82rem', color: 'var(--accent-secondary)' }}>
                      {t.role}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Gallery Preview */}
      <section className="section section-muted">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Inside The Café</span>
            <h2 className="section-title">Gallery Preview</h2>
            <p className="section-subtitle">
              Custom project illustrations showcasing our drinks, kitchen, and dual-vibe seating.
            </p>
          </div>

          <div className="grid grid-4">
            {galleryPreviews.map((g, idx) => (
              <div key={idx} className="card card-hover">
                <img src={g.src} alt={g.title} style={{ height: '170px', width: '100%', objectFit: 'cover' }} />
                <div className="card-body" style={{ padding: '0.9rem 1rem' }}>
                  <strong style={{ fontSize: '0.92rem' }}>{g.title}</strong>
                </div>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '1.75rem' }}>
            <Link to="/gallery" className="btn btn-outline">
              Explore Full Gallery
            </Link>
          </div>
        </div>
      </section>

      {/* 8. Opening Hours & Location/Contact */}
      <section className="section">
        <div className="container grid grid-2">
          <div className="card">
            <div className="card-body">
              <span className="section-eyebrow">Visit Us</span>
              <h3 style={{ marginTop: 0, fontFamily: 'var(--font-display)' }}>Opening Hours</h3>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.7rem' }}>
                <li style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Monday – Friday</span>
                  <strong style={{ color: 'var(--accent-secondary)' }}>8:00 AM – 10:30 PM</strong>
                </li>
                <li style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Saturday – Sunday</span>
                  <strong style={{ color: 'var(--accent-secondary)' }}>9:00 AM – 11:30 PM</strong>
                </li>
                <li style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Synthwave Acoustic Nights</span>
                  <strong style={{ color: 'var(--accent-secondary)' }}>Fri &amp; Sat, 7 PM+</strong>
                </li>
              </ul>
            </div>
          </div>

          <div className="card">
            <div className="card-body">
              <span className="section-eyebrow">Project Demo Location</span>
              <h3 style={{ marginTop: 0, fontFamily: 'var(--font-display)' }}>
                Find SCOOBY DOOBY DOO
              </h3>
              <div style={{ display: 'grid', gap: '0.65rem', color: 'var(--text-secondary)' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <MapPin size={17} color="var(--accent-secondary)" />
                  221B Roast Lane, Demo Campus Square, Bengaluru (Fictional Project Address)
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Phone size={17} color="var(--accent-secondary)" />
                  +91 90000 12345 (Demo Desk)
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Clock size={17} color="var(--accent-secondary)" />
                  Table reservations &amp; counter pickup available all day
                </span>
              </div>
              <div style={{ marginTop: '1.1rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <Link to="/reservations" className="btn btn-primary btn-sm">
                  Book a Table
                </Link>
                <Link to="/contact" className="btn btn-outline btn-sm">
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Newsletter Section */}
      <section className="section section-muted">
        <div className="container" style={{ maxWidth: '680px', textAlign: 'center' }}>
          <span className="section-eyebrow">Mystery Brew Club</span>
          <h2 className="section-title">Join Our Café Newsletter</h2>
          <p className="section-subtitle" style={{ marginBottom: '1.5rem' }}>
            Get updates on seasonal roasts, secret menu drops, and weekend lounge nights.
          </p>

          {newsletterStatus.message && (
            <div
              className={`alert ${
                newsletterStatus.type === 'success' ? 'alert-success' : 'alert-error'
              }`}
            >
              {newsletterStatus.message}
            </div>
          )}

          <form
            onSubmit={handleNewsletterSubmit}
            style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}
          >
            <input
              type="email"
              required
              placeholder="Enter your email address..."
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              className="form-control"
              style={{ maxWidth: '380px' }}
            />
            <button type="submit" className="btn btn-primary">
              <Send size={16} /> Subscribe
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
