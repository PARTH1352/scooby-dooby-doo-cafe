import { useState } from 'react';
import { Plus, Check, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function MenuItemCard({ item }) {
  const { addToCart } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = () => {
    if (!item.is_available) return;
    addToCart(item);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <article className="card card-hover" style={{ display: 'flex', flexDirection: 'column' }}>
      <div style={{ position: 'relative', height: '185px', overflow: 'hidden' }}>
        <img
          src={item.image_url || '/images/coffee.svg'}
          alt={item.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div
          style={{
            position: 'absolute',
            top: '10px',
            left: '10px',
            right: '10px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.4rem'
          }}
        >
          <span className="badge badge-accent" style={{ background: 'rgba(15, 10, 6, 0.85)' }}>
            {item.category}
          </span>
          {item.is_featured && (
            <span className="badge badge-warning" style={{ background: 'rgba(15, 10, 6, 0.85)' }}>
              <Star size={12} fill="currentColor" /> Featured
            </span>
          )}
        </div>
      </div>

      <div
        className="card-body"
        style={{ display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}
      >
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: '0.75rem',
              marginBottom: '0.45rem'
            }}
          >
            <h3 style={{ margin: 0, fontSize: '1.08rem', fontFamily: 'var(--font-display)' }}>
              {item.name}
            </h3>
            <span
              style={{
                fontWeight: 800,
                color: 'var(--accent-secondary)',
                fontSize: '1.08rem',
                whiteSpace: 'nowrap'
              }}
            >
              &#8377;{Number(item.price).toFixed(0)}
            </span>
          </div>

          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: '0 0 1rem' }}>
            {item.description}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
          <span className={`badge ${item.is_available ? 'badge-success' : 'badge-danger'}`}>
            {item.is_available ? 'Available' : 'Unavailable'}
          </span>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={!item.is_available}
            onClick={handleAdd}
          >
            {justAdded ? (
              <>
                <Check size={15} /> Added
              </>
            ) : (
              <>
                <Plus size={15} /> Add to Cart
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
