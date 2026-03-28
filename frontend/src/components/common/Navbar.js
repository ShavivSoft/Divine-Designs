import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiShoppingCart, FiHeart, FiUser, FiBell, FiMenu, FiX, FiSearch, FiLogOut, FiPackage, FiHome } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import Logo from './Logo';

const Navbar = () => {
  const { user, logout, unreadCount, notifications, markNotificationRead } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?keyword=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex-shrink-0">
            <Logo size="sm" />
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-gray-600 hover:text-divine-blue font-medium text-sm transition-colors">Home</Link>
            <Link to="/shop" className="text-gray-600 hover:text-divine-blue font-medium text-sm transition-colors">Shop</Link>
            <Link to="/shop?category=clothing" className="text-gray-600 hover:text-divine-blue font-medium text-sm transition-colors">Clothing</Link>
            <Link to="/shop?category=art" className="text-gray-600 hover:text-divine-blue font-medium text-sm transition-colors">Art</Link>
            <Link to="/shop?category=accessories" className="text-gray-600 hover:text-divine-blue font-medium text-sm transition-colors">Accessories</Link>
          </div>

          {/* Search */}
          <form onSubmit={handleSearch} className="hidden md:flex items-center">
            <div className="relative">
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-4 pr-10 py-2 text-sm border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-divine-blue focus:border-transparent w-52"
              />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-divine-blue">
                <FiSearch size={16} />
              </button>
            </div>
          </form>

          {/* Right Icons */}
          <div className="flex items-center gap-2">
            {user ? (
              <>
                {user.role === 'buyer' && (
                  <>
                    <Link to="/buyer/wishlist" className="p-2 text-gray-600 hover:text-divine-blue relative">
                      <FiHeart size={20} />
                    </Link>
                    <Link to="/cart" className="p-2 text-gray-600 hover:text-divine-blue relative">
                      <FiShoppingCart size={20} />
                      {cartCount > 0 && (
                        <span className="absolute -top-0.5 -right-0.5 bg-divine-gold text-white text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold">
                          {cartCount > 9 ? '9+' : cartCount}
                        </span>
                      )}
                    </Link>
                  </>
                )}

                {/* Notifications */}
                <div className="relative">
                  <button onClick={() => { setNotifOpen(!notifOpen); setUserOpen(false); }} className="p-2 text-gray-600 hover:text-divine-blue relative">
                    <FiBell size={20} />
                    {unreadCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>
                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-100 z-50 overflow-hidden">
                      <div className="px-4 py-3 border-b border-gray-100 flex justify-between items-center">
                        <h3 className="font-semibold text-sm text-gray-800">Notifications</h3>
                        <span className="text-xs text-divine-blue">{unreadCount} unread</span>
                      </div>
                      <div className="max-h-64 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <p className="text-center text-gray-500 text-sm py-6">No notifications</p>
                        ) : (
                          notifications.slice(0, 10).map((n) => (
                            <div
                              key={n._id}
                              onClick={() => markNotificationRead(n._id)}
                              className={`px-4 py-3 border-b border-gray-50 cursor-pointer hover:bg-gray-50 ${!n.read ? 'bg-blue-50' : ''}`}
                            >
                              <p className="text-sm text-gray-700">{n.message}</p>
                              <p className="text-xs text-gray-400 mt-0.5">{new Date(n.createdAt).toLocaleDateString()}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* User Menu */}
                <div className="relative">
                  <button onClick={() => { setUserOpen(!userOpen); setNotifOpen(false); }} className="flex items-center gap-2 p-2 text-gray-600 hover:text-divine-blue">
                    <div className="w-8 h-8 rounded-full bg-divine-blue text-white flex items-center justify-center text-sm font-semibold">
                      {user.name?.charAt(0).toUpperCase()}
                    </div>
                  </button>
                  {userOpen && (
                    <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-lg border border-gray-100 z-50 py-1">
                      <div className="px-4 py-3 border-b border-gray-100">
                        <p className="font-semibold text-sm text-gray-800">{user.name}</p>
                        <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                      </div>
                      {user.role === 'buyer' && (
                        <>
                          <Link to="/buyer/dashboard" onClick={() => setUserOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                            <FiHome size={16} /> Dashboard
                          </Link>
                          <Link to="/buyer/orders" onClick={() => setUserOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                            <FiPackage size={16} /> My Orders
                          </Link>
                          <Link to="/buyer/profile" onClick={() => setUserOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                            <FiUser size={16} /> Profile
                          </Link>
                        </>
                      )}
                      <button onClick={handleLogout} className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 border-t border-gray-100">
                        <FiLogOut size={16} /> Logout
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="text-sm font-medium text-divine-blue hover:underline">Login</Link>
                <Link to="/register" className="btn-primary text-sm py-2">Sign Up</Link>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 text-gray-600">
              {menuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden py-4 border-t border-gray-100">
            <form onSubmit={handleSearch} className="mb-4">
              <div className="relative">
                <input type="text" placeholder="Search products..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-4 pr-10 py-2 text-sm border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-divine-blue" />
                <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"><FiSearch size={16} /></button>
              </div>
            </form>
            <div className="flex flex-col gap-3">
              <Link to="/" onClick={() => setMenuOpen(false)} className="text-gray-700 font-medium">Home</Link>
              <Link to="/shop" onClick={() => setMenuOpen(false)} className="text-gray-700 font-medium">Shop</Link>
              <Link to="/shop?category=clothing" onClick={() => setMenuOpen(false)} className="text-gray-700 font-medium">Clothing</Link>
              <Link to="/shop?category=art" onClick={() => setMenuOpen(false)} className="text-gray-700 font-medium">Art</Link>
              <Link to="/shop?category=accessories" onClick={() => setMenuOpen(false)} className="text-gray-700 font-medium">Accessories</Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
