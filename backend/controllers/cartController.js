const pool = require('../config/db');

// GET /api/cart
const getCart = async (req, res) => {
  try {
    const [items] = await pool.query(`
      SELECT ci.id, ci.quantity, ci.added_at,
        p.id AS product_id, p.name, p.slug, p.price, p.image_url, p.stock_quantity, p.purity
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.user_id = ? AND p.is_active = TRUE
      ORDER BY ci.added_at DESC
    `, [req.user.id]);

    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    res.json({ items, subtotal: parseFloat(subtotal.toFixed(2)) });
  } catch (err) {
    console.error('GetCart error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

// POST /api/cart
const addToCart = async (req, res) => {
  try {
    const { product_id, quantity = 1 } = req.body;

    if (!product_id) {
      return res.status(400).json({ error: 'product_id is required.' });
    }

    // Check product exists and has stock
    const [products] = await pool.query(
      'SELECT * FROM products WHERE id = ? AND is_active = TRUE',
      [product_id]
    );
    if (products.length === 0) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    if (products[0].stock_quantity < quantity) {
      return res.status(400).json({ error: 'Insufficient stock.' });
    }

    // Check if already in cart
    const [existing] = await pool.query(
      'SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ?',
      [req.user.id, product_id]
    );

    if (existing.length > 0) {
      const newQty = existing[0].quantity + parseInt(quantity);
      if (products[0].stock_quantity < newQty) {
        return res.status(400).json({ error: 'Insufficient stock for requested quantity.' });
      }
      await pool.query('UPDATE cart_items SET quantity = ? WHERE id = ?', [newQty, existing[0].id]);
      return res.json({ message: 'Cart updated.', quantity: newQty });
    }

    await pool.query(
      'INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)',
      [req.user.id, product_id, parseInt(quantity)]
    );

    res.status(201).json({ message: 'Item added to cart.' });
  } catch (err) {
    console.error('AddToCart error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

// PUT /api/cart/:itemId
const updateCartItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity < 1) {
      return res.status(400).json({ error: 'Quantity must be at least 1.' });
    }

    const [items] = await pool.query(
      'SELECT ci.*, p.stock_quantity FROM cart_items ci JOIN products p ON ci.product_id = p.id WHERE ci.id = ? AND ci.user_id = ?',
      [itemId, req.user.id]
    );
    if (items.length === 0) {
      return res.status(404).json({ error: 'Cart item not found.' });
    }
    if (items[0].stock_quantity < quantity) {
      return res.status(400).json({ error: 'Insufficient stock.' });
    }

    await pool.query('UPDATE cart_items SET quantity = ? WHERE id = ?', [quantity, itemId]);
    res.json({ message: 'Cart item updated.' });
  } catch (err) {
    console.error('UpdateCartItem error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

// DELETE /api/cart/:itemId
const removeCartItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const [result] = await pool.query(
      'DELETE FROM cart_items WHERE id = ? AND user_id = ?',
      [itemId, req.user.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Cart item not found.' });
    }
    res.json({ message: 'Item removed from cart.' });
  } catch (err) {
    console.error('RemoveCartItem error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

// DELETE /api/cart
const clearCart = async (req, res) => {
  try {
    await pool.query('DELETE FROM cart_items WHERE user_id = ?', [req.user.id]);
    res.json({ message: 'Cart cleared.' });
  } catch (err) {
    console.error('ClearCart error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

module.exports = { getCart, addToCart, updateCartItem, removeCartItem, clearCart };
