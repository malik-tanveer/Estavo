'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  ExternalLink,
  Layers,
  Receipt,
  Users,
} from 'lucide-react';
import SiteHeader from '../SiteHeader';
import SiteFooter from '../SiteFooter';
import { aboutContent } from '../../../content/about';

const capabilityIcons = {
  'property-organization': Building2,
  'rental-units': Layers,
  'tenant-records': Users,
  'rental-operations': Receipt,
  'property-discovery': Compass,
};

export default function AboutPageView() {
  const {
    hero,
    highlightsStrip,
    narrativeSections,
    capabilities,
    principles,
    studio,
    ctaBanner,
  } = aboutContent;

  return (
    <>
      <SiteHeader />
      <main
        className="estavo-about-root"
        style={{
          backgroundColor: '#F5FAFB',
          color: '#0B2E33',
          width: '100%',
          textAlign: 'left',
        }}
      >
        {/* TOP FULL-WIDTH BAND (HERO + PILLARS) */}
        <section
          style={{
            backgroundColor: '#FFFFFF',
            borderBottom: '1px solid rgba(147, 177, 181, 0.38)',
            padding: '4.5rem clamp(1.25rem, 5vw, 4.5rem) 4rem',
          }}
        >
          <div className="about-hero-grid">
            {/* Left Side */}
            <div>
              <p
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  letterSpacing: '0.11em',
                  textTransform: 'uppercase',
                  color: '#4F7C82',
                  marginBottom: '0.9rem',
                }}
              >
                <span
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: '#4F7C82',
                  }}
                />
                {hero.eyebrow}
              </p>

              <h1
                style={{
                  fontSize: 'clamp(2.1rem, 3.8vw, 3.1rem)',
                  lineHeight: 1.14,
                  fontWeight: 800,
                  color: '#0B2E33',
                  marginBottom: '1.25rem',
                  maxWidth: '22ch',
                }}
              >
                {hero.title}
              </h1>

              <p
                style={{
                  fontSize: '1.05rem',
                  lineHeight: 1.7,
                  color: '#2F5257',
                  marginBottom: '2rem',
                  maxWidth: '62ch',
                }}
              >
                {hero.intro}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.9rem' }}>
                <Link href={hero.primaryCta.href} className="estavo-btn-primary">
                  {hero.primaryCta.label} <ArrowRight size={16} />
                </Link>
                <Link href={hero.secondaryCta.href} className="estavo-btn-ghost">
                  {hero.secondaryCta.label}
                </Link>
              </div>
            </div>

            {/* Right Side: At a Glance Card */}
            <aside
              aria-label="Platform overview"
              style={{
                background: 'linear-gradient(155deg, #0B2E33 0%, #13444B 100%)',
                color: '#FFFFFF',
                padding: '2.1rem',
                borderRadius: '18px',
                border: '1px solid rgba(184, 227, 233, 0.28)',
                boxShadow: '0 20px 42px rgba(11, 46, 51, 0.14)',
              }}
            >
              <span
                style={{
                  display: 'inline-block',
                  backgroundColor: 'rgba(184, 227, 233, 0.16)',
                  color: '#B8E3E9',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  letterSpacing: '0.09em',
                  padding: '0.32rem 0.8rem',
                  borderRadius: '999px',
                  marginBottom: '1rem',
                }}
              >
                ESTAVO WORKSPACE
              </span>

              <p
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: '#93B1B5',
                  marginBottom: '0.35rem',
                }}
              >
                {hero.highlightsCard.kicker}
              </p>

              <h2
                style={{
                  fontSize: '1.35rem',
                  lineHeight: 1.35,
                  fontWeight: 700,
                  color: '#FFFFFF',
                  marginBottom: '1.5rem',
                }}
              >
                {hero.highlightsCard.title}
              </h2>

              <dl style={{ margin: 0 }}>
                {hero.highlightsCard.items.map((item) => (
                  <div
                    key={item.label}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '1rem',
                      padding: '0.85rem 0',
                      borderTop: '1px solid rgba(147, 177, 181, 0.25)',
                      fontSize: '0.92rem',
                    }}
                  >
                    <dt style={{ color: '#93B1B5', fontWeight: 500 }}>{item.label}</dt>
                    <dd
                      style={{
                        color: '#B8E3E9',
                        fontWeight: 600,
                        margin: 0,
                        textAlign: 'right',
                      }}
                    >
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </aside>
          </div>

          {/* HIGHLIGHTS STRIP (FULL-WIDTH 4-COLUMN) */}
          <div className="about-strip-grid">
            {highlightsStrip.map((item) => (
              <div
                key={item.value}
                style={{
                  backgroundColor: '#F5FAFB',
                  border: '1px solid rgba(147, 177, 181, 0.45)',
                  borderRadius: '14px',
                  padding: '1.35rem 1.4rem',
                }}
              >
                <span
                  style={{
                    display: 'inline-block',
                    fontSize: '0.78rem',
                    fontWeight: 800,
                    color: '#0B2E33',
                    backgroundColor: '#B8E3E9',
                    padding: '0.2rem 0.6rem',
                    borderRadius: '6px',
                    marginBottom: '0.65rem',
                  }}
                >
                  {item.value}
                </span>
                <h3
                  style={{
                    fontSize: '1.05rem',
                    fontWeight: 700,
                    color: '#0B2E33',
                    marginBottom: '0.3rem',
                  }}
                >
                  {item.label}
                </h3>
                <p style={{ fontSize: '0.9rem', color: '#45686D', margin: 0 }}>
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* STORY & NARRATIVE SECTION */}
        <section
          aria-label="About ESTAVO"
          style={{
            padding: '4.5rem clamp(1.25rem, 5vw, 4.5rem)',
            borderBottom: '1px solid rgba(147, 177, 181, 0.35)',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
            {narrativeSections.map((section) => (
              <div key={section.id} id={section.id} className="about-narrative-card">
                <div>
                  <p
                    style={{
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      color: '#4F7C82',
                      marginBottom: '0.5rem',
                    }}
                  >
                    {section.kicker}
                  </p>
                  <h2
                    style={{
                      fontSize: '1.55rem',
                      lineHeight: 1.28,
                      fontWeight: 700,
                      color: '#0B2E33',
                      margin: 0,
                    }}
                  >
                    {section.title}
                  </h2>
                </div>

                <div>
                  {section.paragraphs.map((text, idx) => (
                    <p
                      key={idx}
                      style={{
                        fontSize: '1rem',
                        lineHeight: 1.72,
                        color: '#315358',
                        marginTop: 0,
                        marginBottom: idx === section.paragraphs.length - 1 ? 0 : '0.9rem',
                      }}
                    >
                      {text}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CORE CAPABILITIES */}
        <section
          aria-labelledby="capabilities-heading"
          style={{
            backgroundColor: '#FFFFFF',
            padding: '4.5rem clamp(1.25rem, 5vw, 4.5rem)',
            borderBottom: '1px solid rgba(147, 177, 181, 0.35)',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              flexWrap: 'wrap',
              gap: '1.5rem',
              marginBottom: '2.5rem',
            }}
          >
            <div>
              <p
                style={{
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: '#4F7C82',
                  marginBottom: '0.5rem',
                }}
              >
                {capabilities.kicker}
              </p>
              <h2
                id="capabilities-heading"
                style={{
                  fontSize: '2rem',
                  fontWeight: 800,
                  color: '#0B2E33',
                  margin: 0,
                }}
              >
                {capabilities.title}
              </h2>
            </div>
            <p style={{ color: '#43666B', maxWidth: '460px', margin: 0, fontSize: '0.98rem' }}>
              {capabilities.subtitle}
            </p>
          </div>

          <div className="about-cap-grid">
            {capabilities.items.map((item) => {
              const Icon = capabilityIcons[item.id] || Building2;
              return (
                <article key={item.id} className="estavo-cap-card">
                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '11px',
                      backgroundColor: '#B8E3E9',
                      color: '#0B2E33',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '1.1rem',
                    }}
                  >
                    <Icon size={20} />
                  </div>
                  <h3
                    style={{
                      fontSize: '1.15rem',
                      fontWeight: 700,
                      color: '#0B2E33',
                      marginBottom: '0.55rem',
                    }}
                  >
                    {item.title}
                  </h3>
                  <p
                    style={{
                      fontSize: '0.95rem',
                      lineHeight: 1.62,
                      color: '#45686D',
                      margin: 0,
                    }}
                  >
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* DESIGN PRINCIPLES */}
        <section
          aria-labelledby="principles-heading"
          style={{
            backgroundColor: 'rgba(184, 227, 233, 0.25)',
            padding: '4.5rem clamp(1.25rem, 5vw, 4.5rem)',
            borderBottom: '1px solid rgba(147, 177, 181, 0.4)',
          }}
        >
          <div style={{ marginBottom: '2.25rem' }}>
            <p
              style={{
                fontSize: '0.76rem',
                fontWeight: 700,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: '#4F7C82',
                marginBottom: '0.45rem',
              }}
            >
              {principles.kicker}
            </p>
            <h2
              id="principles-heading"
              style={{
                fontSize: '1.9rem',
                fontWeight: 800,
                color: '#0B2E33',
                marginBottom: '0.4rem',
              }}
            >
              {principles.title}
            </h2>
            <p style={{ color: '#395C61', margin: 0 }}>{principles.subtitle}</p>
          </div>

          <div className="about-principles-grid">
            {principles.items.map((item) => (
              <div
                key={item.number}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '14px',
                  padding: '1.6rem',
                  border: '1px solid rgba(147, 177, 181, 0.45)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '1rem',
                  }}
                >
                  <span style={{ fontSize: '0.84rem', fontWeight: 800, color: '#4F7C82' }}>
                    {item.number}
                  </span>
                  <CheckCircle2 size={18} style={{ color: '#4F7C82' }} />
                </div>
                <h3
                  style={{
                    fontSize: '1.1rem',
                    fontWeight: 700,
                    color: '#0B2E33',
                    marginBottom: '0.45rem',
                  }}
                >
                  {item.title}
                </h3>
                <p
                  style={{
                    fontSize: '0.92rem',
                    lineHeight: 1.6,
                    color: '#46696E',
                    margin: 0,
                  }}
                >
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* SOFOTONIC STUDIO + CTA BAND */}
        <section style={{ padding: '4.5rem clamp(1.25rem, 5vw, 4.5rem) 5.5rem' }}>
          {/* Studio Card */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1.5px solid #93B1B5',
              borderRadius: '18px',
              padding: '2.5rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '2rem',
              marginBottom: '2.5rem',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ maxWidth: '680px' }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  backgroundColor: '#B8E3E9',
                  color: '#0B2E33',
                  padding: '0.38rem 0.9rem',
                  borderRadius: '999px',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  marginBottom: '1rem',
                }}
              >
                <Building2 size={16} />
                <span>{studio.badge}</span>
              </div>
              <h2
                style={{
                  fontSize: '1.65rem',
                  fontWeight: 700,
                  color: '#0B2E33',
                  marginBottom: '0.85rem',
                }}
              >
                {studio.title}
              </h2>
              {studio.paragraphs.map((text, idx) => (
                <p
                  key={idx}
                  style={{
                    color: '#34575C',
                    lineHeight: 1.68,
                    marginBottom: idx === studio.paragraphs.length - 1 ? 0 : '0.75rem',
                  }}
                >
                  {text}
                </p>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <Link href={studio.platformLink.href} className="estavo-btn-primary">
                {studio.platformLink.label} <ArrowRight size={15} />
              </Link>
              <a
                href={studio.creatorLink.href}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  color: '#4F7C82',
                  textDecoration: 'none',
                }}
              >
                {studio.creatorLink.label} <ExternalLink size={14} />
              </a>
            </div>
          </div>

          {/* Bottom CTA Banner */}
          <div
            style={{
              background: 'linear-gradient(135deg, #0B2E33 0%, #13444B 100%)',
              color: '#FFFFFF',
              padding: '3rem',
              borderRadius: '20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '2rem',
              flexWrap: 'wrap',
            }}
          >
            <div>
              <p
                style={{
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: '#B8E3E9',
                  marginBottom: '0.5rem',
                }}
              >
                {ctaBanner.kicker}
              </p>
              <h2 style={{ fontSize: '1.85rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                {ctaBanner.title}
              </h2>
              <p style={{ color: '#93B1B5', maxWidth: '560px', margin: 0 }}>
                {ctaBanner.description}
              </p>
            </div>
            <Link href={ctaBanner.buttonHref} className="estavo-btn-ice">
              {ctaBanner.buttonLabel} <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />

      {/* SCOPED ONLY TO THIS COMPONENT (WILL NOT AFFECT HOME OR HEADER/FOOTER) */}
      <style jsx>{`
        .about-hero-grid {
          display: grid;
          grid-template-columns: 1.3fr 0.9fr;
          gap: 3rem;
          align-items: center;
          margin-bottom: 3rem;
        }
        .about-strip-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.25rem;
        }
        .about-narrative-card {
          display: grid;
          grid-template-columns: 0.85fr 1.35fr;
          gap: 2.5rem;
          background-color: #ffffff;
          border: 1px solid rgba(147, 177, 181, 0.4);
          border-radius: 16px;
          padding: 2rem 2.25rem;
        }
        .about-cap-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.4rem;
        }
        .estavo-cap-card {
          background-color: #f5fafb;
          border: 1px solid rgba(147, 177, 181, 0.45);
          border-radius: 16px;
          padding: 1.85rem;
          transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
        }
        .estavo-cap-card:hover {
          border-color: #4f7c82;
          transform: translateY(-4px);
          box-shadow: 0 14px 30px rgba(11, 46, 51, 0.08);
        }
        .about-principles-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.25rem;
        }
        :global(.estavo-btn-primary) {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          background-color: #0b2e33;
          color: #ffffff;
          padding: 0.85rem 1.5rem;
          border-radius: 10px;
          font-weight: 600;
          font-size: 0.94rem;
          text-decoration: none;
          border: 1.5px solid #0b2e33;
          transition: all 0.2s ease;
        }
        :global(.estavo-btn-primary:hover) {
          background-color: #4f7c82;
          border-color: #4f7c82;
        }
        :global(.estavo-btn-ghost) {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          background-color: #ffffff;
          color: #0b2e33;
          padding: 0.85rem 1.5rem;
          border-radius: 10px;
          font-weight: 600;
          font-size: 0.94rem;
          text-decoration: none;
          border: 1.5px solid #93b1b5;
          transition: all 0.2s ease;
        }
        :global(.estavo-btn-ghost:hover) {
          background-color: #b8e3e9;
          border-color: #4f7c82;
        }
        :global(.estavo-btn-ice) {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          background-color: #b8e3e9;
          color: #0b2e33;
          padding: 0.85rem 1.5rem;
          border-radius: 10px;
          font-weight: 700;
          font-size: 0.94rem;
          text-decoration: none;
          transition: all 0.2s ease;
        }
        :global(.estavo-btn-ice:hover) {
          background-color: #ffffff;
        }
        @media (max-width: 960px) {
          .about-hero-grid,
          .about-narrative-card {
            grid-template-columns: 1fr;
          }
          .about-strip-grid,
          .about-principles-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @media (max-width: 560px) {
          .about-strip-grid,
          .about-principles-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </>
  );
}