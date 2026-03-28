import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FiHome, FiPackage, FiShoppingBag, FiBarChart2, FiUser, FiLogOut, FiBell } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import Logo from '../common/Logo';

const NAV = [
  { to: '/seller/dashboard', icon: FiHome, label: 'Dashboard' },
  { to: '/seller/products', icon: FiPackage, label: 'Products' },
  { to: '/seller/orders', icon: FiShoppingBag, label: 'Orders' },
  { to: '/seller/profile', icon: FiUser, label: 'Profile' },
];

const SellerSidebar = () => {
  const { pathname } = useLocation();
  const { user, logout, unreadCount } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <aside className="w-64 bg-divine-blue text-white flex flex-col min-h-screen fixed left-0 top-0 z-40">
      <div className="p-4 border-b border-blue-700">
        <div className="bg-white rounded-lg p-2">
          <Logo size="sm" />
        </div>
        <p className="text-blue-200 text-xs mt-2 text-center">Seller Portal</p>
      </div>

      <div className="p-4 border-b border-blue-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-divine-gold text-white flex items-center justify-center font-bold">
            {user?.name?.charAt(0)}
          </div>
          <div>
            <p className="font-semibold text-sm">{user?.name}</p>
            <p className="text-blue-300 text-xs">{user?.storeName || 'My Store'}</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {NAV.map(({ to, icon: Icon, label }) => (
          <Link key={to} to={to}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${pathname === to ? 'bg-white text-divine-blue' : 'text-blue-100 hover:bg-blue-700'}`}>
            <Icon size={18} />
            {label}
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-blue-700">
        <button onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-sm font-medium text-red-300 hover:bg-blue-700 transition-colors">
          <FiLogOut size={18} /> Logout
        </button>
      </div>
    </aside>
  );
};

export default SellerSidebar;
