'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { addDoc, collection, getDocs, orderBy, query, serverTimestamp, where } from 'firebase/firestore';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  LoaderCircle,
  MapPin,
  Search,
  Send,
} from 'lucide-react';
import { db } from '../../lib/firebase';
import { useCurrentUser } from './AuthProvider';

export default function MarketplaceClient() {
  const { user } = useCurrentUser();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [activeListing, setActiveListing] = useState(null);
  const [offerMessage, setOfferMessage] = useState('');
  const [offerPhone, setOfferPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [sentId, setSentId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!db) {
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'properties'),
      where('approvalStatus', '==', 'approved'),
      where('status', '==', 'published'),
      orderBy('createdAt', 'desc')
    );
    getDocs(q)
      .then((snap) => {
        setListings(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      })
      .catch(() => setListings([]))
      .finally(() => setLoading(false));
  }, []);

  const normalizedFilter = (purpose) => (purpose === 'Sell' ? 'Buy' : purpose);

  const visible = listings.filter((item) => {
    const matchFilter =
      filter === 'All' || normalizedFilter(item.purpose) === filter;
    const term = search.trim().toLowerCase();
    const matchSearch =
      !term ||
      (item.title || '').toLowerCase().includes(term) ||
      (item.city || '').toLowerCase().includes(term) ||
      (item.propertyType || '').toLowerCase().includes(term);
    return matchFilter && matchSearch;
  });

  const submitInquiry = async (e) => {
    e.preventDefault();
    if (!activeListing || !user || !db) return;
    setBusy(true);
    setError('');
    try {
      await addDoc(collection(db, 'propertyInquiries'), {
        propertyId: activeListing.id,
        propertyTitle: activeListing.title,
        purpose: activeListing.purpose,
        buyerId: user.uid,
        buyerName: user.displayName || user.email,
        buyerEmail: user.email || '',
        buyerPhone: offerPhone.trim(),
        message: offerMessage.trim(),
        createdAt: serverTimestamp(),
      });
      setSentId(activeListing.id);
      setOfferMessage('');
      setOfferPhone('');
      setActiveListing(null);
    } catch (err) {
      setError(err.message || 'Could not submit inquiry.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="marketplace-wrap">
      <div className="marketplace-toolbar">
        <div className="marketplace-filters" role="tablist" aria-label="Property type filter">
          {['All', 'Buy', 'Rent'].map((tab) => (
            <button
              key={tab}
              type="button"
              className={filter === tab ? 'is-active' : ''}
              onClick={() => setFilter(tab)}
            >
              {tab === 'All' ? 'All Listings' : `For ${tab}`}
            </button>
          ))}
        </div>

        <div className="marketplace-search">
          <Search size={16} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by city, title, or building type..."
          />
        </div>

        <Link href={user ? '/dashboard' : '/signup'} className="inline-cta">
          Sell or Register Building <ArrowRight size={15} />
        </Link>
      </div>

      {loading ? (
        <div className="auth-loading">
          <LoaderCircle className="spin-icon" size={24} />
        </div>
      ) : visible.length === 0 ? (
        <div className="empty-state">
          <Building2 size={28} />
          <h3>No matching properties found</h3>
          <p>Try clearing your search or register a new property from your workspace.</p>
        </div>
      ) : (
        <div className="marketplace-grid">
          {visible.map((item) => {
            const badge = item.purpose === 'Sell' ? 'For Sale' : item.purpose === 'Rent' ? 'For Rent' : 'For Sale';
            return (
              <article key={item.id} className="listing-card">
                <div className="listing-card__top">
                  <span className="listing-badge">{badge}</span>
                  <small>{item.propertyType || 'Property'}</small>
                </div>
                <h3>{item.title}</h3>
                <p className="listing-price">{item.price}</p>
                <p className="listing-desc">{item.description}</p>
                <div className="listing-meta">
                  <span>
                    <MapPin size={14} /> {item.city}
                    {item.address ? `, ${item.address}` : ''}
                  </span>
                  {item.units && (
                    <span>
                      <Building2 size={14} /> {item.units}
                    </span>
                  )}
                </div>

                {sentId === item.id && (
                  <p className="listing-sent">
                    <CheckCircle2 size={15} /> Inquiry submitted!
                  </p>
                )}

                <div className="listing-actions">
                  <button
                    type="button"
                    className="account-submit"
                    onClick={() => {
                      setActiveListing(activeListing?.id === item.id ? null : item);
                      setError('');
                    }}
                  >
                    {activeListing?.id === item.id ? 'Close' : 'Inquire / Buy / Rent'}
                  </button>
                  <Link href="/agents" className="profile-back-link">
                    Ask Agent
                  </Link>
                </div>

                {activeListing?.id === item.id && (
                  <div className="listing-inquiry-drawer">
                    {user ? (
                      <form onSubmit={submitInquiry}>
                        <label>
                          Phone Number *
                          <input
                            required
                            type="tel"
                            value={offerPhone}
                            onChange={(e) => setOfferPhone(e.target.value)}
                            placeholder="+92 300 1234567"
                          />
                        </label>
                        <label>
                          Offer / Message *
                          <textarea
                            rows={2}
                            required
                            value={offerMessage}
                            onChange={(e) => setOfferMessage(e.target.value)}
                            placeholder="I'm interested in this property..."
                          />
                        </label>
                        {error && <p className="auth-error">{error}</p>}
                        <button className="account-submit" disabled={busy}>
                          {busy ? <LoaderCircle size={15} className="spin-icon" /> : <Send size={15} />}
                          Submit Inquiry
                        </button>
                      </form>
                    ) : (
                      <div className="listing-auth-prompt">
                        <p>Login or create an account (with completed profile) to submit a buy/rent inquiry.</p>
                        <div className="listing-auth-prompt__links">
                          <Link href="/login" className="inline-cta">
                            Login
                          </Link>
                          <Link href="/signup" className="profile-back-link">
                            Sign up
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
