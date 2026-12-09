'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { ArrowRight, BadgeCheck, Building2, LoaderCircle, MapPin, Search, UserRound } from 'lucide-react';
import { db } from '../../lib/firebase';

export default function AgentsClient() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!db) {
      setLoading(false);
      return;
    }
    getDocs(query(collection(db, 'agents'), where('approvalStatus', '==', 'approved')))
      .then((snap) => setAgents(snap.docs.map((d) => ({ id: d.id, ...d.data() }))))
      .catch(() => setAgents([]))
      .finally(() => setLoading(false));
  }, []);

  const visible = agents.filter((a) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return (
      (a.fullName || '').toLowerCase().includes(term) ||
      (a.agencyName || '').toLowerCase().includes(term) ||
      (a.location || '').toLowerCase().includes(term)
    );
  });

  return (
    <div className="agents-layout">
      <div className="marketplace-toolbar">
        <div className="marketplace-search">
          <Search size={16} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search approved agents by name, agency, or city..."
          />
        </div>
        <Link href="/app" className="inline-cta">
          Apply as Agent / Broker <ArrowRight size={15} />
        </Link>
      </div>

      {loading ? (
        <div className="auth-loading">
          <LoaderCircle className="spin-icon" size={24} />
        </div>
      ) : visible.length === 0 ? (
        <div className="empty-state">
          <BadgeCheck size={28} />
          <h3>No professionals available yet.</h3>
          <p>
            The professional directory will display available profiles as they become published on
            ESTAVO.
          </p>
          <Link href="/properties" className="inline-cta">
            Explore Properties <ArrowRight size={15} />
          </Link>
        </div>
      ) : (
        <section className="agents-grid">
          {visible.map((agent) => (
            <article key={agent.id} className="agent-card">
              <div className="agent-card__head">
                {agent.photoURL ? (
                  <img src={agent.photoURL} alt={agent.fullName} className="agent-avatar" />
                ) : (
                  <div className="agent-avatar agent-avatar--placeholder">
                    <UserRound size={22} />
                  </div>
                )}
                <div>
                  <span className="agent-badge">
                    <BadgeCheck size={14} /> Verified {agent.accountRole || 'Agent'}
                  </span>
                  <h2>{agent.fullName}</h2>
                  <p className="agent-role">
                    {agent.title} · {agent.agencyName}
                  </p>
                </div>
              </div>

              {agent.bio && <p className="listing-desc">{agent.bio}</p>}

              <div className="agent-card__meta">
                <span>
                  <MapPin size={14} /> {agent.location}
                </span>
                <span>
                  <Building2 size={14} /> {agent.experience || 'Real Estate Advisor'}
                </span>
              </div>

              <Link href={`/agent/${agent.id}`} className="agent-select-btn">
                View Profile &amp; Inquire <ArrowRight size={15} />
              </Link>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
