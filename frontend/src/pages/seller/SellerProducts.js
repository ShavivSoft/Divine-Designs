import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiPlus, FiEdit, FiTrash2, FiEye, FiSearch } from 'react-icons/fi';
import { productAPI } from '../../utils/api';
import SellerSidebar from '../../components/seller/SellerSidebar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const SellerProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const API_BASE = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await productAPI.getMine();
        setProducts(data.data);
      } catch {} finally { setLoading(false); }
    };
    fetchProducts();
  }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await productAPI.delete(id);
      setProducts((prev) => prev.filter((p) => p._id !== id));
      toast.success('Product deleted');
    } catch { toast.error('Failed to delete product'); }
  };

  const filtered = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="flex min-h-screen bg-gray-50">
      <SellerSidebar />
      <main className="ml-64 flex-1 p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-serif font-semibold text-gray-800">My Products</h1>
            <p className="text-gray-500 text-sm mt-1">{products.length} products total</p>
          </div>
          <Link to="/seller/products/add" className="btn-primary flex items-center gap-2">
            <FiPlus size={18} /> Add Product
          </Link>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input type="text" placeholder="Search your products..." value={search} onChange={(e) => setSearch(e.target.value)} className="input-field pl-10 max-w-md" />
        </div>

        {loading ? (
          <LoadingSpinner size="lg" className="py-16" />
        ) : filtered.length === 0 ? (
          <div className="text-center py-24">
            <span className="text-6xl">📦</span>
            <p className="text-gray-500 mt-4 text-lg">{search ? 'No products match your search' : 'No products yet'}</p>
            {!search && <Link to="/seller/products/add" className="mt-4 inline-block btn-primary">Add Your First Product</Link>}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Product</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Category</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Price</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Stock</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((p) => (
                  <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                          {p.images?.[0] ? (
                            <img src={`${API_BASE}${p.images[0]}`} alt={p.name} className="w-full h-full object-cover" />
                          ) : <div className="w-full h-full flex items-center justify-center text-xl">✝️</div>}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800 text-sm line-clamp-1">{p.name}</p>
                          <p className="text-xs text-gray-400">{p.soldCount} sold</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4"><span className="text-sm text-gray-600 capitalize">{p.category}</span></td>
                    <td className="px-4 py-4">
                      <span className="font-semibold text-divine-blue">${p.price?.toFixed(2)}</span>
                      {p.discountPrice > 0 && <span className="text-xs text-red-500 ml-1">→ ${p.discountPrice?.toFixed(2)}</span>}
                    </td>
                    <td className="px-4 py-4">
                      <span className={`text-sm font-medium ${p.stock > 10 ? 'text-green-600' : p.stock > 0 ? 'text-yellow-600' : 'text-red-500'}`}>
                        {p.stock > 0 ? p.stock : 'Out of stock'}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className={p.isApproved ? 'badge-approved' : 'badge-pending'}>
                        {p.isApproved ? 'Live' : 'Pending Approval'}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <Link to={`/product/${p._id}`} className="p-1.5 text-gray-400 hover:text-divine-blue hover:bg-blue-50 rounded-lg transition-colors" title="View">
                          <FiEye size={16} />
                        </Link>
                        <Link to={`/seller/products/edit/${p._id}`} className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors" title="Edit">
                          <FiEdit size={16} />
                        </Link>
                        <button onClick={() => handleDelete(p._id, p.name)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
};

export default SellerProducts;
