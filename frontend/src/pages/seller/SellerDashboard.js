import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiPackage, FiShoppingBag, FiDollarSign, FiTrendingUp, FiPlus, FiArrowRight, FiClock } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { userAPI, orderAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import SellerSidebar from '../../components/seller/SellerSidebar';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const STATUS_STYLES = {
  pending: 'badge-pending',
  processing: 'bg-blue-100 text-blue-800 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
  shipped: 'bg-purple-100 text-purple-800 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
  delivered: 'badge-approved',
  cancelled: 'badge-rejected',
};

const SellerDashboard = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [analyticsRes, ordersRes] = await Promise.all([
          userAPI.getSellerAnalytics(),
          orderAPI.getSellerOrders(),
        ]);
        setAnalytics(analyticsRes.data.data);
        setRecentOrders(ordersRes.data.data.slice(0, 5));
      } catch {} finally { setLoading(false); }
    };
    fetchData();
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <SellerSidebar />
      <main className="ml-64 flex-1 p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-serif font-semibold text-gray-800">Seller Dashboard</h1>
            <p className="text-gray-500 text-sm mt-1 font-serif italic">"Whatever you do, work heartily" — Col 3:23</p>
          </div>
          <Link to="/seller/products/add" className="btn-primary flex items-center gap-2">
            <FiPlus size={18} /> Add Product
          </Link>
        </div>

        {loading ? <LoadingSpinner size="lg" className="py-16" /> : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-4 gap-5 mb-8">
              {[
                { label: 'Total Products', value: analytics?.totalProducts || 0, icon: FiPackage, color: 'bg-blue-100 text-blue-700' },
                { label: 'Total Orders', value: analytics?.totalOrders || 0, icon: FiShoppingBag, color: 'bg-green-100 text-green-700' },
                { label: 'Total Revenue', value: `$${analytics?.totalRevenue?.toFixed(2) || '0.00'}`, icon: FiDollarSign, color: 'bg-yellow-100 text-yellow-700' },
                { label: 'Items Sold', value: analytics?.totalSold || 0, icon: FiTrendingUp, color: 'bg-purple-100 text-purple-700' },
              ].map((s) => (
                <div key={s.label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                  <div className={`w-10 h-10 rounded-full ${s.color} flex items-center justify-center mb-3`}>
                    <s.icon size={20} />
                  </div>
                  <p className="text-2xl font-bold text-gray-800">{s.value}</p>
                  <p className="text-sm text-gray-500 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Pending Approval Warning */}
            {analytics?.totalProducts > analytics?.approvedProducts && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6 flex items-center gap-3">
                <span className="text-2xl">⏳</span>
                <div>
                  <p className="font-semibold text-yellow-800 text-sm">Products Pending Approval</p>
                  <p className="text-yellow-600 text-xs">{analytics.totalProducts - analytics.approvedProducts} product(s) are awaiting admin review</p>
                </div>
                <Link to="/seller/products" className="ml-auto text-sm text-yellow-700 hover:underline font-medium">View Products</Link>
              </div>
            )}

            {/* Top Products */}
            <div className="grid grid-cols-2 gap-6 mb-8">
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <h2 className="font-semibold text-gray-800 mb-4">Top Selling Products</h2>
                {analytics?.topProducts?.length === 0 ? (
                  <p className="text-gray-400 text-sm">No sales data yet</p>
                ) : (
                  <div className="space-y-3">
                    {analytics?.topProducts?.map((p, i) => (
                      <div key={p._id} className="flex items-center gap-3">
                        <span className="text-sm font-bold text-gray-400 w-5">#{i + 1}</span>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-700 line-clamp-1">{p.name}</p>
                          <p className="text-xs text-gray-400">{p.soldCount} sold</p>
                        </div>
                        <span className={`text-xs ${p.isApproved ? 'badge-approved' : 'badge-pending'}`}>{p.isApproved ? 'Live' : 'Pending'}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Quick Actions */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <h2 className="font-semibold text-gray-800 mb-4">Quick Actions</h2>
                <div className="space-y-3">
                  {[
                    { to: '/seller/products/add', label: 'Add New Product', icon: '➕' },
                    { to: '/seller/products', label: 'Manage Products', icon: '📦' },
                    { to: '/seller/orders', label: 'View Orders', icon: '🛍️' },
                    { to: '/seller/profile', label: 'Edit Store Profile', icon: '🏪' },
                  ].map((a) => (
                    <Link key={a.to} to={a.to} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors group">
                      <span className="text-xl">{a.icon}</span>
                      <span className="text-sm text-gray-700 group-hover:text-divine-blue font-medium">{a.label}</span>
                      <FiArrowRight size={14} className="ml-auto text-gray-300 group-hover:text-divine-blue" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Orders */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <h2 className="font-semibold text-gray-800">Recent Orders</h2>
                <Link to="/seller/orders" className="text-sm text-divine-blue hover:underline flex items-center gap-1">View All <FiArrowRight size={14} /></Link>
              </div>
              {recentOrders.length === 0 ? (
                <div className="text-center py-12">
                  <FiShoppingBag size={40} className="mx-auto text-gray-200 mb-3" />
                  <p className="text-gray-400 text-sm">No orders yet</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {recentOrders.map((order) => (
                    <div key={order._id} className="px-6 py-4 flex items-center justify-between">
                      <div>
                        <p className="font-medium text-sm text-gray-800">#{order._id.slice(-6).toUpperCase()}</p>
                        <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5"><FiClock size={11} /> {new Date(order.createdAt).toLocaleDateString()}</p>
                        <p className="text-xs text-gray-500">{order.buyer?.name}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-bold text-divine-blue">${order.totalPrice?.toFixed(2)}</span>
                        <span className={STATUS_STYLES[order.status] || 'badge-pending'}>{order.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default SellerDashboard;
