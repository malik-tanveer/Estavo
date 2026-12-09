'use client';

import Link from 'next/link';
import { ArrowRight, CheckCircle2, Mail, MessageSquare, Phone } from 'lucide-react';
import SiteHeader from '../SiteHeader';
import SiteFooter from '../SiteFooter';
import ContactFormClient from '../ContactFormClient';
import { contactContent } from '../../../content/contact';

const channelIcons = {
  email: Mail,
  phone: Phone,
};

export default function ContactPageView() {
  const { hero, highlights, channels, reasonsHeading, reasons, faqs, closingBox } = contactContent;

  return (
    <>
      <SiteHeader />
      <main
        style={{
          backgroundColor: '#F5FAFB',
          color: '#0B2E33',
          width: '100%',
          textAlign: 'left',
        }}
      >
        {/* TOP FULL-WIDTH HERO BAND */}
        <section
          style={{
            backgroundColor: '#FFFFFF',
            borderBottom: '1px solid rgba(147, 177, 181, 0.38)',
            padding: '4.25rem clamp(1.25rem, 5vw, 4.5rem) 3.5rem',
          }}
        >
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
              marginBottom: '0.85rem',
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
              fontSize: 'clamp(2.1rem, 3.8vw, 3rem)',
              lineHeight: 1.15,
              fontWeight: 800,
              color: '#0B2E33',
              marginBottom: '1.1rem',
              maxWidth: '24ch',
            }}
          >
            {hero.title}
          </h1>

          <p
            style={{
              fontSize: '1.05rem',
              lineHeight: 1.7,
              color: '#2F5257',
              maxWidth: '64ch',
              marginBottom: '2.25rem',
            }}
          >
            {hero.intro}
          </p>

          {/* 4-COLUMN QUICK INFO STRIP */}
          <div className="contact-highlights-grid">
            {highlights.map((item) => (
              <div
                key={item.label}
                style={{
                  backgroundColor: '#F5FAFB',
                  border: '1px solid rgba(147, 177, 181, 0.45)',
                  borderRadius: '12px',
                  padding: '1rem 1.2rem',
                }}
              >
                <span
                  style={{
                    display: 'block',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.07em',
                    color: '#4F7C82',
                    marginBottom: '0.25rem',
                  }}
                >
                  {item.label}
                </span>
                <strong style={{ fontSize: '0.96rem', color: '#0B2E33' }}>{item.value}</strong>
              </div>
            ))}
          </div>
        </section>

        {/* MAIN FORM + SIDEBAR SECTION */}
        <section style={{ padding: '4rem clamp(1.25rem, 5vw, 4.5rem)' }}>
          <div className="contact-main-grid">
            {/* Left: Contact Form Panel */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid rgba(147, 177, 181, 0.45)',
                borderRadius: '18px',
                padding: 'clamp(1.5rem, 3vw, 2.5rem)',
                boxShadow: '0 14px 34px rgba(11, 46, 51, 0.05)',
              }}
            >
              <ContactFormClient />
            </div>

            {/* Right: Channels + Reasons + Closing Box */}
            <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* Direct Channels */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {channels.map((channel) => {
                  const Icon = channelIcons[channel.id] || Mail;
                  return (
                    <a
                      key={channel.id}
                      href={channel.href}
                      className="estavo-channel-card"
                    >
                      <div
                        style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: '11px',
                          backgroundColor: '#B8E3E9',
                          color: '#0B2E33',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Icon size={20} />
                      </div>
                      <div>
                        <span
                          style={{
                            display: 'block',
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.07em',
                            color: '#4F7C82',
                            marginBottom: '0.2rem',
                          }}
                        >
                          {channel.label}
                        </span>
                        <b
                          style={{
                            display: 'block',
                            fontSize: '1.05rem',
                            color: '#0B2E33',
                            marginBottom: '0.25rem',
                          }}
                        >
                          {channel.value}
                        </b>
                        <small style={{ display: 'block', fontSize: '0.86rem', color: '#46696E' }}>
                          {channel.note}
                        </small>
                      </div>
                    </a>
                  );
                })}
              </div>

              {/* Contact Reasons Box */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid rgba(147, 177, 181, 0.45)',
                  borderRadius: '16px',
                  padding: '1.75rem',
                }}
              >
                <h3
                  style={{
                    fontSize: '1.15rem',
                    fontWeight: 700,
                    color: '#0B2E33',
                    marginBottom: '1.1rem',
                  }}
                >
                  {reasonsHeading}
                </h3>
                <ul
                  style={{
                    listStyle: 'none',
                    padding: 0,
                    margin: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.95rem',
                  }}
                >
                  {reasons.map((item) => (
                    <li
                      key={item.title}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '0.65rem',
                        paddingBottom: '0.85rem',
                        borderBottom: '1px solid rgba(147, 177, 181, 0.25)',
                      }}
                    >
                      <CheckCircle2
                        size={17}
                        style={{ color: '#4F7C82', marginTop: '0.2rem', flexShrink: 0 }}
                      />
                      <div>
                        <b style={{ display: 'block', fontSize: '0.95rem', color: '#0B2E33' }}>
                          {item.title}
                        </b>
                        <span style={{ fontSize: '0.88rem', color: '#45686D' }}>
                          {item.description}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Dark Closing Box */}
              <div
                style={{
                  background: 'linear-gradient(155deg, #0B2E33 0%, #13444B 100%)',
                  color: '#FFFFFF',
                  borderRadius: '16px',
                  padding: '1.85rem',
                  border: '1px solid rgba(184, 227, 233, 0.25)',
                }}
              >
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    backgroundColor: 'rgba(184, 227, 233, 0.16)',
                    color: '#B8E3E9',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '0.9rem',
                  }}
                >
                  <MessageSquare size={18} />
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                  {closingBox.title}
                </h3>
                <p
                  style={{
                    fontSize: '0.92rem',
                    lineHeight: 1.6,
                    color: '#93B1B5',
                    marginBottom: '1.25rem',
                  }}
                >
                  {closingBox.description}
                </p>
                <Link href={closingBox.linkHref} className="estavo-help-pill">
                  {closingBox.linkLabel} <ArrowRight size={15} />
                </Link>
              </div>
            </aside>
          </div>
        </section>

        {/* QUICK FAQS FULL-WIDTH BAND */}
        <section
          style={{
            backgroundColor: '#FFFFFF',
            borderTop: '1px solid rgba(147, 177, 181, 0.38)',
            padding: '4rem clamp(1.25rem, 5vw, 4.5rem) 5rem',
          }}
        >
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
            {faqs.kicker}
          </p>
          <h2
            style={{
              fontSize: '1.85rem',
              fontWeight: 800,
              color: '#0B2E33',
              marginBottom: '2rem',
            }}
          >
            {faqs.title}
          </h2>

          <div className="contact-faq-grid">
            {faqs.items.map((faq) => (
              <div
                key={faq.question}
                style={{
                  backgroundColor: '#F5FAFB',
                  border: '1px solid rgba(147, 177, 181, 0.45)',
                  borderRadius: '14px',
                  padding: '1.6rem',
                }}
              >
                <h3
                  style={{
                    fontSize: '1.05rem',
                    fontWeight: 700,
                    color: '#0B2E33',
                    marginBottom: '0.6rem',
                    lineHeight: 1.4,
                  }}
                >
                  {faq.question}
                </h3>
                <p
                  style={{
                    fontSize: '0.93rem',
                    lineHeight: 1.65,
                    color: '#45686D',
                    margin: 0,
                  }}
                >
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />

      {/* SCOPED ONLY TO CONTACT PAGE */}
      <style jsx>{`
        .contact-highlights-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.15rem;
        }
        .contact-main-grid {
          display: grid;
          grid-template-columns: 1.25fr 0.85fr;
          gap: 2.25rem;
          align-items: start;
        }
        .contact-faq-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.35rem;
        }
        :global(.estavo-channel-card) {
          display: flex;
          align-items: flex-start;
          gap: 1rem;
          background-color: #ffffff;
          border: 1.5px solid rgba(147, 177, 181, 0.5);
          border-radius: 16px;
          padding: 1.35rem 1.5rem;
          text-decoration: none;
          transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
        }
        :global(.estavo-channel-card:hover) {
          border-color: #4f7c82;
          transform: translateY(-2px);
          box-shadow: 0 12px 26px rgba(11, 46, 51, 0.08);
        }
        :global(.estavo-help-pill) {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          background-color: #b8e3e9;
          color: #0b2e33;
          padding: 0.7rem 1.2rem;
          border-radius: 9px;
          font-size: 0.88rem;
          font-weight: 700;
          text-decoration: none;
          transition: background-color 0.2s ease;
        }
        :global(.estavo-help-pill:hover) {
          background-color: #ffffff;
        }
        @media (max-width: 960px) {
          .contact-main-grid {
            grid-template-columns: 1fr;
          }
          .contact-highlights-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .contact-faq-grid {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 540px) {
          .contact-highlights-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </>
  );
}