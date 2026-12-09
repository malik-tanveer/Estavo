'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  ChevronsDownUp,
  HelpCircle,
  Plus,
  Search,
  X,
} from 'lucide-react';
import SiteHeader from '../SiteHeader';
import SiteFooter from '../SiteFooter';
import { helpContent } from '../../../content/help';

export default function HelpPageView() {
  const { hero, sidebarTitle, categories, ctaBanner } = helpContent;
  const [query, setQuery] = useState('');
  const [openAll, setOpenAll] = useState(false);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredCategories = useMemo(() => {
    if (!normalizedQuery) return categories;
    return categories
      .map((cat) => {
        const catMatches =
          cat.title.toLowerCase().includes(normalizedQuery) ||
          (cat.description && cat.description.toLowerCase().includes(normalizedQuery));
        const matchingItems = catMatches
          ? cat.items
          : cat.items.filter(
              ({ q, a }) =>
                q.toLowerCase().includes(normalizedQuery) ||
                a.toLowerCase().includes(normalizedQuery)
            );
        return { ...cat, items: matchingItems };
      })
      .filter((cat) => cat.items.length > 0);
  }, [categories, normalizedQuery]);

  const totalMatches = filteredCategories.reduce((sum, cat) => sum + cat.items.length, 0);

  return (
    <>
      <SiteHeader />
      <main className="estavo-help-root">
        {/* FULL-WIDTH HERO + SEARCH BAND */}
        <header className="estavo-help-hero">
          <p className="estavo-help-eyebrow">
            <span />
            {hero.eyebrow}
          </p>
          <h1>{hero.title}</h1>
          <p className="estavo-help-intro">{hero.intro}</p>

          <div className="estavo-help-toolbar">
            <div className="estavo-search-box">
              <Search size={18} className="estavo-search-box__icon" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={hero.searchPlaceholder || 'Search help topics...'}
                aria-label="Search help questions"
              />
              {query && (
                <button
                  type="button"
                  className="estavo-search-box__clear"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <button
              type="button"
              className="estavo-toggle-all"
              onClick={() => setOpenAll((prev) => !prev)}
            >
              <ChevronsDownUp size={16} />
              {openAll ? 'Collapse All' : 'Expand All'}
            </button>
          </div>

          {normalizedQuery && (
            <p className="estavo-search-status">
              Showing <strong>{totalMatches}</strong>{' '}
              {totalMatches === 1 ? 'answer' : 'answers'} for &ldquo;{query.trim()}&rdquo;
            </p>
          )}
        </header>

        {/* MAIN LAYOUT: LEFT SIDEBAR + RIGHT FAQ CATEGORIES */}
        <div className="estavo-help-body">
          <aside className="estavo-help-sidebar" aria-label="Help topics">
            <div className="estavo-toc-card">
              <p className="estavo-toc-title">{sidebarTitle}</p>
              <nav className="estavo-toc-nav">
                {categories.map((cat, idx) => (
                  <a key={cat.id} href={`#${cat.id}`} className="estavo-toc-link">
                    <span className="estavo-toc-num">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="estavo-toc-label">{cat.title}</span>
                    <span className="estavo-toc-count">{cat.items.length}</span>
                  </a>
                ))}
              </nav>
            </div>

            <div className="estavo-quick-card">
              <div className="estavo-quick-card__icon">
                <BookOpen size={18} />
              </div>
              <h3>Direct Support</h3>
              <p>Need help with account setup, listings, or property records?</p>
              <Link href="/contact" className="estavo-quick-card__link">
                Go to Contact Page <ArrowRight size={14} />
              </Link>
            </div>
          </aside>

          <div className="estavo-help-main">
            {filteredCategories.length === 0 ? (
              <div className="estavo-empty-state">
                <HelpCircle size={28} />
                <h3>No matching questions found</h3>
                <p>
                  Try searching another keyword or contact our support team directly for help.
                </p>
                <div className="estavo-empty-state__actions">
                  <button
                    type="button"
                    className="estavo-btn-ghost"
                    onClick={() => setQuery('')}
                  >
                    Reset Search
                  </button>
                  <Link href="/contact" className="estavo-btn-primary">
                    Contact Support <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            ) : (
              filteredCategories.map((category) => (
                <section
                  className="estavo-category-section"
                  key={category.id}
                  id={category.id}
                >
                  <div className="estavo-category-head">
                    <h2>{category.title}</h2>
                    {category.description && <p>{category.description}</p>}
                  </div>

                  <div className="estavo-faq-list">
                    {category.items.map(({ q, a }) => (
                      <details
                        key={`${category.id}-${q}`}
                        open={openAll || Boolean(normalizedQuery)}
                        className="estavo-faq-item"
                      >
                        <summary className="estavo-faq-summary">
                          <span>{q}</span>
                          <span className="estavo-faq-icon" aria-hidden="true">
                            <Plus size={16} />
                          </span>
                        </summary>
                        <p className="estavo-faq-answer">{a}</p>
                      </details>
                    ))}
                  </div>
                </section>
              ))
            )}

            {/* BOTTOM CTA BANNER */}
            <section className="estavo-help-cta">
              <div>
                <p className="estavo-help-cta__kicker">{ctaBanner.kicker}</p>
                <h2>{ctaBanner.title}</h2>
                <p>{ctaBanner.description}</p>
              </div>
              <Link href={ctaBanner.buttonHref} className="estavo-help-cta__btn">
                {ctaBanner.buttonLabel} <ArrowRight size={16} />
              </Link>
            </section>
          </div>
        </div>
      </main>
      <SiteFooter />

      {/* SCOPED ONLY TO HELP PAGE */}
      <style jsx>{`
        .estavo-help-root {
          background-color: #f5fafb;
          color: #0b2e33;
          width: 100%;
          text-align: left;
        }

        /* Hero Band */
        .estavo-help-hero {
          background-color: #ffffff;
          border-bottom: 1px solid rgba(147, 177, 181, 0.38);
          padding: 4.25rem clamp(1.25rem, 5vw, 4.5rem) 3.5rem;
        }

        .estavo-help-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.78rem;
          font-weight: 700;
          letter-spacing: 0.11em;
          text-transform: uppercase;
          color: #4f7c82;
          margin: 0 0 0.85rem;
        }

        .estavo-help-eyebrow span {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background-color: #4f7c82;
        }

        .estavo-help-hero h1 {
          font-size: clamp(2.1rem, 3.8vw, 3rem);
          line-height: 1.15;
          font-weight: 800;
          color: #0b2e33;
          margin: 0 0 0.9rem;
        }

        .estavo-help-intro {
          font-size: 1.04rem;
          line-height: 1.68;
          color: #2f5257;
          max-width: 66ch;
          margin: 0 0 2rem;
        }

        /* Search + Expand Toolbar */
        .estavo-help-toolbar {
          display: flex;
          align-items: center;
          gap: 0.9rem;
          flex-wrap: wrap;
          max-width: 780px;
        }

        .estavo-search-box {
          position: relative;
          flex: 1;
          min-width: 260px;
          display: flex;
          align-items: center;
        }

        .estavo-search-box__icon {
          position: absolute;
          left: 1rem;
          color: #4f7c82;
          pointer-events: none;
        }

        .estavo-search-box input {
          width: 100%;
          padding: 0.85rem 2.5rem 0.85rem 2.75rem;
          border-radius: 12px;
          border: 1.5px solid #93b1b5;
          background-color: #f5fafb;
          color: #0b2e33;
          font-size: 0.96rem;
          font-family: inherit;
          outline: none;
          transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
        }

        .estavo-search-box input:focus {
          border-color: #4f7c82;
          background-color: #ffffff;
          box-shadow: 0 0 0 3px rgba(184, 227, 233, 0.55);
        }

        .estavo-search-box__clear {
          position: absolute;
          right: 0.75rem;
          background: transparent;
          border: none;
          color: #45686d;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 0.25rem;
          border-radius: 6px;
        }

        .estavo-search-box__clear:hover {
          background-color: rgba(184, 227, 233, 0.45);
          color: #0b2e33;
        }

        .estavo-toggle-all {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          padding: 0.82rem 1.15rem;
          border-radius: 12px;
          border: 1.5px solid #93b1b5;
          background-color: #ffffff;
          color: #0b2e33;
          font-size: 0.9rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.18s ease;
        }

        .estavo-toggle-all:hover {
          background-color: #b8e3e9;
          border-color: #4f7c82;
        }

        .estavo-search-status {
          margin: 0.9rem 0 0;
          font-size: 0.9rem;
          color: #36595e;
        }

        /* Main Grid */
        .estavo-help-body {
          display: grid;
          grid-template-columns: 300px 1fr;
          gap: 2.25rem;
          align-items: start;
          padding: 3.5rem clamp(1.25rem, 5vw, 4.5rem) 5.5rem;
        }

        /* Sticky Sidebar */
        .estavo-help-sidebar {
          position: sticky;
          top: 5.5rem;
          display: flex;
          flex-direction: column;
          gap: 1.35rem;
        }

        .estavo-toc-card {
          background-color: #ffffff;
          border: 1px solid rgba(147, 177, 181, 0.45);
          border-radius: 16px;
          padding: 1.5rem;
        }

        .estavo-toc-title {
          font-size: 0.74rem;
          font-weight: 800;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #4f7c82;
          margin: 0 0 1rem;
        }

        .estavo-toc-nav {
          display: flex;
          flex-direction: column;
          gap: 0.45rem;
        }

        .estavo-toc-link {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          padding: 0.6rem 0.75rem;
          border-radius: 10px;
          text-decoration: none;
          color: #0b2e33;
          font-size: 0.9rem;
          font-weight: 600;
          transition: background-color 0.18s ease;
        }

        .estavo-toc-link:hover {
          background-color: rgba(184, 227, 233, 0.35);
        }

        .estavo-toc-num {
          font-size: 0.76rem;
          font-weight: 800;
          color: #4f7c82;
        }

        .estavo-toc-label {
          flex: 1;
        }

        .estavo-toc-count {
          font-size: 0.76rem;
          font-weight: 700;
          background-color: #f5fafb;
          border: 1px solid rgba(147, 177, 181, 0.5);
          color: #2f5257;
          padding: 0.12rem 0.5rem;
          border-radius: 999px;
        }

        .estavo-quick-card {
          background-color: #ffffff;
          border: 1.5px solid #93b1b5;
          border-radius: 16px;
          padding: 1.5rem;
        }

        .estavo-quick-card__icon {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          background-color: #b8e3e9;
          color: #0b2e33;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 0.85rem;
        }

        .estavo-quick-card h3 {
          font-size: 1.08rem;
          font-weight: 700;
          color: #0b2e33;
          margin: 0 0 0.4rem;
        }

        .estavo-quick-card p {
          font-size: 0.88rem;
          line-height: 1.55;
          color: #45686d;
          margin: 0 0 1rem;
        }

        :global(.estavo-quick-card__link) {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          font-size: 0.88rem;
          font-weight: 700;
          color: #4f7c82;
          text-decoration: none;
        }

        :global(.estavo-quick-card__link:hover) {
          color: #0b2e33;
          text-decoration: underline;
        }

        /* Categories & Accordions */
        .estavo-help-main {
          display: flex;
          flex-direction: column;
          gap: 2.5rem;
        }

        .estavo-category-section {
          scroll-margin-top: 6rem;
        }

        .estavo-category-head {
          margin-bottom: 1.15rem;
        }

        .estavo-category-head h2 {
          font-size: 1.65rem;
          font-weight: 800;
          color: #0b2e33;
          margin: 0 0 0.3rem;
        }

        .estavo-category-head p {
          font-size: 0.95rem;
          color: #45686d;
          margin: 0;
        }

        .estavo-faq-list {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .estavo-faq-item {
          background-color: #ffffff;
          border: 1px solid rgba(147, 177, 181, 0.45);
          border-radius: 14px;
          overflow: hidden;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }

        .estavo-faq-item[open] {
          border-color: #4f7c82;
          box-shadow: 0 10px 24px rgba(11, 46, 51, 0.06);
        }

        .estavo-faq-summary {
          list-style: none;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1rem;
          padding: 1.15rem 1.4rem;
          cursor: pointer;
          font-size: 1rem;
          font-weight: 700;
          color: #0b2e33;
          user-select: none;
        }

        .estavo-faq-summary::-webkit-details-marker {
          display: none;
        }

        .estavo-faq-summary:hover {
          background-color: rgba(184, 227, 233, 0.16);
        }

        .estavo-faq-icon {
          width: 30px;
          height: 30px;
          border-radius: 8px;
          background-color: #f5fafb;
          border: 1px solid rgba(147, 177, 181, 0.45);
          color: #0b2e33;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: transform 0.2s ease, background-color 0.2s ease;
        }

        .estavo-faq-item[open] .estavo-faq-icon {
          transform: rotate(45deg);
          background-color: #b8e3e9;
          border-color: #4f7c82;
        }

        .estavo-faq-answer {
          padding: 0 1.4rem 1.25rem;
          margin: 0;
          font-size: 0.96rem;
          line-height: 1.7;
          color: #34575c;
          border-top: 1px solid rgba(147, 177, 181, 0.22);
          padding-top: 1rem;
        }

        /* Empty Search State */
        .estavo-empty-state {
          background-color: #ffffff;
          border: 1px solid rgba(147, 177, 181, 0.45);
          border-radius: 16px;
          padding: 2.5rem;
          color: #0b2e33;
        }

        .estavo-empty-state h3 {
          font-size: 1.3rem;
          font-weight: 700;
          margin: 0.75rem 0 0.4rem;
        }

        .estavo-empty-state p {
          color: #45686d;
          margin: 0 0 1.35rem;
        }

        .estavo-empty-state__actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.8rem;
        }

        .estavo-btn-ghost {
          padding: 0.75rem 1.25rem;
          border-radius: 10px;
          border: 1.5px solid #93b1b5;
          background-color: #ffffff;
          color: #0b2e33;
          font-weight: 600;
          cursor: pointer;
        }

        :global(.estavo-btn-primary) {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          padding: 0.75rem 1.35rem;
          border-radius: 10px;
          background-color: #0b2e33;
          color: #ffffff;
          font-weight: 600;
          text-decoration: none;
        }

        /* Bottom Dark CTA Banner */
        .estavo-help-cta {
          background: linear-gradient(135deg, #0b2e33 0%, #13444b 100%);
          color: #ffffff;
          border-radius: 20px;
          padding: 2.5rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 2rem;
          flex-wrap: wrap;
          border: 1px solid rgba(184, 227, 233, 0.25);
        }

        .estavo-help-cta__kicker {
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #b8e3e9;
          margin: 0 0 0.4rem;
        }

        .estavo-help-cta h2 {
          font-size: 1.75rem;
          font-weight: 800;
          margin: 0 0 0.45rem;
        }

        .estavo-help-cta p {
          color: #93b1b5;
          margin: 0;
          max-width: 54ch;
        }

        :global(.estavo-help-cta__btn) {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          background-color: #b8e3e9;
          color: #0b2e33;
          padding: 0.85rem 1.5rem;
          border-radius: 10px;
          font-size: 0.94rem;
          font-weight: 700;
          text-decoration: none;
          transition: background-color 0.2s ease;
        }

        :global(.estavo-help-cta__btn:hover) {
          background-color: #ffffff;
        }

        @media (max-width: 960px) {
          .estavo-help-body {
            grid-template-columns: 1fr;
          }
          .estavo-help-sidebar {
            position: static;
          }
        }
      `}</style>
    </>
  );
}