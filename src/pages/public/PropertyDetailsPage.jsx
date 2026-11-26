import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Bed,
  Bath,
  Maximize2,
  MapPin,
  Calendar,
  ShieldCheck,
  Phone,
  Mail,
  Send,
  CheckCircle,
  Building2,
  Share2,
  Heart,
  ArrowLeft,
} from 'lucide-react';
import PublicNavbar from '../../components/layout/PublicNavbar';
import PublicFooter from '../../components/layout/PublicFooter';
import PropertyCard from '../../components/marketplace/PropertyCard';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function PropertyDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [listing, setListing] = useState(null);
  const [agent, setAgent] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);

  // Inquiry form
  const [inquiryName, setInquiryName] = useState(user?.name || '');
  const [inquiryEmail, setInquiryEmail] = useState(user?.email || '');
  const [inquiryPhone, setInquiryPhone] = useState(user?.phone || '');
  const [inquiryMessage, setInquiryMessage] = useState('Hello, I am interested in this property and would like to schedule a viewing.');
  const [viewingDate, setViewingDate] = useState('');
  const [inquirySent, setInquirySent] = useState(false);
  const [inquiryBusy, setInquiryBusy] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    async function loadData() {
      setLoading(true);
      try {
        const res = await api.getListing(id);
        setListing(res.listing);
        setAgent(res.agent);
        setSimilar(res.similar || []);
      } catch (err) {
        console.error('Failed to load listing:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  const handleInquiry = async (e) => {
    e.preventDefault();
    setInquiryBusy(true);
    try {
      await api.submitInquiry({
        listingId: id,
        senderName: inquiryName,
        senderEmail: inquiryEmail,
        senderPhone: inquiryPhone,
        message: inquiryMessage,
        scheduledViewingDate: viewingDate || null,
      });
      setInquirySent(true);
    } catch (err) {
      alert('Failed to send inquiry: ' + err.message);
    } finally {
      setInquiryBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f5f8f8] flex flex-col">
        <PublicNavbar />
        <div className="flex-1 flex items-center justify-center p-12">
          <div className="w-8 h-8 rounded-full border-2 border-[#0b2e33] border-t-transparent animate-spin" />
        </div>
        <PublicFooter />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen bg-[#f5f8f8] flex flex-col">
        <PublicNavbar />
        <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
          <Building2 size={48} className="text-[#6d9499] mb-3" />
          <h2 className="text-xl font-bold text-[#0b2e33]">Property Not Found</h2>
          <p className="text-sm text-[#749093] mt-1 mb-5">This listing may have been rented, sold, or unlisted.</p>
          <Link to="/buy" className="px-5 py-2.5 rounded-xl bg-[#0b2e33] text-white text-xs font-bold">
            Browse Other Properties
          </Link>
        </div>
        <PublicFooter />
      </div>
    );
  }

  const images = Array.isArray(listing.images) && listing.images.length > 0
    ? listing.images
    : ['https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80'];

  return (
    <div className="min-h-screen bg-[#f5f8f8] flex flex-col text-[#18393d]">
      <PublicNavbar />

      <main className="flex-1 py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        {/* Back Link */}
        <div className="mb-6">
          <Link
            to={listing.purpose === 'For Rent' ? '/rent' : '/buy'}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#456f74] hover:text-[#0b2e33] transition"
          >
            <ArrowLeft size={14} /> Back to Listings
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Main Info & Gallery (8 cols) */}
          <div className="lg:col-span-8 space-y-8">
            {/* Gallery */}
            <div className="space-y-3">
              <div className="relative aspect-[16/10] rounded-3xl overflow-hidden bg-[#e4eded] border border-[#e2edee] shadow-sm">
                <img
                  src={images[activeImage] || images[0]}
                  alt={listing.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4 flex gap-2">
                  <span className="px-3 py-1 rounded-xl bg-[#0b2e33] text-white font-bold text-xs shadow-md">
                    {listing.purpose}
                  </span>
                  {listing.featured && (
                    <span className="px-3 py-1 rounded-xl bg-[#f1ab34] text-white font-bold text-xs shadow-md">
                      Featured
                    </span>
                  )}
                </div>
              </div>

              {images.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImage(idx)}
                      className={`relative size-20 rounded-xl overflow-hidden border-2 transition shrink-0 ${
                        activeImage === idx ? 'border-[#0b2e33]' : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Header Details */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#e3eded] shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-[#edf3f3] pb-5">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#497c82]">
                    {listing.propertyType} • {listing.category}
                  </span>
                  <h1 className="font-['Manrope'] text-2xl sm:text-3xl font-extrabold text-[#0b2e33] mt-1">
                    {listing.title}
                  </h1>
                  <p className="flex items-center gap-1.5 text-sm text-[#6c8b8f] mt-1.5">
                    <MapPin size={15} className="text-[#4b7f85]" />
                    {listing.address}, {listing.city} {listing.area ? `(${listing.area})` : ''}
                  </p>
                </div>

                <div className="text-left sm:text-right shrink-0">
                  <span className="text-xs text-[#7d9ca0]">Asking Price</span>
                  <div className="font-['Manrope'] text-2xl sm:text-3xl font-extrabold text-[#0b2e33]">
                    Rs. {Number(listing.price).toLocaleString()}
                    {listing.purpose === 'For Rent' && <span className="text-xs font-normal text-[#6f8d90]"> / mo</span>}
                  </div>
                </div>
              </div>

              {/* Key Specs Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-3">
                {Number(listing.bedrooms) > 0 && (
                  <div className="p-3 rounded-2xl bg-[#f8fbfb] border border-[#e7f0f0] text-center">
                    <Bed size={20} className="mx-auto text-[#3b7c83] mb-1" />
                    <span className="block text-xs text-[#7b999d]">Bedrooms</span>
                    <b className="font-['Manrope'] text-base text-[#0b2e33]">{listing.bedrooms} Beds</b>
                  </div>
                )}
                {Number(listing.bathrooms) > 0 && (
                  <div className="p-3 rounded-2xl bg-[#f8fbfb] border border-[#e7f0f0] text-center">
                    <Bath size={20} className="mx-auto text-[#3b7c83] mb-1" />
                    <span className="block text-xs text-[#7b999d]">Bathrooms</span>
                    <b className="font-['Manrope'] text-base text-[#0b2e33]">{listing.bathrooms} Baths</b>
                  </div>
                )}
                {Number(listing.size) > 0 && (
                  <div className="p-3 rounded-2xl bg-[#f8fbfb] border border-[#e7f0f0] text-center">
                    <Maximize2 size={20} className="mx-auto text-[#3b7c83] mb-1" />
                    <span className="block text-xs text-[#7b999d]">Area Size</span>
                    <b className="font-['Manrope'] text-base text-[#0b2e33]">{listing.size} {listing.sizeUnit || 'Sq. Ft'}</b>
                  </div>
                )}
                {listing.furnishing && (
                  <div className="p-3 rounded-2xl bg-[#f8fbfb] border border-[#e7f0f0] text-center">
                    <Building2 size={20} className="mx-auto text-[#3b7c83] mb-1" />
                    <span className="block text-xs text-[#7b999d]">Furnishing</span>
                    <b className="font-['Manrope'] text-base text-[#0b2e33]">{listing.furnishing}</b>
                  </div>
                )}
              </div>

              {/* Description */}
              <div className="pt-4 border-t border-[#edf3f3]">
                <h3 className="font-['Manrope'] font-bold text-lg text-[#0b2e33] mb-2">Description</h3>
                <p className="text-sm text-[#5d7f83] leading-relaxed whitespace-pre-line">
                  {listing.description || 'No detailed description provided.'}
                </p>
              </div>

              {/* Amenities */}
              {Array.isArray(listing.amenities) && listing.amenities.length > 0 && (
                <div className="pt-4 border-t border-[#edf3f3]">
                  <h3 className="font-['Manrope'] font-bold text-lg text-[#0b2e33] mb-3">Features & Amenities</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {listing.amenities.map((amenity, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs font-semibold text-[#285256] p-2.5 rounded-xl bg-[#f6fafa] border border-[#e4eeef]">
                        <CheckCircle size={15} className="text-[#3c8c94] shrink-0" />
                        <span>{amenity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Similar Properties */}
            {similar.length > 0 && (
              <div className="space-y-4 pt-4">
                <h3 className="font-['Manrope'] font-bold text-xl text-[#0b2e33]">Similar Properties</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {similar.map((sim) => (
                    <PropertyCard key={sim._id} listing={sim} />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar: Agent Card & Contact Form (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Agent Info Card */}
            <div className="bg-white p-6 rounded-3xl border border-[#e3eded] shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <img
                  src={agent?.avatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80'}
                  alt={agent?.name || 'Agent'}
                  className="size-14 rounded-2xl object-cover ring-2 ring-[#e3eded]"
                />
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#457c82]">Listed By Agent</span>
                  <h4 className="font-['Manrope'] font-bold text-base text-[#0b2e33]">{agent?.name || 'Sara Siddiqui'}</h4>
                  <p className="text-xs text-[#709094]">{agent?.phone || '+92 333 4567890'}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <a
                  href={`tel:${agent?.phone || '+923334567890'}`}
                  className="py-2.5 rounded-xl border border-[#d8e6e7] font-bold text-xs text-[#1e4e54] text-center hover:bg-[#f3f8f8] transition flex items-center justify-center gap-1.5"
                >
                  <Phone size={14} /> Call Agent
                </a>
                <a
                  href={`mailto:${agent?.email || 'agent@estavo.com'}?subject=Inquiry%20for%20${encodeURIComponent(listing.title)}`}
                  className="py-2.5 rounded-xl bg-[#0b2e33] font-bold text-xs text-white text-center hover:bg-[#164a50] transition flex items-center justify-center gap-1.5"
                >
                  <Mail size={14} /> Email
                </a>
              </div>
            </div>

            {/* Inquiry & Schedule Viewing Form */}
            <div className="bg-white p-6 rounded-3xl border border-[#e3eded] shadow-sm space-y-4">
              <div>
                <span className="text-xs font-bold text-[#457c82] uppercase tracking-wider">Direct Inquiry</span>
                <h3 className="font-['Manrope'] font-bold text-lg text-[#0b2e33] mt-0.5">
                  Schedule Viewing or Ask Questions
                </h3>
              </div>

              {inquirySent ? (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-center space-y-2">
                  <CheckCircle size={32} className="mx-auto text-emerald-600" />
                  <h4 className="font-bold text-sm">Inquiry Submitted!</h4>
                  <p className="text-xs text-emerald-700 leading-relaxed">
                    The listing agent has received your request and will reach out to you directly.
                  </p>
                  <button
                    onClick={() => setInquirySent(false)}
                    className="text-xs font-bold text-emerald-900 underline mt-2"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleInquiry} className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[#739599] mb-1">Your Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Usman Tariq"
                      value={inquiryName}
                      onChange={(e) => setInquiryName(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[#739599] mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. usman@gmail.com"
                      value={inquiryEmail}
                      onChange={(e) => setInquiryEmail(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[#739599] mb-1">Phone / WhatsApp</label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. +92 300 1234567"
                      value={inquiryPhone}
                      onChange={(e) => setInquiryPhone(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[#739599] mb-1">Preferred Viewing Date (Optional)</label>
                    <input
                      type="date"
                      value={viewingDate}
                      onChange={(e) => setViewingDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[#739599] mb-1">Message</label>
                    <textarea
                      rows={3}
                      required
                      value={inquiryMessage}
                      onChange={(e) => setInquiryMessage(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={inquiryBusy}
                    className="w-full py-3 rounded-xl bg-[#0b2e33] text-white font-bold text-xs hover:bg-[#164a50] transition flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
                  >
                    <Send size={14} /> {inquiryBusy ? 'Sending...' : 'Send Inquiry'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
