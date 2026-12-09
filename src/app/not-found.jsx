'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import SiteHeader from './ui/SiteHeader';
import SiteFooter from './ui/SiteFooter';
import { notFoundContent } from '../content/not-found';

export default function NotFound() {
  const { code, eyebrow, title, description, primaryAction, secondaryAction } = notFoundContent;

  return (
    <>
      <SiteHeader />
      <main className="estavo-404-root">
        <div className="estavo-404-wrap">
          <div className="estavo-404-box">
            <div className="estavo-404-meta">
              <span className="estavo-404-code">{code}</span>
              <span className="estavo-404-eyebrow">{eyebrow}</span>
            </div>

            <h1>{title}</h1>
            <p>{description}</p>

            <div className="estavo-404-actions">
              <Link href={primaryAction.href} className="estavo-404-btn estavo-404-btn--primary">
                {primaryAction.label} <ArrowRight size={16} />
              </Link>
              <Link href={secondaryAction.href} className="estavo-404-btn estavo-404-btn--ghost">
                {secondaryAction.label}
              </Link>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />

      <style jsx>{`
        .estavo-404-root {
          min-height: 64vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: #f5fafb;
          color: #0b2e33;
          padding: 4.5rem clamp(1.25rem, 5vw, 4.5rem);
          text-align: left;
        }

        .estavo-404-wrap {
          width: 100%;
          max-width: 1180px;
          display: flex;
          justify-content: center;
        }

        .estavo-404-box {
          position: relative;
          width: 100%;
          max-width: 620px;
          background-color: #ffffff;
          border: 1px solid rgba(147, 177, 181, 0.45);
          border-top: 4px solid #4f7c82;
          border-radius: 18px;
          padding: clamp(2rem, 4vw, 2.75rem);
          box-shadow: 0 16px 36px rgba(11, 46, 51, 0.06);
        }

        .estavo-404-meta {
          display: inline-flex;
          align-items: center;
          gap: 0.65rem;
          margin-bottom: 1.2rem;
        }

        .estavo-404-code {
          background-color: #0b2e33;
          color: #b8e3e9;
          font-size: 0.82rem;
          font-weight: 800;
          padding: 0.3rem 0.7rem;
          border-radius: 8px;
          letter-spacing: 0.06em;
        }

        .estavo-404-eyebrow {
          font-size: 0.76rem;
          font-weight: 700;
          letter-spacing: 0.11em;
          color: #4f7c82;
        }

        .estavo-404-box h1 {
          font-size: clamp(1.85rem, 3.4vw, 2.45rem);
          font-weight: 800;
          line-height: 1.18;
          letter-spacing: -0.02em;
          margin: 0 0 0.85rem;
          color: #0b2e33;
        }

        .estavo-404-box p {
          font-size: 1rem;
          line-height: 1.68;
          color: #3a5d62;
          margin: 0 0 2rem;
          max-width: 52ch;
        }

        .estavo-404-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.9rem;
        }

        :global(.estavo-404-btn) {
          display: inline-flex;
          align-items: center;
          gap: 0.48rem;
          padding: 0.82rem 1.4rem;
          border-radius: 10px;
          font-size: 0.92rem;
          font-weight: 600;
          text-decoration: none;
          transition: all 0.2s ease;
        }

        :global(.estavo-404-btn--primary) {
          background-color: #0b2e33;
          color: #ffffff;
          border: 1.5px solid #0b2e33;
        }

        :global(.estavo-404-btn--primary:hover) {
          background-color: #4f7c82;
          border-color: #4f7c82;
          transform: translateY(-1px);
        }

        :global(.estavo-404-btn--ghost) {
          background-color: #f8fcfd;
          color: #0b2e33;
          border: 1.5px solid #93b1b5;
        }

        :global(.estavo-404-btn--ghost:hover) {
          background-color: #b8e3e9;
          border-color: #4f7c82;
          transform: translateY(-1px);
        }
      `}</style>
    </>
  );
}