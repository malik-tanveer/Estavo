import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Mail, Sparkles, Chrome } from 'lucide-react';
import Brand from '../../components/Brand';
import { useAuth } from '../../context/AuthContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, loginWithGoogle, forgotPassword } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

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

  const handleGoogleLogin = async () => {
    setError('');
    setBusy(true);
    try {
      await loginWithGoogle();
      navigate('/app');
    } catch (err) {
      setError(err.message || 'Google login failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await forgotPassword(forgotEmail);
      setForgotSent(true);
    } catch (err) {
      setError(err.message || 'Failed to send reset email.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f8f8] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Brand />
        <h2 className="font-['Manrope'] mt-4 text-2xl sm:text-3xl font-extrabold text-[#0b2e33]">
          {showForgot ? 'Reset your password' : 'Sign in to your account'}
        </h2>
        <p className="mt-1 text-xs text-[#6e8c90]">
          {showForgot
            ? 'Enter your email and we\'ll send a reset link'
            : 'Manage your properties, rent collections, and marketplace listings'}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-xl rounded-3xl border border-[#e3eded] sm:px-10 space-y-6">

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
              {error}
            </div>
          )}

          {showForgot ? (
            forgotSent ? (
              <div className="text-center space-y-4">
                <div className="text-4xl">📧</div>
                <p className="text-sm font-bold text-[#0b2e33]">Reset link sent!</p>
                <p className="text-xs text-[#6e8c90]">Check your email at <b>{forgotEmail}</b></p>
                <button
                  onClick={() => { setShowForgot(false); setForgotSent(false); setError(''); }}
                  className="text-xs font-bold text-[#3b7b82] hover:underline"
                >
                  Back to Login
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotPassword} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#355b60] mb-1">Email Address</label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3.5 top-3 text-[#79999c]" />
                    <input
                      type="email"
                      required
                      placeholder="your@email.com"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none focus:border-[#0b2e33]"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-3 rounded-xl bg-[#0b2e33] text-white font-bold text-sm hover:bg-[#15464c] transition shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {busy ? 'Sending...' : 'Send Reset Link'} <ArrowRight size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => { setShowForgot(false); setError(''); }}
                  className="w-full text-xs text-[#6e8c90] hover:underline"
                >
                  Back to Login
                </button>
              </form>
            )
          ) : (
            <>
              {/* Google Sign In */}
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={busy}
                className="w-full py-2.5 rounded-xl border border-[#dce6e7] bg-white text-[#0b2e33] font-semibold text-sm hover:bg-[#f5f9f9] transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <svg width="18" height="18" viewBox="0 0 48 48">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                </svg>
                Continue with Google
              </button>

              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-[#e3eded]" />
                <span className="text-xs text-[#9ab5b8]">or</span>
                <div className="flex-1 h-px bg-[#e3eded]" />
              </div>

              {/* Email Login Form */}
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
                    <button
                      type="button"
                      onClick={() => { setShowForgot(true); setError(''); }}
                      className="text-[11px] font-semibold text-[#3b7b82] hover:underline"
                    >
                      Forgot password?
                    </button>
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

              {/* Quick Demo Logins */}
              <div className="pt-4 border-t border-[#edf3f3] space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#3d777e] uppercase tracking-wider">
                  <Sparkles size={14} /> Quick Demo Logins (Firebase Auth)
                </div>
                <p className="text-[10px] text-[#9ab5b8]">
                  Demo accounts are pre-seeded in Firebase. Use these credentials:
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    { emoji: '👑', label: 'Owner / Landlord', email: 'owner@estavo.com', pass: 'password123', sub: 'Ahmed Khan' },
                    { emoji: '🏢', label: 'Property Manager', email: 'manager@estavo.com', pass: 'password123', sub: 'Tariq Mehmood' },
                    { emoji: '🏠', label: 'Tenant Portal', email: 'tenant@estavo.com', pass: 'password123', sub: 'Bilal Hussain' },
                    { emoji: '💼', label: 'Real Estate Agent', email: 'agent@estavo.com', pass: 'password123', sub: 'Sara Siddiqui' },
                    { emoji: '🔧', label: 'Maintenance Staff', email: 'staff@estavo.com', pass: 'password123', sub: 'Rashid (Field)' },
                    { emoji: '⚡', label: 'Super Admin', email: 'admin@estavo.com', pass: 'admin123', sub: 'SOFOTONIC System' },
                  ].map((demo) => (
                    <button
                      key={demo.email}
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        setError('');
                        setBusy(true);
                        setEmail(demo.email);
                        setPassword(demo.pass);
                        try {
                          await login(demo.email, demo.pass);
                          navigate('/app');
                        } catch (err) {
                          setError(err.message || 'Demo login failed. Seed Firebase first.');
                        } finally {
                          setBusy(false);
                        }
                      }}
                      className="p-2 rounded-xl bg-[#f5f9f9] border border-[#dce6e7] font-semibold text-[#1a4448] hover:bg-[#0b2e33] hover:text-white transition text-left disabled:opacity-50"
                    >
                      {demo.emoji} <b>{demo.label}</b>
                      <span className="block text-[10px] opacity-75">{demo.sub}</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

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
