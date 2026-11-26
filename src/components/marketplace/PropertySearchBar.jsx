import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Building, DollarSign, ArrowRight } from 'lucide-react';

export default function PropertySearchBar({ initialPurpose = 'For Sale', className = '' }) {
  const navigate = useNavigate();
  const [purpose, setPurpose] = useState(initialPurpose);
  const [city, setCity] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    const targetRoute = purpose === 'For Rent' ? '/rent' : purpose === 'Commercial' ? '/commercial' : '/buy';
    const params = new URLSearchParams();
    if (purpose) params.append('purpose', purpose === 'Commercial' ? 'For Rent' : purpose);
    if (purpose === 'Commercial') params.append('category', 'Commercial');
    if (city) params.append('city', city);
    if (propertyType) params.append('propertyType', propertyType);
    if (maxPrice) params.append('maxPrice', maxPrice);

    navigate(`${targetRoute}?${params.toString()}`);
  };

  return (
    <div className={`bg-white rounded-2xl shadow-xl border border-[#e2eded] p-3 sm:p-5 ${className}`}>
      {/* Purpose Tabs */}
      <div className="flex gap-2 border-b border-[#edf2f2] pb-3 mb-4">
        {[
          { label: 'Buy', value: 'For Sale' },
          { label: 'Rent', value: 'For Rent' },
          { label: 'Commercial', value: 'Commercial' },
        ].map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setPurpose(tab.value)}
            className={`px-5 py-2 rounded-xl text-sm font-bold transition-all ${
              purpose === tab.value
                ? 'bg-[#0b2e33] text-white shadow-sm'
                : 'text-[#648488] hover:text-[#0b2e33] hover:bg-[#f3f8f8]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Inputs Form */}
      <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-center">
        <div className="relative">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#739599] mb-1">Location / City</label>
          <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-[#dce6e7] focus-within:border-[#0b2e33] bg-white">
            <MapPin size={16} className="text-[#51858a]" />
            <input
              type="text"
              placeholder="e.g. Karachi, Clifton, Gulshan"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full text-xs text-[#0b2e33] outline-none placeholder:text-[#9bb1b3]"
            />
          </div>
        </div>

        <div className="relative">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#739599] mb-1">Property Type</label>
          <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-[#dce6e7] focus-within:border-[#0b2e33] bg-white">
            <Building size={16} className="text-[#51858a]" />
            <select
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              className="w-full text-xs text-[#0b2e33] outline-none bg-transparent"
            >
              <option value="">All Types</option>
              <option value="Apartment">Apartment / Flat</option>
              <option value="House">House / Villa</option>
              <option value="Penthouse">Penthouse</option>
              <option value="Shop">Shop / Retail</option>
              <option value="Office">Office Space</option>
              <option value="Plot">Residential / Commercial Plot</option>
              <option value="Warehouse">Warehouse</option>
            </select>
          </div>
        </div>

        <div className="relative">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#739599] mb-1">Max Budget (PKR)</label>
          <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-[#dce6e7] focus-within:border-[#0b2e33] bg-white">
            <DollarSign size={16} className="text-[#51858a]" />
            <select
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-full text-xs text-[#0b2e33] outline-none bg-transparent"
            >
              <option value="">Any Budget</option>
              {purpose === 'For Rent' ? (
                <>
                  <option value="35000">Up to Rs. 35,000 / mo</option>
                  <option value="50000">Up to Rs. 50,000 / mo</option>
                  <option value="100000">Up to Rs. 100,000 / mo</option>
                  <option value="250000">Up to Rs. 250,000 / mo</option>
                </>
              ) : (
                <>
                  <option value="20000000">Up to 2 Crore</option>
                  <option value="50000000">Up to 5 Crore</option>
                  <option value="100000000">Up to 10 Crore</option>
                  <option value="250000000">Up to 25 Crore</option>
                </>
              )}
            </select>
          </div>
        </div>

        <div className="sm:col-span-2 lg:col-span-1 pt-4 sm:pt-0 self-end">
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#0b2e33] text-white font-bold text-sm hover:bg-[#15464c] transition shadow-md"
          >
            <Search size={16} /> Search Properties
          </button>
        </div>
      </form>
    </div>
  );
}
