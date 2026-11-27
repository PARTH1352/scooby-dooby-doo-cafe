import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, User, ShoppingBag, CalendarDays } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { orderAPI, reservationAPI } from '../services/api';

function getStatusBadgeClass(status) {
  switch (status) {
    case 'Completed':
    case 'Confirmed':
    case 'Ready':
      return 'badge-success';
    case 'Preparing':
      return 'badge-info';
    case 'Cancelled':
      return 'badge-danger';
    default:
      return 'badge-warning';
  }
}

export default function AccountPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([orderAPI.getMyOrders(), reservationAPI.getMyReservations()])
      .then(([ordersRes, resRes]) => {
        setOrders(ordersRes.data.orders || []);
        setReservations(resRes.data.reservations || []);
      })
      .catch(() => {
        // Ignore transient fetch issues
      })
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="container section page-fade">
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div
          className="card-body"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                color: 'var(--accent-contrast)',
                display: 'grid',
                placeItems: 'center'
              }}
            >
              <User size={26} />
            </div>
            <div>
              <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.6rem' }}>
                {user?.full_name}
              </h1>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                {user?.email} &middot; {user?.phone}
              </div>
            </div>
          </div>

          <button type="button" className="btn btn-outline" onClick={handleLogout}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-secondary)' }}>Loading your orders and reservations...</p>
      ) : (
        <div className="grid grid-2">
          {/* Order History */}
          <div>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'var(--font-display)' }}>
              <ShoppingBag size={22} color="var(--accent-secondary)" /> Previous Orders ({orders.length})
            </h2>
            {orders.length === 0 ? (
              <div className="card">
                <div className="card-body" style={{ color: 'var(--text-secondary)' }}>
                  You haven&apos;t placed any orders yet.
                </div>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '1rem' }}>
                {orders.map((order) => (
                  <div key={order.id} className="card">
                    <div className="card-body">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong>{order.order_code}</strong>
                        <span className={`badge ${getStatusBadgeClass(order.status)}`}>
                          {order.status}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', margin: '0.25rem 0 0.7rem' }}>
                        {order.order_type} &middot; {order.payment_method} &middot;{' '}
                        {new Date(order.created_at).toLocaleString()}
                      </div>
                      <ul style={{ margin: '0 0 0.75rem', paddingLeft: '1.1rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        {(order.items || []).map((it) => (
                          <li key={it.id}>
                            {it.item_name} &times; {it.quantity} — &#8377;{Number(it.line_total).toFixed(2)}
                          </li>
                        ))}
                      </ul>
                      <div style={{ textAlign: 'right', fontWeight: 700, color: 'var(--accent-secondary)' }}>
                        Total: &#8377;{Number(order.total_amount).toFixed(2)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Reservation History */}
          <div>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'var(--font-display)' }}>
              <CalendarDays size={22} color="var(--accent-secondary)" /> Table Reservations ({reservations.length})
            </h2>
            {reservations.length === 0 ? (
              <div className="card">
                <div className="card-body" style={{ color: 'var(--text-secondary)' }}>
                  You don&apos;t have any reservations yet.
                </div>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '1rem' }}>
                {reservations.map((res) => (
                  <div key={res.id} className="card">
                    <div className="card-body">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong>{res.reservation_code}</strong>
                        <span className={`badge ${getStatusBadgeClass(res.status)}`}>
                          {res.status}
                        </span>
                      </div>
                      <div style={{ marginTop: '0.45rem', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                        <div>
                          <strong>Date:</strong> {res.reservation_date} at {res.reservation_time}
                        </div>
                        <div>
                          <strong>Guests:</strong> {res.guests}
                        </div>
                        {res.special_request && (
                          <div>
                            <strong>Note:</strong> {res.special_request}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
