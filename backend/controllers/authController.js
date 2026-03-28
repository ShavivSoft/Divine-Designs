const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const register = asyncHandler(async (req, res) => {
  const { name, email, password, role, storeName, storeDescription } = req.body;

  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error('Email already registered');
  }

  const userData = { name, email, password, role: role || 'buyer' };
  if (role === 'seller') {
    userData.storeName = storeName || name + "'s Store";
    userData.storeDescription = storeDescription || '';
  }

  const user = await User.create(userData);

  res.status(201).json({
    success: true,
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      storeName: user.storeName,
      token: generateToken(user._id),
    },
  });
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }
  if (!user.isActive) {
    res.status(401);
    throw new Error('Account has been deactivated. Please contact support.');
  }

  res.json({
    success: true,
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      storeName: user.storeName,
      token: generateToken(user._id),
    },
  });
});

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('wishlist', 'name price images');
  res.json({ success: true, data: user });
});

// @desc    Update profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const { name, phone, address, storeName, storeDescription } = req.body;

  user.name = name || user.name;
  user.phone = phone || user.phone;
  if (address) user.address = { ...user.address, ...address };
  if (user.role === 'seller') {
    user.storeName = storeName || user.storeName;
    user.storeDescription = storeDescription || user.storeDescription;
  }
  if (req.file) {
    user.avatar = `/uploads/${req.file.filename}`;
  }

  await user.save();
  res.json({ success: true, data: user });
});

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id);

  if (!(await user.matchPassword(currentPassword))) {
    res.status(400);
    throw new Error('Current password is incorrect');
  }
  user.password = newPassword;
  await user.save();
  res.json({ success: true, message: 'Password updated successfully' });
});

// @desc    Get notifications
// @route   GET /api/auth/notifications
// @access  Private
const getNotifications = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('notifications');
  const sorted = user.notifications.sort((a, b) => b.createdAt - a.createdAt);
  res.json({ success: true, data: sorted });
});

// @desc    Mark notification as read
// @route   PUT /api/auth/notifications/:id
// @access  Private
const markNotificationRead = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const notif = user.notifications.id(req.params.id);
  if (notif) {
    notif.read = true;
    await user.save();
  }
  res.json({ success: true, message: 'Notification marked as read' });
});

module.exports = { register, login, getMe, updateProfile, changePassword, getNotifications, markNotificationRead };
