'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  ExternalLink,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';

export default function SiteFooter() {
  return (
    <footer className="estavo-footer">
      {/* Top Quick-Action Band */}
      <div className="estavo-footer__top">
        <div className="estavo-footer__top-copy">
          <span className="estavo-footer__pill">
            <Building2 size={14} /> ESTAVO WORKSPACE
          </span>
          <h3>Ready to bring your property operations into one place?</h3>
          <p>
            Organize buildings, rental units, tenant records, and monthly rent tracking without
            spreadsheets.
          </p>
        </div>

        <div className="estavo-footer__top-actions">
          <Link href="/signup" className="estavo-footer__btn-ice">
            Get Started <ArrowRight size={15} />
          </Link>
          <Link href="/properties" className="estavo-footer__btn-outline">
            Explore Marketplace
          </Link>
        </div>
      </div>

      {/* Main Navigation & Contact Columns */}
      <div className="estavo-footer__main">
        {/* Brand Column */}
        <div className="estavo-footer__brand">
          <Link href="/" className="estavo-footer__logo">
            <img src="/brand-logo.jpg" alt="ESTAVO logo" />
            <span>
              ESTAVO
              <small>by SOFOTONIC</small>
            </span>
          </Link>

          <p className="estavo-footer__desc">
            A connected property management and real estate operations platform built for property
            owners, landlords, and managers to organize buildings, units, tenants, and rental
            workflows.
          </p>

          <p className="estavo-footer__tagline">Manage Properties. Simplify Living.</p>

          <div className="estavo-footer__trust">
            <ShieldCheck size={15} />
            <span>Structured for Residential &amp; Commercial Portfolios</span>
          </div>
        </div>

        {/* Platform Links */}
        <div className="estavo-footer__col">
          <b>Platform</b>
          <Link href="/">Home</Link>
          <Link href="/#platform">Features &amp; Workspace</Link>
          <Link href="/properties">Property Marketplace</Link>
          <Link href="/agents">Real Estate Agents</Link>
          <Link href="/about">About ESTAVO</Link>
          <Link href="/contact">Contact Us</Link>
          <Link href="/help">Help Center</Link>
        </div>

        {/* Account & Categories */}
        <div className="estavo-footer__col">
          <b>Workspace &amp; Browse</b>
          <Link href="/login">Owner &amp; Agent Login</Link>
          <Link href="/signup">Create Free Account</Link>
          <Link href="/properties?category=Residential">Residential Properties</Link>
          <Link href="/properties?category=Commercial">Commercial Spaces</Link>
          <Link href="/properties?type=Building">Multi-Unit Buildings</Link>
        </div>

        {/* Legal */}
        <div className="estavo-footer__col">
          <b>Legal &amp; Policies</b>
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms &amp; Conditions</Link>
          <Link href="/cookies">Cookie Policy</Link>
          <Link href="/disclaimer">Platform Disclaimer</Link>
        </div>

        {/* Direct Contact Column */}
        <div className="estavo-footer__col estavo-footer__col--contact">
          <b>Direct Support</b>
          <p className="estavo-footer__contact-note">
            Need help setting up your portfolio or listing a property? Reach out anytime.
          </p>

          <a href="mailto:mtanveerdev@gmail.com" className="estavo-footer__contact-card">
            <span className="estavo-footer__contact-icon">
              <Mail size={15} />
            </span>
            <div>
              <small>Email Support</small>
              <strong>mtanveerdev@gmail.com</strong>
            </div>
          </a>

          <a href="tel:+923257048768" className="estavo-footer__contact-card">
            <span className="estavo-footer__contact-icon">
              <Phone size={15} />
            </span>
            <div>
              <small>Phone &amp; WhatsApp</small>
              <strong>+92 325 7048768</strong>
            </div>
          </a>

          <a
            href="https://wa.me/923257048768"
            target="_blank"
            rel="noreferrer"
            className="estavo-footer__wa-link"
          >
            <MessageCircle size={14} /> Chat on WhatsApp <ExternalLink size={12} />
          </a>
        </div>
      </div>

      {/* Bottom Copyright & Creator Bar */}
      <div className="estavo-footer__bottom">
        <span>© 2026 ESTAVO by SOFOTONIC. All rights reserved.</span>

        <div className="estavo-footer__bottom-right">
          <span className="estavo-footer__studio">Product by SOFOTONIC</span>
          <span className="estavo-footer__dot">•</span>
          <a
            href="https://tanveer-49ddc.web.app/"
            target="_blank"
            rel="noreferrer"
            className="estavo-footer__creator"
          >
            Created by Tanveer · Portfolio <ExternalLink size={12} />
          </a>
        </div>
      </div>

      {/* SCOPED ONLY TO SITE FOOTER */}
      <style jsx>{`
        .estavo-footer {
          background: linear-gradient(180deg, #0b2e33 0%, #072125 100%);
          color: #ffffff;
          text-align: left;
          border-top: 1px solid rgba(184, 227, 233, 0.2);
          width: 100%;
        }

        /* Top Band */
        .estavo-footer__top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 2rem;
          flex-wrap: wrap;
          padding: 3rem clamp(1.25rem, 5vw, 4.5rem);
          background: rgba(79, 124, 130, 0.14);
          border-bottom: 1px solid rgba(147, 177, 181, 0.2);
        }

        .estavo-footer__pill {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          background-color: rgba(184, 227, 233, 0.14);
          color: #b8e3e9;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.09em;
          padding: 0.32rem 0.75rem;
          border-radius: 999px;
          margin-bottom: 0.75rem;
        }

        .estavo-footer__top-copy h3 {
          font-size: clamp(1.35rem, 2.4vw, 1.75rem);
          font-weight: 700;
          color: #ffffff;
          margin: 0 0 0.4rem;
        }

        .estavo-footer__top-copy p {
          font-size: 0.95rem;
          color: #93b1b5;
          margin: 0;
          max-width: 56ch;
        }

        .estavo-footer__top-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.85rem;
        }

        :global(.estavo-footer__btn-ice) {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          background-color: #b8e3e9;
          color: #0b2e33;
          padding: 0.82rem 1.4rem;
          border-radius: 10px;
          font-size: 0.92rem;
          font-weight: 700;
          text-decoration: none;
          transition: background-color 0.2s ease, transform 0.2s ease;
        }

        :global(.estavo-footer__btn-ice:hover) {
          background-color: #ffffff;
          transform: translateY(-1px);
        }

        :global(.estavo-footer__btn-outline) {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          background-color: transparent;
          color: #ffffff;
          padding: 0.82rem 1.4rem;
          border-radius: 10px;
          border: 1.5px solid rgba(147, 177, 181, 0.45);
          font-size: 0.92rem;
          font-weight: 600;
          text-decoration: none;
          transition: border-color 0.2s ease, background-color 0.2s ease;
        }

        :global(.estavo-footer__btn-outline:hover) {
          border-color: #b8e3e9;
          background-color: rgba(184, 227, 233, 0.1);
        }

        /* Main Columns Grid */
        .estavo-footer__main {
          display: grid;
          grid-template-columns: 1.55fr 0.95fr 1.05fr 0.95fr 1.35fr;
          gap: 2.25rem;
          padding: 4rem clamp(1.25rem, 5vw, 4.5rem) 3.5rem;
        }

        :global(.estavo-footer__logo) {
          display: inline-flex;
          align-items: center;
          gap: 0.75rem;
          text-decoration: none;
          color: #ffffff;
          margin-bottom: 1.15rem;
        }

        :global(.estavo-footer__logo img) {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          object-fit: cover;
          border: 1px solid rgba(184, 227, 233, 0.35);
        }

        :global(.estavo-footer__logo span) {
          display: flex;
          flex-direction: column;
          font-size: 1.2rem;
          font-weight: 800;
          letter-spacing: 0.04em;
          line-height: 1.1;
        }

        :global(.estavo-footer__logo small) {
          font-size: 0.72rem;
          font-weight: 600;
          letter-spacing: 0.08em;
          color: #b8e3e9;
          margin-top: 0.15rem;
        }

        .estavo-footer__desc {
          font-size: 0.92rem;
          line-height: 1.68;
          color: #93b1b5;
          margin: 0 0 1rem;
          max-width: 38ch;
        }

        .estavo-footer__tagline {
          font-size: 0.92rem;
          font-weight: 700;
          color: #b8e3e9;
          margin: 0 0 1.25rem;
        }

        .estavo-footer__trust {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          background-color: rgba(79, 124, 130, 0.22);
          border: 1px solid rgba(147, 177, 181, 0.28);
          color: #b8e3e9;
          font-size: 0.8rem;
          font-weight: 600;
          padding: 0.45rem 0.85rem;
          border-radius: 8px;
        }

        .estavo-footer__col {
          display: flex;
          flex-direction: column;
          gap: 0.68rem;
        }

        .estavo-footer__col b {
          font-size: 0.8rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: #b8e3e9;
          margin-bottom: 0.35rem;
        }

        .estavo-footer__col :global(a:not(.estavo-footer__contact-card):not(.estavo-footer__wa-link)) {
          font-size: 0.92rem;
          color: #93b1b5;
          text-decoration: none;
          transition: color 0.18s ease, transform 0.18s ease;
          width: fit-content;
        }

        .estavo-footer__col
          :global(a:not(.estavo-footer__contact-card):not(.estavo-footer__wa-link):hover) {
          color: #ffffff;
          transform: translateX(3px);
        }

        /* Contact Cards */
        .estavo-footer__contact-note {
          font-size: 0.86rem;
          line-height: 1.55;
          color: #93b1b5;
          margin: 0 0 0.35rem;
        }

        .estavo-footer__contact-card {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          background-color: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(147, 177, 181, 0.25);
          border-radius: 11px;
          padding: 0.7rem 0.85rem;
          text-decoration: none;
          transition: border-color 0.2s ease, background-color 0.2s ease;
        }

        .estavo-footer__contact-card:hover {
          border-color: #b8e3e9;
          background-color: rgba(184, 227, 233, 0.08);
        }

        .estavo-footer__contact-icon {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background-color: rgba(184, 227, 233, 0.16);
          color: #b8e3e9;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .estavo-footer__contact-card small {
          display: block;
          font-size: 0.72rem;
          color: #93b1b5;
        }

        .estavo-footer__contact-card strong {
          display: block;
          font-size: 0.88rem;
          color: #ffffff;
          font-weight: 600;
        }

        .estavo-footer__wa-link {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          font-size: 0.85rem;
          font-weight: 600;
          color: #b8e3e9;
          text-decoration: none;
          margin-top: 0.25rem;
          width: fit-content;
        }

        .estavo-footer__wa-link:hover {
          color: #ffffff;
          text-decoration: underline;
        }

        /* Bottom Bar */
        .estavo-footer__bottom {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1rem;
          flex-wrap: wrap;
          padding: 1.5rem clamp(1.25rem, 5vw, 4.5rem);
          border-top: 1px solid rgba(147, 177, 181, 0.18);
          font-size: 0.85rem;
          color: #93b1b5;
        }

        .estavo-footer__bottom-right {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          flex-wrap: wrap;
        }

        .estavo-footer__studio {
          color: #93b1b5;
        }

        .estavo-footer__dot {
          color: #4f7c82;
        }

        .estavo-footer__creator {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          color: #b8e3e9;
          font-weight: 600;
          text-decoration: none;
          transition: color 0.2s ease;
        }

        .estavo-footer__creator:hover {
          color: #ffffff;
        }

        @media (max-width: 1120px) {
          .estavo-footer__main {
            grid-template-columns: 1.4fr 1fr 1fr;
          }
        }

        @media (max-width: 720px) {
          .estavo-footer__main {
            grid-template-columns: 1fr 1fr;
          }
          .estavo-footer__brand {
            grid-column: 1 / -1;
          }
        }

        @media (max-width: 500px) {
          .estavo-footer__main {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </footer>
  );
}