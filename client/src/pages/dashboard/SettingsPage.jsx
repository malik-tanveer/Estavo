import React, { useState } from 'react';
import { Settings, User, Building, ShieldCheck, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/client';

export default function SettingsPage() {
  const { user, organization, role, refreshUser } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.updateProfile({ name, phone });
      await refreshUser();
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e) {
      alert(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#477a80]">PREFERENCES</span>
        <h1 className="font-['Manrope'] text-2xl sm:text-3xl font-extrabold text-[#0b2e33] mt-0.5">
          Workspace Settings
        </h1>
        <p className="text-xs text-[#6e8e92]">
          Manage your personal profile and organization preferences
        </p>
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#e2eded] shadow-sm space-y-6">
        <h2 className="font-['Manrope'] font-bold text-base text-[#0b2e33] border-b border-[#edf3f3] pb-3">
          Organization Workspace
        </h2>

        <div className="space-y-3 text-xs">
          <div>
            <span className="text-[#739599] block mb-0.5">Workspace Name:</span>
            <b className="text-sm font-['Manrope'] text-[#0b2e33]">{organization?.name || "Ahmed Khan's Portfolio"}</b>
          </div>
          <div>
            <span className="text-[#739599] block mb-0.5">Organization Type:</span>
            <span className="font-semibold text-[#0b2e33]">{organization?.type || 'Property Management Company'}</span>
          </div>
          <div>
            <span className="text-[#739599] block mb-0.5">Headquarters:</span>
            <span className="text-[#0b2e33]">{organization?.address || 'Karachi, Pakistan'}</span>
          </div>
        </div>

        <h2 className="font-['Manrope'] font-bold text-base text-[#0b2e33] border-b border-[#edf3f3] pb-3 pt-4">
          Personal Profile
        </h2>

        <form onSubmit={handleUpdate} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#355b60] mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#355b60] mb-1">Email Address (Read Only)</label>
            <input
              type="email"
              disabled
              value={user?.email || ''}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#709094] bg-[#f8fbfb] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#355b60] mb-1">Phone Number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={busy}
              className="px-5 py-2.5 rounded-xl bg-[#0b2e33] text-white text-xs font-bold hover:bg-[#15464c] transition"
            >
              {busy ? 'Saving...' : 'Save Profile'}
            </button>
            {saved && (
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                <Check size={14} /> Saved!
              </span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
