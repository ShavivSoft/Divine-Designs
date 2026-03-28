import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiUsers, FiPackage, FiShoppingBag, FiDollarSign, FiAlertCircle, FiClock, FiArrowRight } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { userAPI } from '../../utils/api';
import AdminSidebar from '../../components/admin/AdminSidebar';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const STATUS_STYLES = {
  pending: 'badge-pending',
  processing: 'bg-blue-100 text-blue-800 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
  shipped: 'bg-purple-100 text-purple-800 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
  delivered: 'badge-approved',
  cancelled: 'badge-rejected',
};

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const { data } = await userAPI.getAnalytics();
        setAnalytics(data.data);
      } catch {} finally { setLoading(false); }
    };
    fetchAnalytics();
  }, []);

  const chartData = analytics?.monthlyRevenue?.map((m) => ({
    name: MONTH_NAMES[m._id.month - 1],
    revenue: parseFloat(m.revenue.toFixed(2)),
    orders: m.orders,
  })) || [];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <main className="ml-64 flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-serif font-semibold text-gray-800">Admin Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Platform Overview — Divine Designs</p>
        </div>

        {loading ? <LoadingSpinner size="lg" className="py-16" /> : (
          <>
            {/* Alert Cards */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              {analytics?.pendingProducts > 0 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-center gap-3">
                  <FiPackage className="text-yellow-600" size={24} />
                  <div>
                    <p className="font-semibold text-yellow-800 text-sm">{analytics.pendingProducts} Products Pending Approval</p>
                    <Link to="/admin/products?isApproved=false" className="text-xs text-yellow-600 hover:underline">Review Now →</Link>
                  </div>
                </div>
              )}
              {analytics?.openDisputes > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
                  <FiAlertCircle className="text-red-600" size={24} />
                  <div>
                    <p className="font-semibold text-red-800 text-sm">{analytics.openDisputes} Open Disputes</p>
                    <Link to="/admin/orders" className="text-xs text-red-600 hover:underline">Resolve Now →</Link>
                  </div>
                </div>
              )}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-5 mb-8">
              {[
                { label: 'Total Users', value: analytics?.totalUsers || 0, icon: FiUsers, color: 'bg-blue-100 text-blue-700', sub: `${analytics?.totalSellers} sellers` },
                { label: 'Total Products', value: analytics?.totalProducts || 0, icon: FiPackage, color: 'bg-green-100 text-green-700', sub: `${analytics?.pendingProducts} pending` },
                { label: 'Total Orders', value: analytics?.totalOrders || 0, icon: FiShoppingBag, color: 'bg-purple-100 text-purple-700', sub: `${analytics?.openDisputes} disputes` },
                { label: 'Total Revenue', value: `$${analytics?.totalRevenue?.toFixed(2) || '0.00'}`, icon: FiDollarSign, color: 'bg-yellow-100 text-yellow-700', sub: 'Lifetime' },
              ].map((s) => (
                <div key={s.label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                  <div className={`w-10 h-10 rounded-full ${s.color} flex items-center justify-center mb-3`}>
                    <s.icon size={20} />
                  </div>
                  <p className="text-2xl font-bold text-gray-800">{s.value}</p>
                  <p className="text-sm text-gray-500 mt-0.5">{s.label}</p>
                  <p className="text-xs text-gray-400 mt-1">{s.sub}</p>
                </div>
              ))}
            </div>

            {/* Revenue Chart */}
            {chartData.length > 0 && (
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
                <h2 className="font-semibold text-gray-800 mb-6">Revenue & Orders (Last 6 Months)</h2>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
                    <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(value, name) => [name === 'revenue' ? `$${value}` : value, name]} />
                    <Bar yAxisId="left" dataKey="revenue" fill="#1e3a5f" name="Revenue ($)" radius={[4, 4, 0, 0]} />
                    <Bar yAxisId="right" dataKey="orders" fill="#c9a84c" name="Orders" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            <div className="grid grid-cols-3 gap-6">
              {/* Role Breakdown */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <h2 className="font-semibold text-gray-800 mb-4">User Breakdown</h2>
                <div className="space-y-3">
                  {[
                    { label: 'Buyers', value: analytics?.totalBuyers, color: 'bg-blue-500' },
                    { label: 'Sellers', value: analytics?.totalSellers, color: 'bg-green-500' },
                    { label: 'Admins', value: analytics?.totalUsers - analytics?.totalBuyers - analytics?.totalSellers, color: 'bg-red-500' },
                  ].map((r) => (
                    <div key={r.label}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">{r.label}</span>
                        <span className="font-medium">{r.value}</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2">
                        <div className={`${r.color} h-2 rounded-full`} style={{ width: `${analytics?.totalUsers ? (r.value / analytics.totalUsers) * 100 : 0}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Orders */}
              <div className="col-span-2 bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                  <h2 className="font-semibold text-gray-800">Recent Orders</h2>
                  <Link to="/admin/orders" className="text-sm text-divine-blue hover:underline flex items-center gap-1">View All <FiArrowRight size={14} /></Link>
                </div>
                <div className="divide-y divide-gray-50">
                  {analytics?.recentOrders?.map((order) => (
                    <div key={order._id} className="px-6 py-4 flex items-center justify-between">
                      <div>
                        <p className="font-medium text-sm text-gray-800">#{order._id.slice(-6).toUpperCase()}</p>
                        <p className="text-xs text-gray-500">{order.buyer?.name} • {new Date(order.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={STATUS_STYLES[order.status] || 'badge-pending'}>{order.status}</span>
                        <span className="font-bold text-divine-blue">${order.totalPrice?.toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
