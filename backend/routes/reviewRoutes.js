const express = require('express');
const router = express.Router();
const { submitReview } = require('../controllers/productController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/', authMiddleware, submitReview);

module.exports = router;
