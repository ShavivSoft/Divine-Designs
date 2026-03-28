import React, { useState, useEffect } from 'react';
import { FiSearch, FiAlertCircle } from 'react-icons/fi';
import { orderAPI } from '../../utils/api';
import AdminSidebar from '../../components/admin/AdminSidebar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const STATUS_STYLES = {
  pending: 'badge-pending',
  processing: 'bg-blue-100 text-blue-800 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
  shipped: 'bg-purple-100 text-purple-800 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
  delivered: 'badge-approved',
  cancelled: 'badge-rejected',
  refunded: 'bg-gray-100 text-gray-600 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });

  const fetchOrders = async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 20 };
      if (statusFilter) params.status = statusFilter;
      const { data } = await orderAPI.getAll(params);
      setOrders(data.data);
      setPagination(data.pagination);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchOrders(); }, [statusFilter]);

  const handleStatusUpdate = async (id, status) => {
    try {
      await orderAPI.updateStatus(id, { status });
      setOrders((prev) => prev.map((o) => o._id === id ? { ...o, status } : o));
      toast.success(`Order status updated to ${status}`);
    } catch { toast.error('Failed to update status'); }
  };

  const handleResolveDispute = async (id) => {
    try {
      await orderAPI.resolveDispute(id);
      setOrders((prev) => prev.map((o) => o._id === id ? { ...o, disputeStatus: 'resolved' } : o));
      toast.success('Dispute resolved');
    } catch { toast.error('Failed to resolve dispute'); }
  };

  const filtered = orders.filter((o) =>
    o._id.toLowerCase().includes(search.toLowerCase()) ||
    o.buyer?.name?.toLowerCase().includes(search.toLowerCase()) ||
    o.buyer?.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <main className="ml-64 flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-serif font-semibold text-gray-800">Manage Orders</h1>
          <p className="text-gray-500 text-sm mt-1">{pagination.total} total orders</p>
        </div>

        {/* Filters */}
        <div className="flex gap-4 mb-6 flex-wrap">
          <div className="relative flex-1 max-w-xs">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input type="text" placeholder="Search by ID or buyer..." value={search} onChange={(e) => setSearch(e.target.value)} className="input-field pl-10 text-sm" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field w-auto text-sm">
            <option value="">All Statuses</option>
            {['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'].map((s) => (
              <option key={s} value={s} className="capitalize">{s}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <LoadingSpinner size="lg" className="py-16" />
        ) : (
          <div className="space-y-4">
            {filtered.length === 0 ? (
              <div className="text-center py-16 text-gray-400">No orders found</div>
            ) : (
              filtered.map((order) => (
                <div key={order._id} className={`bg-white rounded-xl p-5 shadow-sm border ${order.disputeStatus === 'open' ? 'border-red-200' : 'border-gray-100'}`}>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-gray-800">#{order._id.slice(-8).toUpperCase()}</p>
                        {order.disputeStatus === 'open' && (
                          <span className="flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                            <FiAlertCircle size={12} /> Dispute Open
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500 mt-1">
                        Buyer: <span className="font-medium text-gray-700">{order.buyer?.name}</span> ({order.buyer?.email})
                      </p>
                      <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleString()}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={STATUS_STYLES[order.status] || 'badge-pending'}>{order.status}</span>
                      <span className="font-bold text-divine-blue">${order.totalPrice?.toFixed(2)}</span>
                      <span className={order.isPaid ? 'badge-approved' : 'badge-rejected'}>{order.isPaid ? 'Paid' : 'Unpaid'}</span>
                    </div>
                  </div>

                  {/* Items count */}
                  <p className="text-sm text-gray-600 mb-3">{order.items?.length} item(s) • {order.shippingAddress?.city}, {order.shippingAddress?.country}</p>

                  {order.disputeNote && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-3 text-sm">
                      <p className="font-semibold text-red-700 mb-1">Dispute Note:</p>
                      <p className="text-red-600">"{order.disputeNote}"</p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-3 flex-wrap border-t border-gray-100 pt-3">
                    <span className="text-xs text-gray-500 font-medium">Update Status:</span>
                    {['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'].filter((s) => s !== order.status).map((s) => (
                      <button key={s} onClick={() => handleStatusUpdate(order._id, s)}
                        className="text-xs px-3 py-1.5 rounded-full border border-gray-300 text-gray-600 hover:border-gray-900 hover:text-gray-900 capitalize transition-colors">
                        → {s}
                      </button>
                    ))}
                    {order.disputeStatus === 'open' && (
                      <button onClick={() => handleResolveDispute(order._id)}
                        className="ml-auto text-xs px-3 py-1.5 bg-green-100 text-green-700 rounded-full hover:bg-green-200 font-semibold transition-colors">
                        ✓ Resolve Dispute
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminOrders;
