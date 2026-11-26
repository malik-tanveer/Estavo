import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Home,
  Briefcase,
  ShieldCheck,
  TrendingUp,
  Users,
  CheckCircle2,
  ArrowRight,
  Clock,
  Sparkles,
  Search,
  FileText,
  DollarSign,
  Wrench,
  MapPin,
} from 'lucide-react';
import PublicNavbar from '../../components/layout/PublicNavbar';
import PublicFooter from '../../components/layout/PublicFooter';
import PropertySearchBar from '../../components/marketplace/PropertySearchBar';
import PropertyCard from '../../components/marketplace/PropertyCard';
import RoleSwitcherShowcase from '../../components/home/RoleSwitcherShowcase';
import RentYieldCalculator from '../../components/calculator/RentYieldCalculator';
import api from '../../api/client';

export default function HomePage() {
  const [featuredListings, setFeaturedListings] = useState([]);
  const [loadingListings, setLoadingListings] = useState(true);

  useEffect(() => {
    async function fetchFeatured() {
      try {
        const res = await api.getListings({ featured: 'true' });
        setFeaturedListings(res.listings?.slice(0, 3) || []);
      } catch (err) {
        console.warn('Could not fetch featured listings:', err);
      } finally {
        setLoadingListings(false);
      }
    }
    fetchFeatured();
  }, []);

  return (
    <div className="min-h-screen bg-[#f5f8f8] text-[#18393d] flex flex-col">
      <PublicNavbar />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden bg-gradient-to-b from-[#072428] via-[#0b2e33] to-[#144248] text-white pt-16 pb-24 sm:pt-24 sm:pb-32 px-4 sm:px-6 lg:px-8">
          {/* Subtle Background Glows */}
          <div className="absolute top-0 right-1/4 size-96 bg-[#8fe2eb]/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-10 left-10 size-80 bg-[#1e6f79]/20 rounded-full blur-2xl pointer-events-none" />

          <div className="max-w-7xl mx-auto relative z-10">
            <div className="text-center max-w-4xl mx-auto">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-bold uppercase tracking-wider text-[#98e2ea] mb-6 backdrop-blur-sm">
                <Sparkles size={14} /> SOFOTONIC PRESENTS ESTAVO
              </span>

              <h1 className="font-['Manrope'] text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.1]">
                Manage Properties. <br className="hidden sm:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#98e2ea] to-[#e4f8f9]">
                  Simplify Living.
                </span>
              </h1>

              <p className="mt-6 text-base sm:text-xl text-[#b7d4d7] leading-relaxed max-w-2xl mx-auto">
                The complete real estate ecosystem. Discover, buy, sell, and rent properties — while managing buildings, units, tenants, rent ledger, and maintenance on one unified platform.
              </p>

              {/* Quick Action Badges */}
              <div className="mt-8 flex flex-wrap justify-center gap-3 text-xs text-[#a0c5c8]">
                <span className="flex items-center gap-1.5 bg-white/[0.06] px-3.5 py-1.5 rounded-full border border-white/10">
                  <Building2 size={14} className="text-[#98e2ea]" /> Multi-Building & Unit Tracking
                </span>
                <span className="flex items-center gap-1.5 bg-white/[0.06] px-3.5 py-1.5 rounded-full border border-white/10">
                  <DollarSign size={14} className="text-[#98e2ea]" /> Automated Rent & PDF Receipts
                </span>
                <span className="flex items-center gap-1.5 bg-white/[0.06] px-3.5 py-1.5 rounded-full border border-white/10">
                  <ShieldCheck size={14} className="text-[#98e2ea]" /> 4-Role Permission Portals
                </span>
              </div>
            </div>

            {/* Large Search Bar */}
            <div className="mt-12 max-w-5xl mx-auto">
              <PropertySearchBar />
            </div>

            {/* Quick Metrics Bar */}
            <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto text-center">
              {[
                { number: '100%', label: 'Database Driven Records' },
                { number: 'Rs. 4.8M+', label: 'Monthly Rent Tracked' },
                { number: '4 Roles', label: 'Owner, Manager, Staff, Tenant' },
                { number: '0 Paperwork', label: '1-Click PDF Receipts' },
              ].map((stat, i) => (
                <div key={i} className="p-4 rounded-2xl bg-white/[0.05] border border-white/10 backdrop-blur-sm">
                  <div className="font-['Manrope'] text-2xl sm:text-3xl font-extrabold text-[#98e2ea]">
                    {stat.number}
                  </div>
                  <div className="text-xs text-[#a4c7ca] mt-1 font-medium">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURED MARKETPLACE PROPERTIES */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#41767d]">
                Verified Marketplace
              </span>
              <h2 className="font-['Manrope'] text-3xl font-extrabold text-[#0b2e33] mt-1">
                Featured Properties in Karachi & Pakistan
              </h2>
              <p className="text-sm text-[#66878b] mt-1">
                Explore handpicked residential apartments, commercial plazas, and investment plots.
              </p>
            </div>
            <Link
              to="/buy"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0b2e33] hover:text-[#18535a] transition"
            >
              Browse All Listings <ArrowRight size={16} />
            </Link>
          </div>

          {loadingListings ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-80 bg-white rounded-2xl animate-pulse border border-[#e3eded]" />
              ))}
            </div>
          ) : featuredListings.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredListings.map((listing) => (
                <PropertyCard key={listing._id} listing={listing} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white rounded-2xl border border-[#e3eded]">
              <p className="text-sm text-[#749093]">No featured properties listed currently.</p>
              <Link to="/buy" className="mt-3 inline-block font-bold text-sm text-[#0b2e33]">
                View All Marketplace Properties →
              </Link>
            </div>
          )}
        </section>

        {/* PROPERTY CATEGORIES GRID */}
        <section className="py-16 bg-[#eef5f5] px-4 sm:px-6 lg:px-8 border-y border-[#e2edee]">
          <div className="max-w-7xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="text-xs font-bold uppercase tracking-widest text-[#41767d]">Property Categories</span>
              <h2 className="font-['Manrope'] text-3xl font-extrabold text-[#0b2e33] mt-1">
                Find exactly what fits your property goal
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { label: 'Residential Flats', count: '120+ Listings', icon: Home, to: '/rent?propertyType=Apartment' },
                { label: 'Luxury Houses', count: '45+ Listings', icon: Building2, to: '/buy?propertyType=House' },
                { label: 'Commercial Shops', count: '38+ Listings', icon: Briefcase, to: '/commercial?propertyType=Shop' },
                { label: 'Corporate Offices', count: '29+ Listings', icon: Building2, to: '/commercial?propertyType=Office' },
                { label: 'Plots & Land', count: '60+ Plots', icon: MapPin, to: '/buy?category=Land' },
                { label: 'Warehouses', count: '14+ Units', icon: Building2, to: '/commercial?propertyType=Warehouse' },
              ].map((cat, i) => {
                const Icon = cat.icon;
                return (
                  <Link
                    key={i}
                    to={cat.to}
                    className="group bg-white p-5 rounded-2xl border border-[#dfecee] hover:border-[#387e85] hover:shadow-lg transition-all text-center flex flex-col items-center justify-center"
                  >
                    <div className="size-12 rounded-xl bg-[#eaf4f4] group-hover:bg-[#0b2e33] text-[#2c6368] group-hover:text-white transition flex items-center justify-center mb-3">
                      <Icon size={22} />
                    </div>
                    <span className="font-['Manrope'] font-bold text-sm text-[#0b2e33] group-hover:text-[#18535a]">
                      {cat.label}
                    </span>
                    <span className="text-[11px] text-[#749295] mt-1">{cat.count}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4 ROLES INTERACTIVE TOGGLE SHOWCASE */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <RoleSwitcherShowcase />
        </section>

        {/* PAKISTAN LANDLORD CASE STUDY (Gulshan, Clifton, Tariq Road) */}
        <section className="py-16 bg-white border-y border-[#e5eded] px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-4">
              <span className="text-xs font-bold uppercase tracking-widest text-[#41767d]">
                The Core Problem ESTAVO Solves
              </span>
              <h2 className="font-['Manrope'] text-3xl sm:text-4xl font-extrabold text-[#0b2e33] leading-tight">
                Designed for the Realities of Landlords in Pakistan.
              </h2>
              <p className="text-sm sm:text-base text-[#618084] leading-relaxed">
                Suppose a landlord in Karachi owns <strong>3 apartment buildings</strong> (e.g. in Gulshan-e-Iqbal and Clifton), <strong>25 residential flats</strong>, and <strong>8 commercial shops</strong> on Tariq Road.
              </p>
              <p className="text-sm sm:text-base text-[#618084] leading-relaxed">
                Until now, they had to manually maintain notebook diaries, chase WhatsApp receipts, track water tanker expenses, and guess whose rent was pending.
              </p>

              <div className="space-y-3 pt-2">
                {[
                  'Kitni properties hain aur kitne units occupied hain?',
                  'Kis tenant ka rent pending hai aur kitni overdue late fees hain?',
                  'Is month kitni net rental income aai after K-Electric & maintenance?',
                  'Kis agreement ki expiry aa rahi hai so notice timely diya jaye?',
                ].map((question, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-3 rounded-xl bg-[#f5f9f9] border border-[#e3eded]">
                    <span className="size-6 rounded-full bg-[#0b2e33] text-white text-xs font-bold flex items-center justify-center shrink-0">
                      0{idx + 1}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-[#1a4146]">{question}</span>
                  </div>
                ))}
              </div>

              <div className="pt-4">
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0b2e33] text-white font-bold text-sm hover:bg-[#15464c] transition"
                >
                  Manage Your Properties Like This <ArrowRight size={16} />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-3xl overflow-hidden border border-[#d6e5e6] shadow-2xl bg-[#072428] text-white p-6 sm:p-8 space-y-6">
                <div className="flex justify-between items-center pb-4 border-b border-white/10">
                  <div>
                    <span className="text-xs font-bold text-[#8fe2eb]">PORTFOLIO OVERVIEW</span>
                    <h3 className="font-['Manrope'] text-xl font-bold">Al-Razi Property Holdings</h3>
                    <p className="text-xs text-[#8ab2b6]">Karachi, Pakistan</p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
                    Live System
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 rounded-xl bg-white/[0.05] border border-white/10">
                    <span className="text-xs text-[#9bbec1]">Active Buildings</span>
                    <div className="font-['Manrope'] text-2xl font-extrabold text-[#98e2ea] mt-1">3 Buildings</div>
                    <p className="text-[11px] text-[#7da3a6] mt-0.5">Gulshan, Clifton, Tariq Rd</p>
                  </div>

                  <div className="p-4 rounded-xl bg-white/[0.05] border border-white/10">
                    <span className="text-xs text-[#9bbec1]">Total Units</span>
                    <div className="font-['Manrope'] text-2xl font-extrabold text-white mt-1">33 Units</div>
                    <p className="text-[11px] text-[#7da3a6] mt-0.5">25 Flats + 8 Shops</p>
                  </div>

                  <div className="p-4 rounded-xl bg-white/[0.05] border border-white/10">
                    <span className="text-xs text-[#9bbec1]">Monthly Rent Invoiced</span>
                    <div className="font-['Manrope'] text-xl font-extrabold text-white mt-1">Rs. 1,280,000</div>
                    <p className="text-[11px] text-emerald-400 mt-0.5">88% Collection Rate</p>
                  </div>

                  <div className="p-4 rounded-xl bg-white/[0.05] border border-white/10">
                    <span className="text-xs text-[#9bbec1]">Pending Rent</span>
                    <div className="font-['Manrope'] text-xl font-extrabold text-[#f7b764] mt-1">Rs. 72,500</div>
                    <p className="text-[11px] text-[#f7b764] mt-0.5">2 Invoices Overdue</p>
                  </div>
                </div>

                {/* Sample Unit List */}
                <div className="space-y-2 pt-2">
                  <span className="text-xs font-bold text-[#8bb4b8] uppercase tracking-wider">Live Units Sample</span>
                  {[
                    { unit: 'A-101', type: '2 Bedroom Flat', rent: 'Rs. 35,000', status: 'Paid', statusClass: 'text-emerald-400 bg-emerald-500/10' },
                    { unit: 'A-102', type: '3 Bedroom Flat', rent: 'Rs. 50,000', status: 'Partially Paid', statusClass: 'text-blue-400 bg-blue-500/10' },
                    { unit: 'A-103', type: '2 Bedroom Flat', rent: 'Rs. 32,000', status: 'Vacant', statusClass: 'text-gray-300 bg-white/10' },
                    { unit: 'A-104', type: 'Commercial Shop', rent: 'Rs. 45,000', status: 'Overdue', statusClass: 'text-amber-400 bg-amber-500/10' },
                  ].map((row, i) => (
                    <div key={i} className="flex justify-between items-center p-2.5 rounded-lg bg-white/[0.03] text-xs">
                      <div>
                        <b>{row.unit}</b> <span className="text-[#8ab3b7]">({row.type})</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span>{row.rent}</span>
                        <span className={`px-2 py-0.5 rounded font-bold ${row.statusClass}`}>{row.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* INTERACTIVE CALCULATOR */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <RentYieldCalculator />
        </section>

        {/* HOW IT WORKS */}
        <section className="py-16 bg-white border-y border-[#e5eded] px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-xs font-bold uppercase tracking-widest text-[#41767d]">Step-by-Step Workflow</span>
              <h2 className="font-['Manrope'] text-3xl font-extrabold text-[#0b2e33] mt-1">
                How ESTAVO Streamlines Your Rentals
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  step: '01',
                  title: 'Add Buildings & Units',
                  desc: 'Input your apartment building, commercial plaza, or house. Set unit numbers (e.g. A-101, A-102), floor numbers, and default monthly rents.',
                  icon: Building2,
                },
                {
                  step: '02',
                  title: 'Onboard Tenants & Leases',
                  desc: 'Register tenants with CNIC, emergency contact, move-in date, and security deposit. Unit status switches to Occupied automatically.',
                  icon: Users,
                },
                {
                  step: '03',
                  title: 'Generate Rent & Track Cashflow',
                  desc: 'Generate monthly invoices in 1-click. Log cash or bank transfers, issue official PDF receipts, and view real-time net operating income.',
                  icon: DollarSign,
                },
              ].map((item, i) => {
                const Icon = item.icon;
                return (
                  <div key={i} className="p-8 rounded-2xl bg-[#f8fbfb] border border-[#e4eded] relative flex flex-col justify-between">
                    <span className="font-['Manrope'] font-extrabold text-4xl text-[#397d84]/20 absolute top-6 right-6">
                      {item.step}
                    </span>
                    <div>
                      <div className="size-12 rounded-xl bg-[#e3f2f3] text-[#245d63] flex items-center justify-center mb-5">
                        <Icon size={24} />
                      </div>
                      <h3 className="font-['Manrope'] font-bold text-xl text-[#0b2e33] mb-2">{item.title}</h3>
                      <p className="text-sm text-[#66878b] leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* TESTIMONIALS */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-[#41767d]">Trusted Across Pakistan</span>
            <h2 className="font-['Manrope'] text-3xl font-extrabold text-[#0b2e33] mt-1">
              What Property Owners Say About ESTAVO
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                quote: 'Managing 24 flats in Gulshan used to be a nightmare of lost paper receipts. With ESTAVO, I generate all rent slips in 2 minutes and see overdue tenants instantly.',
                name: 'Haji Farooq Rabbani',
                role: 'Landlord, Gulshan-e-Iqbal, Karachi',
                avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
              },
              {
                quote: 'The tenant portal is brilliant. My tenants get digital PDF receipts immediately after bank transfer. Maintenance issues don’t wake me up at night anymore.',
                name: 'Suleman Mansha',
                role: 'Commercial Plaza Owner, Lahore',
                avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
              },
              {
                quote: 'As an agency managing properties for overseas Pakistani landlords, ESTAVO provides 100% audit transparency. Owners see their net income from Dubai in real-time.',
                name: 'Zahra Sheikh',
                role: 'Director, Prime Realty Consultants',
                avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80',
              },
            ].map((t, idx) => (
              <div key={idx} className="p-6 rounded-2xl bg-white border border-[#e3eded] shadow-sm flex flex-col justify-between">
                <p className="text-sm text-[#4f7074] leading-relaxed italic">"{t.quote}"</p>
                <div className="flex items-center gap-3 mt-6 pt-4 border-t border-[#edf3f3]">
                  <img src={t.avatar} alt={t.name} className="size-11 rounded-full object-cover" />
                  <div>
                    <h4 className="font-['Manrope'] font-bold text-sm text-[#0b2e33]">{t.name}</h4>
                    <p className="text-xs text-[#7d9b9e]">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
