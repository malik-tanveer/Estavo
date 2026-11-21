import React, { useState } from 'react';
import { ShieldCheck, UserCheck, Wrench, Home, Briefcase, CheckCircle2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const rolesData = [
  {
    id: 'owner',
    title: 'Owner / Landlord',
    tag: 'Portfolio & Wealth Management',
    icon: ShieldCheck,
    headline: 'Total clarity over properties, rental cash flow, and net yield.',
    description:
      'Manage multiple residential apartment buildings, commercial plazas, and individual flats. Instantly answer: How many units are occupied? Kis tenant ka rent pending hai? Kis property par kitna expense hua?',
    features: [
      'Complete Building & Unit occupancy breakdown (A-101, A-102)',
      'Real-time rent collection ledger with Cash & Bank transfer logging',
      'Net rental income reports after utility & maintenance expenses',
      'Rental agreement renewal and security deposit alerts',
    ],
    mockup: {
      stat1: 'Rs. 1,280,000',
      label1: 'Monthly Rent Collected',
      stat2: '92% Occupancy',
      label2: '31 of 34 Units Rented',
      stat3: 'Rs. 72,500',
      label3: 'Outstanding Rent',
    },
  },
  {
    id: 'manager',
    title: 'Property Manager',
    tag: 'Operations & Tenant Relations',
    icon: UserCheck,
    headline: 'Assigned buildings, routine rent collection, and inspections.',
    description:
      'Designed for on-ground managers assigned by the landlord to oversee day-to-day operations, log manual cash payments, coordinate tenant check-ins, and inspect vacant flats.',
    features: [
      'Access restricted only to landlord-assigned buildings and units',
      'Record full and partial tenant payments with receipt issuance',
      'Schedule routine property condition inspections and checklists',
      'Assign repair jobs directly to verified vendors and maintenance staff',
    ],
    mockup: {
      stat1: '3 Buildings',
      label1: 'Assigned to You',
      stat2: '14 Payments',
      label2: 'Recorded this week',
      stat3: '2 Open Tickets',
      label3: 'Awaiting inspection',
    },
  },
  {
    id: 'tenant',
    title: 'Tenant / Resident',
    tag: 'Self-Service Portal',
    icon: Home,
    headline: 'Effortless rent tracking, instant receipts, and repair requests.',
    description:
      'Tenants log in to their private portal to see their exact monthly rent breakdown, due dates, download official PDF rent receipts, and submit maintenance tickets with photos.',
    features: [
      'Dedicated view: My Building, My Flat (A-101), Monthly Rent due date',
      'Historical payment ledger with downloadable PDF tax receipts',
      'Submit maintenance requests (plumbing, electrical, AC) with photos',
      'Direct contact info for building supervisor and management',
    ],
    mockup: {
      stat1: 'Unit A-101',
      label1: 'Al-Razi Heights, Gulshan',
      stat2: 'Rs. 35,000',
      label2: 'Rent Due: 10th of every month',
      stat3: 'All Paid',
      label3: 'Zero pending balance',
    },
  },
  {
    id: 'staff',
    title: 'Maintenance Staff',
    tag: 'Field Operations & Work Orders',
    icon: Wrench,
    headline: 'Job assignments, work order statuses, and completion notes.',
    description:
      'For electricians, plumbers, HVAC technicians, and building staff to see assigned jobs, update progress in real-time, record materials cost, and upload completion proofs.',
    features: [
      'Mobile-friendly work order list sorted by urgency (Emergency / High / Medium)',
      'Update status: Assigned → In Progress → Completed',
      'Log replacement parts & materials cost for landlord accounting',
      'Attach after-repair photos for tenant sign-off',
    ],
    mockup: {
      stat1: '4 Active Jobs',
      label1: 'Assigned Today',
      stat2: 'Plumbing & AC',
      label2: 'Primary tasks',
      stat3: '98% Resolved',
      label3: '30-day completion rate',
    },
  },
  {
    id: 'agent',
    title: 'Real Estate Agent',
    tag: 'Marketplace & Leads Pipeline',
    icon: Briefcase,
    headline: 'Listings distribution, buyer inquiries, and viewing schedules.',
    description:
      'Create verified listings on the ESTAVO marketplace, receive direct buyer and tenant inquiries, track viewing appointments, and manage client follow-ups.',
    features: [
      'Publish properties for Sale, Rent, or Commercial Lease',
      'Integrated lead inquiry management with buyer contact info',
      'Schedule on-site property viewings and client notes',
      'Verified agent badge and public profile',
    ],
    mockup: {
      stat1: '18 Active Listings',
      label1: 'Published on Marketplace',
      stat2: '42 Inquiries',
      label2: 'This month',
      stat3: '7 Viewings',
      label3: 'Scheduled this week',
    },
  },
];

export default function RoleSwitcherShowcase() {
  const [activeTab, setActiveTab] = useState('owner');
  const activeRole = rolesData.find((r) => r.id === activeTab) || rolesData[0];
  const IconComponent = activeRole.icon;

  return (
    <div className="bg-white rounded-3xl border border-[#e3eded] p-6 sm:p-10 shadow-xl">
      <div className="text-center max-w-2xl mx-auto mb-8">
        <span className="text-xs font-bold uppercase tracking-widest text-[#407a81]">
          Unified Real Estate Ecosystem
        </span>
        <h2 className="font-['Manrope'] text-2xl sm:text-4xl font-extrabold text-[#0b2e33] mt-2">
          One Platform. Tailored for Every Role.
        </h2>
        <p className="text-sm text-[#66878b] mt-2">
          Click any role below to preview how ESTAVO simplifies their day-to-day operations.
        </p>
      </div>

      {/* Role Tabs Pill Switcher */}
      <div className="flex flex-wrap justify-center gap-2 mb-10">
        {rolesData.map((role) => {
          const Icon = role.icon;
          const isActive = role.id === activeTab;
          return (
            <button
              key={role.id}
              onClick={() => setActiveTab(role.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all ${
                isActive
                  ? 'bg-[#0b2e33] text-white shadow-md scale-105'
                  : 'bg-[#f3f8f8] text-[#55767a] hover:bg-[#e7f1f1] hover:text-[#0b2e33]'
              }`}
            >
              <Icon size={16} />
              {role.title}
            </button>
          );
        })}
      </div>

      {/* Role Card Display */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#f8fbfb] p-6 sm:p-8 rounded-2xl border border-[#e4eded]">
        {/* Left: Description & Features */}
        <div className="lg:col-span-7 space-y-5">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-[#e3f2f3] text-[#2c656b]">
              <IconComponent size={22} />
            </span>
            <div>
              <span className="text-xs font-bold text-[#4c8187] uppercase tracking-wider">{activeRole.tag}</span>
              <h3 className="font-['Manrope'] text-xl sm:text-2xl font-bold text-[#0b2e33]">
                {activeRole.headline}
              </h3>
            </div>
          </div>

          <p className="text-sm text-[#658488] leading-relaxed">
            {activeRole.description}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {activeRole.features.map((feat, i) => (
              <div key={i} className="flex items-start gap-2 text-xs text-[#31575b] font-medium">
                <CheckCircle2 size={16} className="text-[#3c8c94] shrink-0 mt-0.5" />
                <span>{feat}</span>
              </div>
            ))}
          </div>

          <div className="pt-4">
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0b2e33] text-white font-bold text-xs hover:bg-[#15464c] transition"
            >
              Experience the {activeRole.title} Dashboard <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* Right: Interactive Role Dashboard Preview Mockup */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-[#dde9ea] shadow-md space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#eef4f4]">
            <div className="flex items-center gap-2">
              <span className="size-3 rounded-full bg-[#3c8c94] animate-pulse" />
              <span className="font-['Manrope'] font-bold text-xs text-[#0b2e33] uppercase">
                {activeRole.title} Active View
              </span>
            </div>
            <span className="text-[10px] bg-[#eef7f8] text-[#33686d] px-2 py-0.5 rounded-md font-semibold">
              Live Demo
            </span>
          </div>

          <div className="space-y-3">
            <div className="p-3.5 rounded-xl bg-[#f8fbfb] border border-[#eaf1f1] flex justify-between items-center">
              <div>
                <div className="text-[11px] text-[#719093] font-medium">{activeRole.mockup.label1}</div>
                <div className="font-['Manrope'] font-extrabold text-lg text-[#0b2e33] mt-0.5">
                  {activeRole.mockup.stat1}
                </div>
              </div>
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">Live</span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#f8fbfb] border border-[#eaf1f1] flex justify-between items-center">
              <div>
                <div className="text-[11px] text-[#719093] font-medium">{activeRole.mockup.label2}</div>
                <div className="font-['Manrope'] font-extrabold text-lg text-[#0b2e33] mt-0.5">
                  {activeRole.mockup.stat2}
                </div>
              </div>
              <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-md">Realtime</span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#f8fbfb] border border-[#eaf1f1] flex justify-between items-center">
              <div>
                <div className="text-[11px] text-[#719093] font-medium">{activeRole.mockup.label3}</div>
                <div className="font-['Manrope'] font-extrabold text-lg text-[#0b2e33] mt-0.5">
                  {activeRole.mockup.stat3}
                </div>
              </div>
              <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2 py-1 rounded-md">Verified</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
