import React from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';

const Footer = () => {
  return (
    <footer className="bg-divine-blue text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="bg-white inline-block rounded-lg p-2 mb-4">
              <Logo size="sm" />
            </div>
            <p className="text-blue-200 text-sm leading-relaxed max-w-xs">
              Spreading faith through beautiful Christian products. Clothing, art, accessories, and more — all crafted with love and devotion.
            </p>
            <p className="text-divine-gold font-serif italic text-sm mt-4">
              "Whatever you do, work at it with all your heart" — Col. 3:23
            </p>
          </div>

          {/* Shop */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider mb-4 text-blue-200">Shop</h4>
            <ul className="space-y-2">
              {['clothing', 'accessories', 'art', 'jewelry', 'books', 'home-decor', 'gifts'].map((cat) => (
                <li key={cat}>
                  <Link to={`/shop?category=${cat}`} className="text-sm text-blue-100 hover:text-white capitalize transition-colors">
                    {cat.replace('-', ' ')}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider mb-4 text-blue-200">Account</h4>
            <ul className="space-y-2">
              <li><Link to="/login" className="text-sm text-blue-100 hover:text-white transition-colors">Login</Link></li>
              <li><Link to="/register" className="text-sm text-blue-100 hover:text-white transition-colors">Sign Up as Buyer</Link></li>
              <li><Link to="/register?role=seller" className="text-sm text-blue-100 hover:text-white transition-colors">Become a Seller</Link></li>
              <li><Link to="/buyer/orders" className="text-sm text-blue-100 hover:text-white transition-colors">Track Orders</Link></li>
              <li><Link to="/buyer/wishlist" className="text-sm text-blue-100 hover:text-white transition-colors">Wishlist</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-blue-700 mt-10 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-blue-300">© {new Date().getFullYear()} Divine Designs. All rights reserved.</p>
          <div className="flex gap-4">
            <Link to="#" className="text-sm text-blue-300 hover:text-white">Privacy Policy</Link>
            <Link to="#" className="text-sm text-blue-300 hover:text-white">Terms of Service</Link>
            <Link to="#" className="text-sm text-blue-300 hover:text-white">Contact Us</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
