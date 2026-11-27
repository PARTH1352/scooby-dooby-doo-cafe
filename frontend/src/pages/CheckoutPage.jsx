import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { orderAPI } from '../services/api';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { items, subtotal, taxAmount, totalAmount, clearCart } = useCart();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [orderType, setOrderType] = useState('Dine In');
  const [paymentMethod, setPaymentMethod] = useState('Cash at Counter');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.full_name || '');
      setCustomerPhone((prev) => prev || user.phone || '');
    }
  }, [user]);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload = {
        customer_name: customerName,
        customer_phone: customerPhone,
        order_type: orderType,
        payment_method: paymentMethod,
        notes,
        items: items.map((i) => ({
          menu_item_id: i.id,
          quantity: i.quantity
        }))
      };

      const res = await orderAPI.create(payload);
      setPlacedOrder(res.data.order);
      clearCart();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to place your order. Please check details.');
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="container section page-fade" style={{ maxWidth: '680px' }}>
        <div className="card">
          <div className="card-body" style={{ textAlign: 'center', padding: '2.5rem' }}>
            <CheckCircle2 size={54} color="#34d399" style={{ margin: '0 auto 1rem' }} />
            <span className="badge badge-success">Order Confirmed</span>
            <h1 style={{ fontFamily: 'var(--font-display)', margin: '0.75rem 0 0.4rem' }}>
              Thank You, {placedOrder.customer_name}!
            </h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              Your order has been saved to our kitchen queue.
            </p>

            <div
              style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                padding: '1.25rem',
                textAlign: 'left',
                marginBottom: '1.5rem'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span>Order ID:</span>
                <strong style={{ color: 'var(--accent-secondary)' }}>{placedOrder.order_code}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span>Order Type:</span>
                <strong>{placedOrder.order_type}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span>Payment Option:</span>
                <strong>{placedOrder.payment_method}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span>Status:</span>
                <span className="badge badge-warning">{placedOrder.status}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.75rem' }}>
                <strong>Grand Total:</strong>
                <strong style={{ color: 'var(--accent-secondary)', fontSize: '1.1rem' }}>
                  &#8377;{Number(placedOrder.total_amount).toFixed(2)}
                </strong>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/menu" className="btn btn-primary">
                Order More
              </Link>
              {user && (
                <Link to="/account" className="btn btn-outline">
                  View My Orders
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container section page-fade" style={{ maxWidth: '620px', textAlign: 'center' }}>
        <div className="card" style={{ padding: '2.5rem' }}>
          <h2 style={{ marginTop: 0 }}>No Items to Checkout</h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Add items from the menu before proceeding to checkout.
          </p>
          <Link to="/menu" className="btn btn-primary">
            Explore Menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container section page-fade">
      <div style={{ marginBottom: '1.25rem' }}>
        <Link to="/cart" className="btn btn-outline btn-sm">
          <ArrowLeft size={15} /> Back to Cart
        </Link>
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
        {/* Checkout Form */}
        <div className="card">
          <div className="card-body">
            <h2 style={{ marginTop: 0, fontFamily: 'var(--font-display)' }}>Checkout Details</h2>
            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handlePlaceOrder}>
              <div className="form-group">
                <label className="form-label" htmlFor="checkout-name">
                  Customer Name *
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  className="form-control"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter your full name"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="checkout-phone">
                  Phone Number *
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  className="form-control"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="order-type">
                  Order Type *
                </label>
                <select
                  id="order-type"
                  className="form-control"
                  value={orderType}
                  onChange={(e) => setOrderType(e.target.value)}
                >
                  <option value="Dine In">Dine In</option>
                  <option value="Takeaway">Takeaway</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="payment-method">
                  Payment Option (Demo Demonstration)
                </label>
                <select
                  id="payment-method"
                  className="form-control"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <option value="Cash at Counter">Cash at Counter</option>
                  <option value="Pay at Café">Pay at Café</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="order-notes">
                  Special Kitchen Notes (Optional)
                </label>
                <textarea
                  id="order-notes"
                  rows={3}
                  className="form-control"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Less sugar, extra hot, etc."
                />
              </div>

              <button type="submit" disabled={submitting} className="btn btn-primary" style={{ width: '100%' }}>
                {submitting ? 'Placing Order...' : `Place Order (₹${totalAmount.toFixed(2)})`}
              </button>
            </form>
          </div>
        </div>

        {/* Order Review */}
        <div className="card" style={{ alignSelf: 'start' }}>
          <div className="card-body">
            <h2 style={{ marginTop: 0, fontFamily: 'var(--font-display)' }}>Order Review</h2>
            <div style={{ display: 'grid', gap: '0.7rem', marginBottom: '1rem' }}>
              {items.map((item) => (
                <div
                  key={item.id}
                  style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.94rem' }}
                >
                  <span>
                    {item.name} &times; <strong>{item.quantity}</strong>
                  </span>
                  <span>&#8377;{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)' }} />

            <div style={{ display: 'grid', gap: '0.55rem', marginTop: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Subtotal</span>
                <span>&#8377;{subtotal.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Tax (5% GST)</span>
                <span>&#8377;{taxAmount.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.15rem' }}>
                <strong>Grand Total</strong>
                <strong style={{ color: 'var(--accent-secondary)' }}>
                  &#8377;{totalAmount.toFixed(2)}
                </strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
