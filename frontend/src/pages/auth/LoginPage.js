import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import Logo from '../../components/common/Logo';

const LoginPage = () => {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await login(form.email, form.password);
    if (result.success) {
      const redirects = { buyer: '/buyer/dashboard', seller: '/seller/dashboard', admin: '/admin/dashboard' };
      navigate(redirects[result.role] || '/');
    }
  };

  const fillDemo = (role) => {
    const demos = {
      buyer: { email: 'buyer@divine.com', password: 'password123' },
      seller: { email: 'seller@divine.com', password: 'password123' },
      admin: { email: 'admin@divine.com', password: 'password123' },
    };
    setForm(demos[role]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-50 via-white to-blue-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <Link to="/"><Logo size="md" /></Link>
        </div>

        <div className="card p-8 shadow-lg">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-serif font-semibold text-divine-blue">Welcome Back</h1>
            <p className="text-gray-500 text-sm mt-1">Sign in to your Divine Designs account</p>
          </div>

          {/* Demo Accounts */}
          <div className="mb-6 p-4 bg-cream-50 rounded-lg border border-cream-200">
            <p className="text-xs font-semibold text-gray-600 mb-2">Demo Accounts:</p>
            <div className="flex gap-2 flex-wrap">
              {['buyer', 'seller', 'admin'].map((role) => (
                <button key={role} onClick={() => fillDemo(role)}
                  className="text-xs px-3 py-1.5 bg-white border border-gray-300 rounded-full hover:bg-divine-blue hover:text-white hover:border-divine-blue transition-colors capitalize font-medium">
                  {role}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
              <div className="relative">
                <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input-field pl-10" placeholder="you@example.com" required />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input type={showPw ? 'text' : 'password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="input-field pl-10 pr-10" placeholder="••••••••" required />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPw ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full btn-primary py-3 text-base font-semibold disabled:opacity-60 disabled:cursor-not-allowed">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <Link to="/register" className="text-divine-blue font-semibold hover:underline">Create one</Link>
            </p>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6 font-serif italic">
          "Trust in the Lord with all your heart" — Proverbs 3:5
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
