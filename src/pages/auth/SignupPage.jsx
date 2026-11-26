import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, ArrowRight, ShieldCheck, Check, User, Mail, Phone, Lock, Briefcase } from 'lucide-react';
import Brand from '../../components/Brand';
import { useAuth } from '../../context/AuthContext';

const purposeOptions = [
  { id: 'Property Owner / Landlord', title: 'Property Owner / Landlord', desc: 'Manage buildings, flats, rent ledger, and net profit' },
  { id: 'Property Manager', title: 'Property Manager', desc: 'Oversee assigned buildings, collections, and inspections' },
  { id: 'Real Estate Agent', title: 'Real Estate Agent', desc: 'Publish verified marketplace listings and manage leads' },
  { id: 'Tenant / Resident', title: 'Tenant / Resident', desc: 'Pay rent, download PDF receipts, and submit repair tickets' },
  { id: 'Property Buyer', title: 'Property Buyer', desc: 'Search and acquire residential or commercial real estate' },
  { id: 'Property Seller', title: 'Property Seller', desc: 'List and sell individual properties directly' },
  { id: 'Vendor / Maintenance Staff', title: 'Maintenance Staff', desc: 'Receive work orders and log repair completion' },
];

export default function SignupPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    companyName: '',
    purposes: ['Property Owner / Landlord'],
  });

  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const togglePurpose = (p) => {
    setForm((prev) => {
      const exists = prev.purposes.includes(p);
      const updated = exists ? prev.purposes.filter((item) => item !== p) : [...prev.purposes, p];
      return { ...prev, purposes: updated.length > 0 ? updated : [p] };
    });
  };

  const handleStep1 = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      setError('Please fill in all required fields.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError('');
    setStep(2);
  };

  const handleFinalSubmit = async () => {
    setError('');
    setBusy(true);
    try {
      await register(form);
      navigate('/app');
    } catch (err) {
      setError(err.message || 'Registration failed.');
      setStep(1);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f8f8] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-xl text-center">
        <Brand />
        <h2 className="font-['Manrope'] mt-4 text-2xl sm:text-3xl font-extrabold text-[#0b2e33]">
          Create your ESTAVO account
        </h2>
        <p className="mt-1 text-xs text-[#6e8c90]">
          Step {step} of 2 — {step === 1 ? 'Personal & Company details' : 'Select your purposes on ESTAVO'}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-xl">
        <div className="bg-white py-8 px-6 shadow-xl rounded-3xl border border-[#e3eded] sm:px-10 space-y-6">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
              {error}
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={handleStep1} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Full Name</label>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-3 text-[#79999c]" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Asadullah Tariq"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none focus:border-[#0b2e33]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#355b60] mb-1">Email Address</label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3.5 top-3 text-[#79999c]" />
                    <input
                      type="email"
                      required
                      placeholder="e.g. asad@gmail.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none focus:border-[#0b2e33]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#355b60] mb-1">Phone Number</label>
                  <div className="relative">
                    <Phone size={16} className="absolute left-3.5 top-3 text-[#79999c]" />
                    <input
                      type="tel"
                      placeholder="e.g. +92 300 1234567"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none focus:border-[#0b2e33]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Portfolio / Company Name (Optional)</label>
                <div className="relative">
                  <Briefcase size={16} className="absolute left-3.5 top-3 text-[#79999c]" />
                  <input
                    type="text"
                    placeholder="e.g. Tariq Property Holdings"
                    value={form.companyName}
                    onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none focus:border-[#0b2e33]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-3 text-[#79999c]" />
                  <input
                    type="password"
                    required
                    placeholder="At least 6 characters"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none focus:border-[#0b2e33]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-[#0b2e33] text-white font-bold text-sm hover:bg-[#15464c] transition shadow-md flex items-center justify-center gap-2"
              >
                Continue to Role Selection <ArrowRight size={15} />
              </button>
            </form>
          ) : (
            <div className="space-y-5">
              <div>
                <h3 className="font-['Manrope'] font-bold text-base text-[#0b2e33]">
                  What brings you to ESTAVO?
                </h3>
                <p className="text-xs text-[#719295] mt-0.5">
                  Select all that apply. You can switch between authorized roles at any time.
                </p>
              </div>

              <div className="space-y-2.5">
                {purposeOptions.map((opt) => {
                  const selected = form.purposes.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => togglePurpose(opt.id)}
                      className={`w-full p-3.5 rounded-2xl border text-left flex items-start gap-3 transition ${
                        selected
                          ? 'border-[#0b2e33] bg-[#eaf4f4]'
                          : 'border-[#dce6e7] hover:bg-[#f6fafa]'
                      }`}
                    >
                      <div className={`size-5 rounded-md flex items-center justify-center mt-0.5 shrink-0 ${
                        selected ? 'bg-[#0b2e33] text-white' : 'border border-[#abc2c4]'
                      }`}>
                        {selected && <Check size={13} strokeWidth={3} />}
                      </div>
                      <div>
                        <b className="font-['Manrope'] text-xs text-[#0b2e33] block">{opt.title}</b>
                        <span className="text-[11px] text-[#6d8e92] block leading-tight mt-0.5">{opt.desc}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-5 py-3 rounded-xl border border-[#dce6e7] text-[#4f7074] font-bold text-xs"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleFinalSubmit}
                  className="flex-1 py-3.5 rounded-xl bg-[#0b2e33] text-white font-bold text-sm hover:bg-[#15464c] transition shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {busy ? 'Creating Workspace...' : 'Complete Registration'} <ArrowRight size={15} />
                </button>
              </div>
            </div>
          )}

          <div className="text-center pt-2 text-xs text-[#6e8c90]">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-[#0b2e33] hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
