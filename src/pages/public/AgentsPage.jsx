import React, { useEffect, useState } from 'react';
import { Phone, MapPin, ShieldCheck, Star } from 'lucide-react';
import PublicNavbar from '../../components/layout/PublicNavbar';
import PublicFooter from '../../components/layout/PublicFooter';
import { getAgents } from '../../firebase/firestore';

const defaultAgents = [
  {
    name: 'Sara Siddiqui',
    agency: 'Prime Realty Consultants',
    phone: '+92 333 4567890',
    email: 'agent@estavo.com',
    areas: 'Clifton, DHA Phase 5-8, Karachi',
    listingsCount: 18,
    rating: 4.9,
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80',
    verified: true,
  },
  {
    name: 'Tariq Mehmood',
    agency: 'Al-Razi Real Estate & Advisory',
    phone: '+92 321 9876543',
    email: 'manager@estavo.com',
    areas: 'Gulshan-e-Iqbal, PECHS, Tariq Road',
    listingsCount: 24,
    rating: 4.8,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
    verified: true,
  },
  {
    name: 'Mohammad Usman',
    agency: 'Capital Gateway Properties',
    phone: '+92 300 8899112',
    email: 'usman.realty@gmail.com',
    areas: 'Bahria Town, Malir Cantt, Scheme 33',
    listingsCount: 15,
    rating: 4.7,
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=250&q=80',
    verified: true,
  },
  {
    name: 'Amina Jahangir',
    agency: 'Skyline Commercial Properties',
    phone: '+92 345 1122334',
    email: 'amina@skylinepak.com',
    areas: 'I.I. Chundrigar, Shahrah-e-Faisal',
    listingsCount: 12,
    rating: 5.0,
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=250&q=80',
    verified: true,
  },
];

export default function AgentsPage() {
  const [agentsList, setAgentsList] = useState(defaultAgents);
  useEffect(() => { getAgents().then((agents) => { if (agents.length) setAgentsList(agents); }).catch(() => {}); }, []);
  return (
    <div className="min-h-screen bg-[#f5f8f8] flex flex-col text-[#18393d]">
      <PublicNavbar />

      <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-[#41767d]">Verified Directory</span>
          <h1 className="font-['Manrope'] text-3xl sm:text-4xl font-extrabold text-[#0b2e33] mt-1">
            Meet Verified Real Estate Agents
          </h1>
          <p className="text-sm text-[#66878b] mt-2">
            Work with accredited real estate advisors, leasing specialists, and commercial property consultants.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {agentsList.map((agent, i) => (
            <div key={i} className="bg-white rounded-3xl border border-[#e3eded] p-6 text-center shadow-sm flex flex-col justify-between hover:border-[#b4d6d8] hover:shadow-lg transition">
              <div>
                <div className="relative size-24 mx-auto mb-4">
                  <img
                    src={agent.avatar}
                    alt={agent.name}
                    className="w-full h-full rounded-2xl object-cover ring-2 ring-[#edf3f3]"
                  />
                  {agent.verified && (
                    <span className="absolute -bottom-1 -right-1 size-6 rounded-full bg-[#0b2e33] text-[#8fe2eb] flex items-center justify-center shadow">
                      <ShieldCheck size={14} />
                    </span>
                  )}
                </div>

                <h3 className="font-['Manrope'] font-bold text-lg text-[#0b2e33]">{agent.name}</h3>
                <p className="text-xs text-[#6e8e91] font-medium">{agent.agency}</p>

                <div className="flex items-center justify-center gap-1 text-amber-500 text-xs font-bold mt-2">
                  <Star size={14} fill="currentColor" /> {agent.rating} (Verified Partner)
                </div>

                <div className="mt-4 pt-4 border-t border-[#edf3f3] space-y-2 text-xs text-[#52777b]">
                  <p className="flex items-center justify-center gap-1 text-[11px]">
                    <MapPin size={13} className="shrink-0 text-[#3b7980]" /> {agent.areas}
                  </p>
                  <p className="font-semibold text-[#0b2e33]">
                    {agent.listingsCount} Properties Listed
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-6">
                <a
                  href={`tel:${agent.phone}`}
                  className="py-2.5 rounded-xl border border-[#d8e6e7] font-bold text-xs text-[#1e4e54] flex items-center justify-center gap-1 hover:bg-[#f5f9f9]"
                >
                  <Phone size={13} /> Call
                </a>
                  <span className="py-2.5 rounded-xl bg-[#0b2e33] font-bold text-xs text-white flex items-center justify-center">{agent.role || 'Owner'}</span>
              </div>
            </div>
          ))}
        </div>

      </main>

      <PublicFooter />
    </div>
  );
}
