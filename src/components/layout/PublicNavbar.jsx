import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowRight, User, Building, LogIn, ChevronDown, Play } from 'lucide-react';
import Brand from '../Brand';
import { useAuth } from '../../context/AuthContext';

export default function PublicNavbar() {
  const [mobileMenu, setMobileMenu] = useState(false);
  const { user, role, logout, isDemo, enableDemo } = useAuth();
  const navigate = useNavigate();

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'Marketplace', to: '/buy' },
    { label: 'Sell Property', to: '/sell' },
    { label: 'About', to: '/about' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#e5eded]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <Brand />

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map(({ label, to }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'text-[#0b2e33] font-semibold bg-[#eaf4f4]'
                    : 'text-[#587377] hover:text-[#0b2e33] hover:bg-[#f3f8f8]'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Action Buttons */}
        <div className="hidden sm:flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <Link
                to={isDemo ? '/demo' : '/app'}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0b2e33] text-white text-sm font-bold shadow-sm hover:bg-[#15464c] transition"
              >
                <Building size={16} /> Open Dashboard
                <span className="text-xs font-normal opacity-75 capitalize">({role})</span>
              </Link>
            </div>
          ) : (
            <>
              <button
                onClick={enableDemo}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0b2e33] text-white text-sm font-bold shadow-sm hover:bg-[#174b51] transition"
              >
                <Play size={15} /> Try Demo
              </button>
              <Link
                to="/login"
                className="px-4 py-2.5 rounded-xl text-sm font-bold text-[#234d52] hover:bg-[#f3f8f8] transition"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold shadow-sm hover:bg-emerald-700 transition"
              >
                Get Started <ArrowRight size={15} />
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileMenu(!mobileMenu)}
          className="lg:hidden p-2 rounded-lg border border-[#e5eded] text-[#345b5f]"
          aria-label="Toggle navigation"
        >
          {mobileMenu ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenu && (
        <div className="lg:hidden border-b border-[#e5eded] bg-white px-5 py-4 space-y-2">
          {navLinks.map(({ label, to }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setMobileMenu(false)}
              className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[#49696d] hover:bg-[#f4f8f8]"
            >
              {label}
            </Link>
          ))}
          <div className="pt-3 border-t border-[#edf2f2] flex flex-col gap-2">
            {user ? (
              <Link
                to={isDemo ? '/demo' : '/app'}
                onClick={() => setMobileMenu(false)}
                className="w-full text-center py-3 rounded-xl bg-[#0b2e33] text-white font-bold text-sm"
              >
                Go to Dashboard ({role})
              </Link>
            ) : (
              <>
                <button
                  onClick={() => { enableDemo(); setMobileMenu(false); }}
                  className="w-full text-center py-2.5 rounded-xl bg-[#0b2e33] text-white font-bold text-sm"
                >
                  Try Demo
                </button>
                <Link
                  to="/login"
                  onClick={() => setMobileMenu(false)}
                  className="w-full text-center py-2.5 rounded-xl border border-[#d8e6e7] font-bold text-sm text-[#234d52]"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileMenu(false)}
                  className="w-full text-center py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
