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
  RotateCcw,
  Search,
} from 'lucide-react';
import { db } from '../../lib/firebase';
import { useCurrentUser } from './AuthProvider';

export default function PropertiesClient({
  initialQuery = '',
  initialPurpose = 'All',
  initialCategory = 'All',
  initialType = 'All',
}) {
  const { user, profile } = useCurrentUser();
  const [listings, setListings] = useState([]);
  const [favorites, setFavorites] = useState({});
  const [loading, setLoading] = useState(true);

  const [purpose, setPurpose] = useState(initialPurpose);
  const [category, setCategory] = useState(initialCategory);
  const [propertyType, setPropertyType] = useState(initialType);
  const [maxPrice, setMaxPrice] = useState('');
  const [search, setSearch] = useState(initialQuery);

  const clearFilters = () => {
    setPurpose('All');
    setCategory('All');
    setPropertyType('All');
    setMaxPrice('');
    setSearch('');
  };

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

  const hasActiveFilters =
    purpose !== 'All' ||
    category !== 'All' ||
    propertyType !== 'All' ||
    Boolean(maxPrice) ||
    Boolean(search.trim());

  return (
    <div className="estavo-mp">
      <div className="estavo-mp__bar">
        <div className="estavo-mp__tabs" role="tablist" aria-label="Purpose filter">
          {['All', 'Buy', 'Rent'].map((tab) => (
            <button
              key={tab}
              type="button"
              className={`estavo-mp__tab ${purpose === tab ? 'is-active' : ''}`}
              onClick={() => setPurpose(tab)}
            >
              {tab === 'All' ? 'All Listings' : `For ${tab}`}
            </button>
          ))}
        </div>

        <div className="estavo-mp__search">
          <Search size={16} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search city, area, street, or property title..."
          />
        </div>

        <select
          className="estavo-mp__select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Category"
        >
          <option value="All">All Categories</option>
          <option value="Residential">Residential</option>
          <option value="Commercial">Commercial</option>
        </select>

        <select
          className="estavo-mp__select"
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
          className="estavo-mp__price"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          placeholder="Max budget"
          aria-label="Maximum price"
        />

        <Link
          href={user ? (profile?.profileComplete ? '/app' : '/app/profile') : '/signup'}
          className="estavo-mp__list-btn"
        >
          List a Property <ArrowRight size={15} />
        </Link>
      </div>

      {!loading && (
        <div className="estavo-mp__summary">
          <span>
            Showing <strong>{visible.length}</strong>{' '}
            {visible.length === 1 ? 'property' : 'properties'}
          </span>
          {hasActiveFilters && (
            <button type="button" className="estavo-mp__reset" onClick={clearFilters}>
              <RotateCcw size={13} /> Reset Filters
            </button>
          )}
        </div>
      )}

      {loading ? (
        <div className="estavo-mp__loading">
          <LoaderCircle className="spin-icon" size={26} />
          <span>Loading available properties...</span>
        </div>
      ) : visible.length === 0 ? (
        <div className="estavo-mp__empty">
          <div className="estavo-mp__empty-icon">
            <Building2 size={26} />
          </div>
          <h3>No matching properties found.</h3>
          <p>
            No published listings match your current filters. Try widening your budget, clearing a
            filter, or checking back as new properties are added.
          </p>
          <button type="button" className="estavo-mp__list-btn" onClick={clearFilters}>
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="estavo-mp__grid">
          {visible.map((item) => {
            const isFav = Boolean(favorites[item.id]);
            return (
              <Link href={`/properties/${item.id}`} key={item.id} className="estavo-card">
                <div className="estavo-card__media">
                  {item.images?.[0] ? (
                    <img src={item.images[0]} alt={item.title} className="estavo-card__img" />
                  ) : (
                    <div className="estavo-card__placeholder">
                      <Building2 size={28} />
                      <span>No Photo</span>
                    </div>
                  )}

                  <span
                    className={`estavo-card__tag ${
                      item.purpose === 'Rent' ? 'is-rent' : 'is-sale'
                    }`}
                  >
                    {item.featured ? 'Featured · ' : ''}
                    {item.purpose === 'Rent' ? 'For Rent' : 'For Sale'}
                  </span>

                  {user && (
                    <button
                      type="button"
                      className={`estavo-card__fav ${isFav ? 'is-saved' : ''}`}
                      onClick={(e) => toggleFavorite(e, item)}
                      aria-label={isFav ? 'Remove from favorites' : 'Save to favorites'}
                    >
                      <Heart size={16} fill={isFav ? 'currentColor' : 'none'} />
                    </button>
                  )}
                </div>

                <div className="estavo-card__body">
                  <span className="estavo-card__type">
                    {item.category || 'Property'}
                    {item.propertyType ? ` · ${item.propertyType}` : ''}
                  </span>

                  <h3 className="estavo-card__title">{item.title}</h3>
                  <p className="estavo-card__price">{item.price}</p>

                  {item.description && <p className="estavo-card__desc">{item.description}</p>}

                  <div className="estavo-card__footer">
                    <div className="estavo-card__loc">
                      <MapPin size={14} />
                      <span>
                        {item.city}
                        {item.location ? `, ${item.location}` : ''}
                      </span>
                    </div>

                    <div className="estavo-card__specs">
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
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
