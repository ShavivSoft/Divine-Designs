import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiPackage, FiClock, FiArrowRight } from 'react-icons/fi';
import { orderAPI } from '../../utils/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const STATUS_STYLES = {
  pending: 'badge-pending',
  processing: 'bg-blue-100 text-blue-800 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
  shipped: 'bg-purple-100 text-purple-800 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
  delivered: 'badge-approved',
  cancelled: 'badge-rejected',
  refunded: 'bg-gray-100 text-gray-800 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
};

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const API_BASE = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await orderAPI.getMine();
        setOrders(data.data);
      } catch {} finally { setLoading(false); }
    };
    fetchOrders();
  }, []);

  const filtered = filter === 'all' ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-3xl font-serif font-semibold text-divine-blue mb-6">My Orders</h1>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {['all', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'].map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-full text-sm font-medium capitalize transition-colors ${filter === s ? 'bg-divine-blue text-white' : 'bg-white border border-gray-300 text-gray-600 hover:border-divine-blue'}`}>
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner size="lg" className="py-16" />
      ) : filtered.length === 0 ? (
        <div className="text-center py-24">
          <FiPackage size={64} className="mx-auto text-gray-200 mb-4" />
          <p className="text-gray-500 text-lg">{filter === 'all' ? 'No orders yet' : `No ${filter} orders`}</p>
          <Link to="/shop" className="mt-4 inline-block btn-primary">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => (
            <div key={order._id} className="card p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="font-bold text-gray-800">Order #{order._id.slice(-8).toUpperCase()}</p>
                  <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                    <FiClock size={14} />
                    <span>{new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={STATUS_STYLES[order.status] || 'badge-pending'}>{order.status}</span>
                  <span className="font-bold text-divine-blue text-lg">${order.totalPrice?.toFixed(2)}</span>
                </div>
              </div>

              {/* Items preview */}
              <div className="flex gap-2 mb-4 flex-wrap">
                {order.items?.slice(0, 3).map((item, i) => (
                  <div key={i} className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-1.5">
                    {item.image ? (
                      <img src={`${API_BASE}${item.image}`} alt={item.name} className="w-8 h-8 object-cover rounded" />
                    ) : <span className="text-lg">✝️</span>}
                    <span className="text-xs text-gray-700 max-w-32 truncate">{item.name}</span>
                    <span className="text-xs text-gray-500">×{item.quantity}</span>
                  </div>
                ))}
                {order.items?.length > 3 && <span className="text-xs text-gray-500 self-center">+{order.items.length - 3} more</span>}
              </div>

              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-500">
                  <span>{order.items?.length} item(s)</span>
                  {order.trackingNumber && <span className="ml-3">Tracking: <span className="font-medium text-divine-blue">{order.trackingNumber}</span></span>}
                  {order.disputeStatus === 'open' && <span className="ml-3 text-red-500 font-medium">• Dispute Open</span>}
                </div>
                <Link to={`/buyer/orders/${order._id}`} className="flex items-center gap-1 text-sm text-divine-blue hover:underline font-medium">
                  View Details <FiArrowRight size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;
