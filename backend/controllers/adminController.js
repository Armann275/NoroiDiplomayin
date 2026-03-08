const pool = require('../config/db');

// GET /api/admin/stats
const getStats = async (req, res) => {
  try {
    const [[{ totalOrders }]] = await pool.query('SELECT COUNT(*) AS totalOrders FROM orders');
    const [[{ totalRevenue }]] = await pool.query("SELECT COALESCE(SUM(total_amount), 0) AS totalRevenue FROM orders WHERE status != 'cancelled'");
    const [[{ totalUsers }]] = await pool.query("SELECT COUNT(*) AS totalUsers FROM users WHERE role = 'customer'");
    const [[{ totalProducts }]] = await pool.query('SELECT COUNT(*) AS totalProducts FROM products WHERE is_active = TRUE');

    const [recentOrders] = await pool.query(`
      SELECT o.*, u.name AS user_name, u.email AS user_email
      FROM orders o
      JOIN users u ON o.user_id = u.id
      ORDER BY o.created_at DESC
      LIMIT 10
    `);

    res.json({ totalOrders, totalRevenue: parseFloat(totalRevenue), totalUsers, totalProducts, recentOrders });
  } catch (err) {
    console.error('GetStats error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

// GET /api/admin/products
const getAllProducts = async (req, res) => {
  try {
    const [products] = await pool.query(`
      SELECT p.*, c.name AS category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      ORDER BY p.created_at DESC
    `);
    res.json(products);
  } catch (err) {
    console.error('GetAllProducts error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

// POST /api/admin/products
const createProduct = async (req, res) => {
  try {
    const { category_id, name, description, price, stock_quantity, weight_grams, purity, image_url, is_featured } = req.body;

    if (!name || !price) {
      return res.status(400).json({ error: 'Name and price are required.' });
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now();

    const [result] = await pool.query(
      `INSERT INTO products (category_id, name, slug, description, price, stock_quantity, weight_grams, purity, image_url, is_featured)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [category_id || null, name, slug, description || null, price, stock_quantity || 0, weight_grams || null, purity || '925 Sterling Silver', image_url || null, is_featured ? 1 : 0]
    );

    res.status(201).json({ id: result.insertId, slug, message: 'Product created.' });
  } catch (err) {
    console.error('CreateProduct error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

// PUT /api/admin/products/:id
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { category_id, name, description, price, stock_quantity, weight_grams, purity, image_url, is_featured, is_active } = req.body;

    const [existing] = await pool.query('SELECT id FROM products WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    await pool.query(
      `UPDATE products SET
        category_id = ?, name = ?, description = ?, price = ?, stock_quantity = ?,
        weight_grams = ?, purity = ?, image_url = ?, is_featured = ?, is_active = ?
       WHERE id = ?`,
      [
        category_id || null, name, description || null, price, stock_quantity || 0,
        weight_grams || null, purity || '925 Sterling Silver', image_url || null,
        is_featured ? 1 : 0, is_active !== undefined ? (is_active ? 1 : 0) : 1,
        id,
      ]
    );

    res.json({ message: 'Product updated.' });
  } catch (err) {
    console.error('UpdateProduct error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

// DELETE /api/admin/products/:id (soft delete)
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('UPDATE products SET is_active = FALSE WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    res.json({ message: 'Product deactivated.' });
  } catch (err) {
    console.error('DeleteProduct error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

// GET /api/admin/orders
const getAllOrders = async (req, res) => {
  try {
    const [orders] = await pool.query(`
      SELECT o.*, u.name AS user_name, u.email AS user_email
      FROM orders o
      JOIN users u ON o.user_id = u.id
      ORDER BY o.created_at DESC
    `);
    res.json(orders);
  } catch (err) {
    console.error('GetAllOrders error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

// PUT /api/admin/orders/:id/status
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status value.' });
    }
    const [result] = await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Order not found.' });
    }
    res.json({ message: 'Order status updated.' });
  } catch (err) {
    console.error('UpdateOrderStatus error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

// POST /api/admin/categories
const createCategory = async (req, res) => {
  try {
    const { name, description, image_url } = req.body;
    if (!name) return res.status(400).json({ error: 'Name is required.' });

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const [result] = await pool.query(
      'INSERT INTO categories (name, slug, description, image_url) VALUES (?, ?, ?, ?)',
      [name, slug, description || null, image_url || null]
    );
    res.status(201).json({ id: result.insertId, slug, message: 'Category created.' });
  } catch (err) {
    console.error('CreateCategory error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

// PUT /api/admin/categories/:id
const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, image_url } = req.body;

    const [existing] = await pool.query('SELECT id FROM categories WHERE id = ?', [id]);
    if (existing.length === 0) return res.status(404).json({ error: 'Category not found.' });

    await pool.query(
      'UPDATE categories SET name = ?, description = ?, image_url = ? WHERE id = ?',
      [name, description || null, image_url || null, id]
    );
    res.json({ message: 'Category updated.' });
  } catch (err) {
    console.error('UpdateCategory error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

module.exports = {
  getStats, getAllProducts, createProduct, updateProduct, deleteProduct,
  getAllOrders, updateOrderStatus, createCategory, updateCategory,
};
