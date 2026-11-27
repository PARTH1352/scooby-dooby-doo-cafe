const db = require('../database/db');
const logger = require('../utils/logger');
const {
  ORDER_TYPES,
  PAYMENT_METHODS,
  isValidPhone,
  sanitizeString
} = require('../utils/validators');

const TAX_RATE = 0.05; // 5% GST

function formatOrder(order, items) {
  return {
    ...order,
    subtotal: Number(order.subtotal),
    tax_amount: Number(order.tax_amount),
    total_amount: Number(order.total_amount),
    is_demo: Boolean(order.is_demo),
    items: (items || []).map((it) => ({
      ...it,
      unit_price: Number(it.unit_price),
      line_total: Number(it.line_total)
    }))
  };
}

async function attachItemsToOrders(orders) {
  if (orders.length === 0) return [];
  const hydrated = [];
  for (const order of orders) {
    const itemsResult = await db.query(
      'SELECT * FROM order_items WHERE order_id = $1 ORDER BY id ASC',
      [order.id]
    );
    hydrated.push(formatOrder(order, itemsResult.rows));
  }
  return hydrated;
}

exports.createOrder = async (req, res) => {
  try {
    const customerName = sanitizeString(req.body.customer_name);
    const customerPhone = sanitizeString(req.body.customer_phone);
    const orderType = sanitizeString(req.body.order_type);
    const paymentMethod = sanitizeString(req.body.payment_method) || 'Cash at Counter';
    const notes = sanitizeString(req.body.notes);
    const rawItems = Array.isArray(req.body.items) ? req.body.items : [];

    if (!customerName || customerName.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid customer name.'
      });
    }

    if (!isValidPhone(customerPhone)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid phone number (10-15 digits).'
      });
    }

    if (!ORDER_TYPES.includes(orderType)) {
      return res.status(400).json({
        success: false,
        message: `Order type must be one of: ${ORDER_TYPES.join(', ')}.`
      });
    }

    if (!PAYMENT_METHODS.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: `Payment method must be one of: ${PAYMENT_METHODS.join(', ')}.`
      });
    }

    if (rawItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Your cart is empty. Add at least one item before placing an order.'
      });
    }

    // Validate each item against database menu_items and compute authoritative totals
    const verifiedItems = [];
    let subtotal = 0;

    for (const entry of rawItems) {
      const menuItemId = Number(entry.menu_item_id || entry.id);
      const quantity = Number(entry.quantity);

      if (!Number.isInteger(menuItemId) || menuItemId <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Invalid menu item in cart.'
        });
      }

      if (!Number.isInteger(quantity) || quantity <= 0 || quantity > 50) {
        return res.status(400).json({
          success: false,
          message: 'Item quantity must be a whole number between 1 and 50.'
        });
      }

      const menuRes = await db.query('SELECT * FROM menu_items WHERE id = $1', [menuItemId]);
      const dbItem = menuRes.rows[0];
      if (!dbItem) {
        return res.status(404).json({
          success: false,
          message: `Menu item #${menuItemId} does not exist.`
        });
      }

      if (!dbItem.is_available) {
        return res.status(400).json({
          success: false,
          message: `"${dbItem.name}" is currently unavailable.`
        });
      }

      const unitPrice = Number(dbItem.price);
      const lineTotal = Number((unitPrice * quantity).toFixed(2));
      subtotal += lineTotal;

      verifiedItems.push({
        menu_item_id: dbItem.id,
        item_name: dbItem.name,
        unit_price: unitPrice,
        quantity,
        line_total: lineTotal
      });
    }

    subtotal = Number(subtotal.toFixed(2));
    const taxAmount = Number((subtotal * TAX_RATE).toFixed(2));
    const totalAmount = Number((subtotal + taxAmount).toFixed(2));
    const userId = req.user ? req.user.id : null;
    const orderCode = `ORD-${Date.now().toString().slice(-6)}-${Math.floor(10 + Math.random() * 90)}`;

    const orderWithItems = await db.withTransaction(async (tx) => {
      const orderRes = await tx.query(
        `INSERT INTO orders (
          order_code, user_id, customer_name, customer_phone,
          order_type, payment_method, subtotal, tax_amount,
          total_amount, status, notes, is_demo
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'Pending', $10, FALSE)
        RETURNING *`,
        [
          orderCode,
          userId,
          customerName,
          customerPhone,
          orderType,
          paymentMethod,
          subtotal,
          taxAmount,
          totalAmount,
          notes
        ]
      );

      const createdOrder = orderRes.rows[0];
      const savedItems = [];

      for (const item of verifiedItems) {
        const itemRes = await tx.query(
          `INSERT INTO order_items (
            order_id, menu_item_id, item_name, unit_price, quantity, line_total
          ) VALUES ($1, $2, $3, $4, $5, $6)
          RETURNING *`,
          [
            createdOrder.id,
            item.menu_item_id,
            item.item_name,
            item.unit_price,
            item.quantity,
            item.line_total
          ]
        );
        savedItems.push(itemRes.rows[0]);
      }

      return formatOrder(createdOrder, savedItems);
    });

    logger.info(
      'ORDER',
      `New order created: ${orderCode} (${customerName}, ${orderType}, ₹${totalAmount})`
    );

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      order: orderWithItems
    });
  } catch (err) {
    logger.error('ORDER', `Order creation failed: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: 'Failed to place order. Please try again.'
    });
  }
};

exports.getOrders = async (req, res) => {
  try {
    const result =
      req.user.role === 'admin'
        ? await db.query('SELECT * FROM orders ORDER BY created_at DESC, id DESC')
        : await db.query(
            'SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC, id DESC',
            [req.user.id]
          );

    const hydrated = await attachItemsToOrders(result.rows);

    return res.json({
      success: true,
      count: hydrated.length,
      orders: hydrated
    });
  } catch (err) {
    logger.error('ORDER', `Failed to fetch orders: ${err.message}`);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve orders.'
    });
  }
};
