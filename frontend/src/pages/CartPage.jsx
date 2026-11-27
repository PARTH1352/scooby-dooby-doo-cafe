import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function CartPage() {
  const { items, subtotal, taxAmount, totalAmount, updateQuantity, removeFromCart, clearCart } =
    useCart();

  if (items.length === 0) {
    return (
      <div className="container section page-fade" style={{ maxWidth: '640px', textAlign: 'center' }}>
        <div className="card" style={{ padding: '3rem 1.5rem' }}>
          <ShoppingBag size={46} color="var(--accent-secondary)" style={{ margin: '0 auto 1rem' }} />
          <h1 style={{ marginTop: 0, fontFamily: 'var(--font-display)' }}>Your Cart Is Empty</h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            Looks like you haven&apos;t added any freshly brewed coffee or comfort snacks yet.
          </p>
          <Link to="/menu" className="btn btn-primary">
            Browse Our Menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container section page-fade">
      <div className="section-header">
        <span className="section-eyebrow">Your Tray</span>
        <h1 className="section-title">Shopping Cart</h1>
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))' }}>
        {/* Cart Items List */}
        <div style={{ display: 'grid', gap: '1rem', alignContent: 'start' }}>
          {items.map((item) => (
            <div key={item.id} className="card">
              <div
                className="card-body"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  flexWrap: 'wrap'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <img
                    src={item.image_url || '/images/coffee.svg'}
                    alt={item.name}
                    style={{
                      width: '72px',
                      height: '72px',
                      borderRadius: 'var(--radius-sm)',
                      objectFit: 'cover'
                    }}
                  />
                  <div>
                    <h3 style={{ margin: '0 0 0.25rem', fontSize: '1.05rem' }}>{item.name}</h3>
                    <span className="badge badge-accent">{item.category}</span>
                    <div style={{ marginTop: '0.35rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                      &#8377;{item.price.toFixed(2)} each
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      aria-label="Decrease quantity"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    >
                      <Minus size={14} />
                    </button>
                    <span style={{ minWidth: '28px', textAlign: 'center', fontWeight: 700 }}>
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      aria-label="Increase quantity"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <strong style={{ minWidth: '75px', textAlign: 'right', color: 'var(--accent-secondary)' }}>
                    &#8377;{(item.price * item.quantity).toFixed(2)}
                  </strong>

                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => removeFromCart(item.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}

          <div>
            <button type="button" className="btn btn-outline btn-sm" onClick={clearCart}>
              Clear Cart
            </button>
          </div>
        </div>

        {/* Summary Card */}
        <div className="card" style={{ alignSelf: 'start' }}>
          <div className="card-body">
            <h3 style={{ marginTop: 0, fontFamily: 'var(--font-display)' }}>Order Summary</h3>

            <div style={{ display: 'grid', gap: '0.7rem', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Subtotal</span>
                <strong>&#8377;{subtotal.toFixed(2)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>GST (5%)</span>
                <strong>&#8377;{taxAmount.toFixed(2)}</strong>
              </div>
              <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', width: '100%' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.15rem' }}>
                <strong>Grand Total</strong>
                <strong style={{ color: 'var(--accent-secondary)' }}>
                  &#8377;{totalAmount.toFixed(2)}
                </strong>
              </div>
            </div>

            <Link to="/checkout" className="btn btn-primary" style={{ width: '100%' }}>
              Proceed to Checkout <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
