import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Globe, Plus, Mail, Phone, Calendar, ArrowRight, CheckCircle2 } from 'lucide-react';
import api from '../../api/client';

export default function MarketplaceManagementPage() {
  const [listings, setListings] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [activeTab, setActiveTab] = useState('listings'); // listings, inquiries
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [lRes, inqRes] = await Promise.all([
          api.getListings(),
          api.getInquiries().catch(() => ({ inquiries: [] })),
        ]);
        setListings(lRes.listings || []);
        setInquiries(inqRes.inquiries || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#477a80]">MARKETPLACE PORTAL</span>
          <h1 className="font-['Manrope'] text-2xl sm:text-3xl font-extrabold text-[#0b2e33] mt-0.5">
            Listings & Inquiries
          </h1>
          <p className="text-xs text-[#6e8e92]">
            Manage public listings, buyer leads, and viewing requests
          </p>
        </div>

        <Link
          to="/sell"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0b2e33] text-white text-xs font-bold hover:bg-[#15464c] transition shadow-sm"
        >
          <Plus size={15} /> Create Listing
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#e2eded] gap-2">
        <button
          onClick={() => setActiveTab('listings')}
          className={`px-4 py-2.5 font-bold text-xs transition border-b-2 ${
            activeTab === 'listings' ? 'border-[#0b2e33] text-[#0b2e33]' : 'border-transparent text-[#6e8f93]'
          }`}
        >
          Published Listings ({listings.length})
        </button>
        <button
          onClick={() => setActiveTab('inquiries')}
          className={`px-4 py-2.5 font-bold text-xs transition border-b-2 ${
            activeTab === 'inquiries' ? 'border-[#0b2e33] text-[#0b2e33]' : 'border-transparent text-[#6e8f93]'
          }`}
        >
          Buyer Inquiries ({inquiries.length})
        </button>
      </div>

      {activeTab === 'listings' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map((item) => (
            <div key={item._id} className="bg-white rounded-2xl border border-[#e2eded] overflow-hidden shadow-sm flex flex-col justify-between">
              <div className="p-5 space-y-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#eaf4f4] text-[#2c6268]">
                  {item.purpose}
                </span>
                <h3 className="font-['Manrope'] font-bold text-base text-[#0b2e33] line-clamp-1">{item.title}</h3>
                <p className="text-xs text-[#719195]">{item.city} • {item.propertyType}</p>
                <div className="font-['Manrope'] font-extrabold text-lg text-[#0b2e33] pt-2">
                  Rs. {Number(item.price).toLocaleString()}
                </div>
              </div>
              <div className="p-4 bg-[#f8fbfb] border-t border-[#edf3f3] flex justify-between items-center text-xs">
                <span className="text-emerald-600 font-bold">● Published</span>
                <Link to={`/property/${item._id}`} className="font-bold text-[#0b2e33] inline-flex items-center gap-1">
                  View Public <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'inquiries' && (
        <div className="bg-white rounded-3xl border border-[#e2eded] overflow-hidden shadow-sm">
          {inquiries.length > 0 ? (
            <div className="divide-y divide-[#edf3f3]">
              {inquiries.map((inq) => (
                <div key={inq._id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                  <div className="space-y-1">
                    <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-700 font-bold text-[10px]">
                      {inq.status}
                    </span>
                    <h4 className="font-bold text-sm text-[#0b2e33]">{inq.senderName}</h4>
                    <p className="text-[#597a7e]">{inq.message}</p>
                    <div className="text-[11px] text-[#78999d] flex items-center gap-3 pt-1">
                      <span>Listing: <b>{inq.listingTitle}</b></span>
                      <span>Phone: {inq.senderPhone}</span>
                      <span>Email: {inq.senderEmail}</span>
                    </div>
                  </div>

                  <div className="flex gap-2 shrink-0">
                    <a
                      href={`tel:${inq.senderPhone}`}
                      className="px-3 py-1.5 rounded-xl border border-[#d6e5e6] font-bold text-[#1d5257] hover:bg-[#f6f9f9]"
                    >
                      Call Lead
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 text-xs text-[#719295]">No buyer inquiries received yet.</div>
          )}
        </div>
      )}
    </div>
  );
}
