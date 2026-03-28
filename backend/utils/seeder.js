const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Cart = require('../models/Cart');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB Connected for seeding');
};

const seedData = async () => {
  await connectDB();

  // Clear existing data
  await Promise.all([User.deleteMany(), Product.deleteMany(), Order.deleteMany(), Cart.deleteMany()]);
  console.log('Cleared existing data');

  // Create users
  const passwordHash = await bcrypt.hash('password123', 10);

  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@divine.com',
    password: 'password123',
    role: 'admin',
    isActive: true,
  });

  const seller1 = await User.create({
    name: 'Grace Thompson',
    email: 'seller@divine.com',
    password: 'password123',
    role: 'seller',
    storeName: "Grace's Faith Boutique",
    storeDescription: 'Handcrafted Christian apparel and accessories made with love and prayer.',
    isActive: true,
  });

  const seller2 = await User.create({
    name: 'David Martinez',
    email: 'seller2@divine.com',
    password: 'password123',
    role: 'seller',
    storeName: "David's Sacred Art Studio",
    storeDescription: 'Original Christian artwork, prints, and home decor pieces.',
    isActive: true,
  });

  const buyer = await User.create({
    name: 'Mary Johnson',
    email: 'buyer@divine.com',
    password: 'password123',
    role: 'buyer',
    phone: '+1 (555) 123-4567',
    address: { street: '123 Faith Lane', city: 'Nashville', state: 'TN', zip: '37201', country: 'United States' },
    isActive: true,
  });

  console.log('Users created: admin, seller, seller2, buyer');

  // Create products
  const products = await Product.insertMany([
    {
      seller: seller1._id,
      name: 'Faith Over Fear Premium T-Shirt',
      description: 'High-quality cotton t-shirt with a powerful "Faith Over Fear" design. Perfect for everyday wear to express your trust in God.',
      price: 29.99,
      discountPrice: 24.99,
      category: 'clothing',
      subcategory: 'T-Shirts',
      stock: 150,
      tags: ['faith', 'christian', 'apparel', 'inspirational'],
      scripture: 'For God has not given us a spirit of fear — 2 Timothy 1:7',
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      colors: ['White', 'Black', 'Navy Blue', 'Gray'],
      isApproved: true,
      isFeatured: true,
      soldCount: 245,
      sku: 'DD-TSH-001',
      rating: 4.8,
      numReviews: 42,
    },
    {
      seller: seller1._id,
      name: 'Blessed and Highly Favored Hoodie',
      description: 'Cozy fleece hoodie with "Blessed and Highly Favored" print. A warm reminder of God\'s grace in your life.',
      price: 54.99,
      category: 'clothing',
      subcategory: 'Hoodies',
      stock: 80,
      tags: ['blessed', 'hoodie', 'christian', 'warm'],
      scripture: 'Blessed is she who has believed — Luke 1:45',
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      colors: ['Cream', 'Dusty Rose', 'Navy'],
      isApproved: true,
      isFeatured: true,
      soldCount: 128,
      sku: 'DD-HOD-001',
      rating: 4.9,
      numReviews: 28,
    },
    {
      seller: seller1._id,
      name: 'Sterling Silver Cross Necklace',
      description: 'Elegant sterling silver cross necklace with delicate chain. A timeless piece of faith jewelry for everyday wear or special occasions.',
      price: 49.99,
      discountPrice: 39.99,
      category: 'jewelry',
      stock: 60,
      tags: ['cross', 'necklace', 'silver', 'jewelry', 'gift'],
      scripture: 'I have been crucified with Christ — Galatians 2:20',
      isApproved: true,
      isFeatured: true,
      soldCount: 312,
      sku: 'DD-JWL-001',
      rating: 4.7,
      numReviews: 65,
    },
    {
      seller: seller2._id,
      name: 'The Good Shepherd Canvas Print',
      description: 'Beautiful hand-painted canvas print of the Good Shepherd with His flock. Perfect for living room, bedroom, or chapel.',
      price: 79.99,
      category: 'art',
      stock: 25,
      tags: ['art', 'canvas', 'shepherd', 'painting', 'decor'],
      scripture: 'The Lord is my shepherd — Psalm 23:1',
      isApproved: true,
      isFeatured: true,
      soldCount: 87,
      sku: 'DD-ART-001',
      rating: 5.0,
      numReviews: 18,
    },
    {
      seller: seller2._id,
      name: 'Scripture Verse Wall Art Set',
      description: 'Set of 3 beautifully designed scripture verse prints. Includes Jeremiah 29:11, Philippians 4:13, and Romans 8:28. Ready to frame.',
      price: 34.99,
      discountPrice: 29.99,
      category: 'home-decor',
      stock: 45,
      tags: ['wall art', 'scripture', 'prints', 'decor', 'home'],
      scripture: 'For I know the plans I have for you — Jeremiah 29:11',
      isApproved: true,
      soldCount: 196,
      sku: 'DD-DEC-001',
      rating: 4.6,
      numReviews: 34,
    },
    {
      seller: seller1._id,
      name: 'Christian Devotional Journal',
      description: 'Premium leather-bound devotional journal with daily scripture prompts, prayer sections, and gratitude pages. 365 days of guided devotions.',
      price: 39.99,
      category: 'books',
      stock: 100,
      tags: ['journal', 'devotional', 'prayer', 'scripture'],
      scripture: 'Your word is a lamp to my feet — Psalm 119:105',
      isApproved: true,
      soldCount: 423,
      sku: 'DD-BOK-001',
      rating: 4.9,
      numReviews: 89,
    },
    {
      seller: seller2._id,
      name: 'Dove of Peace Ceramic Mug',
      description: 'Beautiful ceramic mug featuring a hand-painted dove design with scripture verse. Microwave and dishwasher safe. Perfect morning coffee companion.',
      price: 22.99,
      category: 'gifts',
      stock: 200,
      tags: ['mug', 'dove', 'gift', 'ceramic', 'peace'],
      scripture: 'Peace I leave with you — John 14:27',
      isApproved: true,
      isFeatured: true,
      soldCount: 567,
      sku: 'DD-GFT-001',
      rating: 4.8,
      numReviews: 112,
    },
    {
      seller: seller1._id,
      name: 'Armor of God Prayer Bracelet',
      description: 'Handcrafted bracelet with charms representing each piece of the Armor of God. A powerful reminder to put on the full armor daily.',
      price: 27.99,
      category: 'accessories',
      stock: 75,
      tags: ['bracelet', 'armor', 'prayer', 'accessories'],
      scripture: 'Put on the full armor of God — Ephesians 6:11',
      isApproved: true,
      soldCount: 289,
      sku: 'DD-ACC-001',
      rating: 4.7,
      numReviews: 56,
    },
    {
      seller: seller2._id,
      name: 'Risen King Easter T-Shirt',
      description: 'Celebrate the Resurrection with this powerful "He is Risen" t-shirt. Available in multiple colors with a vintage distressed print style.',
      price: 32.99,
      category: 'clothing',
      stock: 120,
      tags: ['easter', 'risen', 'resurrection', 't-shirt'],
      scripture: 'He is not here; He has risen! — Matthew 28:6',
      isApproved: true,
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      colors: ['White', 'Vintage Blue', 'Olive Green'],
      soldCount: 154,
      sku: 'DD-TSH-002',
      rating: 4.6,
      numReviews: 31,
    },
    {
      seller: seller1._id,
      name: 'Praying Hands Bookmarks Set',
      description: 'Set of 12 beautiful laminated bookmarks with Praying Hands design and different scripture verses. Perfect for Bible study or gifting.',
      price: 12.99,
      category: 'gifts',
      stock: 300,
      tags: ['bookmark', 'prayer', 'bible', 'gift', 'set'],
      scripture: 'Pray without ceasing — 1 Thessalonians 5:17',
      isApproved: true,
      soldCount: 789,
      sku: 'DD-GFT-002',
      rating: 4.5,
      numReviews: 143,
    },
    {
      seller: seller2._id,
      name: 'Holy Land Olive Wood Cross',
      description: 'Authentic olive wood cross handcrafted in the Holy Land. Each piece is unique with natural grain patterns. Comes with certificate of authenticity.',
      price: 89.99,
      category: 'art',
      stock: 15,
      tags: ['cross', 'olive wood', 'holy land', 'authentic', 'decor'],
      scripture: 'By His wounds we are healed — Isaiah 53:5',
      isApproved: true,
      soldCount: 43,
      sku: 'DD-ART-002',
      rating: 5.0,
      numReviews: 22,
    },
    {
      seller: seller1._id,
      name: 'Grace & Peace Ladies Tank Top',
      description: 'Lightweight feminine tank top with elegant "Grace & Peace" typography. Perfect for summer, gym, or casual wear.',
      price: 24.99,
      category: 'clothing',
      stock: 90,
      tags: ['tank top', 'grace', 'peace', 'ladies', 'summer'],
      scripture: 'Grace and peace to you from God — Romans 1:7',
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      colors: ['White', 'Blush Pink', 'Sage Green'],
      isApproved: false, // Pending approval - to show the admin workflow
      soldCount: 0,
      sku: 'DD-TSH-003',
    },
  ]);

  console.log(`${products.length} products seeded`);

  // Create a sample order
  const approvedProducts = products.filter((p) => p.isApproved);
  if (approvedProducts.length >= 2) {
    await Order.create({
      buyer: buyer._id,
      items: [
        {
          product: approvedProducts[0]._id,
          seller: seller1._id,
          name: approvedProducts[0].name,
          image: '',
          price: approvedProducts[0].discountPrice || approvedProducts[0].price,
          quantity: 2,
          size: 'M',
          color: 'White',
        },
        {
          product: approvedProducts[2]._id,
          seller: seller1._id,
          name: approvedProducts[2].name,
          image: '',
          price: approvedProducts[2].discountPrice || approvedProducts[2].price,
          quantity: 1,
        },
      ],
      shippingAddress: {
        name: 'Mary Johnson',
        street: '123 Faith Lane',
        city: 'Nashville',
        state: 'TN',
        zip: '37201',
        country: 'United States',
        phone: '+1 (555) 123-4567',
      },
      paymentMethod: 'stripe',
      subtotal: (approvedProducts[0].discountPrice || approvedProducts[0].price) * 2 + (approvedProducts[2].discountPrice || approvedProducts[2].price),
      shippingPrice: 0,
      taxPrice: 5.60,
      totalPrice: 75.59,
      isPaid: true,
      paidAt: new Date(),
      status: 'processing',
      paymentResult: { id: 'pi_demo_12345', status: 'succeeded', update_time: new Date().toISOString(), email_address: 'buyer@divine.com' },
    });
    console.log('Sample order created');
  }

  console.log('\n✅ Seed data successfully inserted!');
  console.log('\n👥 Demo Accounts:');
  console.log('   Admin:  admin@divine.com / password123');
  console.log('   Seller: seller@divine.com / password123');
  console.log('   Buyer:  buyer@divine.com / password123');
  console.log('\n🌐 Run: cd backend && npm run dev');
  console.log('   Then: cd frontend && npm start');

  process.exit(0);
};

seedData().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
