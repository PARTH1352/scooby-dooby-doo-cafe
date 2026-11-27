import { useState } from 'react';
import { X } from 'lucide-react';

const GALLERY_ITEMS = [
  {
    id: 1,
    title: 'Signature Espresso Cappuccino',
    category: 'Coffee',
    src: '/images/coffee.svg',
    caption: 'Velvety micro-foam poured fresh at the espresso bar (Custom project artwork).'
  },
  {
    id: 2,
    title: 'Chilled Cold Coffee Shake',
    category: 'Coffee',
    src: '/images/cold-beverage.svg',
    caption: 'Iced espresso blended with vanilla cream and cocoa (Custom project artwork).'
  },
  {
    id: 3,
    title: 'Spiced Masala Chai & Matcha',
    category: 'Coffee',
    src: '/images/tea.svg',
    caption: 'Aromatic brewed infusions served piping hot (Custom project artwork).'
  },
  {
    id: 4,
    title: 'Margherita Artisan Pizza',
    category: 'Food',
    src: '/images/pizza.svg',
    caption: 'Thin-crust hand-stretched pizza fresh from the deck oven (Custom project artwork).'
  },
  {
    id: 5,
    title: 'Classic Veg Brioche Burger',
    category: 'Food',
    src: '/images/burger.svg',
    caption: 'Crispy herb patty with melted cheddar and crunchy greens (Custom project artwork).'
  },
  {
    id: 6,
    title: 'Creamy White Sauce Pasta',
    category: 'Food',
    src: '/images/pasta.svg',
    caption: 'Garlic-parmesan penne finished with herbs and sweet corn (Custom project artwork).'
  },
  {
    id: 7,
    title: 'Espresso Bar & Timber Lounge',
    category: 'Café interiors',
    src: '/images/cafe-interior-1.svg',
    caption: 'Warm espresso lighting and handcrafted wooden bar counter (Custom project artwork).'
  },
  {
    id: 8,
    title: 'Synthwave & Cyberpunk Night Zone',
    category: 'Café interiors',
    src: '/images/cafe-interior-2.svg',
    caption: 'Late-night neon grid lounge inspired by retro synth aesthetics (Custom project artwork).'
  },
  {
    id: 9,
    title: 'Fudgy Belgian Chocolate Brownie',
    category: 'Desserts',
    src: '/images/dessert.svg',
    caption: 'Warm dark chocolate brownie paired with espresso (Custom project artwork).'
  },
  {
    id: 10,
    title: 'Maple Butter Pancake Stack',
    category: 'Desserts',
    src: '/images/breakfast.svg',
    caption: 'Golden breakfast stack drizzled with warm maple syrup (Custom project artwork).'
  }
];

const CATEGORIES = ['All', 'Coffee', 'Food', 'Café interiors', 'Desserts'];

export default function GalleryPage() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedItem, setSelectedItem] = useState(null);

  const visibleItems =
    activeCategory === 'All'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeCategory);

  return (
    <div className="container section page-fade">
      <div className="section-header">
        <span className="section-eyebrow">Visual Showcase</span>
        <h1 className="section-title">Café Gallery</h1>
        <p className="section-subtitle">
          Original custom-crafted SVG placeholder illustrations created specifically for this
          college demonstration project.
        </p>
      </div>

      <div className="filter-pills">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`filter-pill ${activeCategory === cat ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-3">
        {visibleItems.map((item) => (
          <article
            key={item.id}
            className="card card-hover"
            style={{ cursor: 'pointer' }}
            onClick={() => setSelectedItem(item)}
          >
            <img
              src={item.src}
              alt={item.title}
              style={{ width: '100%', height: '210px', objectFit: 'cover' }}
            />
            <div className="card-body">
              <span className="badge badge-accent" style={{ marginBottom: '0.5rem' }}>
                {item.category}
              </span>
              <h3 style={{ margin: '0 0 0.35rem', fontFamily: 'var(--font-display)' }}>
                {item.title}
              </h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                {item.caption}
              </p>
            </div>
          </article>
        ))}
      </div>

      {/* Simple Lightbox Modal */}
      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedItem(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.8)',
            display: 'grid',
            placeItems: 'center',
            padding: '1.5rem',
            zIndex: 200
          }}
        >
          <div
            className="card"
            style={{ maxWidth: '620px', width: '100%', position: 'relative' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close preview"
              className="btn btn-sm btn-outline"
              onClick={() => setSelectedItem(null)}
              style={{ position: 'absolute', top: '12px', right: '12px', zIndex: 2 }}
            >
              <X size={16} />
            </button>
            <img
              src={selectedItem.src}
              alt={selectedItem.title}
              style={{ width: '100%', maxHeight: '360px', objectFit: 'cover' }}
            />
            <div className="card-body">
              <span className="badge badge-accent">{selectedItem.category}</span>
              <h3 style={{ margin: '0.5rem 0 0.35rem', fontFamily: 'var(--font-display)' }}>
                {selectedItem.title}
              </h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{selectedItem.caption}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
