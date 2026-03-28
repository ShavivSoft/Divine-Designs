const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');

// @desc    Get all users (admin)
// @route   GET /api/users
// @access  Private/Admin
const getAllUsers = asyncHandler(async (req, res) => {
  const { role, page = 1, limit = 20, search } = req.query;
  const query = {};
  if (role) query.role = role;
  if (search) query.$or = [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];

  const total = await User.countDocuments(query);
  const users = await User.find(query)
    .select('-password -notifications')
    .sort({ createdAt: -1 })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit));

  res.json({ success: true, data: users, pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) } });
});

// @desc    Get user by ID (admin)
// @route   GET /api/users/:id
// @access  Private/Admin
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  res.json({ success: true, data: user });
});

// @desc    Update user status (admin)
// @route   PUT /api/users/:id/status
// @access  Private/Admin
const updateUserStatus = asyncHandler(async (req, res) => {
  const { isActive } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  if (user.role === 'admin') {
    res.status(403);
    throw new Error('Cannot modify admin status');
  }
  user.isActive = isActive;
  await user.save();
  res.json({ success: true, data: user, message: `User ${isActive ? 'activated' : 'deactivated'}` });
});

// @desc    Delete user (admin)
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  if (user.role === 'admin') {
    res.status(403);
    throw new Error('Cannot delete admin account');
  }
  await user.deleteOne();
  res.json({ success: true, message: 'User deleted' });
});

// @desc    Approve product (admin)
// @route   PUT /api/users/products/:id/approve
// @access  Private/Admin
const approveProduct = asyncHandler(async (req, res) => {
  const { isApproved, isFeatured } = req.body;
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { isApproved, isFeatured },
    { new: true }
  ).populate('seller', 'name email');

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // Notify seller
  const status = isApproved ? 'approved' : 'rejected';
  await User.findByIdAndUpdate(product.seller._id, {
    $push: { notifications: { message: `Your product "${product.name}" has been ${status}`, type: isApproved ? 'success' : 'warning', createdAt: new Date() } },
  });

  res.json({ success: true, data: product });
});

// @desc    Get all products (admin)
// @route   GET /api/users/products/all
// @access  Private/Admin
const getAllProducts = asyncHandler(async (req, res) => {
  const { isApproved, page = 1, limit = 20 } = req.query;
  const query = {};
  if (isApproved !== undefined) query.isApproved = isApproved === 'true';

  const total = await Product.countDocuments(query);
  const products = await Product.find(query)
    .populate('seller', 'name email storeName')
    .sort({ createdAt: -1 })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit));

  res.json({ success: true, data: products, pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) } });
});

// @desc    Get platform analytics (admin)
// @route   GET /api/users/analytics
// @access  Private/Admin
const getAnalytics = asyncHandler(async (req, res) => {
  const [totalUsers, totalSellers, totalBuyers, totalProducts, totalOrders, revenueData] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'seller' }),
    User.countDocuments({ role: 'buyer' }),
    Product.countDocuments(),
    Order.countDocuments(),
    Order.aggregate([
      { $match: { isPaid: true } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]),
  ]);

  const recentOrders = await Order.find().populate('buyer', 'name').sort({ createdAt: -1 }).limit(5);
  const pendingProducts = await Product.countDocuments({ isApproved: false });
  const openDisputes = await Order.countDocuments({ disputeStatus: 'open' });

  // Monthly revenue (last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  const monthlyRevenue = await Order.aggregate([
    { $match: { isPaid: true, createdAt: { $gte: sixMonthsAgo } } },
    { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, revenue: { $sum: '$totalPrice' }, orders: { $sum: 1 } } },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  res.json({
    success: true,
    data: {
      totalUsers, totalSellers, totalBuyers, totalProducts, totalOrders,
      totalRevenue: revenueData[0]?.total || 0,
      pendingProducts, openDisputes,
      recentOrders, monthlyRevenue,
    },
  });
});

// @desc    Get seller analytics
// @route   GET /api/users/seller-analytics
// @access  Private/Seller
const getSellerAnalytics = asyncHandler(async (req, res) => {
  const products = await Product.find({ seller: req.user._id });
  const productIds = products.map((p) => p._id);

  const orders = await Order.find({ 'items.seller': req.user._id, isPaid: true });

  let totalRevenue = 0;
  let totalSold = 0;
  orders.forEach((order) => {
    order.items.forEach((item) => {
      if (item.seller.toString() === req.user._id.toString()) {
        totalRevenue += item.price * item.quantity;
        totalSold += item.quantity;
      }
    });
  });

  const topProducts = products.sort((a, b) => b.soldCount - a.soldCount).slice(0, 5);

  res.json({
    success: true,
    data: {
      totalProducts: products.length,
      approvedProducts: products.filter((p) => p.isApproved).length,
      totalOrders: orders.length,
      totalRevenue,
      totalSold,
      topProducts,
    },
  });
});

// @desc    Add/remove wishlist
// @route   PUT /api/users/wishlist/:productId
// @access  Private/Buyer
const toggleWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const productId = req.params.productId;

  const index = user.wishlist.indexOf(productId);
  if (index > -1) {
    user.wishlist.splice(index, 1);
  } else {
    user.wishlist.push(productId);
  }
  await user.save();
  res.json({ success: true, wishlist: user.wishlist, message: index > -1 ? 'Removed from wishlist' : 'Added to wishlist' });
});

// @desc    Get wishlist
// @route   GET /api/users/wishlist
// @access  Private/Buyer
const getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('wishlist', 'name price discountPrice images rating isApproved isActive seller');
  res.json({ success: true, data: user.wishlist.filter((p) => p.isApproved && p.isActive) });
});

module.exports = { getAllUsers, getUserById, updateUserStatus, deleteUser, approveProduct, getAllProducts, getAnalytics, getSellerAnalytics, toggleWishlist, getWishlist };
