import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { menuAPI } from '../services/api';
import MenuItemCard from '../components/MenuItemCard';

export default function MenuPage() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    menuAPI
      .getCategories()
      .then((res) => {
        setCategories(['All', ...(res.data.categories || [])]);
      })
      .catch(() => {
        // Fallback if categories fail
      });
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    const params = {};
    if (selectedCategory !== 'All') params.category = selectedCategory;
    if (searchQuery.trim()) params.search = searchQuery.trim();

    menuAPI
      .getAll(params)
      .then((res) => {
        if (active) setItems(res.data.items || []);
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || 'Unable to load menu from the server.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCategory, searchQuery]);

  return (
    <div className="container section page-fade">
      <div className="section-header">
        <span className="section-eyebrow">Live Database Menu</span>
        <h1 className="section-title">Explore Our Menu</h1>
        <p className="section-subtitle">
          Every dish and beverage below is fetched live from our SQLite database. Filter by
          category or search your craving.
        </p>
      </div>

      {/* Search Bar */}
      <div style={{ maxWidth: '480px', margin: '0 auto 1.75rem', position: 'relative' }}>
        <Search
          size={18}
          style={{
            position: 'absolute',
            left: '14px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--text-muted)'
          }}
        />
        <input
          type="text"
          className="form-control"
          placeholder="Search coffee, pasta, pizza, burger..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ paddingLeft: '2.5rem' }}
        />
      </div>

      {/* Category Filter Pills */}
      <div className="filter-pills">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`filter-pill ${selectedCategory === cat ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Loading menu items...</p>
      ) : items.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <h3 style={{ marginTop: 0 }}>No menu items matched your search</h3>
          <p style={{ color: 'var(--text-secondary)' }}>
            Try clearing your search or choosing &ldquo;All&rdquo; categories.
          </p>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-3">
          {items.map((item) => (
            <MenuItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
