const pool = require('../config/db');

// GET /api/products
const getProducts = async (req, res) => {
  try {
    const { category, search, sort, page = 1, limit = 12 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let baseQuery = `
      SELECT p.*, c.name AS category_name, c.slug AS category_slug,
        COALESCE(AVG(r.rating), 0) AS avg_rating,
        COUNT(DISTINCT r.id) AS review_count
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN reviews r ON r.product_id = p.id
      WHERE p.is_active = TRUE
    `;
    const params = [];

    if (category) {
      baseQuery += ' AND c.slug = ?';
      params.push(category);
    }
    if (search) {
      baseQuery += ' AND (p.name LIKE ? OR p.description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    baseQuery += ' GROUP BY p.id';

    const sortMap = {
      price_asc: 'p.price ASC',
      price_desc: 'p.price DESC',
      newest: 'p.created_at DESC',
      rating: 'avg_rating DESC',
    };
    baseQuery += ` ORDER BY ${sortMap[sort] || 'p.created_at DESC'}`;

    // Count total for pagination
    const countQuery = `SELECT COUNT(*) AS total FROM (${baseQuery}) AS counted`;
    const [countRows] = await pool.query(countQuery, params);
    const total = countRows[0].total;

    baseQuery += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const [products] = await pool.query(baseQuery, params);

    res.json({
      products,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (err) {
    console.error('GetProducts error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

// GET /api/products/featured
const getFeaturedProducts = async (req, res) => {
  try {
    const [products] = await pool.query(`
      SELECT p.*, c.name AS category_name, c.slug AS category_slug,
        COALESCE(AVG(r.rating), 0) AS avg_rating,
        COUNT(DISTINCT r.id) AS review_count
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN reviews r ON r.product_id = p.id
      WHERE p.is_featured = TRUE AND p.is_active = TRUE
      GROUP BY p.id
      ORDER BY p.created_at DESC
    `);
    res.json(products);
  } catch (err) {
    console.error('GetFeaturedProducts error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

// GET /api/products/:slug
const getProductBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    const [products] = await pool.query(`
      SELECT p.*, c.name AS category_name, c.slug AS category_slug,
        COALESCE(AVG(r.rating), 0) AS avg_rating,
        COUNT(DISTINCT r.id) AS review_count
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN reviews r ON r.product_id = p.id
      WHERE p.slug = ? AND p.is_active = TRUE
      GROUP BY p.id
    `, [slug]);

    if (products.length === 0) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    // Fetch reviews
    const [reviews] = await pool.query(`
      SELECT r.*, u.name AS user_name
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      WHERE r.product_id = ?
      ORDER BY r.created_at DESC
    `, [products[0].id]);

    // Fetch additional images
    const [images] = await pool.query(
      'SELECT * FROM product_images WHERE product_id = ? ORDER BY sort_order',
      [products[0].id]
    );

    res.json({ ...products[0], reviews, images });
  } catch (err) {
    console.error('GetProductBySlug error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

// POST /api/reviews (protected)
const submitReview = async (req, res) => {
  try {
    const { product_id, rating, comment } = req.body;

    if (!product_id || !rating) {
      return res.status(400).json({ error: 'product_id and rating are required.' });
    }

    // Check if already reviewed
    const [existing] = await pool.query(
      'SELECT id FROM reviews WHERE product_id = ? AND user_id = ?',
      [product_id, req.user.id]
    );
    if (existing.length > 0) {
      return res.status(409).json({ error: 'You have already reviewed this product.' });
    }

    const [result] = await pool.query(
      'INSERT INTO reviews (product_id, user_id, rating, comment) VALUES (?, ?, ?, ?)',
      [product_id, req.user.id, rating, comment || null]
    );

    res.status(201).json({ id: result.insertId, product_id, rating, comment });
  } catch (err) {
    console.error('SubmitReview error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

module.exports = { getProducts, getFeaturedProducts, getProductBySlug, submitReview };
