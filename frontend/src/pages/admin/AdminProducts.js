import React, { useState, useEffect } from 'react';
import { FiCheck, FiX, FiStar, FiSearch } from 'react-icons/fi';
import { userAPI } from '../../utils/api';
import AdminSidebar from '../../components/admin/AdminSidebar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const API_BASE = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';

  const fetchProducts = async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 20 };
      if (filter !== '') params.isApproved = filter;
      const { data } = await userAPI.getAllProducts(params);
      setProducts(data.data);
      setPagination(data.pagination);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchProducts(); }, [filter]);

  const handleApprove = async (id, isApproved, isFeatured = false) => {
    try {
      const { data } = await userAPI.approveProduct(id, { isApproved, isFeatured });
      setProducts((prev) => prev.map((p) => p._id === id ? { ...p, isApproved: data.data.isApproved, isFeatured: data.data.isFeatured } : p));
      toast.success(`Product ${isApproved ? 'approved' : 'rejected'}`);
    } catch { toast.error('Action failed'); }
  };

  const filtered = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()) || p.seller?.name?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <main className="ml-64 flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-serif font-semibold text-gray-800">Manage Products</h1>
          <p className="text-gray-500 text-sm mt-1">{pagination.total} total products</p>
        </div>

        {/* Filters */}
        <div className="flex gap-4 mb-6 flex-wrap">
          <div className="relative flex-1 max-w-xs">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input type="text" placeholder="Search products or sellers..." value={search} onChange={(e) => setSearch(e.target.value)} className="input-field pl-10 text-sm" />
          </div>
          <div className="flex gap-2">
            {[{ label: 'All', value: '' }, { label: 'Pending', value: 'false' }, { label: 'Approved', value: 'true' }].map((f) => (
              <button key={f.value} onClick={() => setFilter(f.value)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${filter === f.value ? 'bg-gray-900 text-white' : 'bg-white border border-gray-300 text-gray-600 hover:border-gray-900'}`}>
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <LoadingSpinner size="lg" className="py-16" />
        ) : (
          <div className="space-y-4">
            {filtered.length === 0 ? (
              <div className="text-center py-16 text-gray-400">No products found</div>
            ) : (
              filtered.map((product) => (
                <div key={product._id} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                  <div className="flex items-start gap-4">
                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                      {product.images?.[0] ? (
                        <img src={`${API_BASE}${product.images[0]}`} alt={product.name} className="w-full h-full object-cover" />
                      ) : <div className="w-full h-full flex items-center justify-center text-3xl">✝️</div>}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-gray-800">{product.name}</h3>
                          <p className="text-sm text-gray-500 capitalize">{product.category} • {product.seller?.name} ({product.seller?.storeName || 'Store'})</p>
                          <p className="text-xs text-gray-400 mt-1">{new Date(product.createdAt).toLocaleDateString()}</p>
                          {product.scripture && <p className="text-xs italic text-divine-blue mt-1">"{product.scripture}"</p>}
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className={product.isApproved ? 'badge-approved' : 'badge-pending'}>
                            {product.isApproved ? 'Approved' : 'Pending'}
                          </span>
                          {product.isFeatured && <span className="badge-approved bg-yellow-100 text-yellow-800">Featured</span>}
                        </div>
                      </div>
                      <div className="flex items-center gap-6 mt-3 text-sm">
                        <span className="font-bold text-divine-blue">${product.price?.toFixed(2)}{product.discountPrice > 0 && <span className="text-red-500 text-xs ml-1">→ ${product.discountPrice?.toFixed(2)}</span>}</span>
                        <span className="text-gray-500">Stock: <span className={`font-medium ${product.stock > 0 ? 'text-green-600' : 'text-red-500'}`}>{product.stock}</span></span>
                        <span className="text-gray-500">Sold: {product.soldCount}</span>
                      </div>
                      <p className="text-sm text-gray-600 mt-2 line-clamp-2">{product.description}</p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-3 mt-4 pt-4 border-t border-gray-100">
                    {!product.isApproved ? (
                      <button onClick={() => handleApprove(product._id, true)}
                        className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm font-medium hover:bg-green-200 transition-colors">
                        <FiCheck size={16} /> Approve
                      </button>
                    ) : (
                      <button onClick={() => handleApprove(product._id, false)}
                        className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-600 rounded-lg text-sm font-medium hover:bg-red-200 transition-colors">
                        <FiX size={16} /> Revoke Approval
                      </button>
                    )}
                    <button onClick={() => handleApprove(product._id, product.isApproved, !product.isFeatured)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${product.isFeatured ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                      <FiStar size={16} className={product.isFeatured ? 'fill-current' : ''} />
                      {product.isFeatured ? 'Unfeature' : 'Feature'}
                    </button>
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

export default AdminProducts;
