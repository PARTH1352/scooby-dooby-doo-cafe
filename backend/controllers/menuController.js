const db = require('../database/db');
const logger = require('../utils/logger');
const { MENU_CATEGORIES, sanitizeString } = require('../utils/validators');

function formatMenuItem(item) {
  return {
    ...item,
    price: Number(item.price),
    is_available: Boolean(item.is_available),
    is_featured: Boolean(item.is_featured)
  };
}

exports.getCategories = (req, res) => {
  return res.json({
    success: true,
    categories: MENU_CATEGORIES
  });
};

exports.getAllMenu = async (req, res) => {
  try {
    const category = sanitizeString(req.query.category);
    const search = sanitizeString(req.query.search);
    const featured = req.query.featured;
    const availableOnly = req.query.available;

    const conditions = [];
    const params = [];

    if (category && category !== 'All') {
      params.push(category);
      conditions.push(`category = $${params.length}`);
    }

    if (search) {
      const term = `%${search.toLowerCase()}%`;
      params.push(term);
      const p1 = `$${params.length}`;
      params.push(term);
      const p2 = `$${params.length}`;
      params.push(term);
      const p3 = `$${params.length}`;
      conditions.push(`(LOWER(name) LIKE ${p1} OR LOWER(description) LIKE ${p2} OR LOWER(category) LIKE ${p3})`);
    }

    if (featured === 'true' || featured === '1') {
      conditions.push('is_featured = TRUE');
    }

    if (availableOnly === 'true' || availableOnly === '1') {
      conditions.push('is_available = TRUE');
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const sql = `SELECT * FROM menu_items ${whereClause} ORDER BY is_featured DESC, category ASC, id ASC`;

    const result = await db.query(sql, params);
    const items = result.rows.map(formatMenuItem);

    return res.json({
      success: true,
      count: items.length,
      items
    });
  } catch (err) {
    logger.error('MENU', `Failed to fetch menu items: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: 'Failed to load menu items from database.'
    });
  }
};

exports.getMenuById = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid menu item ID.'
      });
    }

    const result = await db.query('SELECT * FROM menu_items WHERE id = $1', [id]);
    const item = result.rows[0];
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found.'
      });
    }

    return res.json({
      success: true,
      item: formatMenuItem(item)
    });
  } catch (err) {
    logger.error('MENU', `Failed to fetch menu item: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: 'Failed to load menu item.'
    });
  }
};
