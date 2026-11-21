import React from 'react';
import { Building2, ShieldCheck, CheckCircle2, Award, Users, Globe, ArrowRight } from 'lucide-react';
import PublicNavbar from '../../components/layout/PublicNavbar';
import PublicFooter from '../../components/layout/PublicFooter';
import { Link } from 'react-router-dom';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#f5f8f8] flex flex-col text-[#18393d]">
      <PublicNavbar />

      <main className="flex-1 py-14 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full space-y-16">
        {/* Hero */}
        <div className="text-center max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-[#41767d]">About ESTAVO</span>
          <h1 className="font-['Manrope'] text-3xl sm:text-5xl font-extrabold text-[#0b2e33] mt-2 leading-tight">
            One Platform. Every Property. Complete Control.
          </h1>
          <p className="text-base sm:text-lg text-[#618185] mt-4 leading-relaxed">
            ESTAVO is a complete Real Estate Marketplace + Property Management SaaS engineered by <strong>SOFOTONIC</strong>.
          </p>
        </div>

        {/* Vision & Identity */}
        <div className="bg-white p-8 sm:p-12 rounded-3xl border border-[#e3eded] shadow-sm space-y-6">
          <span className="text-xs font-bold uppercase tracking-wider text-[#41767d]" id="sofotonic">Product Identity</span>
          <h2 className="font-['Manrope'] text-2xl sm:text-3xl font-extrabold text-[#0b2e33]">
            More than a Rental App — A Full Real Estate Ecosystem
          </h2>
          <p className="text-sm text-[#5d7e82] leading-relaxed">
            Real estate in developing and global markets has long suffered from fragmented systems: property portals only advertise listings, while landlords still manage rent collections in physical diaries or Excel spreadsheets.
          </p>
          <p className="text-sm text-[#5d7e82] leading-relaxed">
            ESTAVO unites both sides into a single enterprise-grade platform:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            <div className="p-6 rounded-2xl bg-[#f8fbfb] border border-[#e3eded] space-y-3">
              <div className="size-10 rounded-xl bg-[#0b2e33] text-white flex items-center justify-center font-bold">
                A
              </div>
              <h3 className="font-['Manrope'] font-bold text-lg text-[#0b2e33]">Real Estate Marketplace</h3>
              <p className="text-xs text-[#638487] leading-relaxed">
                Public marketplace for visitors to search, discover, buy, sell, and rent residential flats, commercial shops, plots, and corporate offices with verified agent representation.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#f8fbfb] border border-[#e3eded] space-y-3">
              <div className="size-10 rounded-xl bg-[#1d5b62] text-white flex items-center justify-center font-bold">
                B
              </div>
              <h3 className="font-['Manrope'] font-bold text-lg text-[#0b2e33]">Property Management System</h3>
              <p className="text-xs text-[#638487] leading-relaxed">
                Dedicated workspace for landlords and property management companies to track multiple buildings, units (A-101, A-102), tenant CNIC records, monthly rent generation, cash & bank transfers, and maintenance work orders.
              </p>
            </div>
          </div>
        </div>

        {/* Karachi Landlord Practical Use Case */}
        <div className="bg-gradient-to-br from-[#072428] to-[#0f373d] text-white p-8 sm:p-12 rounded-3xl shadow-xl space-y-6">
          <span className="text-xs font-bold uppercase tracking-wider text-[#8fe2eb]">Practical Use-Case</span>
          <h2 className="font-['Manrope'] text-2xl sm:text-3xl font-extrabold">
            The Karachi Landlord Reality
          </h2>
          <p className="text-sm sm:text-base text-[#b1d2d5] leading-relaxed">
            Suppose a landlord in Karachi owns 3 apartment buildings, 25 residential flats, and 8 commercial shops on Tariq Road.
          </p>
          <p className="text-sm sm:text-base text-[#b1d2d5] leading-relaxed">
            ESTAVO gives that landlord immediate real-time answers:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {[
              'Kitni properties hain aur kitne units occupied hain?',
              'Kis tenant ka rent pending hai aur kitna overdue balance hai?',
              'Is month kitni rental income aai after K-Electric and maintenance?',
              'Kis rental agreement ki expiry date kareeb aa rahi hai?',
            ].map((q, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.06] border border-white/10 text-xs text-[#dcecee]">
                <CheckCircle2 size={16} className="text-[#8fe2eb] shrink-0" />
                <span>{q}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Roles Breakdown */}
        <div className="bg-white p-8 sm:p-12 rounded-3xl border border-[#e3eded] shadow-sm space-y-6">
          <span className="text-xs font-bold uppercase tracking-wider text-[#41767d]">Roles & Permissions</span>
          <h2 className="font-['Manrope'] text-2xl sm:text-3xl font-extrabold text-[#0b2e33]">
            Dedicated Dashboards for Every Stakeholder
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {[
              {
                title: '1. Owner / Landlord',
                desc: 'Full visibility over portfolio income, tenant occupancy, expense ledgers, and operational reports.',
              },
              {
                title: '2. Property Manager',
                desc: 'Assigned by the owner to log rent collections, handle check-ins, oversee inspections, and supervise staff.',
              },
              {
                title: '3. Maintenance Staff',
                desc: 'Assigned repair work orders (plumbing, electrical, AC) with progress updates and material expense logging.',
              },
              {
                title: '4. Tenant / Resident',
                desc: 'Personal portal to view rent due dates, download official PDF rent receipts, and submit maintenance tickets.',
              },
            ].map((role, idx) => (
              <div key={idx} className="p-5 rounded-2xl bg-[#f8fbfb] border border-[#e3eded]">
                <h4 className="font-['Manrope'] font-bold text-base text-[#0b2e33]">{role.title}</h4>
                <p className="text-xs text-[#638487] mt-1.5 leading-relaxed">{role.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center py-6">
          <Link
            to="/signup"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-[#0b2e33] text-white font-bold text-sm hover:bg-[#15464c] transition shadow-lg"
          >
            Create Your Account Today <ArrowRight size={16} />
          </Link>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
