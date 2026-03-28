const asyncHandler = require('express-async-handler');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Cart = require('../models/Cart');

const addNotification = async (userId, message, type = 'info') => {
  await User.findByIdAndUpdate(userId, {
    $push: { notifications: { message, type, createdAt: new Date() } },
  });
};

// @desc    Create order
// @route   POST /api/orders
// @access  Private/Buyer
const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod } = req.body;

  if (!items || items.length === 0) {
    res.status(400);
    throw new Error('No items in order');
  }

  // Validate stock & calculate prices
  let subtotal = 0;
  const orderItems = [];

  for (const item of items) {
    const product = await Product.findById(item.product);
    if (!product) {
      res.status(404);
      throw new Error(`Product ${item.product} not found`);
    }
    if (product.stock < item.quantity) {
      res.status(400);
      throw new Error(`Insufficient stock for ${product.name}`);
    }

    const price = product.discountPrice > 0 ? product.discountPrice : product.price;
    subtotal += price * item.quantity;
    orderItems.push({
      product: product._id,
      seller: product.seller,
      name: product.name,
      image: product.images[0] || '',
      price,
      quantity: item.quantity,
      size: item.size || '',
      color: item.color || '',
    });

    // Deduct stock
    product.stock -= item.quantity;
    product.soldCount += item.quantity;
    await product.save();
  }

  const shippingPrice = subtotal > 100 ? 0 : 9.99;
  const taxPrice = parseFloat((subtotal * 0.08).toFixed(2));
  const totalPrice = parseFloat((subtotal + shippingPrice + taxPrice).toFixed(2));

  const order = await Order.create({
    buyer: req.user._id,
    items: orderItems,
    shippingAddress,
    paymentMethod: paymentMethod || 'stripe',
    subtotal,
    shippingPrice,
    taxPrice,
    totalPrice,
  });

  // Clear cart
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });

  // Notify buyer
  await addNotification(req.user._id, `Order #${order._id.toString().slice(-6)} placed successfully!`, 'success');

  // Notify sellers
  const sellerIds = [...new Set(orderItems.map((i) => i.seller.toString()))];
  for (const sellerId of sellerIds) {
    await addNotification(sellerId, `New order received! Order #${order._id.toString().slice(-6)}`, 'info');
  }

  res.status(201).json({ success: true, data: order });
});

// @desc    Get buyer's orders
// @route   GET /api/orders/mine
// @access  Private/Buyer
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ buyer: req.user._id })
    .populate('items.product', 'name images')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: orders });
});

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('buyer', 'name email')
    .populate('items.product', 'name images');

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  const isBuyer = order.buyer._id.toString() === req.user._id.toString();
  const isSeller = order.items.some((i) => i.seller.toString() === req.user._id.toString());
  const isAdmin = req.user.role === 'admin';

  if (!isBuyer && !isSeller && !isAdmin) {
    res.status(403);
    throw new Error('Not authorized to view this order');
  }

  res.json({ success: true, data: order });
});

// @desc    Update order to paid (mock payment)
// @route   PUT /api/orders/:id/pay
// @access  Private/Buyer
const payOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  if (order.buyer.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized');
  }

  order.isPaid = true;
  order.paidAt = Date.now();
  order.status = 'processing';
  order.paymentResult = {
    id: req.body.paymentIntentId || `pi_mock_${Date.now()}`,
    status: 'succeeded',
    update_time: new Date().toISOString(),
    email_address: req.user.email,
  };
  await order.save();
  await addNotification(req.user._id, `Payment confirmed for Order #${order._id.toString().slice(-6)}`, 'success');
  res.json({ success: true, data: order });
});

// @desc    Update order status (seller/admin)
// @route   PUT /api/orders/:id/status
// @access  Private/Seller|Admin
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, trackingNumber } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  order.status = status;
  if (trackingNumber) order.trackingNumber = trackingNumber;
  if (status === 'delivered') {
    order.isDelivered = true;
    order.deliveredAt = Date.now();
  }
  await order.save();

  await addNotification(order.buyer, `Your order #${order._id.toString().slice(-6)} status updated to: ${status}`, 'info');
  res.json({ success: true, data: order });
});

// @desc    Get seller orders
// @route   GET /api/orders/seller
// @access  Private/Seller
const getSellerOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ 'items.seller': req.user._id })
    .populate('buyer', 'name email')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: orders });
});

// @desc    Get all orders (admin)
// @route   GET /api/orders
// @access  Private/Admin
const getAllOrders = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const query = {};
  if (status) query.status = status;

  const total = await Order.countDocuments(query);
  const orders = await Order.find(query)
    .populate('buyer', 'name email')
    .sort({ createdAt: -1 })
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit));

  res.json({ success: true, data: orders, pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) } });
});

// @desc    Open dispute
// @route   PUT /api/orders/:id/dispute
// @access  Private/Buyer
const openDispute = asyncHandler(async (req, res) => {
  const { note } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  if (order.buyer.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized');
  }
  order.disputeStatus = 'open';
  order.disputeNote = note;
  await order.save();
  res.json({ success: true, message: 'Dispute opened' });
});

// @desc    Resolve dispute (admin)
// @route   PUT /api/orders/:id/resolve-dispute
// @access  Private/Admin
const resolveDispute = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  order.disputeStatus = 'resolved';
  await order.save();
  await addNotification(order.buyer, `Dispute for Order #${order._id.toString().slice(-6)} has been resolved`, 'success');
  res.json({ success: true, message: 'Dispute resolved' });
});

module.exports = { createOrder, getMyOrders, getOrder, payOrder, updateOrderStatus, getSellerOrders, getAllOrders, openDispute, resolveDispute };
