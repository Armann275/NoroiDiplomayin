const express = require('express');
const router = express.Router();
const {
  getStats, getAllProducts, createProduct, updateProduct, deleteProduct,
  getAllOrders, updateOrderStatus, createCategory, updateCategory,
} = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

router.use(authMiddleware);
router.use(adminMiddleware);

router.get('/stats', getStats);
router.get('/products', getAllProducts);
router.post('/products', createProduct);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);
router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatus);
router.post('/categories', createCategory);
router.put('/categories/:id', updateCategory);

module.exports = router;
