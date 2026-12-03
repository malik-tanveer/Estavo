'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import {
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  LoaderCircle,
  MapPin,
  Send,
  UserRound,
} from 'lucide-react';
import { db } from '../../lib/firebase';
import { useCurrentUser } from './AuthProvider';

export default function AgentProfileClient({ agentId }) {
  const { user, profile } = useCurrentUser();
  const [agent, setAgent] = useState(null);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!db || !agentId) {
      setLoading(false);
      return;
    }

    Promise.all([
      getDoc(doc(db, 'agents', agentId)),
      getDocs(
        query(
          collection(db, 'properties'),
          where('ownerUid', '==', agentId),
          where('approvalStatus', '==', 'approved'),
          where('status', '==', 'published')
        )
      ).catch(() => null),
    ])
      .then(([agentSnap, propSnap]) => {
        if (agentSnap.exists() && agentSnap.data().approvalStatus === 'approved') {
          setAgent({ id: agentSnap.id, ...agentSnap.data() });
        }
        if (propSnap) {
          setListings(propSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
        }
      })
      .finally(() => setLoading(false));
  }, [agentId]);

  const handleInquiry = async (e) => {
    e.preventDefault();
    if (!user || !profile?.profileComplete || !db || !agent) return;
    setBusy(true);
    setError('');
    try {
      await addDoc(collection(db, 'inquiries'), {
        type: 'agent',
        agentId: agent.id,
        recipientUid: agent.uid || agent.id,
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

  if (!agent) {
    return (
      <div className="empty-state">
        <BadgeCheck size={28} />
        <h3>Agent profile not available</h3>
        <p>This agent profile may be pending verification or suspended.</p>
        <Link href="/agents" className="inline-cta">
          Back to Agent Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="property-detail">
      <div className="property-detail__top">
        <Link href="/agents" className="profile-back-link">
          <ArrowLeft size={15} /> Back to Agents
        </Link>
      </div>

      <div className="property-detail__grid">
        <div className="property-detail__main">
          <div className="agent-card__head">
            {agent.photoURL ? (
              <img src={agent.photoURL} alt={agent.fullName} className="agent-avatar agent-avatar--lg" />
            ) : (
              <div className="agent-avatar agent-avatar--lg agent-avatar--placeholder">
                <UserRound size={32} />
              </div>
            )}
            <div>
              <span className="agent-badge">
                <BadgeCheck size={14} /> Verified {agent.accountRole || 'Agent'}
              </span>
              <h1>{agent.fullName}</h1>
              <p className="agent-role">
                {agent.title} · {agent.agencyName}
              </p>
            </div>
          </div>

          <div className="property-specs-grid">
            <div>
              <MapPin size={16} />
              <span>Location</span>
              <b>{agent.location}</b>
            </div>
            <div>
              <Briefcase size={16} />
              <span>Experience</span>
              <b>{agent.experience || 'Verified Advisor'}</b>
            </div>
            <div>
              <Building2 size={16} />
              <span>Approved Listings</span>
              <b>{listings.length}</b>
            </div>
          </div>

          {agent.areasOfOperation && (
            <section>
              <h2>Areas of Operation</h2>
              <p>{agent.areasOfOperation}</p>
            </section>
          )}

          {agent.bio && (
            <section>
              <h2>About</h2>
              <p>{agent.bio}</p>
            </section>
          )}

          <section>
            <h2>Approved Listings ({listings.length})</h2>
            {listings.length === 0 ? (
              <p>No published listings from this agent yet.</p>
            ) : (
              <div className="marketplace-grid">
                {listings.map((item) => (
                  <Link href={`/properties/${item.id}`} key={item.id} className="listing-card listing-card--link">
                    <div className="listing-card__top">
                      <span className="listing-badge">{item.purpose}</span>
                      <small>{item.propertyType}</small>
                    </div>
                    <h3>{item.title}</h3>
                    <p className="listing-price">{item.price}</p>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="property-detail__sidebar">
          <div className="contact-form">
            <h3>Contact {agent.fullName}</h3>
            <p>Submit an inquiry to discuss buying, selling, or renting.</p>

            {!user ? (
              <div className="listing-auth-prompt">
                <p>Login and complete your profile to message this agent.</p>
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
                <p>Please complete your profile before contacting an agent.</p>
                <Link href="/app/profile" className="inline-cta">
                  Complete Profile
                </Link>
              </div>
            ) : sent ? (
              <div className="contact-success">
                <CheckCircle2 size={24} />
                <h3>Inquiry sent</h3>
                <p>Your message has been delivered to {agent.fullName}.</p>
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
                    placeholder="Share what property you are looking to buy, sell, or rent..."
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
