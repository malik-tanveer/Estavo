import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, Mail, Phone, MapPin, ShieldCheck, ArrowRight } from 'lucide-react';
import Brand from '../Brand';

export default function PublicFooter() {
  return (
    <footer className="bg-[#082226] text-[#b8d1d4] border-t border-white/10">
      {/* Top CTA Banner */}
      <div className="border-b border-white/10 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#72c2cb]">Manage Properties. Simplify Living.</span>
            <h3 className="font-['Manrope'] text-2xl sm:text-3xl font-bold text-white mt-1">
              Ready to transform your real estate & rental operations?
            </h3>
            <p className="text-sm text-[#93b3b6] mt-2 max-w-xl">
              Join property owners, agencies, and tenants managing their properties with ESTAVO by SOFOTONIC.
            </p>
          </div>
          <div className="flex gap-3 shrink-0">
            <Link
              to="/signup"
              className="px-6 py-3.5 rounded-xl bg-[#98dbe3] text-[#082226] font-bold text-sm hover:bg-white transition flex items-center gap-2"
            >
              Get Started Free <ArrowRight size={16} />
            </Link>
            <Link
              to="/contact"
              className="px-6 py-3.5 rounded-xl border border-white/20 text-white font-semibold text-sm hover:bg-white/10 transition"
            >
              Book a Demo
            </Link>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
        <div className="lg:col-span-2">
          <Brand light />
          <p className="mt-4 text-sm leading-relaxed text-[#93b3b6] max-w-sm">
            ESTAVO is a complete Real Estate Marketplace + Property Management SaaS by <strong>SOFOTONIC</strong>. Designed for property owners, landlords, agents, managers, and tenants across Pakistan and globally.
          </p>
          <div className="mt-6 space-y-2 text-xs text-[#8aa8ab]">
            <div className="flex items-center gap-2.5">
              <MapPin size={15} className="text-[#98dbe3]" /> Shahrah-e-Faisal, Karachi, Pakistan
            </div>
            <div className="flex items-center gap-2.5">
              <Mail size={15} className="text-[#98dbe3]" /> support@estavo.sofotonic.com
            </div>
            <div className="flex items-center gap-2.5">
              <Phone size={15} className="text-[#98dbe3]" /> +92 (21) 3456-7890
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-['Manrope'] text-sm font-bold text-white uppercase tracking-wider mb-4">Marketplace</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/buy" className="hover:text-white transition">Buy Properties</Link></li>
            <li><Link to="/rent" className="hover:text-white transition">Rental Apartments</Link></li>
            <li><Link to="/commercial" className="hover:text-white transition">Commercial Shops & Offices</Link></li>
            <li><Link to="/buy?category=Land" className="hover:text-white transition">Plots & Land</Link></li>
            <li><Link to="/sell" className="hover:text-white transition">List Your Property</Link></li>
            <li><Link to="/agents" className="hover:text-white transition">Find Verified Agents</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-['Manrope'] text-sm font-bold text-white uppercase tracking-wider mb-4">Management SaaS</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/app" className="hover:text-white transition">Landlord Dashboard</Link></li>
            <li><Link to="/app/properties" className="hover:text-white transition">Building & Unit Tracking</Link></li>
            <li><Link to="/app/tenants" className="hover:text-white transition">Tenant Records</Link></li>
            <li><Link to="/app/finance" className="hover:text-white transition">Rent Invoicing & Receipts</Link></li>
            <li><Link to="/app/maintenance" className="hover:text-white transition">Maintenance Requests</Link></li>
            <li><Link to="/app/reports" className="hover:text-white transition">Financial Analytics</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-['Manrope'] text-sm font-bold text-white uppercase tracking-wider mb-4">Company & Legal</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/about" className="hover:text-white transition">About ESTAVO</Link></li>
            <li><Link to="/about#sofotonic" className="hover:text-white transition">SOFOTONIC</Link></li>
            <li><Link to="/contact" className="hover:text-white transition">Contact & Support</Link></li>
            <li><Link to="/privacy" className="hover:text-white transition">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-white transition">Terms of Service</Link></li>
          </ul>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-white/10 py-6 px-4 sm:px-6 lg:px-8 text-xs text-[#719093] flex flex-col sm:flex-row items-center justify-between gap-3 max-w-7xl mx-auto">
        <p>© {new Date().getFullYear()} ESTAVO. A Product of SOFOTONIC. All rights reserved.</p>
        <div className="flex items-center gap-4">
          <span>Enterprise Grade Security</span>
          <span>•</span>
          <span>Real-time Financial Ledger</span>
        </div>
      </div>
    </footer>
  );
}
