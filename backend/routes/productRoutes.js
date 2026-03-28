const express = require('express');
const router = express.Router();
const {
  getProducts, getProduct, getSellerProducts, createProduct,
  updateProduct, deleteProduct, addReview, getFeaturedProducts
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/featured', getFeaturedProducts);
router.get('/seller/mine', protect, authorize('seller'), getSellerProducts);
router.get('/', getProducts);
router.get('/:id', getProduct);
router.post('/', protect, authorize('seller', 'admin'), upload.array('images', 10), createProduct);
router.put('/:id', protect, authorize('seller', 'admin'), upload.array('images', 10), updateProduct);
router.delete('/:id', protect, authorize('seller', 'admin'), deleteProduct);
router.post('/:id/reviews', protect, authorize('buyer'), addReview);

module.exports = router;
