import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUpload, FiX } from 'react-icons/fi';
import { productAPI } from '../../utils/api';
import SellerSidebar from '../../components/seller/SellerSidebar';
import toast from 'react-hot-toast';

const CATEGORIES = ['clothing', 'accessories', 'art', 'jewelry', 'books', 'home-decor', 'gifts', 'other'];

const AddProduct = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [imageFiles, setImageFiles] = useState([]);

  const [form, setForm] = useState({
    name: '', description: '', price: '', discountPrice: '', category: 'clothing',
    subcategory: '', stock: '', tags: '', scripture: '', sizes: '', colors: '', sku: '',
  });

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImageFiles(files);
    const previews = files.map((f) => URL.createObjectURL(f));
    setImagePreviews(previews);
  };

  const removeImage = (idx) => {
    setImagePreviews((prev) => prev.filter((_, i) => i !== idx));
    setImageFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.description || !form.price || !form.stock) {
      toast.error('Please fill in all required fields');
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, v));
      imageFiles.forEach((f) => formData.append('images', f));

      await productAPI.create(formData);
      toast.success('Product submitted for approval!');
      navigate('/seller/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create product');
    } finally { setLoading(false); }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <SellerSidebar />
      <main className="ml-64 flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-serif font-semibold text-gray-800">Add New Product</h1>
          <p className="text-gray-500 text-sm mt-1">Fill in the details. Your product will be reviewed before going live.</p>
        </div>

        <form onSubmit={handleSubmit} className="max-w-3xl">
          {/* Images */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
            <h2 className="font-semibold text-gray-800 mb-4">Product Images</h2>
            <div className="flex flex-wrap gap-3 mb-4">
              {imagePreviews.map((src, i) => (
                <div key={i} className="relative w-24 h-24 rounded-lg overflow-hidden border border-gray-200">
                  <img src={src} alt="" className="w-full h-full object-cover" />
                  <button type="button" onClick={() => removeImage(i)} className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center">
                    <FiX size={12} />
                  </button>
                </div>
              ))}
              <label className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-divine-blue transition-colors">
                <FiUpload size={20} className="text-gray-400" />
                <span className="text-xs text-gray-400 mt-1">Upload</span>
                <input type="file" accept="image/*" multiple onChange={handleImageChange} className="hidden" />
              </label>
            </div>
            <p className="text-xs text-gray-400">Upload up to 10 images. Max 5MB each. JPG, PNG, WEBP.</p>
          </div>

          {/* Basic Info */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
            <h2 className="font-semibold text-gray-800 mb-4">Basic Information</h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Product Name *</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" placeholder="e.g., Faith Over Fear T-Shirt" required />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Description *</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field h-32 resize-none" placeholder="Describe your product..." required />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Scripture Reference</label>
                <input value={form.scripture} onChange={(e) => setForm({ ...form, scripture: e.target.value })} className="input-field" placeholder='e.g., "I can do all things through Christ" — Phil 4:13' />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Category *</label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field capitalize">
                    {CATEGORIES.map((c) => <option key={c} value={c} className="capitalize">{c.replace('-', ' ')}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Subcategory</label>
                  <input value={form.subcategory} onChange={(e) => setForm({ ...form, subcategory: e.target.value })} className="input-field" placeholder="e.g., T-Shirts" />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">SKU</label>
                <input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="input-field" placeholder="DD-001" />
              </div>
            </div>
          </div>

          {/* Pricing & Inventory */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
            <h2 className="font-semibold text-gray-800 mb-4">Pricing & Inventory</h2>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Price ($) *</label>
                <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input-field" min="0" step="0.01" required />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Discount Price ($)</label>
                <input type="number" value={form.discountPrice} onChange={(e) => setForm({ ...form, discountPrice: e.target.value })} className="input-field" min="0" step="0.01" placeholder="Optional" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Stock *</label>
                <input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="input-field" min="0" required />
              </div>
            </div>
          </div>

          {/* Variants */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
            <h2 className="font-semibold text-gray-800 mb-4">Variants & Tags</h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Sizes (comma-separated)</label>
                <input value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} className="input-field" placeholder="XS, S, M, L, XL, XXL" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Colors (comma-separated)</label>
                <input value={form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} className="input-field" placeholder="White, Black, Navy Blue" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Tags (comma-separated)</label>
                <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} className="input-field" placeholder="christian, faith, inspirational" />
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <button type="submit" disabled={loading} className="btn-primary px-8 py-3 disabled:opacity-60">
              {loading ? 'Submitting...' : 'Submit for Approval'}
            </button>
            <button type="button" onClick={() => navigate('/seller/products')} className="btn-outline px-8 py-3">Cancel</button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default AddProduct;
