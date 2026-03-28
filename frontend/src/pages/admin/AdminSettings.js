import React, { useState } from 'react';
import { FiSave, FiInfo } from 'react-icons/fi';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../utils/api';
import toast from 'react-hot-toast';

const AdminSettings = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: user?.name || '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', profileForm.name);
      const { data } = await authAPI.updateProfile(formData);
      updateUser({ name: data.data.name });
      toast.success('Admin profile updated');
    } catch { toast.error('Failed to update'); } finally { setLoading(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) { toast.error('Passwords do not match'); return; }
    setLoading(true);
    try {
      await authAPI.changePassword({ currentPassword: passwordForm.currentPassword, newPassword: passwordForm.newPassword });
      toast.success('Password updated!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); } finally { setLoading(false); }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <main className="ml-64 flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-serif font-semibold text-gray-800">Admin Settings</h1>
          <p className="text-gray-500 text-sm mt-1">Manage your admin account and platform settings</p>
        </div>

        <div className="max-w-2xl space-y-6">
          {/* Admin Profile */}
          <form onSubmit={handleProfileSave} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="font-semibold text-gray-800 mb-5">Admin Profile</h2>
            <div className="flex items-center gap-4 mb-5">
              <div className="w-16 h-16 rounded-full bg-red-600 text-white flex items-center justify-center text-2xl font-bold">
                {user?.name?.charAt(0)}
              </div>
              <div>
                <p className="font-semibold text-gray-800">{user?.name}</p>
                <p className="text-gray-500 text-sm">{user?.email}</p>
                <span className="text-xs font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">Administrator</span>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Display Name</label>
              <input value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} className="input-field" />
            </div>
            <div className="mt-4">
              <label className="text-sm font-medium text-gray-700 mb-1 block">Email (read-only)</label>
              <input value={user?.email} disabled className="input-field bg-gray-50 text-gray-500 cursor-not-allowed" />
            </div>
            <button type="submit" disabled={loading} className="mt-5 flex items-center gap-2 bg-gray-900 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-gray-700 transition-colors disabled:opacity-60">
              <FiSave size={16} /> {loading ? 'Saving...' : 'Save Profile'}
            </button>
          </form>

          {/* Change Password */}
          <form onSubmit={handlePasswordChange} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="font-semibold text-gray-800 mb-5">Change Password</h2>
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
            <button type="submit" disabled={loading} className="mt-5 bg-gray-900 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-gray-700 transition-colors disabled:opacity-60">
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>

          {/* Platform Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
            <div className="flex items-start gap-3">
              <FiInfo className="text-blue-600 flex-shrink-0 mt-0.5" size={20} />
              <div>
                <h3 className="font-semibold text-blue-800 mb-2">Platform Information</h3>
                <div className="text-sm text-blue-700 space-y-1">
                  <p><span className="font-medium">Platform:</span> Divine Designs v1.0.0</p>
                  <p><span className="font-medium">Tech Stack:</span> React + Node.js + MongoDB</p>
                  <p><span className="font-medium">Payment:</span> Mock Stripe Integration</p>
                  <p><span className="font-medium">Image Upload:</span> Local Storage (Multer)</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminSettings;
