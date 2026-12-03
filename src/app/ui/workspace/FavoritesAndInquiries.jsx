'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { Heart, LoaderCircle, MessageSquare, Trash2 } from 'lucide-react';
import { db } from '../../../lib/firebase';
import { useCurrentUser } from '../AuthProvider';

export default function FavoritesAndInquiries() {
  const { user } = useCurrentUser();
  const [favorites, setFavorites] = useState([]);
  const [sentInquiries, setSentInquiries] = useState([]);
  const [receivedInquiries, setReceivedInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!db || !user) {
      setLoading(false);
      return;
    }

    Promise.all([
      getDocs(query(collection(db, 'favorites'), where('userUid', '==', user.uid))).catch(() => null),
      getDocs(
        query(
          collection(db, 'inquiries'),
          where('senderUid', '==', user.uid),
          orderBy('createdAt', 'desc')
        )
      ).catch(() => null),
      getDocs(
        query(
          collection(db, 'inquiries'),
          where('recipientUid', '==', user.uid),
          orderBy('createdAt', 'desc')
        )
      ).catch(() => null),
    ])
      .then(([favSnap, sentSnap, recSnap]) => {
        if (favSnap) setFavorites(favSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
        if (sentSnap) setSentInquiries(sentSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
        if (recSnap) setReceivedInquiries(recSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      })
      .finally(() => setLoading(false));
  }, [user]);

  const removeFavorite = async (id) => {
    await deleteDoc(doc(db, 'favorites', id));
    setFavorites((prev) => prev.filter((f) => f.id !== id));
  };

  const updateLeadStatus = async (id, status) => {
    await updateDoc(doc(db, 'inquiries', id), { status });
    setReceivedInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
  };

  if (loading) {
    return (
      <div className="auth-loading">
        <LoaderCircle className="spin-icon" size={24} />
      </div>
    );
  }

  return (
    <div className="dashboard-workspace">
      <section className="registered-list">
        <div className="registered-list__head">
          <div>
            <p className="eyebrow eyebrow--dark">
              <span />
              SAVED PROPERTIES
            </p>
            <h2>My Favorites ({favorites.length})</h2>
          </div>
          <Link href="/properties" className="profile-back-link">
            Browse Properties →
          </Link>
        </div>

        {favorites.length === 0 ? (
          <div className="empty-state">
            <Heart size={24} />
            <p>No saved properties yet. Click the heart icon on any listing to save it here.</p>
          </div>
        ) : (
          <div className="registered-cards">
            {favorites.map((fav) => (
              <article key={fav.id} className="registered-item">
                <div className="registered-item__top">
                  <Link href={`/properties/${fav.propertyId}`} className="inline-link">
                    <strong>{fav.propertyTitle}</strong>
                  </Link>
                  <button
                    type="button"
                    className="delete-icon-btn"
                    onClick={() => removeFavorite(fav.id)}
                    aria-label="Remove favorite"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <p className="registered-item__sub">
                  {fav.propertyCity} · {fav.propertyPrice}
                </p>
              </article>
            ))}
          </div>
        )}

        <h3 style={{ marginTop: 12 }}>Sent Inquiries ({sentInquiries.length})</h3>
        {sentInquiries.length === 0 ? (
          <p className="muted-note">You haven&apos;t sent any property or agent inquiries yet.</p>
        ) : (
          <div className="registered-cards">
            {sentInquiries.map((inq) => (
              <article key={inq.id} className="registered-item">
                <div className="registered-item__top">
                  <strong>{inq.propertyTitle || 'Agent Inquiry'}</strong>
                  <span className={`status-pill status-pill--${inq.status || 'new'}`}>
                    {inq.status || 'new'}
                  </span>
                </div>
                <p className="registered-item__desc">{inq.message}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="registered-list">
        <div>
          <p className="eyebrow eyebrow--dark">
            <span />
            INCOMING LEADS
          </p>
          <h2>Received Inquiries ({receivedInquiries.length})</h2>
        </div>

        {receivedInquiries.length === 0 ? (
          <div className="empty-state">
            <MessageSquare size={24} />
            <p>Inquiries from buyers and renters on your listings or agent profile appear here.</p>
          </div>
        ) : (
          <div className="registered-cards">
            {receivedInquiries.map((lead) => (
              <article key={lead.id} className="registered-item">
                <div className="registered-item__top">
                  <strong>{lead.senderName}</strong>
                  <select
                    value={lead.status || 'new'}
                    onChange={(e) => updateLeadStatus(lead.id, e.target.value)}
                    className="mini-select"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
                <p className="registered-item__sub">
                  {lead.propertyTitle || 'Direct Agent Inquiry'} · {lead.senderPhone} · {lead.senderEmail}
                </p>
                <p className="registered-item__desc">{lead.message}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
