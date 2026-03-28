import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiPackage, FiHeart, FiShoppingCart, FiUser, FiArrowRight, FiClock } from 'react-icons/fi';
import { orderAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const STATUS_COLORS = {
  pending: 'badge-pending',
  processing: 'bg-blue-100 text-blue-800 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
  shipped: 'bg-purple-100 text-purple-800 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
  delivered: 'badge-approved',
  cancelled: 'badge-rejected',
};

const BuyerDashboard = () => {
  const { user } = useAuth();
  const { cartCount, cartTotal } = useCart();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await orderAPI.getMine();
        setOrders(data.data.slice(0, 5));
      } catch {} finally { setLoading(false); }
    };
    fetchOrders();
  }, []);

  const stats = [
    { label: 'Total Orders', value: orders.length, icon: FiPackage, color: 'bg-blue-100 text-divine-blue', link: '/buyer/orders' },
    { label: 'Cart Items', value: cartCount, icon: FiShoppingCart, color: 'bg-green-100 text-green-700', link: '/cart' },
    { label: 'Cart Value', value: `$${cartTotal.toFixed(2)}`, icon: FiShoppingCart, color: 'bg-yellow-100 text-yellow-700', link: '/cart' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-semibold text-divine-blue">Welcome back, {user?.name?.split(' ')[0]}!</h1>
        <p className="text-gray-500 mt-1 font-serif italic">"The Lord bless you and keep you" — Numbers 6:24</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { to: '/shop', icon: '🛍️', label: 'Browse Shop' },
          { to: '/cart', icon: '🛒', label: 'View Cart' },
          { to: '/buyer/wishlist', icon: '❤️', label: 'Wishlist' },
          { to: '/buyer/profile', icon: '👤', label: 'My Profile' },
        ].map((a) => (
          <Link key={a.label} to={a.to} className="card p-4 text-center hover:shadow-md transition-shadow group">
            <span className="text-3xl block mb-2">{a.icon}</span>
            <span className="text-sm font-medium text-gray-700 group-hover:text-divine-blue">{a.label}</span>
          </Link>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {stats.map((s) => (
          <Link key={s.label} to={s.link} className="card p-5 hover:shadow-md transition-shadow">
            <div className={`w-10 h-10 rounded-full ${s.color} flex items-center justify-center mb-3`}>
              <s.icon size={20} />
            </div>
            <p className="text-2xl font-bold text-gray-800">{s.value}</p>
            <p className="text-sm text-gray-500 mt-0.5">{s.label}</p>
          </Link>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="card">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-serif font-semibold text-lg text-divine-blue">Recent Orders</h2>
          <Link to="/buyer/orders" className="text-sm text-divine-blue hover:underline flex items-center gap-1">
            View All <FiArrowRight size={14} />
          </Link>
        </div>
        {loading ? (
          <LoadingSpinner className="py-8" />
        ) : orders.length === 0 ? (
          <div className="text-center py-12">
            <FiPackage size={40} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500">No orders yet</p>
            <Link to="/shop" className="mt-3 inline-block btn-primary text-sm">Start Shopping</Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {orders.map((order) => (
              <div key={order._id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div>
                  <p className="font-semibold text-sm text-gray-800">Order #{order._id.slice(-6).toUpperCase()}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <FiClock size={12} className="text-gray-400" />
                    <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</p>
                    <span className="text-xs text-gray-400">• {order.items?.length} item(s)</span>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-bold text-divine-blue">${order.totalPrice?.toFixed(2)}</span>
                  <span className={STATUS_COLORS[order.status] || 'badge-pending'}>{order.status}</span>
                  <Link to={`/buyer/orders/${order._id}`} className="text-xs text-divine-blue hover:underline">Details</Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BuyerDashboard;
