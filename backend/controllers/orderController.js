const pool = require('../config/db');

// POST /api/orders
const placeOrder = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { shipping_name, shipping_email, shipping_address, shipping_city, shipping_zip, shipping_country } = req.body;

    if (!shipping_name || !shipping_email || !shipping_address || !shipping_city || !shipping_zip || !shipping_country) {
      return res.status(400).json({ error: 'All shipping fields are required.' });
    }

    // Fetch cart
    const [cartItems] = await conn.query(`
      SELECT ci.quantity, p.id AS product_id, p.name, p.price, p.stock_quantity
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.user_id = ? AND p.is_active = TRUE
    `, [req.user.id]);

    if (cartItems.length === 0) {
      return res.status(400).json({ error: 'Your cart is empty.' });
    }

    // Validate stock
    for (const item of cartItems) {
      if (item.stock_quantity < item.quantity) {
        return res.status(400).json({
          error: `Insufficient stock for "${item.name}". Only ${item.stock_quantity} left.`,
        });
      }
    }

    const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = subtotal >= 100 ? 0 : 9.99;
    const total_amount = parseFloat((subtotal + shipping).toFixed(2));

    await conn.beginTransaction();

    // Create order
    const [orderResult] = await conn.query(
      `INSERT INTO orders (user_id, total_amount, shipping_name, shipping_email, shipping_address, shipping_city, shipping_zip, shipping_country)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, total_amount, shipping_name, shipping_email, shipping_address, shipping_city, shipping_zip, shipping_country]
    );
    const orderId = orderResult.insertId;

    // Create order items and update stock
    for (const item of cartItems) {
      await conn.query(
        'INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)',
        [orderId, item.product_id, item.quantity, item.price]
      );
      await conn.query(
        'UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?',
        [item.quantity, item.product_id]
      );
    }

    // Clear cart
    await conn.query('DELETE FROM cart_items WHERE user_id = ?', [req.user.id]);

    await conn.commit();

    res.status(201).json({ message: 'Order placed successfully.', orderId, total_amount });
  } catch (err) {
    await conn.rollback();
    console.error('PlaceOrder error:', err);
    res.status(500).json({ error: 'Server error placing order.' });
  } finally {
    conn.release();
  }
};

// GET /api/orders
const getOrders = async (req, res) => {
  try {
    const [orders] = await pool.query(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );

    // Attach items to each order
    const ordersWithItems = await Promise.all(
      orders.map(async (order) => {
        const [items] = await pool.query(`
          SELECT oi.*, p.name, p.image_url, p.slug
          FROM order_items oi
          JOIN products p ON oi.product_id = p.id
          WHERE oi.order_id = ?
        `, [order.id]);
        return { ...order, items };
      })
    );

    res.json(ordersWithItems);
  } catch (err) {
    console.error('GetOrders error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

// GET /api/orders/:id
const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const [orders] = await pool.query(
      'SELECT * FROM orders WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );
    if (orders.length === 0) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    const [items] = await pool.query(`
      SELECT oi.*, p.name, p.image_url, p.slug
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ?
    `, [id]);

    res.json({ ...orders[0], items });
  } catch (err) {
    console.error('GetOrderById error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

module.exports = { placeOrder, getOrders, getOrderById };
