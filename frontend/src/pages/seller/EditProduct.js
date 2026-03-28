import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FiUpload, FiX } from 'react-icons/fi';
import { productAPI } from '../../utils/api';
import SellerSidebar from '../../components/seller/SellerSidebar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const CATEGORIES = ['clothing', 'accessories', 'art', 'jewelry', 'books', 'home-decor', 'gifts', 'other'];

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const API_BASE = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';

  const [form, setForm] = useState({
    name: '', description: '', price: '', discountPrice: '', category: 'clothing',
    subcategory: '', stock: '', tags: '', scripture: '', sizes: '', colors: '', sku: '',
  });

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await productAPI.getOne(id);
        const p = data.data;
        setForm({
          name: p.name, description: p.description, price: p.price, discountPrice: p.discountPrice || '',
          category: p.category, subcategory: p.subcategory || '', stock: p.stock,
          tags: p.tags?.join(', ') || '', scripture: p.scripture || '',
          sizes: p.sizes?.join(', ') || '', colors: p.colors?.join(', ') || '', sku: p.sku || '',
        });
        if (p.images?.length > 0) setImagePreviews(p.images.map((img) => `${API_BASE}${img}`));
      } catch { toast.error('Failed to load product'); } finally { setFetchLoading(false); }
    };
    fetchProduct();
  }, [id]);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImageFiles(files);
    setImagePreviews(files.map((f) => URL.createObjectURL(f)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, v));
      imageFiles.forEach((f) => formData.append('images', f));
      await productAPI.update(id, formData);
      toast.success('Product updated! Pending re-approval.');
      navigate('/seller/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update product');
    } finally { setLoading(false); }
  };

  if (fetchLoading) return (
    <div className="flex min-h-screen bg-gray-50">
      <SellerSidebar />
      <main className="ml-64 flex-1 flex items-center justify-center"><LoadingSpinner size="lg" /></main>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-gray-50">
      <SellerSidebar />
      <main className="ml-64 flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-serif font-semibold text-gray-800">Edit Product</h1>
          <p className="text-gray-500 text-sm mt-1">Editing will reset approval status.</p>
        </div>

        <form onSubmit={handleSubmit} className="max-w-3xl">
          {/* Images */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
            <h2 className="font-semibold text-gray-800 mb-4">Product Images</h2>
            <div className="flex flex-wrap gap-3 mb-4">
              {imagePreviews.map((src, i) => (
                <div key={i} className="relative w-24 h-24 rounded-lg overflow-hidden border border-gray-200">
                  <img src={src} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
            <label className="flex items-center gap-2 text-sm text-divine-blue cursor-pointer hover:underline">
              <FiUpload size={16} /> Replace Images
              <input type="file" accept="image/*" multiple onChange={handleImageChange} className="hidden" />
            </label>
          </div>

          {/* Form fields same as AddProduct */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
            <h2 className="font-semibold text-gray-800 mb-4">Basic Information</h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Product Name *</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" required />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Description *</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field h-32 resize-none" required />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Scripture Reference</label>
                <input value={form.scripture} onChange={(e) => setForm({ ...form, scripture: e.target.value })} className="input-field" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Category</label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field">
                    {CATEGORIES.map((c) => <option key={c} value={c} className="capitalize">{c.replace('-', ' ')}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Subcategory</label>
                  <input value={form.subcategory} onChange={(e) => setForm({ ...form, subcategory: e.target.value })} className="input-field" />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
            <h2 className="font-semibold text-gray-800 mb-4">Pricing & Inventory</h2>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Price ($) *</label>
                <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input-field" min="0" step="0.01" required />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Discount Price ($)</label>
                <input type="number" value={form.discountPrice} onChange={(e) => setForm({ ...form, discountPrice: e.target.value })} className="input-field" min="0" step="0.01" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Stock *</label>
                <input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="input-field" min="0" required />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
            <h2 className="font-semibold text-gray-800 mb-4">Variants & Tags</h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Sizes (comma-separated)</label>
                <input value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Colors (comma-separated)</label>
                <input value={form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Tags (comma-separated)</label>
                <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} className="input-field" />
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <button type="submit" disabled={loading} className="btn-primary px-8 py-3 disabled:opacity-60">
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
            <button type="button" onClick={() => navigate('/seller/products')} className="btn-outline px-8 py-3">Cancel</button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default EditProduct;
