'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { collection, getDocs, limit, orderBy, query, where } from 'firebase/firestore';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CircleDollarSign,
  Home,
  KeyRound,
  MapPin,
  Search,
  ShieldCheck,
  Store,
  Users,
  Wrench,
} from 'lucide-react';
import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';
import { db } from '../../lib/firebase';

const managementFeatures = [
  [Building2, 'Buildings & Units', 'Register residential and commercial buildings, floors, apartments, and shops.'],
  [Users, 'Tenant Records', 'Maintain verified tenant profiles, unit assignments, and rental agreements.'],
  [CircleDollarSign, 'Rent Ledger & Payments', 'Track monthly rent collections, pending balances, expenses, and net income.'],
  [Wrench, 'Maintenance & Inspections', 'Assign property managers, log inspections, and track maintenance requests.'],
];

export default function HomeScreen() {
  const router = useRouter();
  const [searchLoc, setSearchLoc] = useState('');
  const [purpose, setPurpose] = useState('Buy');
  const [featured, setFeatured] = useState([]);
  const [recent, setRecent] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!db) {
      setLoadingData(false);
      return;
    }

    Promise.all([
      getDocs(
        query(
          collection(db, 'properties'),
          where('approvalStatus', '==', 'approved'),
          where('status', '==', 'published'),
          orderBy('createdAt', 'desc'),
          limit(12)
        )
      ).catch(() => null),
      getDocs(
        query(
          collection(db, 'agents'),
          where('approvalStatus', '==', 'approved'),
          limit(6)
        )
      ).catch(() => null),
    ])
      .then(([propSnap, agentSnap]) => {
        if (propSnap) {
          const allProps = propSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
          setFeatured(allProps.filter((p) => p.featured).slice(0, 3));
          setRecent(allProps.slice(0, 6));
        }
        if (agentSnap) {
          setAgents(agentSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
        }
      })
      .finally(() => setLoadingData(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchLoc.trim()) params.set('q', searchLoc.trim());
    if (purpose) params.set('purpose', purpose);
    router.push(`/properties?${params.toString()}`);
  };

  return (
    <main className="site-shell">
      <SiteHeader />

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">
            <span />
            ESTAVO BY SOFOTONIC · MANAGE PROPERTIES. SIMPLIFY LIVING.
          </p>
          <h1>
            Discover, trade, and<br />
            <em>manage real estate.</em>
          </h1>
          <p className="hero-description">
            A complete Real Estate Marketplace and Property Management SaaS for Pakistan and
            international users—built for buyers, sellers, agents, landlords, and property managers.
          </p>

          <form className="hero-search" onSubmit={handleSearch}>
            <div className="hero-search__tabs" role="tablist" aria-label="Property purpose">
              {['Buy', 'Rent', 'Sell'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={purpose === tab ? 'is-active' : ''}
                  onClick={() => {
                    if (tab === 'Sell') {
                      router.push('/app');
                    } else {
                      setPurpose(tab);
                    }
                  }}
                >
                  {tab}
                </button>
              ))}
            </div>
            <div className="hero-search__bar">
              <MapPin size={18} />
              <input
                value={searchLoc}
                onChange={(e) => setSearchLoc(e.target.value)}
                placeholder="Search by city, area, or building (e.g. Karachi, DHA, Gulberg)..."
              />
              <button type="submit" className="hero-cta hero-cta--inline">
                <Search size={16} />
                Search
              </button>
            </div>
          </form>

          <div className="hero-links">
            <Link href="/properties" className="hero-cta">
              Browse Properties <ArrowRight size={16} />
            </Link>
            <Link href="/agents" className="hero-cta hero-cta--outline">
              Verified Agents
            </Link>
          </div>
        </div>

        <div className="hero-art">
          <div className="palette-card">
            <img src="/brand-palette.jpg" alt="ESTAVO brand color palette" />
            <span>ESTAVO BRAND SYSTEM</span>
          </div>
          <div className="workspace-card">
            <div className="workspace-card__head">
              <div>
                <small>ESTAVO PLATFORM</small>
                <b>Connected Real Estate</b>
              </div>
              <span className="live-dot" />
            </div>
            {[
              [Home, 'Marketplace', 'Approved Buy & Rent Listings'],
              [BadgeCheck, 'Verified Directory', 'Approved Agents & Brokers'],
              [Building2, 'Operations', 'Buildings, Units & Rent Ledger'],
            ].map(([Icon, small, title]) => (
              <div className="workspace-stat" key={title}>
                <Icon />
                <div>
                  <small>{small}</small>
                  <b>{title}</b>
                </div>
                <ArrowRight />
              </div>
            ))}
            <div className="workspace-card__footer">
              <span />
              Synced with Firebase Auth, Firestore &amp; Storage
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="features-section">
        <div className="section-heading">
          <p className="eyebrow eyebrow--dark">
            <span />
            PROPERTY CATEGORIES
          </p>
          <h2>
            Residential &amp; Commercial<br />
            <span>across every segment.</span>
          </h2>
          <p>
            Explore approved houses, apartments, commercial shops, offices, plots, and multi-unit
            buildings.
          </p>
        </div>

        <div className="category-grid">
          <Link href="/properties?category=Residential" className="category-card">
            <span className="feature-icon">
              <Home size={22} />
            </span>
            <div>
              <h3>Residential Properties</h3>
              <p>Houses, villas, apartments, flats, and residential plots for families and investors.</p>
            </div>
            <ArrowRight size={18} />
          </Link>
          <Link href="/properties?category=Commercial" className="category-card">
            <span className="feature-icon">
              <Store size={22} />
            </span>
            <div>
              <h3>Commercial &amp; Buildings</h3>
              <p>Offices, retail shops, warehouses, plazas, and multi-unit rental buildings.</p>
            </div>
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Featured & Recent Approved Listings */}
      <section className="features-section" id="listings">
        <div className="section-heading">
          <p className="eyebrow eyebrow--dark">
            <span />
            APPROVED MARKETPLACE
          </p>
          <h2>
            {featured.length > 0 ? 'Featured & Recent' : 'Recently Approved'}<br />
            <span>property listings.</span>
          </h2>
          <p>
            Only admin-approved and published listings appear in the public marketplace.{' '}
            <Link href="/properties" className="inline-link">
              View all properties →
            </Link>
          </p>
        </div>

        {loadingData ? (
          <p className="muted-note">Loading approved properties...</p>
        ) : recent.length === 0 ? (
          <div className="empty-state" style={{ marginTop: 28 }}>
            <Building2 size={28} />
            <h3>No approved listings published yet</h3>
            <p>
              Sellers and agents can submit property listings from their workspace. Once approved by
              the ESTAVO admin, they appear here automatically.
            </p>
            <Link href="/signup" className="inline-cta">
              List Your Property <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className="marketplace-grid" style={{ marginTop: 28 }}>
            {(featured.length > 0 ? featured : recent).map((item) => (
              <Link href={`/properties/${item.id}`} key={item.id} className="listing-card listing-card--link">
                {item.images?.[0] && (
                  <img src={item.images[0]} alt={item.title} className="listing-thumb" />
                )}
                <div className="listing-card__top">
                  <span className="listing-badge">
                    {item.featured ? 'Featured · ' : ''}
                    {item.purpose === 'Rent' ? 'For Rent' : 'For Sale'}
                  </span>
                  <small>{item.propertyType}</small>
                </div>
                <h3>{item.title}</h3>
                <p className="listing-price">{item.price}</p>
                <div className="listing-meta">
                  <span>
                    <MapPin size={14} /> {item.city}
                    {item.location ? ` · ${item.location}` : ''}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Verified Agents Section */}
      <section className="features-section">
        <div className="section-heading">
          <p className="eyebrow eyebrow--dark">
            <span />
            VERIFIED PROFESSIONALS
          </p>
          <h2>
            Approved Real Estate<br />
            <span>Agents &amp; Brokers.</span>
          </h2>
          <p>
            Connect with verified advisors who have passed ESTAVO approval.{' '}
            <Link href="/agents" className="inline-link">
              Explore all agents →
            </Link>
          </p>
        </div>

        {agents.length === 0 ? (
          <div className="empty-state" style={{ marginTop: 28 }}>
            <BadgeCheck size={28} />
            <h3>Agent directory is open for verified applications</h3>
            <p>
              Real estate agents and brokers can apply from their workspace to appear in the
              public directory after admin verification.
            </p>
            <Link href="/agents" className="inline-cta">
              Visit Agent Directory <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className="agents-grid" style={{ marginTop: 28 }}>
            {agents.slice(0, 3).map((agent) => (
              <Link href={`/agent/${agent.id}`} key={agent.id} className="agent-card">
                <div className="agent-card__head">
                  {agent.photoURL && (
                    <img src={agent.photoURL} alt={agent.fullName} className="agent-avatar" />
                  )}
                  <div>
                    <span className="agent-badge">
                      <BadgeCheck size={14} /> Verified
                    </span>
                    <h2>{agent.fullName}</h2>
                    <p className="agent-role">
                      {agent.title} · {agent.agencyName}
                    </p>
                  </div>
                </div>
                <div className="agent-card__meta">
                  <span>
                    <MapPin size={14} /> {agent.location}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Property Owner & Management Features */}
      <section className="features-section" id="features">
        <div className="section-heading">
          <p className="eyebrow eyebrow--dark">
            <span />
            FOR OWNERS, LANDLORDS &amp; MANAGERS
          </p>
          <h2>
            Built for complete<br />
            <span>property operations.</span>
          </h2>
          <p>
            Register buildings, add apartments and shops, track tenants and rent payments, and
            assign property managers with strict access control.
          </p>
        </div>

        <div className="feature-grid">
          {managementFeatures.map(([Icon, title, text], i) => (
            <article className="feature-card" key={title}>
              <div className="feature-card__top">
                <span className="feature-icon">
                  <Icon size={21} />
                </span>
                <span>0{i + 1}</span>
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Workflow CTA */}
      <section className="workflow" id="workflow">
        <div>
          <p className="eyebrow eyebrow--dark">
            <span />
            SIMPLE ONBOARDING
          </p>
          <h2>
            One account.<br />
            <span>Every real estate role.</span>
          </h2>
          <div className="about-hero-actions">
            <Link href="/signup" className="inline-cta">
              Get Started Free <ArrowRight size={16} />
            </Link>
            <Link href="/about" className="inline-cta inline-cta--ghost">
              Learn About ESTAVO
            </Link>
          </div>
        </div>
        <div className="workflow-steps">
          {[
            ['01', 'Sign up & complete /app/profile', 'Create your Firebase account and choose your primary role: Buyer, Seller, Owner, Agent, or Manager.'],
            ['02', 'List properties or register buildings', 'Submit listings for admin approval or register buildings, units, and tenants in your private workspace.'],
            ['03', 'Connect & manage in real time', 'Receive verified inquiries, manage rent ledgers, and track operations from any device.'],
          ].map(([number, title, body]) => (
            <p key={number}>
              <b>{number}</b>
              <span>
                <strong>{title}</strong>
                <small>{body}</small>
              </span>
            </p>
          ))}
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
