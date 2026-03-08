const express = require('express');
const router = express.Router();
const { getProducts, getFeaturedProducts, getProductBySlug } = require('../controllers/productController');

// IMPORTANT: /featured must come before /:slug to avoid conflict
router.get('/featured', getFeaturedProducts);
router.get('/', getProducts);
router.get('/:slug', getProductBySlug);

module.exports = router;
