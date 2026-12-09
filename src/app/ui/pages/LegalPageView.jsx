'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Calendar, FileText, Mail, ShieldAlert } from 'lucide-react';
import SiteHeader from '../SiteHeader';
import SiteFooter from '../SiteFooter';

const legalPages = [
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms & Conditions', href: '/terms' },
  { label: 'Cookie Policy', href: '/cookies' },
  { label: 'Disclaimer', href: '/disclaimer' },
];

export default function LegalPageView({ content }) {
  const pathname = usePathname();
  const { eyebrow, title, intro, lastUpdated, sections } = content;

  return (
    <>
      <SiteHeader />
      <main className="estavo-legal-root">
        {/* TOP FULL-WIDTH HEADER BAND */}
        <header className="estavo-legal-hero">
          <div className="estavo-legal-hero__meta">
            <p className="estavo-legal-eyebrow">
              <span />
              {eyebrow}
            </p>
            <span className="estavo-legal-badge">
              <Calendar size={13} /> Last Updated: {lastUpdated}
            </span>
          </div>

          <h1>{title}</h1>
          <p className="estavo-legal-hero__intro">{intro}</p>

          {/* Quick Legal Page Switcher */}
          <nav className="estavo-legal-switcher" aria-label="Legal documents">
            {legalPages.map((page) => {
              const active = pathname === page.href;
              return (
                <Link
                  key={page.href}
                  href={page.href}
                  className={active ? 'is-active' : undefined}
                >
                  <FileText size={14} />
                  {page.label}
                </Link>
              );
            })}
          </nav>
        </header>

        {/* MAIN CONTENT + STICKY TOC SIDEBAR */}
        <div className="estavo-legal-body">
          <aside className="estavo-legal-sidebar" aria-label="Document sections">
            <div className="estavo-legal-toc">
              <p className="estavo-legal-kicker">ON THIS PAGE</p>
              <nav className="estavo-legal-toc__nav">
                {sections.map((section, i) => (
                  <a
                    key={section.id || section.title}
                    href={`#${section.id || `sec-${i + 1}`}`}
                  >
                    <span className="estavo-legal-toc__num">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <b>{section.title}</b>
                  </a>
                ))}
              </nav>
            </div>

            <div className="estavo-legal-helpcard">
              <div className="estavo-legal-helpcard__icon">
                <ShieldAlert size={18} />
              </div>
              <h3>Need Clarification?</h3>
              <p>
                Have a question regarding platform policies, listings, or your workspace data?
              </p>
              <Link href="/contact" className="estavo-legal-helpcard__btn">
                Contact Support <ArrowRight size={14} />
              </Link>
            </div>
          </aside>

          <article className="estavo-legal-doc">
            {sections.map((section, i) => (
              <section
                key={section.id || section.title}
                id={section.id || `sec-${i + 1}`}
                className="estavo-legal-section"
              >
                <div className="estavo-legal-section__head">
                  <span className="estavo-legal-section__num">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h2>{section.title}</h2>
                </div>

                {section.contactEmail ? (
                  <div className="estavo-legal-contactbox">
                    <p>
                      For questions about the platform, contact ESTAVO through the official{' '}
                      <Link href={section.contactHref || '/contact'}>Contact page</Link> or directly
                      via email:
                    </p>
                    <a
                      href={`mailto:${section.contactEmail}`}
                      className="estavo-legal-mailpill"
                    >
                      <Mail size={15} /> {section.contactEmail}
                    </a>
                  </div>
                ) : (
                  <p>{section.body}</p>
                )}

                {section.list && (
                  <ul className="estavo-legal-list">
                    {section.list.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </article>
        </div>
      </main>
      <SiteFooter />

      {/* SCOPED ONLY TO LEGAL PAGES */}
      <style jsx>{`
        .estavo-legal-root {
          background-color: #f5fafb;
          color: #0b2e33;
          width: 100%;
          text-align: left;
        }

        /* Hero Band */
        .estavo-legal-hero {
          background-color: #ffffff;
          border-bottom: 1px solid rgba(147, 177, 181, 0.38);
          padding: 4rem clamp(1.25rem, 5vw, 4.5rem) 3rem;
        }

        .estavo-legal-hero__meta {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
          margin-bottom: 0.9rem;
        }

        .estavo-legal-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.78rem;
          font-weight: 700;
          letter-spacing: 0.11em;
          text-transform: uppercase;
          color: #4f7c82;
          margin: 0;
        }

        .estavo-legal-eyebrow span {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background-color: #4f7c82;
        }

        .estavo-legal-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          background-color: #b8e3e9;
          color: #0b2e33;
          font-size: 0.78rem;
          font-weight: 700;
          padding: 0.3rem 0.8rem;
          border-radius: 999px;
        }

        .estavo-legal-hero h1 {
          font-size: clamp(2rem, 3.6vw, 2.9rem);
          line-height: 1.15;
          font-weight: 800;
          color: #0b2e33;
          margin: 0 0 1rem;
        }

        .estavo-legal-hero__intro {
          font-size: 1.04rem;
          line-height: 1.68;
          color: #2f5257;
          max-width: 66ch;
          margin: 0 0 2rem;
        }

        /* Legal Switcher Pills */
        .estavo-legal-switcher {
          display: flex;
          flex-wrap: wrap;
          gap: 0.65rem;
        }

        .estavo-legal-switcher :global(a) {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          padding: 0.55rem 1rem;
          border-radius: 10px;
          font-size: 0.88rem;
          font-weight: 600;
          text-decoration: none;
          background-color: #f5fafb;
          color: #2f5257;
          border: 1px solid rgba(147, 177, 181, 0.5);
          transition: all 0.18s ease;
        }

        .estavo-legal-switcher :global(a:hover) {
          border-color: #4f7c82;
          background-color: rgba(184, 227, 233, 0.35);
          color: #0b2e33;
        }

        .estavo-legal-switcher :global(a.is-active) {
          background-color: #0b2e33;
          color: #ffffff;
          border-color: #0b2e33;
        }

        /* Main Grid */
        .estavo-legal-body {
          display: grid;
          grid-template-columns: 300px 1fr;
          gap: 2.25rem;
          align-items: start;
          padding: 3.5rem clamp(1.25rem, 5vw, 4.5rem) 5.5rem;
        }

        /* Sticky Sidebar */
        .estavo-legal-sidebar {
          position: sticky;
          top: 5.5rem;
          display: flex;
          flex-direction: column;
          gap: 1.35rem;
        }

        .estavo-legal-toc {
          background-color: #ffffff;
          border: 1px solid rgba(147, 177, 181, 0.45);
          border-radius: 16px;
          padding: 1.5rem;
        }

        .estavo-legal-kicker {
          font-size: 0.74rem;
          font-weight: 800;
          letter-spacing: 0.1em;
          color: #4f7c82;
          margin: 0 0 1rem;
        }

        .estavo-legal-toc__nav {
          display: flex;
          flex-direction: column;
          gap: 0.45rem;
        }

        .estavo-legal-toc__nav a {
          display: flex;
          align-items: flex-start;
          gap: 0.65rem;
          padding: 0.55rem 0.65rem;
          border-radius: 9px;
          text-decoration: none;
          color: #2f5257;
          font-size: 0.88rem;
          line-height: 1.35;
          transition: background-color 0.18s ease, color 0.18s ease;
        }

        .estavo-legal-toc__nav a:hover {
          background-color: rgba(184, 227, 233, 0.35);
          color: #0b2e33;
        }

        .estavo-legal-toc__num {
          font-size: 0.76rem;
          font-weight: 800;
          color: #4f7c82;
          margin-top: 0.1rem;
          flex-shrink: 0;
        }

        .estavo-legal-toc__nav b {
          font-weight: 600;
        }

        /* Dark Help Card */
        .estavo-legal-helpcard {
          background: linear-gradient(155deg, #0b2e33 0%, #13444b 100%);
          color: #ffffff;
          border-radius: 16px;
          padding: 1.6rem;
          border: 1px solid rgba(184, 227, 233, 0.25);
        }

        .estavo-legal-helpcard__icon {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          background-color: rgba(184, 227, 233, 0.16);
          color: #b8e3e9;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 0.85rem;
        }

        .estavo-legal-helpcard h3 {
          font-size: 1.12rem;
          font-weight: 700;
          margin: 0 0 0.45rem;
        }

        .estavo-legal-helpcard p {
          font-size: 0.88rem;
          line-height: 1.58;
          color: #93b1b5;
          margin: 0 0 1.15rem;
        }

        :global(.estavo-legal-helpcard__btn) {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          background-color: #b8e3e9;
          color: #0b2e33;
          padding: 0.65rem 1.1rem;
          border-radius: 9px;
          font-size: 0.86rem;
          font-weight: 700;
          text-decoration: none;
          transition: background-color 0.2s ease;
        }

        :global(.estavo-legal-helpcard__btn:hover) {
          background-color: #ffffff;
        }

        /* Document Article */
        .estavo-legal-doc {
          display: flex;
          flex-direction: column;
          gap: 1.4rem;
        }

        .estavo-legal-section {
          background-color: #ffffff;
          border: 1px solid rgba(147, 177, 181, 0.45);
          border-radius: 16px;
          padding: 2rem 2.25rem;
          scroll-margin-top: 6rem;
        }

        .estavo-legal-section__head {
          display: flex;
          align-items: center;
          gap: 0.85rem;
          margin-bottom: 0.95rem;
        }

        .estavo-legal-section__num {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 34px;
          height: 30px;
          padding: 0 0.55rem;
          border-radius: 8px;
          background-color: #b8e3e9;
          color: #0b2e33;
          font-size: 0.8rem;
          font-weight: 800;
        }

        .estavo-legal-section h2 {
          font-size: 1.32rem;
          font-weight: 700;
          color: #0b2e33;
          margin: 0;
        }

        .estavo-legal-section p {
          font-size: 0.99rem;
          line-height: 1.74;
          color: #315358;
          margin: 0;
        }

        .estavo-legal-list {
          margin: 1rem 0 0;
          padding-left: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 0.55rem;
        }

        .estavo-legal-list li {
          font-size: 0.95rem;
          line-height: 1.65;
          color: #36595e;
        }

        .estavo-legal-list li::marker {
          color: #4f7c82;
        }

        .estavo-legal-contactbox p {
          margin-bottom: 1rem;
        }

        .estavo-legal-contactbox :global(a:not(.estavo-legal-mailpill)) {
          color: #4f7c82;
          font-weight: 700;
          text-decoration: underline;
        }

        .estavo-legal-mailpill {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          background-color: #f5fafb;
          border: 1.5px solid #93b1b5;
          color: #0b2e33;
          padding: 0.65rem 1.1rem;
          border-radius: 10px;
          font-size: 0.92rem;
          font-weight: 700;
          text-decoration: none;
          transition: border-color 0.2s ease, background-color 0.2s ease;
        }

        .estavo-legal-mailpill:hover {
          border-color: #4f7c82;
          background-color: #b8e3e9;
        }

        @media (max-width: 960px) {
          .estavo-legal-body {
            grid-template-columns: 1fr;
          }
          .estavo-legal-sidebar {
            position: static;
          }
        }

        @media (max-width: 600px) {
          .estavo-legal-section {
            padding: 1.5rem;
          }
        }
      `}</style>
    </>
  );
}