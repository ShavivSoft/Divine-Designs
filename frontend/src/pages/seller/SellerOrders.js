import React, { useState, useEffect } from 'react';
import { FiPackage, FiClock } from 'react-icons/fi';
import { orderAPI } from '../../utils/api';
import SellerSidebar from '../../components/seller/SellerSidebar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const STATUS_STYLES = {
  pending: 'badge-pending',
  processing: 'bg-blue-100 text-blue-800 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
  shipped: 'bg-purple-100 text-purple-800 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
  delivered: 'badge-approved',
  cancelled: 'badge-rejected',
};

const SellerOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [updatingId, setUpdatingId] = useState(null);
  const [trackingInputs, setTrackingInputs] = useState({});

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await orderAPI.getSellerOrders();
        setOrders(data.data);
      } catch {} finally { setLoading(false); }
    };
    fetchOrders();
  }, []);

  const handleStatusUpdate = async (orderId, status) => {
    setUpdatingId(orderId);
    try {
      const trackingNumber = trackingInputs[orderId] || '';
      await orderAPI.updateStatus(orderId, { status, trackingNumber });
      setOrders((prev) => prev.map((o) => o._id === orderId ? { ...o, status, trackingNumber: trackingNumber || o.trackingNumber } : o));
      toast.success(`Order status updated to ${status}`);
    } catch { toast.error('Failed to update order status'); } finally { setUpdatingId(null); }
  };

  const filtered = filter === 'all' ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <SellerSidebar />
      <main className="ml-64 flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-serif font-semibold text-gray-800">Manage Orders</h1>
          <p className="text-gray-500 text-sm mt-1">{orders.length} total orders</p>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {['all', ...STATUSES].map((s) => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-4 py-2 rounded-full text-sm font-medium capitalize transition-colors ${filter === s ? 'bg-divine-blue text-white' : 'bg-white border border-gray-300 text-gray-600 hover:border-divine-blue'}`}>
              {s} {s !== 'all' && <span className="ml-1 text-xs">({orders.filter((o) => o.status === s).length})</span>}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner size="lg" className="py-16" />
        ) : filtered.length === 0 ? (
          <div className="text-center py-24">
            <FiPackage size={64} className="mx-auto text-gray-200 mb-4" />
            <p className="text-gray-500">No {filter === 'all' ? '' : filter} orders found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((order) => (
              <div key={order._id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="font-bold text-gray-800">Order #{order._id.slice(-8).toUpperCase()}</p>
                    <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
                      <span className="flex items-center gap-1"><FiClock size={14} /> {new Date(order.createdAt).toLocaleDateString()}</span>
                      <span>Buyer: <span className="font-medium text-gray-700">{order.buyer?.name}</span></span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={STATUS_STYLES[order.status] || 'badge-pending'}>{order.status}</span>
                    <span className="font-bold text-divine-blue">${order.totalPrice?.toFixed(2)}</span>
                  </div>
                </div>

                {/* Items */}
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {order.items?.filter((item) => true).slice(0, 4).map((item, i) => (
                    <div key={i} className="flex items-center gap-2 bg-gray-50 rounded-lg p-2 text-sm">
                      <span className="text-base">✝️</span>
                      <span className="text-gray-700 truncate">{item.name}</span>
                      <span className="text-gray-500 ml-auto flex-shrink-0">×{item.quantity}</span>
                    </div>
                  ))}
                </div>

                {/* Update Status */}
                <div className="border-t border-gray-100 pt-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-sm font-medium text-gray-700">Update Status:</span>
                    {STATUSES.filter((s) => s !== order.status).map((s) => (
                      <button key={s} onClick={() => handleStatusUpdate(order._id, s)} disabled={updatingId === order._id}
                        className="text-xs px-3 py-1.5 rounded-full border border-gray-300 text-gray-600 hover:border-divine-blue hover:text-divine-blue disabled:opacity-50 capitalize transition-colors">
                        → {s}
                      </button>
                    ))}
                    {order.status === 'processing' && (
                      <div className="flex items-center gap-2 ml-auto">
                        <input type="text" placeholder="Tracking number" value={trackingInputs[order._id] || ''}
                          onChange={(e) => setTrackingInputs({ ...trackingInputs, [order._id]: e.target.value })}
                          className="text-sm px-3 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-divine-blue" />
                        <button onClick={() => handleStatusUpdate(order._id, 'shipped')} disabled={updatingId === order._id}
                          className="text-xs px-3 py-1.5 bg-purple-100 text-purple-700 rounded-full hover:bg-purple-200 disabled:opacity-50">
                          Mark Shipped
                        </button>
                      </div>
                    )}
                  </div>
                  {order.trackingNumber && (
                    <p className="text-xs text-gray-500 mt-2">Tracking: <span className="font-medium text-divine-blue">{order.trackingNumber}</span></p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default SellerOrders;
