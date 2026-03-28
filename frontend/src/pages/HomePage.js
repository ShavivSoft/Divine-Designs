import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiTruck, FiShield, FiHeart, FiAward } from 'react-icons/fi';
import { productAPI } from '../utils/api';
import ProductCard from '../components/common/ProductCard';
import LoadingSpinner from '../components/common/LoadingSpinner';

const CATEGORIES = [
  { name: 'Clothing', icon: '👕', slug: 'clothing', desc: 'Faith-inspired apparel' },
  { name: 'Accessories', icon: '📿', slug: 'accessories', desc: 'Devotional pieces' },
  { name: 'Art', icon: '🎨', slug: 'art', desc: 'Sacred artwork' },
  { name: 'Jewelry', icon: '💍', slug: 'jewelry', desc: 'Blessed adornments' },
  { name: 'Books', icon: '📖', slug: 'books', desc: 'Spiritual reading' },
  { name: 'Home Decor', icon: '🏠', slug: 'home-decor', desc: 'Bless your home' },
  { name: 'Gifts', icon: '🎁', slug: 'gifts', desc: 'Thoughtful blessings' },
  { name: 'Other', icon: '✝️', slug: 'other', desc: 'More faith items' },
];

const SCRIPTURES = [
  { verse: '"I can do all things through Christ who strengthens me."', ref: 'Philippians 4:13' },
  { verse: '"The Lord is my shepherd; I shall not want."', ref: 'Psalm 23:1' },
  { verse: '"For God so loved the world..."', ref: 'John 3:16' },
];

const HomePage = () => {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scriptureIdx, setScriptureIdx] = useState(0);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const { data } = await productAPI.getFeatured();
        setFeatured(data.data);
      } catch {} finally { setLoading(false); }
    };
    fetchFeatured();
    const interval = setInterval(() => setScriptureIdx((i) => (i + 1) % SCRIPTURES.length), 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-divine-blue via-blue-900 to-blue-800 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 text-9xl">✝</div>
          <div className="absolute bottom-10 right-10 text-9xl">🕊</div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[200px] opacity-5">✝</div>
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-24 text-center">
          <p className="text-divine-gold font-serif italic text-lg mb-4">Welcome to</p>
          <h1 className="text-5xl md:text-7xl font-serif font-bold mb-6 leading-tight">
            Divine Designs
          </h1>
          <p className="text-blue-200 text-xl max-w-2xl mx-auto mb-4 leading-relaxed">
            Spread your faith with beautiful Christian clothing, art, accessories, and more.
            Crafted with love, delivered with grace.
          </p>
          {/* Rotating Scripture */}
          <p className="font-serif italic text-divine-gold text-base mb-10 transition-all duration-500">
            {SCRIPTURES[scriptureIdx].verse}
            <span className="text-blue-300 text-sm ml-2">— {SCRIPTURES[scriptureIdx].ref}</span>
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/shop" className="bg-divine-gold text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-yellow-600 transition-colors flex items-center gap-2">
              Shop Now <FiArrowRight />
            </Link>
            <Link to="/register?role=seller" className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-white hover:text-divine-blue transition-colors">
              Become a Seller
            </Link>
          </div>
        </div>
      </section>

      {/* Features Bar */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: FiTruck, title: 'Free Shipping', desc: 'On orders over $100' },
              { icon: FiShield, title: 'Secure Payment', desc: 'Protected checkout' },
              { icon: FiHeart, title: 'Made with Love', desc: 'Faith-inspired products' },
              { icon: FiAward, title: 'Quality Assured', desc: 'Approved by admin' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-center gap-3 p-3">
                <div className="w-10 h-10 rounded-full bg-cream-100 flex items-center justify-center flex-shrink-0">
                  <Icon className="text-divine-blue" size={20} />
                </div>
                <div>
                  <p className="font-semibold text-sm text-gray-800">{title}</p>
                  <p className="text-xs text-gray-500">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-serif font-semibold text-divine-blue mb-2">Shop by Category</h2>
          <p className="text-gray-500">Find what speaks to your faith</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {CATEGORIES.map((cat) => (
            <Link key={cat.slug} to={`/shop?category=${cat.slug}`}
              className="card p-5 text-center hover:shadow-md transition-shadow group hover:border-divine-gold border border-transparent">
              <span className="text-4xl mb-3 block">{cat.icon}</span>
              <h3 className="font-semibold text-gray-800 group-hover:text-divine-blue">{cat.name}</h3>
              <p className="text-xs text-gray-500 mt-1">{cat.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="bg-cream-50 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-serif font-semibold text-divine-blue mb-1">Featured Products</h2>
              <p className="text-gray-500">Handpicked by our team</p>
            </div>
            <Link to="/shop" className="text-divine-blue font-semibold hover:underline flex items-center gap-1 text-sm">
              View All <FiArrowRight size={16} />
            </Link>
          </div>
          {loading ? (
            <LoadingSpinner size="lg" className="py-12" />
          ) : featured.length === 0 ? (
            <div className="text-center py-16">
              <span className="text-6xl">✝️</span>
              <p className="text-gray-500 mt-4">Products coming soon. Check back shortly!</p>
              <Link to="/shop" className="mt-4 inline-block btn-primary">Browse All Products</Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {featured.map((product) => <ProductCard key={product._id} product={product} />)}
            </div>
          )}
        </div>
      </section>

      {/* CTA - Become Seller */}
      <section className="bg-divine-blue text-white py-16 text-center">
        <div className="max-w-3xl mx-auto px-4">
          <span className="text-4xl mb-4 block">✝️</span>
          <h2 className="text-3xl font-serif font-bold mb-4">Share Your Faith-Inspired Creations</h2>
          <p className="text-blue-200 mb-8 leading-relaxed">
            Are you a Christian artisan, designer, or creator? Join Divine Designs and share your gifts with the faithful community.
          </p>
          <Link to="/register?role=seller" className="bg-divine-gold text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-yellow-600 transition-colors">
            Start Selling Today
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
