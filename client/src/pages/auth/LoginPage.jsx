import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, ArrowRight, ShieldCheck, Lock, Mail, Sparkles } from 'lucide-react';
import Brand from '../../components/Brand';
import { useAuth } from '../../context/AuthContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(email, password);
      navigate('/app');
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setBusy(false);
    }
  };

  const handleDemoLogin = async (demoEmail, demoPass) => {
    setError('');
    setBusy(true);
    setEmail(demoEmail);
    setPassword(demoPass);
    try {
      await login(demoEmail, demoPass);
      navigate('/app');
    } catch (err) {
      setError(err.message || 'Demo login failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f8f8] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Brand />
        <h2 className="font-['Manrope'] mt-4 text-2xl sm:text-3xl font-extrabold text-[#0b2e33]">
          Sign in to your account
        </h2>
        <p className="mt-1 text-xs text-[#6e8c90]">
          Manage your properties, rent collections, and marketplace listings
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-xl rounded-3xl border border-[#e3eded] sm:px-10 space-y-6">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#355b60] mb-1">Email Address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-3 text-[#79999c]" />
                <input
                  type="email"
                  required
                  placeholder="owner@estavo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none focus:border-[#0b2e33]"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-[#355b60]">Password</label>
                <a href="#forgot" onClick={(e) => { e.preventDefault(); alert('Please use password: password123 for demo accounts.'); }} className="text-[11px] font-semibold text-[#3b7b82]">
                  Forgot password?
                </a>
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-3 text-[#79999c]" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none focus:border-[#0b2e33]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 rounded-xl bg-[#0b2e33] text-white font-bold text-sm hover:bg-[#15464c] transition shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {busy ? 'Signing in...' : 'Sign In'} <ArrowRight size={15} />
            </button>
          </form>

          {/* Quick Demo Role Switcher / 1-Click Login */}
          <div className="pt-4 border-t border-[#edf3f3] space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#3d777e] uppercase tracking-wider">
              <Sparkles size={14} /> Quick Demo Logins (Instant Access)
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => handleDemoLogin('owner@estavo.com', 'password123')}
                className="p-2 rounded-xl bg-[#f5f9f9] border border-[#dce6e7] font-semibold text-[#1a4448] hover:bg-[#0b2e33] hover:text-white transition text-left"
              >
                👑 <b>Owner / Landlord</b>
                <span className="block text-[10px] opacity-75">Ahmed Khan</span>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin('manager@estavo.com', 'password123')}
                className="p-2 rounded-xl bg-[#f5f9f9] border border-[#dce6e7] font-semibold text-[#1a4448] hover:bg-[#0b2e33] hover:text-white transition text-left"
              >
                🏢 <b>Property Manager</b>
                <span className="block text-[10px] opacity-75">Tariq Mehmood</span>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin('tenant@estavo.com', 'password123')}
                className="p-2 rounded-xl bg-[#f5f9f9] border border-[#dce6e7] font-semibold text-[#1a4448] hover:bg-[#0b2e33] hover:text-white transition text-left"
              >
                🏠 <b>Tenant Portal</b>
                <span className="block text-[10px] opacity-75">Bilal Hussain (A-101)</span>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin('agent@estavo.com', 'password123')}
                className="p-2 rounded-xl bg-[#f5f9f9] border border-[#dce6e7] font-semibold text-[#1a4448] hover:bg-[#0b2e33] hover:text-white transition text-left"
              >
                💼 <b>Real Estate Agent</b>
                <span className="block text-[10px] opacity-75">Sara Siddiqui</span>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin('staff@estavo.com', 'password123')}
                className="p-2 rounded-xl bg-[#f5f9f9] border border-[#dce6e7] font-semibold text-[#1a4448] hover:bg-[#0b2e33] hover:text-white transition text-left"
              >
                🔧 <b>Maintenance Staff</b>
                <span className="block text-[10px] opacity-75">Rashid (Field)</span>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin('admin@estavo.com', 'admin123')}
                className="p-2 rounded-xl bg-[#f5f9f9] border border-[#dce6e7] font-semibold text-[#1a4448] hover:bg-[#0b2e33] hover:text-white transition text-left"
              >
                ⚡ <b>Super Admin</b>
                <span className="block text-[10px] opacity-75">SOFOTONIC System</span>
              </button>
            </div>
          </div>

          <div className="text-center pt-2 text-xs text-[#6e8c90]">
            Don't have an account?{' '}
            <Link to="/signup" className="font-bold text-[#0b2e33] hover:underline">
              Register for ESTAVO
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
