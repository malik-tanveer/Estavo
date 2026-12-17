'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import {
  ArrowRight,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Phone,
  ShieldCheck,
  UserRound,
  X,
} from 'lucide-react';
import { gsap } from 'gsap';
import { useCurrentUser } from './AuthProvider';
import { auth } from '../../lib/firebase';
import ThemeToggle from './ThemeToggle';

const links = [
  ['Home', '/'],
  ['About', '/about'],
  ['Contact', '/contact'],
  ['Properties', '/properties'],
  ['Agents', '/agents'],
  ['Help', '/help'],
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const overlay = useRef(null);
  const drawer = useRef(null);
  const trigger = useRef(null);
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, isAdmin, loading } = useCurrentUser();

  const isLinkActive = (href) => {
    if (href === '/') return pathname === '/';
    if (href.startsWith('/#')) return false;
    return pathname === href || pathname?.startsWith(`${href}/`);
  };

  const close = () => {
    if (!drawer.current) {
      setOpen(false);
      return;
    }
    gsap.to(drawer.current, {
      xPercent: 100,
      duration: 0.22,
      ease: 'power2.in',
      onComplete: () => {
        setOpen(false);
        trigger.current?.focus();
      },
    });
    gsap.to(overlay.current, { opacity: 0, duration: 0.18 });
  };

  useLayoutEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const ctx = gsap.context(() => {
      gsap.fromTo(overlay.current, { opacity: 0 }, { opacity: 1, duration: 0.2 });
      gsap.fromTo(
        drawer.current,
        { xPercent: 100 },
        { xPercent: 0, duration: 0.32, ease: 'power3.out' }
      );
      gsap.fromTo(
        '.drawer-links a, .drawer-bottom > *',
        { x: 14, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.22, stagger: 0.04, delay: 0.1, ease: 'power2.out' }
      );
    }, drawer);

    const onKey = (e) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      ctx.revert();
    };
  }, [open]);

  const closeNow = () => setOpen(false);

  const handleLogout = async () => {
    closeNow();
    if (auth) await signOut(auth);
    router.replace('/login');
  };

  const accountLabel = profile?.name || user?.displayName || 'Account';

  return (
    <header className="topbar estavo-header">
      <Link href="/" className="brand estavo-brand">
        <img src="/brand-logo.jpg" alt="ESTAVO logo" />
        <span>
          ESTAVO
          <small>by SOFOTONIC</small>
        </span>
      </Link>

      <nav aria-label="Main navigation" className="estavo-nav">
        {links.map(([label, href]) => {
          const active = isLinkActive(href);
          return (
            <Link
              href={href}
              key={href}
              className={active ? 'is-active' : undefined}
              aria-current={active ? 'page' : undefined}
            >
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="topbar-actions estavo-actions">
        <ThemeToggle />
        {!loading && user ? (
          <>
            <Link href="/app/profile" className="login-link estavo-chip-link" title={accountLabel}>
              <UserRound size={15} />
              Profile
            </Link>
            <Link href="/app" className="login-link estavo-chip-link">
              <LayoutDashboard size={15} />
              Workspace
            </Link>
            {isAdmin && (
              <Link href="/admin-dashboard" className="topbar-cta estavo-admin-pill">
                <ShieldCheck size={15} />
                Admin
              </Link>
            )}
            <button type="button" onClick={handleLogout} className="login-link logout-inline estavo-logout-btn">
              <LogOut size={15} />
              Logout
            </button>
          </>
        ) : (
          <>
            <Link href="/login" className="login-link estavo-login-btn">
              Login
            </Link>
            <Link href="/signup" className="topbar-cta estavo-get-started">
              Get Started <ArrowRight size={15} />
            </Link>
          </>
        )}
      </div>

      <button
        ref={trigger}
        className="menu-button estavo-menu-btn"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        aria-expanded={open}
      >
        <Menu size={20} />
      </button>

      {open && (
        <div
          ref={overlay}
          className="drawer-overlay estavo-drawer-overlay"
          onMouseDown={(e) => e.target === overlay.current && close()}
        >
          <aside
            ref={drawer}
            className="side-drawer estavo-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Main navigation"
          >
            <div className="drawer-heading estavo-drawer-head">
              <Link href="/" className="brand estavo-brand" onClick={closeNow}>
                <img src="/brand-logo.jpg" alt="ESTAVO logo" />
                <span>
                  ESTAVO
                  <small>by SOFOTONIC</small>
                </span>
              </Link>
              <button className="drawer-close estavo-drawer-close" onClick={close} aria-label="Close menu">
                <X size={18} />
              </button>
            </div>

            {!loading && user && (
              <div className="estavo-drawer-user">
                <span className="estavo-drawer-user__badge">SIGNED IN</span>
                <strong>{accountLabel}</strong>
                {user.email && <small>{user.email}</small>}
              </div>
            )}

            <p className="drawer-label estavo-drawer-label">Navigation</p>
            <nav className="drawer-links estavo-drawer-nav" aria-label="Mobile navigation">
              {links.map(([label, href]) => {
                const active = isLinkActive(href);
                return (
                  <Link
                    href={href}
                    key={href}
                    onClick={closeNow}
                    className={active ? 'is-active' : undefined}
                    aria-current={active ? 'page' : undefined}
                  >
                    <span>{label}</span>
                    <ArrowRight size={16} />
                  </Link>
                );
              })}
            </nav>

            <div className="drawer-contact estavo-drawer-contact">
              <b>Direct Support</b>
              <a href="mailto:mtanveerdev@gmail.com">
                <Mail size={14} />
                <span>mtanveerdev@gmail.com</span>
              </a>
              <a href="tel:+923257048768">
                <Phone size={14} />
                <span>+92 325 7048768</span>
              </a>
            </div>

            <div className="drawer-bottom estavo-drawer-bottom">
              <ThemeToggle showLabel className="theme-toggle--drawer" />
              {!loading && user ? (
                <>
                  <Link className="drawer-signup estavo-d-primary" href="/app" onClick={closeNow}>
                    <LayoutDashboard size={15} />
                    Workspace
                  </Link>
                  {isAdmin && (
                    <Link className="drawer-login estavo-d-secondary" href="/admin-dashboard" onClick={closeNow}>
                      <ShieldCheck size={15} />
                      Admin Dashboard
                    </Link>
                  )}
                  <Link className="drawer-login estavo-d-secondary" href="/app/profile" onClick={closeNow}>
                    <UserRound size={15} />
                    Profile
                  </Link>
                  <button type="button" className="drawer-logout estavo-d-logout" onClick={handleLogout}>
                    <LogOut size={15} />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link className="drawer-login estavo-d-secondary" href="/login" onClick={closeNow}>
                    Login
                  </Link>
                  <Link className="drawer-signup estavo-d-primary" href="/signup" onClick={closeNow}>
                    Get Started <ArrowRight size={15} />
                  </Link>
                </>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* SCOPED ONLY TO SITE HEADER */}
      <style jsx>{`
        .estavo-header {
          backdrop-filter: blur(12px);
          border-bottom: 1px solid rgba(147, 177, 181, 0.28);
          transition: background-color 0.2s ease, border-color 0.2s ease;
        }

        :global(.estavo-brand) {
          display: inline-flex;
          align-items: center;
          gap: 0.7rem;
          text-decoration: none;
        }

        :global(.estavo-brand img) {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          object-fit: cover;
          border: 1px solid rgba(79, 124, 130, 0.35);
        }

        :global(.estavo-brand span) {
          display: flex;
          flex-direction: column;
          font-weight: 800;
          letter-spacing: 0.03em;
          line-height: 1.08;
        }

        :global(.estavo-brand small) {
          font-size: 0.68rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: #4f7c82;
          margin-top: 0.14rem;
        }

        .estavo-nav :global(a) {
          position: relative;
          border-radius: 8px;
          padding: 0.45rem 0.75rem;
          font-size: 0.92rem;
          font-weight: 600;
          transition: color 0.18s ease, background-color 0.18s ease;
        }

        .estavo-nav :global(a:hover) {
          background-color: rgba(184, 227, 233, 0.28);
          color: #0b2e33;
        }

        .estavo-nav :global(a.is-active) {
          background-color: rgba(184, 227, 233, 0.42);
          color: #0b2e33;
          font-weight: 700;
        }

        .estavo-actions {
          display: flex;
          align-items: center;
          gap: 0.55rem;
        }

        :global(.estavo-chip-link) {
          display: inline-flex;
          align-items: center;
          gap: 0.38rem;
          padding: 0.48rem 0.78rem;
          border-radius: 9px;
          font-size: 0.86rem;
          font-weight: 600;
          text-decoration: none;
          border: 1px solid rgba(147, 177, 181, 0.45);
          transition: all 0.18s ease;
        }

        :global(.estavo-chip-link:hover) {
          border-color: #4f7c82;
          background-color: rgba(184, 227, 233, 0.24);
        }

        :global(.estavo-login-btn) {
          padding: 0.5rem 0.85rem;
          border-radius: 9px;
          font-size: 0.9rem;
          font-weight: 600;
          text-decoration: none;
          transition: color 0.18s ease, background-color 0.18s ease;
        }

        :global(.estavo-login-btn:hover) {
          background-color: rgba(184, 227, 233, 0.26);
        }

        :global(.estavo-get-started) {
          display: inline-flex;
          align-items: center;
          gap: 0.42rem;
          background-color: #0b2e33;
          color: #ffffff;
          padding: 0.56rem 1.05rem;
          border-radius: 9px;
          font-size: 0.89rem;
          font-weight: 700;
          text-decoration: none;
          transition: background-color 0.2s ease, transform 0.2s ease;
        }

        :global(.estavo-get-started:hover) {
          background-color: #4f7c82;
          transform: translateY(-1px);
        }

        :global(.estavo-admin-pill) {
          display: inline-flex;
          align-items: center;
          gap: 0.38rem;
          background-color: #4f7c82;
          color: #ffffff;
          padding: 0.5rem 0.9rem;
          border-radius: 9px;
          font-size: 0.86rem;
          font-weight: 700;
          text-decoration: none;
        }

        .estavo-logout-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          padding: 0.48rem 0.72rem;
          border-radius: 9px;
          font-size: 0.86rem;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.18s ease, color 0.18s ease;
        }

        .estavo-logout-btn:hover {
          background-color: rgba(11, 46, 51, 0.08);
        }

        /* Drawer Polish */
        .estavo-drawer-overlay {
          background-color: rgba(11, 46, 51, 0.52);
          backdrop-filter: blur(4px);
        }

        .estavo-drawer {
          border-left: 1px solid rgba(147, 177, 181, 0.4);
        }

        .estavo-drawer-user {
          background-color: rgba(184, 227, 233, 0.22);
          border: 1px solid rgba(79, 124, 130, 0.3);
          border-radius: 12px;
          padding: 0.85rem 1rem;
          margin: 0.75rem 0 0.25rem;
          display: flex;
          flex-direction: column;
          gap: 0.18rem;
        }

        .estavo-drawer-user__badge {
          font-size: 0.66rem;
          font-weight: 800;
          letter-spacing: 0.09em;
          color: #4f7c82;
        }

        .estavo-drawer-user strong {
          font-size: 0.95rem;
          color: #0b2e33;
        }

        .estavo-drawer-user small {
          font-size: 0.8rem;
          color: #45686d;
        }

        .estavo-drawer-nav :global(a) {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.72rem 0.85rem;
          border-radius: 10px;
          font-weight: 600;
          text-decoration: none;
          transition: background-color 0.18s ease, color 0.18s ease;
        }

        .estavo-drawer-nav :global(a:hover),
        .estavo-drawer-nav :global(a.is-active) {
          background-color: rgba(184, 227, 233, 0.35);
          color: #0b2e33;
        }

        .estavo-drawer-contact {
          display: flex;
          flex-direction: column;
          gap: 0.55rem;
          padding-top: 0.85rem;
          border-top: 1px solid rgba(147, 177, 181, 0.32);
        }

        .estavo-drawer-contact b {
          font-size: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #4f7c82;
        }

        .estavo-drawer-contact a {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.88rem;
          text-decoration: none;
          color: inherit;
        }

        .estavo-drawer-contact a:hover {
          color: #4f7c82;
        }

        :global(.estavo-d-primary) {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.45rem;
          background-color: #0b2e33;
          color: #ffffff;
          padding: 0.78rem 1rem;
          border-radius: 10px;
          font-weight: 700;
          text-decoration: none;
        }

        :global(.estavo-d-secondary) {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.45rem;
          border: 1.5px solid #93b1b5;
          padding: 0.74rem 1rem;
          border-radius: 10px;
          font-weight: 600;
          text-decoration: none;
        }

        .estavo-d-logout {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.45rem;
          padding: 0.72rem 1rem;
          border-radius: 10px;
          font-weight: 600;
          cursor: pointer;
        }
      `}</style>
    </header>
  );
}