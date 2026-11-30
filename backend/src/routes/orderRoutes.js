const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  cancelMyOrder,
  getAdminAnalytics,
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/analytics/summary', protect, authorize('admin'), getAdminAnalytics);
router.get('/my-orders', protect, getMyOrders);

router
  .route('/')
  .post(protect, createOrder)
  .get(protect, authorize('admin', 'kitchen'), getAllOrders);

router.get('/:id', protect, getOrderById);
router.patch('/:id/status', protect, authorize('admin', 'kitchen'), updateOrderStatus);
router.patch('/:id/cancel', protect, cancelMyOrder);

module.exports = router;
