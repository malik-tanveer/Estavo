'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Building2,
  CheckCircle2,
  Heart,
  LoaderCircle,
  MapPin,
  Maximize2,
  Send,
} from 'lucide-react';
import { db } from '../../lib/firebase';
import { useCurrentUser } from './AuthProvider';

export default function PropertyDetailClient({ propertyId }) {
  const { user, profile } = useCurrentUser();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [favDocId, setFavDocId] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!db || !propertyId) {
      setLoading(false);
      return;
    }

    getDoc(doc(db, 'properties', propertyId))
      .then((snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (data.approvalStatus === 'approved' && data.status === 'published') {
            setProperty({ id: snap.id, ...data });
          }
        }
      })
      .catch(() => setProperty(null))
      .finally(() => setLoading(false));
  }, [propertyId]);

  useEffect(() => {
    if (!db || !user || !propertyId) {
      setFavDocId('');
      return;
    }

    getDocs(
      query(
        collection(db, 'favorites'),
        where('userUid', '==', user.uid),
        where('propertyId', '==', propertyId)
      )
    )
      .then((snap) => {
        setFavDocId(snap.empty ? '' : snap.docs[0].id);
      })
      .catch(() => {});
  }, [user, propertyId]);

  const toggleFavorite = async () => {
    if (!user || !db || !property) return;
    if (favDocId) {
      await deleteDoc(doc(db, 'favorites', favDocId));
      setFavDocId('');
    } else {
      const ref = await addDoc(collection(db, 'favorites'), {
        userUid: user.uid,
        propertyId: property.id,
        propertyTitle: property.title,
        propertyPrice: property.price,
        propertyCity: property.city,
        createdAt: serverTimestamp(),
      });
      setFavDocId(ref.id);
    }
  };

  const handleInquiry = async (e) => {
    e.preventDefault();
    if (!user || !profile?.profileComplete || !db || !property) return;
    setBusy(true);
    setError('');
    try {
      await addDoc(collection(db, 'inquiries'), {
        type: 'property',
        propertyId: property.id,
        propertyTitle: property.title,
        recipientUid: property.ownerUid || '',
        senderUid: user.uid,
        senderName: profile.name || user.displayName || '',
        senderEmail: user.email || '',
        senderPhone: (phone || profile.phone || '').trim(),
        message: message.trim(),
        status: 'new',
        createdAt: serverTimestamp(),
      });
      setSent(true);
      setMessage('');
    } catch (err) {
      setError(err.message || 'Could not send inquiry.');
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="auth-loading">
        <LoaderCircle className="spin-icon" size={26} />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="empty-state">
        <Building2 size={28} />
        <h3>Property listing not available</h3>
        <p>This property may have been removed or is no longer published on ESTAVO.</p>
        <Link href="/properties" className="inline-cta">
          Back to Properties
        </Link>
      </div>
    );
  }

  const amenities = Array.isArray(property.amenities)
    ? property.amenities
    : typeof property.amenities === 'string' && property.amenities.trim()
      ? property.amenities.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

  return (
    <div className="property-detail">
      <div className="property-detail__top">
        <Link href="/properties" className="profile-back-link">
          <ArrowLeft size={15} /> Back to Properties
        </Link>

        {user && (
          <button
            type="button"
            className={`profile-back-link ${favDocId ? 'is-saved' : ''}`}
            onClick={toggleFavorite}
          >
            <Heart size={15} fill={favDocId ? 'currentColor' : 'none'} />
            {favDocId ? 'Saved to Favorites' : 'Save Property'}
          </button>
        )}
      </div>

      <div className="property-detail__grid">
        <div className="property-detail__main">
          <div>
            <span className="listing-badge">
              {property.featured ? 'Featured · ' : ''}
              {property.purpose === 'Rent' ? 'For Rent' : 'For Sale'}
            </span>
          </div>

          <h1>{property.title}</h1>
          <p className="property-detail__price">{property.price}</p>
          <p className="property-detail__loc">
            <MapPin size={16} />
            <span>
              {[property.address, property.location, property.city].filter(Boolean).join(', ')}
            </span>
          </p>

          {property.images?.length > 0 && (
            <div className="property-gallery">
              {property.images.map((src, idx) => (
                <img key={idx} src={src} alt={`${property.title} photo ${idx + 1}`} />
              ))}
            </div>
          )}

          <div className="property-specs-grid">
            <div>
              <Building2 size={16} />
              <span>Category</span>
              <b>{property.category || 'Property'}</b>
            </div>
            <div>
              <Building2 size={16} />
              <span>Type</span>
              <b>{property.propertyType || 'Listing'}</b>
            </div>
            {property.areaSize && (
              <div>
                <Maximize2 size={16} />
                <span>Area</span>
                <b>
                  {property.areaSize} {property.areaUnit || ''}
                </b>
              </div>
            )}
            {property.bedrooms ? (
              <div>
                <BedDouble size={16} />
                <span>Bedrooms</span>
                <b>{property.bedrooms}</b>
              </div>
            ) : null}
            {property.bathrooms ? (
              <div>
                <Bath size={16} />
                <span>Bathrooms</span>
                <b>{property.bathrooms}</b>
              </div>
            ) : null}
          </div>

          {property.description && (
            <section>
              <h2>Description</h2>
              <p>{property.description}</p>
            </section>
          )}

          {amenities.length > 0 && (
            <section>
              <h2>Amenities &amp; Features</h2>
              <div className="amenities-list">
                {amenities.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="property-detail__sidebar">
          <div className="contact-form">
            <h3>Inquire about this property</h3>
            <p>Send a direct inquiry to the property owner or listing advisor.</p>

            {!user ? (
              <div className="listing-auth-prompt">
                <p>Login and complete your profile to send an inquiry.</p>
                <div className="listing-auth-prompt__links">
                  <Link href="/login" className="inline-cta">
                    Login
                  </Link>
                  <Link href="/signup" className="profile-back-link">
                    Sign up
                  </Link>
                </div>
              </div>
            ) : !profile?.profileComplete ? (
              <div className="listing-auth-prompt">
                <p>Please complete your profile before sending a property inquiry.</p>
                <Link href="/app/profile" className="inline-cta">
                  Complete Profile
                </Link>
              </div>
            ) : sent ? (
              <div className="contact-success">
                <CheckCircle2 size={24} />
                <h3>Inquiry sent</h3>
                <p>Your inquiry has been submitted for this property.</p>
              </div>
            ) : (
              <form onSubmit={handleInquiry} className="inquiry-stack">
                <label>
                  Phone Number *
                  <input
                    required
                    type="tel"
                    value={phone || profile?.phone || ''}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+92 300 1234567"
                  />
                </label>
                <label>
                  Message *
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Ask about availability, viewing schedule, or lease/purchase terms..."
                  />
                </label>
                {error && <p className="auth-error">{error}</p>}
                <button className="account-submit" disabled={busy}>
                  {busy ? <LoaderCircle size={16} className="spin-icon" /> : <Send size={16} />}
                  Send Inquiry
                </button>
              </form>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
