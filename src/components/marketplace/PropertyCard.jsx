import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bed, Bath, Maximize2, MapPin, Heart, ArrowRight } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function PropertyCard({ listing, isFavorited = false }) {
  const [favorited, setFavorited] = useState(isFavorited);
  const { user } = useAuth();

  const handleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      alert('Please sign in to save favorite properties.');
      return;
    }
    try {
      const res = await api.toggleFavorite(listing._id);
      setFavorited(res.favorited);
    } catch (e) {
      console.error(e);
    }
  };

  const formattedPrice = Number(listing.price).toLocaleString();
  const image = listing.images?.[0] || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80';

  return (
    <div className="group bg-white rounded-2xl border border-[#e5eded] overflow-hidden hover:shadow-xl hover:border-[#b4d6d8] transition-all flex flex-col">
      {/* Image & Badges */}
      <div className="relative aspect-[16/10] overflow-hidden bg-[#e8f1f1]">
        <img
          src={image}
          alt={listing.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          <span className={`px-2.5 py-1 rounded-lg text-xs font-bold text-white shadow-sm ${
            listing.purpose === 'For Sale' ? 'bg-[#0b2e33]' : 'bg-[#1e6f79]'
          }`}>
            {listing.purpose}
          </span>
          {listing.featured && (
            <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-[#f1ab34] text-white shadow-sm">
              Featured
            </span>
          )}
        </div>

        <button
          onClick={handleFavorite}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition ${
            favorited ? 'bg-red-500 text-white' : 'bg-white/80 text-[#325a5f] hover:bg-white'
          }`}
          aria-label="Save property"
        >
          <Heart size={16} fill={favorited ? 'currentColor' : 'none'} />
        </button>

        <div className="absolute bottom-3 left-3">
          <span className="px-2 py-0.5 rounded-md bg-[#0b2e33]/80 backdrop-blur-sm text-[11px] font-semibold text-white">
            {listing.propertyType || listing.category}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-baseline justify-between mb-2">
            <span className="font-['Manrope'] text-xl font-extrabold text-[#0b2e33]">
              Rs. {formattedPrice}
              {listing.purpose === 'For Rent' && <span className="text-xs font-normal text-[#6f8d90]"> / month</span>}
            </span>
          </div>

          <h3 className="font-['Manrope'] font-bold text-base text-[#18393d] line-clamp-1 group-hover:text-[#1d5c63] transition">
            {listing.title}
          </h3>

          <p className="flex items-center gap-1.5 text-xs text-[#718f92] mt-1.5 line-clamp-1">
            <MapPin size={13} className="shrink-0 text-[#4c7e84]" />
            {listing.address}, {listing.city}
          </p>
        </div>

        {/* Specs bar */}
        <div className="mt-5 pt-4 border-t border-[#edf3f3] flex items-center justify-between text-xs text-[#527579]">
          <div className="flex items-center gap-3">
            {Number(listing.bedrooms) > 0 && (
              <span className="flex items-center gap-1" title={`${listing.bedrooms} Bedrooms`}>
                <Bed size={15} /> <b>{listing.bedrooms}</b> Beds
              </span>
            )}
            {Number(listing.bathrooms) > 0 && (
              <span className="flex items-center gap-1" title={`${listing.bathrooms} Bathrooms`}>
                <Bath size={15} /> <b>{listing.bathrooms}</b> Baths
              </span>
            )}
            {Number(listing.size) > 0 && (
              <span className="flex items-center gap-1" title={`${listing.size} ${listing.sizeUnit || 'Sq. Ft'}`}>
                <Maximize2 size={14} /> <b>{listing.size}</b> {listing.sizeUnit || 'Sq. Ft'}
              </span>
            )}
          </div>

          <Link
            to={`/property/${listing._id}`}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0b2e33] group-hover:translate-x-0.5 transition"
          >
            View <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </div>
  );
}
