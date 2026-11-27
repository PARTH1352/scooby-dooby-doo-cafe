const db = require('../database/db');
const logger = require('../utils/logger');
const {
  MENU_CATEGORIES,
  ORDER_STATUSES,
  RESERVATION_STATUSES,
  sanitizeString
} = require('../utils/validators');

function formatMenuItem(item) {
  return {
    ...item,
    price: Number(item.price),
    is_available: Boolean(item.is_available),
    is_featured: Boolean(item.is_featured)
  };
}

exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalOrdersRes,
      pendingOrdersRes,
      totalCustomersRes,
      totalReservationsRes,
      totalMenuItemsRes,
      unreadMessagesRes,
      revenueRes,
      recentOrdersRes,
      recentReservationsRes
    ] = await Promise.all([
      db.query('SELECT COUNT(*) AS count FROM orders'),
      db.query("SELECT COUNT(*) AS count FROM orders WHERE status = 'Pending'"),
      db.query("SELECT COUNT(*) AS count FROM users WHERE role = 'customer'"),
      db.query('SELECT COUNT(*) AS count FROM reservations'),
      db.query('SELECT COUNT(*) AS count FROM menu_items'),
      db.query('SELECT COUNT(*) AS count FROM contact_messages WHERE is_read = FALSE'),
      db.query("SELECT COALESCE(SUM(total_amount), 0) AS revenue FROM orders WHERE status != 'Cancelled'"),
      db.query('SELECT * FROM orders ORDER BY created_at DESC, id DESC LIMIT 5'),
      db.query('SELECT * FROM reservations ORDER BY created_at DESC, id DESC LIMIT 5')
    ]);

    return res.json({
      success: true,
      stats: {
        totalOrders: Number(totalOrdersRes.rows[0].count),
        pendingOrders: Number(pendingOrdersRes.rows[0].count),
        totalCustomers: Number(totalCustomersRes.rows[0].count),
        totalReservations: Number(totalReservationsRes.rows[0].count),
        totalMenuItems: Number(totalMenuItemsRes.rows[0].count),
        unreadMessages: Number(unreadMessagesRes.rows[0].count),
        estimatedRevenue: Number(Number(revenueRes.rows[0].revenue).toFixed(2))
      },
      recentOrders: recentOrdersRes.rows.map((o) => ({
        ...o,
        total_amount: Number(o.total_amount),
        subtotal: Number(o.subtotal),
        tax_amount: Number(o.tax_amount)
      })),
      recentReservations: recentReservationsRes.rows
    });
  } catch (err) {
    logger.error('ADMIN', `Stats error: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: 'Failed to load dashboard statistics.'
    });
  }
};

exports.createMenuItem = async (req, res) => {
  try {
    const name = sanitizeString(req.body.name);
    const description = sanitizeString(req.body.description);
    const category = sanitizeString(req.body.category);
    const price = Number(req.body.price);
    const imageUrl = sanitizeString(req.body.image_url) || '/images/coffee.svg';
    const isAvailable = req.body.is_available === false || req.body.is_available === 0 ? false : true;
    const isFeatured = req.body.is_featured === true || req.body.is_featured === 1 ? true : false;

    if (!name || !description || !category) {
      return res.status(400).json({
        success: false,
        message: 'Name, description, and category are required.'
      });
    }

    if (!MENU_CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        message: `Category must be one of: ${MENU_CATEGORIES.join(', ')}.`
      });
    }

    if (!Number.isFinite(price) || price <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Price must be a positive number.'
      });
    }

    const result = await db.query(
      `INSERT INTO menu_items (
        name, description, category, price, image_url, is_available, is_featured
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *`,
      [name, description, category, Number(price.toFixed(2)), imageUrl, isAvailable, isFeatured]
    );

    const created = result.rows[0];
    logger.info('ADMIN', `Menu item created: ${name} (${category}, ₹${price})`);

    return res.status(201).json({
      success: true,
      message: 'Menu item added successfully.',
      item: formatMenuItem(created)
    });
  } catch (err) {
    logger.error('ADMIN', `Create menu item failed: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: 'Failed to create menu item.'
    });
  }
};

exports.updateMenuItem = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid menu item ID.' });
    }

    const existingRes = await db.query('SELECT * FROM menu_items WHERE id = $1', [id]);
    const existing = existingRes.rows[0];
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Menu item not found.' });
    }

    const name = req.body.name !== undefined ? sanitizeString(req.body.name) : existing.name;
    const description =
      req.body.description !== undefined
        ? sanitizeString(req.body.description)
        : existing.description;
    const category =
      req.body.category !== undefined ? sanitizeString(req.body.category) : existing.category;
    const price = req.body.price !== undefined ? Number(req.body.price) : Number(existing.price);
    const imageUrl =
      req.body.image_url !== undefined ? sanitizeString(req.body.image_url) : existing.image_url;
    const isAvailable =
      req.body.is_available !== undefined
        ? Boolean(req.body.is_available)
        : Boolean(existing.is_available);
    const isFeatured =
      req.body.is_featured !== undefined
        ? Boolean(req.body.is_featured)
        : Boolean(existing.is_featured);

    if (!name || !description) {
      return res.status(400).json({
        success: false,
        message: 'Menu item name and description cannot be empty.'
      });
    }

    if (!MENU_CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        message: `Category must be one of: ${MENU_CATEGORIES.join(', ')}.`
      });
    }

    if (!Number.isFinite(price) || price <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Price must be a positive number.'
      });
    }

    const updatedRes = await db.query(
      `UPDATE menu_items
       SET name = $1, description = $2, category = $3, price = $4, image_url = $5,
           is_available = $6, is_featured = $7, updated_at = NOW()
       WHERE id = $8
       RETURNING *`,
      [
        name,
        description,
        category,
        Number(price.toFixed(2)),
        imageUrl || '/images/coffee.svg',
        isAvailable,
        isFeatured,
        id
      ]
    );

    const updated = updatedRes.rows[0];
    logger.info('ADMIN', `Menu item updated: #${id} ${name}`);

    return res.json({
      success: true,
      message: 'Menu item updated successfully.',
      item: formatMenuItem(updated)
    });
  } catch (err) {
    logger.error('ADMIN', `Update menu item failed: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: 'Failed to update menu item.'
    });
  }
};

exports.deleteMenuItem = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid menu item ID.' });
    }

    const existingRes = await db.query('SELECT * FROM menu_items WHERE id = $1', [id]);
    const existing = existingRes.rows[0];
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Menu item not found.' });
    }

    await db.query('DELETE FROM menu_items WHERE id = $1', [id]);
    logger.info('ADMIN', `Menu item deleted: #${id} ${existing.name}`);

    return res.json({
      success: true,
      message: `Menu item "${existing.name}" deleted successfully.`
    });
  } catch (err) {
    logger.error('ADMIN', `Delete menu item failed: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete menu item.'
    });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const ordersRes = await db.query('SELECT * FROM orders ORDER BY created_at DESC, id DESC');
    const orders = [];

    for (const order of ordersRes.rows) {
      const itemsRes = await db.query(
        'SELECT * FROM order_items WHERE order_id = $1 ORDER BY id ASC',
        [order.id]
      );
      orders.push({
        ...order,
        subtotal: Number(order.subtotal),
        tax_amount: Number(order.tax_amount),
        total_amount: Number(order.total_amount),
        is_demo: Boolean(order.is_demo),
        items: itemsRes.rows.map((it) => ({
          ...it,
          unit_price: Number(it.unit_price),
          line_total: Number(it.line_total)
        }))
      });
    }

    return res.json({
      success: true,
      orders
    });
  } catch (err) {
    logger.error('ADMIN', `Fetch all orders failed: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve orders.'
    });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const status = sanitizeString(req.body.status);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid order ID.' });
    }

    if (!ORDER_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${ORDER_STATUSES.join(', ')}.`
      });
    }

    const existingRes = await db.query('SELECT * FROM orders WHERE id = $1', [id]);
    const existing = existingRes.rows[0];
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    const updatedRes = await db.query(
      'UPDATE orders SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
      [status, id]
    );
    const updated = updatedRes.rows[0];

    const itemsRes = await db.query('SELECT * FROM order_items WHERE order_id = $1 ORDER BY id ASC', [
      id
    ]);

    logger.info('ADMIN', `Order status updated: ${existing.order_code} -> ${status}`);

    return res.json({
      success: true,
      message: `Order ${existing.order_code} updated to ${status}.`,
      order: {
        ...updated,
        subtotal: Number(updated.subtotal),
        tax_amount: Number(updated.tax_amount),
        total_amount: Number(updated.total_amount),
        is_demo: Boolean(updated.is_demo),
        items: itemsRes.rows
      }
    });
  } catch (err) {
    logger.error('ADMIN', `Update order status failed: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: 'Failed to update order status.'
    });
  }
};

exports.getAllReservations = async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM reservations ORDER BY reservation_date DESC, created_at DESC'
    );

    return res.json({
      success: true,
      reservations: result.rows.map((r) => ({
        ...r,
        is_demo: Boolean(r.is_demo)
      }))
    });
  } catch (err) {
    logger.error('ADMIN', `Fetch reservations failed: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve reservations.'
    });
  }
};

exports.updateReservationStatus = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const status = sanitizeString(req.body.status);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid reservation ID.' });
    }

    if (!RESERVATION_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${RESERVATION_STATUSES.join(', ')}.`
      });
    }

    const existingRes = await db.query('SELECT * FROM reservations WHERE id = $1', [id]);
    const existing = existingRes.rows[0];
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Reservation not found.' });
    }

    const updatedRes = await db.query(
      'UPDATE reservations SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
      [status, id]
    );
    const updated = updatedRes.rows[0];
    logger.info('ADMIN', `Reservation updated: ${existing.reservation_code} -> ${status}`);

    return res.json({
      success: true,
      message: `Reservation ${existing.reservation_code} marked as ${status}.`,
      reservation: {
        ...updated,
        is_demo: Boolean(updated.is_demo)
      }
    });
  } catch (err) {
    logger.error('ADMIN', `Update reservation status failed: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: 'Failed to update reservation status.'
    });
  }
};

exports.getAllCustomers = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT u.id, u.full_name, u.email, u.phone, u.role, u.is_demo, u.created_at,
              (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS order_count,
              (SELECT COUNT(*) FROM reservations r WHERE r.user_id = u.id) AS reservation_count
       FROM users u
       WHERE u.role = 'customer'
       ORDER BY u.created_at DESC, u.id DESC`
    );

    return res.json({
      success: true,
      customers: result.rows.map((c) => ({
        ...c,
        order_count: Number(c.order_count),
        reservation_count: Number(c.reservation_count),
        is_demo: Boolean(c.is_demo)
      }))
    });
  } catch (err) {
    logger.error('ADMIN', `Fetch customers failed: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve customers.'
    });
  }
};

exports.getAllMessages = async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM contact_messages ORDER BY created_at DESC, id DESC'
    );

    return res.json({
      success: true,
      messages: result.rows.map((m) => ({
        ...m,
        is_read: Boolean(m.is_read),
        is_demo: Boolean(m.is_demo)
      }))
    });
  } catch (err) {
    logger.error('ADMIN', `Fetch messages failed: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve contact messages.'
    });
  }
};

exports.markMessageRead = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid message ID.' });
    }

    const existingRes = await db.query('SELECT * FROM contact_messages WHERE id = $1', [id]);
    const existing = existingRes.rows[0];
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Message not found.' });
    }

    const nextState = !Boolean(existing.is_read);
    await db.query('UPDATE contact_messages SET is_read = $1 WHERE id = $2', [nextState, id]);

    return res.json({
      success: true,
      message: nextState ? 'Message marked as read.' : 'Message marked as unread.'
    });
  } catch (err) {
    logger.error('ADMIN', `Toggle message read failed: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: 'Failed to update message.'
    });
  }
};

exports.deleteMessage = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid message ID.' });
    }

    const existingRes = await db.query('SELECT id FROM contact_messages WHERE id = $1', [id]);
    if (existingRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Message not found.' });
    }

    await db.query('DELETE FROM contact_messages WHERE id = $1', [id]);
    logger.info('ADMIN', `Deleted contact message #${id}`);

    return res.json({
      success: true,
      message: 'Contact message deleted.'
    });
  } catch (err) {
    logger.error('ADMIN', `Delete message failed: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete message.'
    });
  }
};
