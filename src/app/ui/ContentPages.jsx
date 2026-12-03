import Link from 'next/link';
import {
  ArrowRight,
  ExternalLink,
  Mail,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';
import ContactFormClient from './ContactFormClient';

function Page({ eyebrow, title, intro, children }) {
  return (
    <>
      <SiteHeader />
      <main className="content-page">
        <header className="content-hero">
          <p className="eyebrow eyebrow--dark">
            <span />
            {eyebrow}
          </p>
          <h1>{title}</h1>
          <p>{intro}</p>
        </header>
        <article className="content-body">{children}</article>
      </main>
      <SiteFooter />
    </>
  );
}

const offerings = [
  ['Real Estate Marketplace', 'Browse admin-approved residential and commercial listings with structured search and filtering.'],
  ['Property Buy & Sell Listings', 'Submit properties for sale or rent with images, specifications, and moderation approval.'],
  ['Public Agent & Broker Directory', 'Explore verified agents and brokers, view their listings, and connect directly.'],
  ['Property Owner & Landlord Management', 'Register ownership, oversee buildings, and track property performance in one place.'],
  ['Building & Unit Management', 'Add residential or commercial buildings with floors, apartments, flats, shops, and offices.'],
  ['Tenant & Rental Records', 'Keep tenant records, lease agreements, rent ledgers, and payment statuses organized.'],
  ['Property Inquiries & Leads', 'Receive and manage inquiries from authenticated buyers and renters cleanly.'],
  ['Verified Property Listings', 'Every public listing is reviewed by an administrator before appearing in the marketplace.'],
  ['Role-Based Account Workspaces', 'Dedicated workflows for buyers, sellers, agents, landlords, property managers, and admins.'],
  ['Secure Cloud-Based Data Management', 'Powered by Firebase Authentication, Cloud Firestore, and Firebase Storage with strict security rules.'],
];

export function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main className="content-page">
        <header className="content-hero">
          <p className="eyebrow eyebrow--dark">
            <span />
            ABOUT ESTAVO · BY SOFOTONIC
          </p>
          <h1>Making real estate easier to discover, manage, and own.</h1>
          <p>
            ESTAVO is a real estate platform designed to connect property buyers, sellers, agents,
            brokers, landlords, and property managers through one modern digital experience.
          </p>
          <div className="about-hero-actions">
            <Link className="inline-cta" href="/properties">
              Explore Properties <ArrowRight size={16} />
            </Link>
            <Link className="inline-cta inline-cta--ghost" href="/agents">
              Browse Agents
            </Link>
            <Link className="inline-cta inline-cta--ghost" href="/signup">
              Create Account
            </Link>
          </div>
        </header>

        <article className="content-body about-body">
          <section>
            <h2>
              <span>01</span>The Mission Behind ESTAVO
            </h2>
            <p>
              From discovering residential and commercial properties to managing buildings,
              apartments, shops, tenants, and rental records, ESTAVO brings property discovery and
              property operations together. Built for Pakistan and international users, ESTAVO
              gives buyers, sellers, landlords, agents, and property managers a unified cloud
              workspace.
            </p>
          </section>

          <section>
            <h2>
              <span>02</span>Our Vision
            </h2>
            <p>
              <strong>Building a more connected and transparent real estate experience.</strong>{' '}
              Our vision is to make property information easier to access, property transactions
              easier to organize, and property management more practical for everyday owners and
              professionals.
            </p>
          </section>

          <section>
            <h2>
              <span>03</span>What ESTAVO Offers
            </h2>
            <div className="topic-grid">
              {offerings.map(([title, desc], i) => (
                <div key={title}>
                  <span className="cap-num">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="architect-card">
            <div className="architect-card__badge">
              <Sparkles size={15} />
              Platform Creator
            </div>
            <div className="architect-card__grid">
              <div>
                <h2>Tanveer</h2>
                <p className="architect-role">
                  Full Stack SaaS Developer &amp; Product Engineer · ESTAVO Product Architect
                </p>
                <p>
                  Created and architected by Tanveer under SOFOTONIC. ESTAVO is engineered on
                  Next.js, modular SCSS, Firebase Authentication, Cloud Firestore, and Firebase
                  Storage to deliver a secure, multi-role real estate marketplace and property
                  operations platform.
                </p>
              </div>
              <div className="architect-card__meta">
                <div>
                  <span>Company</span>
                  <b>SOFOTONIC</b>
                </div>
                <div>
                  <span>Contact Email</span>
                  <a href="mailto:mtanveerdev@gmail.com">mtanveerdev@gmail.com</a>
                </div>
                <div>
                  <span>Portfolio</span>
                  <a href="https://tanveer-49ddc.web.app/" target="_blank" rel="noreferrer">
                    tanveer-49ddc.web.app <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            </div>
          </section>

          <section className="about-cta-banner">
            <div>
              <h2>Ready to get started with ESTAVO?</h2>
              <p>
                Explore approved properties, connect with verified agents, or create your workspace
                to manage buildings and listings.
              </p>
            </div>
            <div className="about-cta-banner__actions">
              <Link className="inline-cta" href="/signup">
                Create Account <ArrowRight size={16} />
              </Link>
              <Link className="inline-cta inline-cta--light" href="/contact">
                Contact Support
              </Link>
            </div>
          </section>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}

export function ContactPage() {
  return (
    <Page
      eyebrow="ESTAVO · SUPPORT"
      title="Contact & Support"
      intro="Have a question about buying, selling, listing, or managing property on ESTAVO? Contact us for platform assistance, technical support, and general inquiries."
    >
      <div className="contact-layout">
        <ContactFormClient />

        <aside className="contact-sidebar">
          <div className="contact-architect">
            <p className="eyebrow eyebrow--dark">
              <span />
              PRODUCT ARCHITECT
            </p>
            <h3>Tanveer</h3>
            <small>ESTAVO Product Architect · SOFOTONIC</small>
            <p>
              Reach out directly for platform assistance, agent onboarding questions, or
              technical support.
            </p>
            <a href="mailto:mtanveerdev@gmail.com">
              <Mail size={15} />
              mtanveerdev@gmail.com
            </a>
          </div>

          <div className="contact-cards contact-cards--single">
            <a href="mailto:mtanveerdev@gmail.com">
              <span>Email</span>
              <b>mtanveerdev@gmail.com</b>
              <small>Platform assistance and technical support.</small>
            </a>
            <a href="https://wa.me/923257048768" target="_blank" rel="noreferrer">
              <span>WhatsApp</span>
              <b>+92 325 7048768</b>
              <small>Direct WhatsApp support channel.</small>
            </a>
            <a href="https://tanveer-49ddc.web.app/" target="_blank" rel="noreferrer">
              <span>Portfolio</span>
              <b>tanveer-49ddc.web.app</b>
              <small>View creator portfolio &amp; projects.</small>
            </a>
          </div>

          <div className="contact-help-box">
            <MessageSquare size={18} />
            <div>
              <b>Looking for step-by-step guides?</b>
              <Link href="/help">Visit Help Center →</Link>
            </div>
          </div>
        </aside>
      </div>
    </Page>
  );
}

export function HelpPage() {
  const topics = [
    ['Creating an account', 'Sign up on /signup using your full name, email, and password, or sign in with Google.'],
    ['Completing your profile', 'After signing up, you are redirected to /app/profile to add your phone number, city, country, and account type.'],
    ['Buying a property', 'Browse approved listings on /properties, filter by location, price, or type, save favorites, and submit inquiries.'],
    ['Selling a property', 'Open your workspace at /app, switch to My Listings, and submit your property details and images.'],
    ['Creating a property listing', 'New listings enter pending status and become publicly visible once reviewed and approved by an administrator.'],
    ['Applying as an agent or broker', 'Submit your agency info, experience, and verification document in /app. Approved profiles appear on /agents.'],
    ['Registering a building', 'Property owners can register buildings with floor and unit counts in /app under Buildings & Management.'],
    ['Managing apartments and shops', 'Add apartments, flats, shops, and offices inside each registered building and track occupancy.'],
    ['Managing tenants', 'Register tenants, record rental agreements, log rent payments, track expenses, and manage maintenance requests.'],
    ['Contacting support', 'Use the form on /contact, email mtanveerdev@gmail.com, or message +92 325 7048768 on WhatsApp.'],
  ];

  return (
    <Page
      eyebrow="Help center"
      title="How ESTAVO works across every role."
      intro="Guides for buyers, sellers, agents, brokers, property owners, and property managers."
    >
      <section>
        <h2>Platform Guides</h2>
        <div className="topic-grid">
          {topics.map(([h, p], i) => (
            <div key={h}>
              <span className="cap-num">{String(i + 1).padStart(2, '0')}</span>
              <h3>{h}</h3>
              <p>{p}</p>
            </div>
          ))}
        </div>
      </section>
      <Link href="/contact" className="inline-cta">
        Contact support <ArrowRight size={16} />
      </Link>
    </Page>
  );
}

const privacy = [
  [
    'Information we collect',
    'ESTAVO collects account details (name, email, phone, profile photo, account type), property listings, building and unit records, tenant and rental entries, agent verification documents, inquiries, and support messages.',
  ],
  [
    'How information is used',
    'Information is used to authenticate users, moderate listings and agent applications, operate property management workspaces, deliver buyer/seller inquiries, and respond to support requests.',
  ],
  [
    'Firebase infrastructure',
    'ESTAVO uses Google Firebase Authentication, Cloud Firestore, and Firebase Storage. Access is enforced through role-based Firebase Security Rules.',
  ],
  [
    'Public vs private visibility',
    'Only admin-approved property listings and approved agent profiles are publicly visible. Tenant records, rental agreements, payments, verification documents, and contact messages remain private.',
  ],
  [
    'Security & contact',
    'For privacy questions or account data requests, contact mtanveerdev@gmail.com.',
  ],
];

export function PrivacyPage() {
  return (
    <Page
      eyebrow="ESTAVO · Legal"
      title="Privacy Policy"
      intro="How ESTAVO handles account, property, and operational records."
    >
      <p className="effective-date">Effective date: December 4, 2026</p>
      {privacy.map(([h, p], i) => (
        <section key={h}>
          <h2>
            <span>{String(i + 1).padStart(2, '0')}</span>
            {h}
          </h2>
          <p>{p}</p>
        </section>
      ))}
    </Page>
  );
}

const terms = [
  [
    'Using ESTAVO',
    'Use ESTAVO only for lawful real estate discovery, listing, brokerage, and property management purposes.',
  ],
  [
    'Accounts & moderation',
    'Keep your credentials secure. Property listings, building registrations, and agent/broker applications are subject to administrator review and approval.',
  ],
  [
    'Property & financial records',
    'ESTAVO provides workflow and record-keeping tools. Users remain responsible for verifying ownership, legal titles, leases, and payment records.',
  ],
  [
    'Contact',
    'Questions about these terms can be sent to mtanveerdev@gmail.com.',
  ],
];

export function TermsPage() {
  return (
    <Page
      eyebrow="ESTAVO · Legal"
      title="Terms of Service"
      intro="Conditions for using the ESTAVO Real Estate Marketplace and Property Management platform."
    >
      <p className="effective-date">Effective date: December 4, 2026</p>
      {terms.map(([h, p], i) => (
        <section key={h}>
          <h2>
            <span>{String(i + 1).padStart(2, '0')}</span>
            {h}
          </h2>
          <p>{p}</p>
        </section>
      ))}
    </Page>
  );
}
