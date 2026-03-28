const express = require('express');
const router = express.Router();
const {
  getAllUsers, getUserById, updateUserStatus, deleteUser,
  approveProduct, getAllProducts, getAnalytics, getSellerAnalytics,
  toggleWishlist, getWishlist
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

router.get('/analytics', protect, authorize('admin'), getAnalytics);
router.get('/seller-analytics', protect, authorize('seller'), getSellerAnalytics);
router.get('/wishlist', protect, authorize('buyer'), getWishlist);
router.put('/wishlist/:productId', protect, authorize('buyer'), toggleWishlist);
router.get('/products/all', protect, authorize('admin'), getAllProducts);
router.put('/products/:id/approve', protect, authorize('admin'), approveProduct);
router.get('/', protect, authorize('admin'), getAllUsers);
router.get('/:id', protect, authorize('admin'), getUserById);
router.put('/:id/status', protect, authorize('admin'), updateUserStatus);
router.delete('/:id', protect, authorize('admin'), deleteUser);

module.exports = router;
