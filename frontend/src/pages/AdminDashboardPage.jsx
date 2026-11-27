import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Utensils,
  ShoppingBag,
  CalendarDays,
  Users,
  MessageSquare,
  Plus,
  Pencil,
  Trash2,
  Star,
  Check
} from 'lucide-react';
import { adminAPI, menuAPI } from '../services/api';

const ORDER_STATUSES = ['Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'];
const RESERVATION_STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];
const CATEGORIES = [
  'Coffee',
  'Tea',
  'Cold Beverages',
  'Breakfast',
  'Burgers',
  'Sandwiches',
  'Pizza',
  'Pasta',
  'Desserts',
  'Snacks'
];

const CATEGORY_IMAGE_MAP = {
  Coffee: '/images/coffee.svg',
  Tea: '/images/tea.svg',
  'Cold Beverages': '/images/cold-beverage.svg',
  Breakfast: '/images/breakfast.svg',
  Burgers: '/images/burger.svg',
  Sandwiches: '/images/sandwich.svg',
  Pizza: '/images/pizza.svg',
  Pasta: '/images/pasta.svg',
  Desserts: '/images/dessert.svg',
  Snacks: '/images/snacks.svg'
};

const EMPTY_MENU_FORM = {
  name: '',
  description: '',
  category: 'Coffee',
  price: '',
  image_url: '/images/coffee.svg',
  is_available: true,
  is_featured: false
};

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [messages, setMessages] = useState([]);

  const [menuForm, setMenuForm] = useState(EMPTY_MENU_FORM);
  const [editingId, setEditingId] = useState(null);
  const [showMenuForm, setShowMenuForm] = useState(false);

  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const loadAllAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, menuRes, ordersRes, resRes, custRes, msgRes] = await Promise.all([
        adminAPI.getStats(),
        menuAPI.getAll(),
        adminAPI.getOrders(),
        adminAPI.getReservations(),
        adminAPI.getCustomers(),
        adminAPI.getMessages()
      ]);

      setStats(statsRes.data.stats);
      setRecentOrders(statsRes.data.recentOrders || []);
      setMenuItems(menuRes.data.items || []);
      setOrders(ordersRes.data.orders || []);
      setReservations(resRes.data.reservations || []);
      setCustomers(custRes.data.customers || []);
      setMessages(msgRes.data.messages || []);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to load admin data.'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllAdminData();
  }, []);

  const notify = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback({ type: '', message: '' }), 3500);
  };

  // Menu Handlers
  const openAddMenuForm = () => {
    setEditingId(null);
    setMenuForm(EMPTY_MENU_FORM);
    setShowMenuForm(true);
  };

  const openEditMenuForm = (item) => {
    setEditingId(item.id);
    setMenuForm({
      name: item.name,
      description: item.description,
      category: item.category,
      price: String(item.price),
      image_url: item.image_url,
      is_available: item.is_available,
      is_featured: item.is_featured
    });
    setShowMenuForm(true);
  };

  const handleSaveMenu = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...menuForm,
        price: Number(menuForm.price),
        image_url: menuForm.image_url || CATEGORY_IMAGE_MAP[menuForm.category] || '/images/coffee.svg'
      };

      if (editingId) {
        await adminAPI.updateMenuItem(editingId, payload);
        notify('success', 'Menu item updated in SQLite!');
      } else {
        await adminAPI.createMenuItem(payload);
        notify('success', 'New menu item added to SQLite!');
      }

      setShowMenuForm(false);
      setEditingId(null);
      setMenuForm(EMPTY_MENU_FORM);
      await loadAllAdminData();
    } catch (err) {
      notify('error', err.response?.data?.message || 'Could not save menu item.');
    }
  };

  const handleDeleteMenu = async (id, name) => {
    if (!window.confirm(`Delete "${name}" from the menu?`)) return;
    try {
      await adminAPI.deleteMenuItem(id);
      notify('success', `"${name}" deleted.`);
      await loadAllAdminData();
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to delete menu item.');
    }
  };

  const handleQuickToggle = async (item, field) => {
    try {
      await adminAPI.updateMenuItem(item.id, {
        [field]: !item[field]
      });
      notify('success', `${item.name} updated.`);
      await loadAllAdminData();
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to update item.');
    }
  };

  // Order Status Handler
  const handleOrderStatusChange = async (orderId, nextStatus) => {
    try {
      await adminAPI.updateOrderStatus(orderId, nextStatus);
      notify('success', `Order #${orderId} updated to ${nextStatus}.`);
      await loadAllAdminData();
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to update order status.');
    }
  };

  // Reservation Status Handler
  const handleReservationStatusChange = async (resId, nextStatus) => {
    try {
      await adminAPI.updateReservationStatus(resId, nextStatus);
      notify('success', `Reservation #${resId} marked ${nextStatus}.`);
      await loadAllAdminData();
    } catch (err) {
      notify('error', err.response?.data?.message || 'Failed to update reservation.');
    }
  };

  // Message Handlers
  const handleToggleMessageRead = async (msgId) => {
    try {
      await adminAPI.toggleMessageRead(msgId);
      await loadAllAdminData();
    } catch (err) {
      notify('error', 'Failed to update message status.');
    }
  };

  const handleDeleteMessage = async (msgId) => {
    try {
      await adminAPI.deleteMessage(msgId);
      notify('success', 'Message deleted.');
      await loadAllAdminData();
    } catch (err) {
      notify('error', 'Failed to delete message.');
    }
  };

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'menu', label: 'Menu Management', icon: Utensils },
    { id: 'orders', label: 'Orders', icon: ShoppingBag },
    { id: 'reservations', label: 'Reservations', icon: CalendarDays },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'messages', label: 'Messages', icon: MessageSquare }
  ];

  return (
    <div className="container section page-fade">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.5rem'
        }}
      >
        <div>
          <span className="section-eyebrow">Admin Control Center</span>
          <h1 className="section-title" style={{ margin: 0 }}>
            SCOOBY DOOBY DOO Dashboard
          </h1>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={loadAllAdminData}>
          Refresh Data
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="filter-pills" style={{ justifyContent: 'flex-start', marginBottom: '1.75rem' }}>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              className={`filter-pill ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
            >
              <Icon size={15} /> {tab.label}
            </button>
          );
        })}
      </div>

      {feedback.message && (
        <div className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-error'}`}>
          {feedback.message}
        </div>
      )}

      {loading && !stats ? (
        <p style={{ color: 'var(--text-secondary)' }}>Loading Admin Dashboard...</p>
      ) : (
        <>
          {/* TAB 1: DASHBOARD OVERVIEW */}
          {activeTab === 'dashboard' && stats && (
            <div>
              <div className="grid grid-3" style={{ marginBottom: '2rem' }}>
                <div className="card">
                  <div className="card-body">
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Total Orders</span>
                    <h2 style={{ margin: '0.3rem 0 0', fontSize: '2rem', color: 'var(--accent-secondary)' }}>
                      {stats.totalOrders}
                    </h2>
                  </div>
                </div>
                <div className="card">
                  <div className="card-body">
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Pending Orders</span>
                    <h2 style={{ margin: '0.3rem 0 0', fontSize: '2rem', color: '#fbbf24' }}>
                      {stats.pendingOrders}
                    </h2>
                  </div>
                </div>
                <div className="card">
                  <div className="card-body">
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Estimated Revenue</span>
                    <h2 style={{ margin: '0.3rem 0 0', fontSize: '2rem', color: '#34d399' }}>
                      &#8377;{Number(stats.estimatedRevenue).toFixed(2)}
                    </h2>
                  </div>
                </div>
                <div className="card">
                  <div className="card-body">
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Total Customers</span>
                    <h2 style={{ margin: '0.3rem 0 0', fontSize: '2rem' }}>{stats.totalCustomers}</h2>
                  </div>
                </div>
                <div className="card">
                  <div className="card-body">
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Total Reservations</span>
                    <h2 style={{ margin: '0.3rem 0 0', fontSize: '2rem' }}>{stats.totalReservations}</h2>
                  </div>
                </div>
                <div className="card">
                  <div className="card-body">
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Total Menu Items</span>
                    <h2 style={{ margin: '0.3rem 0 0', fontSize: '2rem' }}>{stats.totalMenuItems}</h2>
                  </div>
                </div>
              </div>

              <h3 style={{ fontFamily: 'var(--font-display)' }}>Recent Orders</h3>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Type</th>
                      <th>Total</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((o) => (
                      <tr key={o.id}>
                        <td><strong>{o.order_code}</strong></td>
                        <td>{o.customer_name}</td>
                        <td>{o.order_type}</td>
                        <td>&#8377;{Number(o.total_amount).toFixed(2)}</td>
                        <td><span className="badge badge-accent">{o.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: MENU MANAGEMENT */}
          {activeTab === 'menu' && (
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '1rem',
                  flexWrap: 'wrap',
                  gap: '0.75rem'
                }}
              >
                <h2 style={{ margin: 0, fontFamily: 'var(--font-display)' }}>
                  Menu Items ({menuItems.length})
                </h2>
                <button type="button" className="btn btn-primary btn-sm" onClick={openAddMenuForm}>
                  <Plus size={16} /> Add Menu Item
                </button>
              </div>

              {showMenuForm && (
                <div className="card" style={{ marginBottom: '1.5rem' }}>
                  <div className="card-body">
                    <h3 style={{ marginTop: 0 }}>
                      {editingId ? 'Edit Menu Item' : 'Add New Menu Item'}
                    </h3>
                    <form onSubmit={handleSaveMenu}>
                      <div className="grid grid-2">
                        <div className="form-group">
                          <label className="form-label">Item Name *</label>
                          <input
                            type="text"
                            required
                            className="form-control"
                            value={menuForm.name}
                            onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })}
                          />
                        </div>

                        <div className="form-group">
                          <label className="form-label">Category *</label>
                          <select
                            className="form-control"
                            value={menuForm.category}
                            onChange={(e) => {
                              const cat = e.target.value;
                              setMenuForm({
                                ...menuForm,
                                category: cat,
                                image_url: CATEGORY_IMAGE_MAP[cat] || menuForm.image_url
                              });
                            }}
                          >
                            {CATEGORIES.map((c) => (
                              <option key={c} value={c}>{c}</option>
                            ))}
                          </select>
                        </div>

                        <div className="form-group">
                          <label className="form-label">Price (&#8377;) *</label>
                          <input
                            type="number"
                            min="1"
                            step="0.01"
                            required
                            className="form-control"
                            value={menuForm.price}
                            onChange={(e) => setMenuForm({ ...menuForm, price: e.target.value })}
                          />
                        </div>

                        <div className="form-group">
                          <label className="form-label">Image Path / URL</label>
                          <input
                            type="text"
                            className="form-control"
                            value={menuForm.image_url}
                            onChange={(e) => setMenuForm({ ...menuForm, image_url: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Description *</label>
                        <textarea
                          rows={2}
                          required
                          className="form-control"
                          value={menuForm.description}
                          onChange={(e) => setMenuForm({ ...menuForm, description: e.target.value })}
                        />
                      </div>

                      <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={menuForm.is_available}
                            onChange={(e) =>
                              setMenuForm({ ...menuForm, is_available: e.target.checked })
                            }
                          />
                          Available for Ordering
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={menuForm.is_featured}
                            onChange={(e) =>
                              setMenuForm({ ...menuForm, is_featured: e.target.checked })
                            }
                          />
                          Featured on Home Page
                        </label>
                      </div>

                      <div style={{ display: 'flex', gap: '0.75rem' }}>
                        <button type="submit" className="btn btn-primary btn-sm">
                          <Check size={15} /> {editingId ? 'Save Changes' : 'Create Item'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => setShowMenuForm(false)}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Item</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Availability</th>
                      <th>Featured</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {menuItems.map((item) => (
                      <tr key={item.id}>
                        <td>#{item.id}</td>
                        <td>
                          <strong>{item.name}</strong>
                        </td>
                        <td>{item.category}</td>
                        <td>&#8377;{Number(item.price).toFixed(0)}</td>
                        <td>
                          <button
                            type="button"
                            className={`btn btn-sm ${item.is_available ? 'btn-outline' : 'btn-danger'}`}
                            onClick={() => handleQuickToggle(item, 'is_available')}
                          >
                            {item.is_available ? 'Available' : 'Unavailable'}
                          </button>
                        </td>
                        <td>
                          <button
                            type="button"
                            className={`btn btn-sm ${item.is_featured ? 'btn-primary' : 'btn-outline'}`}
                            onClick={() => handleQuickToggle(item, 'is_featured')}
                          >
                            <Star size={13} /> {item.is_featured ? 'Yes' : 'No'}
                          </button>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.4rem' }}>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => openEditMenuForm(item)}
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDeleteMenu(item.id, item.name)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: ORDER MANAGEMENT */}
          {activeTab === 'orders' && (
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', marginTop: 0 }}>
                Orders ({orders.length})
              </h2>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Order Date</th>
                      <th>Order Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.id}>
                        <td>
                          <strong>{order.order_code}</strong>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {order.order_type} &middot; {order.payment_method}
                          </div>
                        </td>
                        <td>
                          <div>{order.customer_name}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            {order.customer_phone}
                          </div>
                        </td>
                        <td>
                          {(order.items || []).map((it) => (
                            <div key={it.id} style={{ fontSize: '0.84rem' }}>
                              {it.item_name} &times; {it.quantity}
                            </div>
                          ))}
                        </td>
                        <td>
                          <strong>&#8377;{Number(order.total_amount).toFixed(2)}</strong>
                        </td>
                        <td style={{ fontSize: '0.84rem' }}>
                          {new Date(order.created_at).toLocaleString()}
                        </td>
                        <td>
                          <select
                            className="form-control"
                            style={{ minWidth: '140px', padding: '0.4rem 0.6rem' }}
                            value={order.status}
                            onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: RESERVATION MANAGEMENT */}
          {activeTab === 'reservations' && (
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', marginTop: 0 }}>
                Reservations ({reservations.length})
              </h2>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Reservation ID</th>
                      <th>Customer</th>
                      <th>Phone</th>
                      <th>Date</th>
                      <th>Time</th>
                      <th>Guests</th>
                      <th>Special Request</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reservations.map((res) => (
                      <tr key={res.id}>
                        <td><strong>{res.reservation_code}</strong></td>
                        <td>
                          <div>{res.customer_name}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{res.email}</div>
                        </td>
                        <td>{res.phone}</td>
                        <td>{res.reservation_date}</td>
                        <td>{res.reservation_time}</td>
                        <td>{res.guests}</td>
                        <td style={{ maxWidth: '200px', fontSize: '0.84rem' }}>
                          {res.special_request || '—'}
                        </td>
                        <td>
                          <select
                            className="form-control"
                            style={{ minWidth: '135px', padding: '0.4rem 0.6rem' }}
                            value={res.status}
                            onChange={(e) =>
                              handleReservationStatusChange(res.id, e.target.value)
                            }
                          >
                            {RESERVATION_STATUSES.map((st) => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: CUSTOMERS */}
          {activeTab === 'customers' && (
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', marginTop: 0 }}>
                Registered Customers ({customers.length})
              </h2>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Orders</th>
                      <th>Reservations</th>
                      <th>Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((c) => (
                      <tr key={c.id}>
                        <td>#{c.id}</td>
                        <td><strong>{c.full_name}</strong></td>
                        <td>{c.email}</td>
                        <td>{c.phone}</td>
                        <td>{c.order_count}</td>
                        <td>{c.reservation_count}</td>
                        <td style={{ fontSize: '0.84rem' }}>
                          {new Date(c.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 6: CONTACT MESSAGES */}
          {activeTab === 'messages' && (
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', marginTop: 0 }}>
                Contact Messages ({messages.length})
              </h2>
              <div style={{ display: 'grid', gap: '1rem' }}>
                {messages.map((m) => (
                  <div key={m.id} className="card">
                    <div className="card-body">
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          gap: '1rem',
                          flexWrap: 'wrap'
                        }}
                      >
                        <div>
                          <span className={`badge ${m.is_read ? 'badge-success' : 'badge-warning'}`}>
                            {m.is_read ? 'Read' : 'Unread'}
                          </span>
                          <h3 style={{ margin: '0.45rem 0 0.25rem' }}>{m.subject}</h3>
                          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                            From: <strong>{m.name}</strong> ({m.email} &middot; {m.phone}) &middot;{' '}
                            {new Date(m.created_at).toLocaleString()}
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => handleToggleMessageRead(m.id)}
                          >
                            {m.is_read ? 'Mark Unread' : 'Mark Read'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeleteMessage(m.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                      <p style={{ marginTop: '0.85rem', marginBottom: 0, color: 'var(--text-secondary)' }}>
                        {m.message}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
