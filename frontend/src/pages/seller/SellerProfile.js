import React, { useState } from 'react';
import { FiSave, FiLock } from 'react-icons/fi';
import { authAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import SellerSidebar from '../../components/seller/SellerSidebar';
import toast from 'react-hot-toast';

const SellerProfile = () => {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('store');
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    storeName: user?.storeName || '',
    storeDescription: user?.storeDescription || '',
  });

  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, v));
      const { data } = await authAPI.updateProfile(formData);
      updateUser({ name: data.data.name, storeName: data.data.storeName, storeDescription: data.data.storeDescription });
      toast.success('Store profile updated!');
    } catch { toast.error('Failed to update profile'); } finally { setLoading(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) { toast.error('Passwords do not match'); return; }
    setLoading(true);
    try {
      await authAPI.changePassword({ currentPassword: passwordForm.currentPassword, newPassword: passwordForm.newPassword });
      toast.success('Password updated!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to update password'); } finally { setLoading(false); }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <SellerSidebar />
      <main className="ml-64 flex-1 p-8">
        <h1 className="text-2xl font-serif font-semibold text-gray-800 mb-8">Store Profile</h1>

        <div className="max-w-2xl">
          {/* Store Banner */}
          <div className="bg-divine-blue rounded-xl p-6 mb-6 text-white">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-divine-gold text-white flex items-center justify-center text-2xl font-bold">
                {user?.name?.charAt(0)}
              </div>
              <div>
                <h2 className="text-xl font-serif font-bold">{user?.storeName || 'My Store'}</h2>
                <p className="text-blue-200 text-sm">Seller Account</p>
                <p className="text-blue-300 text-xs">{user?.email}</p>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 bg-gray-100 rounded-lg p-1 mb-6">
            {[{ key: 'store', label: 'Store Info' }, { key: 'password', label: 'Change Password' }].map((t) => (
              <button key={t.key} onClick={() => setActiveTab(t.key)}
                className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${activeTab === t.key ? 'bg-white shadow text-divine-blue' : 'text-gray-500 hover:text-gray-700'}`}>
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === 'store' && (
            <form onSubmit={handleSave} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Full Name</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Phone</label>
                  <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Store Name</label>
                  <input value={form.storeName} onChange={(e) => setForm({ ...form, storeName: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Store Description</label>
                  <textarea value={form.storeDescription} onChange={(e) => setForm({ ...form, storeDescription: e.target.value })} className="input-field h-28 resize-none" placeholder="Tell customers about your store..." />
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary mt-6 flex items-center gap-2">
                <FiSave size={16} /> {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          )}

          {activeTab === 'password' && (
            <form onSubmit={handlePasswordChange} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Current Password</label>
                  <input type="password" value={passwordForm.currentPassword} onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} className="input-field" required />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">New Password</label>
                  <input type="password" value={passwordForm.newPassword} onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} className="input-field" minLength={6} required />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Confirm New Password</label>
                  <input type="password" value={passwordForm.confirmPassword} onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} className="input-field" required />
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary mt-6 flex items-center gap-2">
                <FiLock size={16} /> {loading ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
};

export default SellerProfile;
