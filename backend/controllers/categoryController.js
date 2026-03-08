const pool = require('../config/db');

// GET /api/categories
const getCategories = async (req, res) => {
  try {
    const [categories] = await pool.query(`
      SELECT c.*, COUNT(p.id) AS product_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id AND p.is_active = TRUE
      GROUP BY c.id
      ORDER BY c.name
    `);
    res.json(categories);
  } catch (err) {
    console.error('GetCategories error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

// GET /api/categories/:slug
const getCategoryBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    const [cats] = await pool.query('SELECT * FROM categories WHERE slug = ?', [slug]);
    if (cats.length === 0) {
      return res.status(404).json({ error: 'Category not found.' });
    }

    const category = cats[0];

    const [products] = await pool.query(`
      SELECT p.*,
        COALESCE(AVG(r.rating), 0) AS avg_rating,
        COUNT(DISTINCT r.id) AS review_count
      FROM products p
      LEFT JOIN reviews r ON r.product_id = p.id
      WHERE p.category_id = ? AND p.is_active = TRUE
      GROUP BY p.id
      ORDER BY p.created_at DESC
    `, [category.id]);

    res.json({ ...category, products });
  } catch (err) {
    console.error('GetCategoryBySlug error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

module.exports = { getCategories, getCategoryBySlug };
