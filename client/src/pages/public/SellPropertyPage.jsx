import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, CheckCircle2, ArrowRight, Upload, Sparkles } from 'lucide-react';
import PublicNavbar from '../../components/layout/PublicNavbar';
import PublicFooter from '../../components/layout/PublicFooter';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function SellPropertyPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [form, setForm] = useState({
    title: '',
    purpose: 'For Sale',
    category: 'Residential',
    propertyType: 'Apartment',
    price: '',
    currency: 'PKR',
    size: '',
    sizeUnit: 'Sq. Ft',
    bedrooms: '2',
    bathrooms: '2',
    floors: '1',
    furnishing: 'Unfurnished',
    address: '',
    city: 'Karachi',
    area: '',
    description: '',
    amenities: ['Elevator', 'Covered Parking', '24/7 Security'],
    imageUrl: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80',
  });

  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);

  const update = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

  const toggleAmenity = (amenity) => {
    setForm((prev) => {
      const exists = prev.amenities.includes(amenity);
      return {
        ...prev,
        amenities: exists
          ? prev.amenities.filter((a) => a !== amenity)
          : [...prev.amenities, amenity],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('Please sign in or create an account to publish listings.');
      navigate('/login');
      return;
    }

    setBusy(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        size: Number(form.size) || 0,
        bedrooms: Number(form.bedrooms) || 0,
        bathrooms: Number(form.bathrooms) || 0,
        floors: Number(form.floors) || 1,
        images: [form.imageUrl],
      };

      const res = await api.createListing(payload);
      setSuccess(true);
      setTimeout(() => {
        navigate(`/property/${res.listing._id}`);
      }, 1500);
    } catch (err) {
      alert('Error creating listing: ' + err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f8f8] flex flex-col text-[#18393d]">
      <PublicNavbar />

      <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full">
        <div className="text-center max-w-xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-[#41767d]">
            List on ESTAVO Marketplace
          </span>
          <h1 className="font-['Manrope'] text-3xl sm:text-4xl font-extrabold text-[#0b2e33] mt-1">
            Sell or Rent Your Property
          </h1>
          <p className="text-sm text-[#66878b] mt-2">
            Reach thousands of buyers, tenants, and verified real estate investors across Pakistan and overseas.
          </p>
        </div>

        {success ? (
          <div className="bg-white p-10 rounded-3xl border border-emerald-200 text-center space-y-4 shadow-xl">
            <CheckCircle2 size={48} className="mx-auto text-emerald-600" />
            <h2 className="font-['Manrope'] text-2xl font-bold text-[#0b2e33]">Property Listed Successfully!</h2>
            <p className="text-sm text-[#66878b]">Your listing is now published on the ESTAVO Marketplace. Redirecting to your property page...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-[#e3eded] p-6 sm:p-10 shadow-sm space-y-6">
            <h2 className="font-['Manrope'] font-bold text-lg text-[#0b2e33] border-b border-[#edf3f3] pb-3">
              1. Basic Property Details
            </h2>

            <div>
              <label className="block text-xs font-bold text-[#355b60] mb-1">Listing Title</label>
              <input
                type="text"
                required
                placeholder="e.g. 3 Bed Brand New Luxury Flat in Gulshan Block 13-D"
                value={form.title}
                onChange={(e) => update('title', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Listing Purpose</label>
                <select
                  value={form.purpose}
                  onChange={(e) => update('purpose', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none bg-white"
                >
                  <option value="For Sale">For Sale</option>
                  <option value="For Rent">For Rent</option>
                  <option value="For Lease">For Lease</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => update('category', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none bg-white"
                >
                  <option value="Residential">Residential</option>
                  <option value="Commercial">Commercial</option>
                  <option value="Industrial">Industrial</option>
                  <option value="Land">Land / Plot</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Property Type</label>
                <select
                  value={form.propertyType}
                  onChange={(e) => update('propertyType', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none bg-white"
                >
                  <option value="Apartment">Apartment / Flat</option>
                  <option value="House">House / Villa</option>
                  <option value="Penthouse">Penthouse</option>
                  <option value="Shop">Retail Shop</option>
                  <option value="Office">Office Space</option>
                  <option value="Plot">Residential / Commercial Plot</option>
                  <option value="Warehouse">Warehouse</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Asking Price (PKR)</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 45000000 or 45000"
                  value={form.price}
                  onChange={(e) => update('price', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Area Size</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 1250"
                  value={form.size}
                  onChange={(e) => update('size', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Measurement Unit</label>
                <select
                  value={form.sizeUnit}
                  onChange={(e) => update('sizeUnit', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none bg-white"
                >
                  <option value="Sq. Ft">Sq. Ft</option>
                  <option value="Sq. Yards">Sq. Yards</option>
                  <option value="Marla">Marla</option>
                  <option value="Kanal">Kanal</option>
                </select>
              </div>
            </div>

            <h2 className="font-['Manrope'] font-bold text-lg text-[#0b2e33] border-b border-[#edf3f3] pb-3 pt-4">
              2. Location & Specs
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">City</label>
                <input
                  type="text"
                  required
                  placeholder="Karachi, Lahore, Islamabad"
                  value={form.city}
                  onChange={(e) => update('city', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Area / Neighborhood</label>
                <input
                  type="text"
                  placeholder="e.g. Clifton, Gulshan-e-Iqbal, DHA"
                  value={form.area}
                  onChange={(e) => update('area', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Full Street Address</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Plot 14, Block 13-D"
                  value={form.address}
                  onChange={(e) => update('address', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Bedrooms</label>
                <input
                  type="number"
                  min="0"
                  value={form.bedrooms}
                  onChange={(e) => update('bedrooms', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Bathrooms</label>
                <input
                  type="number"
                  min="0"
                  value={form.bathrooms}
                  onChange={(e) => update('bathrooms', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#355b60] mb-1">Furnishing Status</label>
                <select
                  value={form.furnishing}
                  onChange={(e) => update('furnishing', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none bg-white"
                >
                  <option value="Unfurnished">Unfurnished</option>
                  <option value="Semi-Furnished">Semi-Furnished</option>
                  <option value="Furnished">Furnished</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#355b60] mb-1">Property Image URL</label>
              <input
                type="url"
                required
                value={form.imageUrl}
                onChange={(e) => update('imageUrl', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#355b60] mb-1">Description & Key Highlights</label>
              <textarea
                rows={4}
                required
                placeholder="Describe key features, nearby amenities, transport access, gas and electricity availability..."
                value={form.description}
                onChange={(e) => update('description', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#355b60] mb-2">Amenities</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  'Elevator',
                  'Backup Generator',
                  'Covered Parking',
                  '24/7 Security',
                  'Balcony',
                  'Sea View',
                  'Commercial Electricity',
                  'Water Supply Tanker',
                ].map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleAmenity(item)}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border text-left transition ${
                      form.amenities.includes(item)
                        ? 'border-[#0b2e33] bg-[#eaf4f4] text-[#0b2e33]'
                        : 'border-[#dce6e7] text-[#6b898d] hover:bg-[#f6f9f9]'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full py-4 rounded-xl bg-[#0b2e33] text-white font-bold text-sm hover:bg-[#15464c] transition shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Upload size={16} /> {busy ? 'Publishing Listing...' : 'Publish Property Listing'}
            </button>
          </form>
        )}
      </main>

      <PublicFooter />
    </div>
  );
}
