'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import {
  ArrowRight,
  BedDouble,
  Building2,
  Heart,
  LoaderCircle,
  MapPin,
  Maximize2,
  Search,
} from 'lucide-react';
import { db } from '../../lib/firebase';
import { useCurrentUser } from './AuthProvider';

export default function PropertiesClient({ initialQuery = '', initialPurpose = 'All', initialCategory = 'All' }) {
  const { user, profile } = useCurrentUser();
  const [listings, setListings] = useState([]);
  const [favorites, setFavorites] = useState({});
  const [loading, setLoading] = useState(true);

  const [purpose, setPurpose] = useState(initialPurpose);
  const [category, setCategory] = useState(initialCategory);
  const [propertyType, setPropertyType] = useState('All');
  const [maxPrice, setMaxPrice] = useState('');
  const [search, setSearch] = useState(initialQuery);

  useEffect(() => {
    if (!db) {
      setLoading(false);
      return;
    }

    getDocs(
      query(
        collection(db, 'properties'),
        where('approvalStatus', '==', 'approved'),
        where('status', '==', 'published'),
        orderBy('createdAt', 'desc')
      )
    )
      .then((snap) => {
        setListings(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      })
      .catch(() => setListings([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!db || !user) {
      setFavorites({});
      return;
    }
    getDocs(query(collection(db, 'favorites'), where('userUid', '==', user.uid)))
      .then((snap) => {
        const map = {};
        snap.docs.forEach((d) => {
          map[d.data().propertyId] = d.id;
        });
        setFavorites(map);
      })
      .catch(() => {});
  }, [user]);

  const toggleFavorite = async (e, item) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user || !db) return;

    const existingId = favorites[item.id];
    if (existingId) {
      await deleteDoc(doc(db, 'favorites', existingId));
      setFavorites((prev) => {
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
    } else {
      const ref = await addDoc(collection(db, 'favorites'), {
        userUid: user.uid,
        propertyId: item.id,
        propertyTitle: item.title,
        propertyPrice: item.price,
        propertyCity: item.city,
        createdAt: serverTimestamp(),
      });
      setFavorites((prev) => ({ ...prev, [item.id]: ref.id }));
    }
  };

  const visible = listings.filter((item) => {
    const matchPurpose = purpose === 'All' || item.purpose === purpose;
    const matchCategory = category === 'All' || item.category === category;
    const matchType = propertyType === 'All' || item.propertyType === propertyType;
    const numericPrice = Number(item.priceNumeric || 0);
    const matchPrice = !maxPrice || (numericPrice > 0 && numericPrice <= Number(maxPrice));
    const term = search.trim().toLowerCase();
    const matchSearch =
      !term ||
      (item.title || '').toLowerCase().includes(term) ||
      (item.city || '').toLowerCase().includes(term) ||
      (item.location || '').toLowerCase().includes(term) ||
      (item.address || '').toLowerCase().includes(term);
    return matchPurpose && matchCategory && matchType && matchPrice && matchSearch;
  });

  return (
    <div className="marketplace-wrap">
      <div className="marketplace-toolbar">
        <div className="marketplace-filters" role="tablist" aria-label="Purpose filter">
          {['All', 'Buy', 'Rent'].map((tab) => (
            <button
              key={tab}
              type="button"
              className={purpose === tab ? 'is-active' : ''}
              onClick={() => setPurpose(tab)}
            >
              {tab === 'All' ? 'All' : `For ${tab}`}
            </button>
          ))}
        </div>

        <div className="marketplace-search">
          <Search size={16} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search city, location, or title..."
          />
        </div>

        <select
          className="filter-select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Category"
        >
          <option value="All">All Categories</option>
          <option value="Residential">Residential</option>
          <option value="Commercial">Commercial</option>
        </select>

        <select
          className="filter-select"
          value={propertyType}
          onChange={(e) => setPropertyType(e.target.value)}
          aria-label="Property type"
        >
          <option value="All">All Types</option>
          <option value="House">House</option>
          <option value="Apartment">Apartment / Flat</option>
          <option value="Commercial Shop">Commercial Shop</option>
          <option value="Office">Office</option>
          <option value="Plot">Plot</option>
          <option value="Building">Building</option>
          <option value="Warehouse">Warehouse</option>
        </select>

        <input
          type="number"
          className="filter-price"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          placeholder="Max price"
          aria-label="Maximum price"
        />

        <Link
          href={user ? (profile?.profileComplete ? '/app' : '/app/profile') : '/signup'}
          className="inline-cta"
        >
          List a Property <ArrowRight size={15} />
        </Link>
      </div>

      {loading ? (
        <div className="auth-loading">
          <LoaderCircle className="spin-icon" size={24} />
        </div>
      ) : visible.length === 0 ? (
        <div className="empty-state">
          <Building2 size={28} />
          <h3>No approved properties match your search</h3>
          <p>
            Only admin-approved and published listings appear here. Adjust your filters or submit a
            new listing from your account workspace.
          </p>
        </div>
      ) : (
        <div className="marketplace-grid">
          {visible.map((item) => {
            const isFav = Boolean(favorites[item.id]);
            return (
              <Link href={`/properties/${item.id}`} key={item.id} className="listing-card listing-card--link">
                <div className="listing-thumb-wrap">
                  {item.images?.[0] ? (
                    <img src={item.images[0]} alt={item.title} className="listing-thumb" />
                  ) : (
                    <div className="listing-thumb listing-thumb--placeholder">
                      <Building2 size={28} />
                    </div>
                  )}
                  {user && (
                    <button
                      type="button"
                      className={`fav-btn ${isFav ? 'is-saved' : ''}`}
                      onClick={(e) => toggleFavorite(e, item)}
                      aria-label={isFav ? 'Remove from favorites' : 'Save to favorites'}
                    >
                      <Heart size={16} fill={isFav ? 'currentColor' : 'none'} />
                    </button>
                  )}
                </div>

                <div className="listing-card__top">
                  <span className="listing-badge">
                    {item.featured ? 'Featured · ' : ''}
                    {item.purpose === 'Rent' ? 'For Rent' : 'For Sale'}
                  </span>
                  <small>
                    {item.category} · {item.propertyType}
                  </small>
                </div>

                <h3>{item.title}</h3>
                <p className="listing-price">{item.price}</p>
                <p className="listing-desc">{item.description}</p>

                <div className="listing-meta">
                  <span>
                    <MapPin size={14} /> {item.city}
                    {item.location ? `, ${item.location}` : ''}
                  </span>
                  <div className="listing-specs">
                    {item.areaSize && (
                      <span>
                        <Maximize2 size={13} /> {item.areaSize} {item.areaUnit || ''}
                      </span>
                    )}
                    {item.bedrooms ? (
                      <span>
                        <BedDouble size={13} /> {item.bedrooms} Beds
                      </span>
                    ) : null}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
