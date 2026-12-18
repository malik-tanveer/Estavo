'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { collection, getDocs, limit, orderBy, query, where } from 'firebase/firestore';
import {
  ArrowRight,
  BadgeCheck,
  BedDouble,
  Briefcase,
  Building2,
  Check,
  CircleDollarSign,
  ClipboardCheck,
  Home,
  KeyRound,
  Layers,
  MapPin,
  Maximize2,
  Receipt,
  Search,
  Store,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react';
import { db } from '../../lib/firebase';
import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';

const platformFeatures = [
  {
    icon: Building2,
    title: 'Property & Building Management',
    description:
      'Organize residential buildings, commercial complexes, and individual properties with complete address and structural details in one hub.',
  },
  {
    icon: Layers,
    title: 'Rental Unit Management',
    description:
      'Track apartments, flats, retail shops, offices, and storage spaces with real-time occupancy status and unit specifications.',
  },
  {
    icon: Users,
    title: 'Tenant Records & Leases',
    description:
      'Maintain verified tenant profiles, contact histories, lease start/end dates, and security deposit records without paper clutter.',
  },
  {
    icon: CircleDollarSign,
    title: 'Rent Tracking & Balances',
    description:
      'Monitor monthly rent schedules, paid receipts, partial payments, and overdue balances through a transparent payment workflow.',
  },
  {
    icon: Receipt,
    title: 'Property Expenses',
    description:
      'Log utility bills, repair costs, and recurring building expenses to understand the true net performance of every property.',
  },
  {
    icon: Wrench,
    title: 'Maintenance & Inspections',
    description:
      'Schedule routine inspections, record repair requests, and keep property upkeep organized before small issues escalate.',
  },
];

const workspaceModules = [
  {
    title: 'Portfolio Directory',
    description: 'Centralize buildings, floors, and property ownership details.',
  },
  {
    title: 'Unit Availability',
    description: 'See occupied, vacant, and upcoming available units at a glance.',
  },
  {
    title: 'Tenant Ledger',
    description: 'Access tenant contacts, lease terms, and historical records instantly.',
  },
  {
    title: 'Payment Operations',
    description: 'Keep monthly rent statuses and property expenses clearly reconciled.',
  },
  {
    title: 'Daily Administration',
    description: 'Replace scattered spreadsheets with one calm, structured workspace.',
  },
];

const portfolioPoints = [
  'Manage single homes or multi-story commercial and residential buildings.',
  'Track occupancy across every flat, shop, and office without manual guesswork.',
  'Keep tenant agreements, rent histories, and expense logs connected.',
  'Access your entire property portfolio securely from desktop or mobile.',
];

const categories = [
  {
    icon: Home,
    title: 'Residential Properties',
    description:
      'Explore houses, modern apartments, family flats, villas, and residential plots available for rent or purchase.',
    cta: 'Explore Residential',
    href: '/properties?category=Residential',
  },
  {
    icon: Store,
    title: 'Commercial Properties',
    description:
      'Browse high-visibility retail shops, corporate offices, showrooms, warehouses, and business spaces.',
    cta: 'Explore Commercial',
    href: '/properties?category=Commercial',
  },
  {
    icon: Building2,
    title: 'Buildings & Multi-Unit Spaces',
    description:
      'Discover complete apartment buildings, plazas, and multi-unit rental investments in one place.',
    cta: 'Explore Buildings',
    href: '/properties?type=Building',
  },
];

const workflowSteps = [
  {
    number: '01',
    title: 'Add & Structure Your Properties',
    description:
      'Create profiles for your buildings and break them down into individual apartments, shops, or office units.',
  },
  {
    number: '02',
    title: 'Onboard Tenants & Lease Terms',
    description:
      'Assign tenants to units with clear rent amounts, lease durations, and contact records.',
  },
  {
    number: '03',
    title: 'Track Rent, Expenses & Upkeep',
    description:
      'Monitor monthly collections, log building expenses, and stay ahead of maintenance from your daily dashboard.',
  },
];

const audiences = [
  {
    icon: Building2,
    title: 'Property Owners',
    description:
      'Gain complete visibility into your real estate assets, occupancy rates, and rental income without chasing paperwork.',
    primary: true,
  },
  {
    icon: KeyRound,
    title: 'Landlords',
    description:
      'Keep rental units, tenant agreements, payment statuses, and maintenance logs organized in one reliable place.',
    primary: true,
  },
  {
    icon: UserCheck,
    title: 'Property Managers',
    description:
      'Coordinate multi-building operations, track tenant requests, and maintain clean operational records every day.',
    primary: true,
  },
  {
    icon: Briefcase,
    title: 'Real Estate Professionals',
    description:
      'Showcase verified listings on the ESTAVO marketplace and connect directly with serious buyers and tenants.',
    primary: false,
  },
];

const principles = [
  {
    number: '01',
    title: 'Clarity First',
    description:
      'Every building, unit, and payment status is presented cleanly so you never have to dig for answers.',
  },
  {
    number: '02',
    title: 'Connected Structure',
    description:
      'Properties, units, tenants, and transactions link together naturally inside one unified workspace.',
  },
  {
    number: '03',
    title: 'Real-World Practicality',
    description:
      'Built around the actual routines of landlords and managers—not bloated, hard-to-learn enterprise tools.',
  },
  {
    number: '04',
    title: 'Anywhere Accessibility',
    description:
      'Review records, check rent statuses, or browse listings seamlessly across laptop, tablet, and phone.',
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchPurpose, setSearchPurpose] = useState('All');
  const [featuredProperties, setFeaturedProperties] = useState([]);

  useEffect(() => {
    if (!db) return;
    getDocs(
      query(
        collection(db, 'properties'),
        where('approvalStatus', '==', 'approved'),
        where('status', '==', 'published'),
        orderBy('createdAt', 'desc'),
        limit(3)
      )
    )
      .then((snap) => setFeaturedProperties(snap.docs.map((d) => ({ id: d.id, ...d.data() }))))
      .catch(() => {});
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (searchPurpose !== 'All') params.set('purpose', searchPurpose);
    const qs = params.toString();
    router.push(qs ? `/properties?${qs}` : '/properties');
  };

  return (
    <main className="site-shell">
      <SiteHeader />

      {/* Section 01 — Hero */}
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">
            <span />
            PROPERTY MANAGEMENT &amp; REAL ESTATE OPERATIONS
          </p>
          <h1>
            Manage Properties.
            <br />
            <em>Simplify Living.</em>
          </h1>
          <p className="hero-description">
            ESTAVO helps property owners, landlords, and managers organize buildings, rental units,
            tenant records, and monthly rent operations through one connected digital workspace.
          </p>

          <div className="hero-actions">
            <Link href="/signup" className="hero-cta">
              Get Started <ArrowRight size={16} />
            </Link>
            <Link href="/#platform" className="hero-cta hero-cta--secondary">
              Explore Platform
            </Link>
          </div>

          <form className="hero-search-form" onSubmit={handleHeroSearch} role="search" aria-label="Search properties">
            <select
              className="hero-search-form__purpose"
              value={searchPurpose}
              onChange={(e) => setSearchPurpose(e.target.value)}
              aria-label="Property purpose"
            >
              <option value="All">Buy or Rent</option>
              <option value="Buy">For Sale</option>
              <option value="Rent">For Rent</option>
            </select>
            <div className="hero-search-form__input-wrap">
              <Search size={16} aria-hidden="true" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search city, area, or property title..."
                aria-label="Search properties"
              />
            </div>
            <button type="submit" className="hero-search-form__submit">
              Search <ArrowRight size={15} />
            </button>
          </form>

          <p className="hero-footnote">
            Replace scattered spreadsheets and notebooks with a structured property workspace.
          </p>
        </div>

        <div className="hero-art">
          <div className="workspace-card">
            <div className="workspace-card__head">
              <div>
                <small>ESTAVO WORKSPACE</small>
                <b>Live Property Operations</b>
              </div>
              <span className="live-dot" aria-hidden="true" />
            </div>

            <div className="workspace-stat">
              <Building2 size={18} />
              <div>
                <small>PORTFOLIO &amp; UNITS</small>
                <b>Buildings, Flats &amp; Commercial Spaces</b>
              </div>
              <ClipboardCheck size={16} />
            </div>

            <div className="workspace-stat">
              <Users size={18} />
              <div>
                <small>TENANTS &amp; LEASES</small>
                <b>Verified Profiles &amp; Active Agreements</b>
              </div>
              <ClipboardCheck size={16} />
            </div>

            <div className="workspace-stat">
              <CircleDollarSign size={18} />
              <div>
                <small>RENT &amp; LEDGER</small>
                <b>Collections, Dues &amp; Property Expenses</b>
              </div>
              <ClipboardCheck size={16} />
            </div>

            <div className="workspace-card__footer">
              <span aria-hidden="true" />
              Structured for property owners, landlords &amp; managers
            </div>
          </div>
        </div>
      </section>

      {/* Section 02 — Product Introduction */}
      <section className="intro-section">
        <div className="intro-card">
          <div>
            <p className="eyebrow eyebrow--dark">
              <span />
              INTRODUCING ESTAVO
            </p>
            <h2>
              Property management, <span>without the unnecessary complexity.</span>
            </h2>
          </div>
          <div className="intro-card__body">
            <p>
              Running rental properties involves juggling dozens of moving parts—from tracking unit
              availability and lease renewals to recording monthly rent payments and building
              expenses.
            </p>
            <p>
              ESTAVO brings all of your everyday property operations into one calm, organized
              platform so you always have a clear, accurate view of your portfolio.
            </p>
            <Link href="/about" className="inline-cta">
              Discover ESTAVO <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Section 03 — Platform Features & Connected Workspace */}
      <section className="features-section" id="platform">
        <div className="section-heading">
          <div>
            <p className="eyebrow eyebrow--dark">
              <span />
              PROPERTY MANAGEMENT PLATFORM
            </p>
            <h2>
              Everything you need to organize <span>your properties.</span>
            </h2>
          </div>
          <p>
            Keep your building records structured, tenant details accessible, and rental operations
            effortless to track.
          </p>
        </div>

        <div className="feature-grid feature-grid--three">
          {platformFeatures.map(({ icon: Icon, title, description }) => (
            <article className="feature-card" key={title}>
              <div className="feature-card__top">
                <span className="feature-icon">
                  <Icon size={20} />
                </span>
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>

        <div className="workspace-breakdown">
          <div className="workspace-breakdown__head">
            <div>
              <h3>A connected workspace for everyday property management.</h3>
              <p>
                ESTAVO links your properties, rental units, tenants, and financial records together—
                eliminating duplicate entry and giving owners and managers instant operational clarity.
              </p>
            </div>
            <Link href="/signup" className="inline-cta">
              Start Organizing Your Properties <ArrowRight size={16} />
            </Link>
          </div>
          <div className="workspace-modules">
            {workspaceModules.map((mod) => (
              <div className="workspace-module" key={mod.title}>
                <h4>{mod.title}</h4>
                <p>{mod.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 04 — Property Portfolio */}
      <section className="portfolio-section">
        <div className="portfolio-card">
          <div className="portfolio-card__copy">
            <p className="eyebrow eyebrow--dark">
              <span />
              YOUR PROPERTY PORTFOLIO
            </p>
            <h2>A clearer, structured view of every asset.</h2>
            <p>
              Whether you own a single rental flat or oversee multiple residential and commercial
              buildings, ESTAVO scales cleanly with your portfolio.
            </p>
            <Link href="/signup" className="inline-cta">
              Get Started <ArrowRight size={16} />
            </Link>
          </div>

          <ul className="portfolio-points">
            {portfolioPoints.map((point) => (
              <li key={point}>
                <span className="focus-list__icon" aria-hidden="true">
                  <Check size={15} />
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Section 05 — Marketplace (Supporting) & Section 06 — Property Categories */}
      <section className="discovery-section">
        <div className="discovery-banner">
          <div>
            <p className="eyebrow eyebrow--dark">
              <span />
              ESTAVO PROPERTY MARKETPLACE
            </p>
            <h2>Discover properties with a more organized experience.</h2>
            <p>
              Explore residential and commercial properties available for sale or rent on the
              ESTAVO marketplace. Review structured property details, compare categories, and
              connect directly with property owners or real estate professionals.
            </p>
          </div>
          <Link href="/properties" className="inline-cta inline-cta--ghost">
            Explore Properties <ArrowRight size={16} />
          </Link>
        </div>

        <div className="categories-block">
          <div className="categories-block__head">
            <h3>Explore properties across key categories.</h3>
            <p>
              Find residential homes, commercial spaces, and multi-unit buildings tailored to your
              goals.
            </p>
          </div>
          <div className="categories-three">
            {categories.map(({ icon: Icon, title, description, cta, href }) => (
              <Link href={href} className="category-tile" key={title}>
                <span className="feature-icon">
                  <Icon size={20} />
                </span>
                <h4>{title}</h4>
                <p>{description}</p>
                <span className="category-tile__link">
                  {cta} <ArrowRight size={14} />
                </span>
              </Link>
            ))}
          </div>

          {featuredProperties.length > 0 && (
            <div className="home-featured">
              <div className="home-featured__head">
                <div>
                  <p className="eyebrow eyebrow--dark">
                    <span />
                    LATEST LISTINGS
                  </p>
                  <h3>Featured &amp; Recent Properties</h3>
                </div>
                <Link href="/properties" className="inline-cta inline-cta--ghost">
                  View All Properties <ArrowRight size={15} />
                </Link>
              </div>
              <div className="estavo-mp__grid">
                {featuredProperties.map((item) => (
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
                    </div>
                    <div className="estavo-card__body">
                      <span className="estavo-card__type">
                        {item.category || 'Property'}
                        {item.propertyType ? ` · ${item.propertyType}` : ''}
                      </span>
                      <h3 className="estavo-card__title">{item.title}</h3>
                      <p className="estavo-card__price">{item.price}</p>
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
                ))}
              </div>
            </div>
          )}

          <div className="home-agents-banner">
            <div>
              <p className="eyebrow eyebrow--dark">
                <span />
                VERIFIED DIRECTORY
              </p>
              <h3>Work with real estate agents &amp; brokers on ESTAVO.</h3>
              <p>
                Browse approved agent and broker profiles, review their active listings, and send
                direct inquiries for buying, selling, or renting.
              </p>
            </div>
            <Link href="/agents" className="inline-cta">
              <BadgeCheck size={16} /> Browse Agents <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* Section 07 — How ESTAVO Works */}
      <section className="workflow" id="how-it-works">
        <div className="workflow__intro">
          <p className="eyebrow eyebrow--dark">
            <span />
            SIMPLE PROPERTY MANAGEMENT
          </p>
          <h2>
            Three simple steps to organize <span>your properties.</span>
          </h2>
        </div>

        <div className="workflow-steps">
          {workflowSteps.map((step) => (
            <div className="workflow-step" key={step.number}>
              <b>{step.number}</b>
              <div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 08 — Designed for Property Owners */}
      <section className="features-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow eyebrow--dark">
              <span />
              WHO IT&apos;S FOR
            </p>
            <h2>
              Built around the responsibilities <span>of property owners.</span>
            </h2>
          </div>
          <p>
            ESTAVO supports everyone involved in owning, managing, and marketing residential or
            commercial real estate.
          </p>
        </div>

        <div className="audience-grid">
          {audiences.map(({ icon: Icon, title, description, primary }) => (
            <article
              className={`feature-card ${primary ? 'feature-card--primary' : ''}`}
              key={title}
            >
              <div className="feature-card__top">
                <span className="feature-icon">
                  <Icon size={20} />
                </span>
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Section 09 — Trust & Product Principles */}
      <section className="features-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow eyebrow--dark">
              <span />
              THE ESTAVO APPROACH
            </p>
            <h2>
              Software built around practical <span>property management.</span>
            </h2>
          </div>
        </div>

        <div className="audience-grid">
          {principles.map(({ number, title, description }) => (
            <article className="feature-card" key={title}>
              <div className="feature-card__top">
                <span className="cap-num">{number}</span>
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Section 10 — About ESTAVO Preview */}
      <section className="about-preview-section">
        <div className="about-preview-card">
          <div>
            <p className="eyebrow eyebrow--dark">
              <span />
              ABOUT ESTAVO
            </p>
            <h2>A better way to organize property operations.</h2>
            <p>
              ESTAVO is developed by SOFOTONIC with a clear mission: turning fragmented property
              administration into calm, reliable digital workflows.
            </p>
          </div>
          <Link href="/about" className="inline-cta inline-cta--ghost">
            Learn About ESTAVO <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Section 11 — Final CTA */}
      <section className="final-cta-section">
        <div className="final-cta-card">
          <div>
            <h2>Bring your property operations together.</h2>
            <p>
              Start organizing your buildings, rental units, tenant records, and rent tracking
              through ESTAVO today.
            </p>
          </div>
          <div className="final-cta-card__actions">
            <Link href="/signup" className="hero-cta">
              Get Started <ArrowRight size={16} />
            </Link>
            <Link href="/contact" className="hero-cta hero-cta--secondary">
              Contact Us
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}Home