const express = require('express');
const router = express.Router();
const {
  createOrder, getMyOrders, getOrder, payOrder,
  updateOrderStatus, getSellerOrders, getAllOrders,
  openDispute, resolveDispute
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('buyer'), createOrder);
router.get('/mine', protect, authorize('buyer'), getMyOrders);
router.get('/seller', protect, authorize('seller'), getSellerOrders);
router.get('/', protect, authorize('admin'), getAllOrders);
router.get('/:id', protect, getOrder);
router.put('/:id/pay', protect, authorize('buyer'), payOrder);
router.put('/:id/status', protect, authorize('seller', 'admin'), updateOrderStatus);
router.put('/:id/dispute', protect, authorize('buyer'), openDispute);
router.put('/:id/resolve-dispute', protect, authorize('admin'), resolveDispute);

module.exports = router;
