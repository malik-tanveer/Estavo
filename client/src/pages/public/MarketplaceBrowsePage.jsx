import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, Grid, List, MapPin, Building, ArrowUpDown } from 'lucide-react';
import PublicNavbar from '../../components/layout/PublicNavbar';
import PublicFooter from '../../components/layout/PublicFooter';
import PropertyCard from '../../components/marketplace/PropertyCard';
import api from '../../api/client';

export default function MarketplaceBrowsePage({ defaultPurpose = 'For Sale', title = 'Properties for Sale', subtitle = 'Discover residential and commercial properties' }) {
  const [searchParams, setSearchParams] = useSearchParams();

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');

  // Filters state
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [propertyType, setPropertyType] = useState(searchParams.get('propertyType') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [bedrooms, setBedrooms] = useState(searchParams.get('bedrooms') || '');
  const [sort, setSort] = useState('newest');

  const fetchListings = async () => {
    setLoading(true);
    try {
      const params = {
        purpose: defaultPurpose,
        search,
        city,
        category,
        propertyType,
        minPrice,
        maxPrice,
        bedrooms,
        sort,
      };
      const res = await api.getListings(params);
      setListings(res.listings || []);
    } catch (err) {
      console.error('Failed to load listings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [defaultPurpose, sort, category]);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    fetchListings();
  };

  const handleReset = () => {
    setSearch('');
    setCity('');
    setCategory('');
    setPropertyType('');
    setMinPrice('');
    setMaxPrice('');
    setBedrooms('');
    setSort('newest');
    setLoading(true);
    api.getListings({ purpose: defaultPurpose }).then((res) => {
      setListings(res.listings || []);
      setLoading(false);
    });
  };

  return (
    <div className="min-h-screen bg-[#f5f8f8] flex flex-col text-[#18393d]">
      <PublicNavbar />

      <main className="flex-1 py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        {/* Page Title */}
        <div className="mb-8">
          <span className="text-xs font-bold uppercase tracking-widest text-[#41767d]">
            ESTAVO Marketplace
          </span>
          <h1 className="font-['Manrope'] text-3xl sm:text-4xl font-extrabold text-[#0b2e33] mt-1">
            {title}
          </h1>
          <p className="text-sm text-[#66878b] mt-1">{subtitle}</p>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white p-5 rounded-2xl border border-[#e2eded] shadow-sm mb-8">
          <form onSubmit={handleFilterSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#739599] mb-1">Keyword</label>
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[#dce6e7] bg-white">
                  <Search size={15} className="text-[#51858a]" />
                  <input
                    type="text"
                    placeholder="Search by title, area..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full text-xs outline-none bg-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#739599] mb-1">City / Location</label>
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[#dce6e7] bg-white">
                  <MapPin size={15} className="text-[#51858a]" />
                  <input
                    type="text"
                    placeholder="e.g. Karachi, Clifton, Lahore"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full text-xs outline-none bg-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#739599] mb-1">Property Type</label>
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs outline-none bg-white"
                >
                  <option value="">All Property Types</option>
                  <option value="Apartment">Apartment / Flat</option>
                  <option value="House">House</option>
                  <option value="Penthouse">Penthouse</option>
                  <option value="Shop">Retail Shop</option>
                  <option value="Office">Office</option>
                  <option value="Plot">Plot / Land</option>
                  <option value="Warehouse">Warehouse</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#739599] mb-1">Bedrooms</label>
                <select
                  value={bedrooms}
                  onChange={(e) => setBedrooms(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#dce6e7] text-xs outline-none bg-white"
                >
                  <option value="">Any Bedrooms</option>
                  <option value="1">1+ Bed</option>
                  <option value="2">2+ Beds</option>
                  <option value="3">3+ Beds</option>
                  <option value="4">4+ Beds</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#edf3f3]">
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#0b2e33] text-white font-bold text-xs hover:bg-[#15464c] transition flex items-center gap-2 shadow-sm"
                >
                  <Filter size={14} /> Apply Filters
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2.5 rounded-xl border border-[#dce6e7] text-[#55767a] font-semibold text-xs hover:bg-[#f3f8f8] transition"
                >
                  Reset
                </button>
              </div>

              {/* Sort & View Mode */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-xs text-[#6a878a]">
                  <ArrowUpDown size={14} />
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    className="border border-[#dce6e7] rounded-lg px-2 py-1 text-xs bg-white outline-none"
                  >
                    <option value="newest">Sort: Newest First</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                  </select>
                </div>
              </div>
            </div>
          </form>
        </div>

        {/* Listings Result */}
        <div className="flex justify-between items-center mb-6">
          <span className="text-sm font-bold text-[#0b2e33]">
            Showing <b>{listings.length}</b> Properties
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-80 bg-white rounded-2xl animate-pulse border border-[#e3eded]" />
            ))}
          </div>
        ) : listings.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map((item) => (
              <PropertyCard key={item._id} listing={item} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-2xl border border-[#e3eded] p-8">
            <Building size={36} className="mx-auto text-[#6a8f94] mb-3" />
            <h3 className="font-['Manrope'] font-bold text-lg text-[#0b2e33]">No properties found</h3>
            <p className="text-sm text-[#749093] mt-1 max-w-sm mx-auto">
              We couldn't find any listings matching your search filters. Try adjusting your budget or clearing filters.
            </p>
            <button
              onClick={handleReset}
              className="mt-4 px-4 py-2 rounded-xl bg-[#0b2e33] text-white text-xs font-bold"
            >
              Clear All Filters
            </button>
          </div>
        )}
      </main>

      <PublicFooter />
    </div>
  );
}
