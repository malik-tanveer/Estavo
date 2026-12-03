'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import {
  ArrowRight,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  UserRound,
  X,
} from 'lucide-react';
import { gsap } from 'gsap';
import { useCurrentUser } from './AuthProvider';
import { auth } from '../../lib/firebase';

const links = [
  ['Home', '/'],
  ['Properties', '/properties'],
  ['Agents', '/agents'],
  ['About', '/about'],
  ['Contact', '/contact'],
  ['Help', '/help'],
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const overlay = useRef(null);
  const drawer = useRef(null);
  const trigger = useRef(null);
  const router = useRouter();
  const { user, isAdmin, loading } = useCurrentUser();

  const close = () => {
    if (!drawer.current) {
      setOpen(false);
      return;
    }
    gsap.to(drawer.current, {
      xPercent: 100,
      duration: 0.24,
      ease: 'power2.in',
      onComplete: () => {
        setOpen(false);
        trigger.current?.focus();
      },
    });
    gsap.to(overlay.current, { opacity: 0, duration: 0.2 });
  };

  useLayoutEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const ctx = gsap.context(() => {
      gsap.fromTo(overlay.current, { opacity: 0 }, { opacity: 1, duration: 0.2 });
      gsap.fromTo(drawer.current, { xPercent: 100 }, { xPercent: 0, duration: 0.36, ease: 'power3.out' });
      gsap.fromTo(
        '.drawer-links a, .drawer-bottom > *',
        { x: 16, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.25, stagger: 0.045, delay: 0.12, ease: 'power2.out' }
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

  return (
    <header className="topbar">
      <Link href="/" className="brand">
        <img src="/brand-logo.jpg" alt="" />
        <span>
          ESTAVO<small>BY SOFOTONIC</small>
        </span>
      </Link>

      <nav aria-label="Main navigation">
        {links.map(([label, href]) => (
          <Link href={href} key={href}>
            {label}
          </Link>
        ))}
      </nav>

      <div className="topbar-actions">
        {!loading && user ? (
          <>
            <Link href="/app/profile" className="login-link">
              <UserRound size={15} />
              Profile
            </Link>
            <Link href="/app" className="login-link">
              <LayoutDashboard size={15} />
              Workspace
            </Link>
            {isAdmin && (
              <Link href="/dashboard" className="topbar-cta">
                <ShieldCheck size={15} />
                Admin
              </Link>
            )}
            <button type="button" onClick={handleLogout} className="login-link logout-inline">
              <LogOut size={15} />
              Logout
            </button>
          </>
        ) : (
          <>
            <Link href="/login" className="login-link">
              Login
            </Link>
            <Link href="/signup" className="topbar-cta">
              Get started <ArrowRight size={15} />
            </Link>
          </>
        )}
      </div>

      <button
        ref={trigger}
        className="menu-button"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        aria-expanded={open}
      >
        <Menu />
      </button>

      {open && (
        <div
          ref={overlay}
          className="drawer-overlay"
          onMouseDown={(e) => e.target === overlay.current && close()}
        >
          <aside ref={drawer} className="side-drawer" role="dialog" aria-modal="true" aria-label="Main navigation">
            <div className="drawer-heading">
              <Link href="/" className="brand" onClick={closeNow}>
                <img src="/brand-logo.jpg" alt="" />
                <span>
                  ESTAVO<small>BY SOFOTONIC</small>
                </span>
              </Link>
              <button className="drawer-close" onClick={close} aria-label="Close menu">
                <X />
              </button>
            </div>

            <p className="drawer-label">Explore ESTAVO</p>
            <nav className="drawer-links">
              {links.map(([label, href], i) => (
                <Link href={href} key={href} onClick={closeNow}>
                  <small>0{i + 1}</small>
                  {label}
                  <ArrowRight size={16} />
                </Link>
              ))}
            </nav>

            <div className="drawer-contact">
              <b>Contact &amp; Support</b>
              <a href="mailto:mtanveerdev@gmail.com">mtanveerdev@gmail.com</a>
              <a href="tel:+923257048768">+92 325 7048768</a>
            </div>

            <div className="drawer-bottom">
              {!loading && user ? (
                <>
                  <Link className="drawer-signup" href="/app" onClick={closeNow}>
                    <LayoutDashboard size={15} />
                    My Workspace
                  </Link>
                  {isAdmin && (
                    <Link className="drawer-login" href="/dashboard" onClick={closeNow}>
                      <ShieldCheck size={15} />
                      Admin Dashboard
                    </Link>
                  )}
                  <Link className="drawer-login" href="/app/profile" onClick={closeNow}>
                    <UserRound size={15} />
                    Profile
                  </Link>
                  <button type="button" className="drawer-logout" onClick={handleLogout}>
                    <LogOut size={15} />
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link className="drawer-login" href="/login" onClick={closeNow}>
                    Login
                  </Link>
                  <Link className="drawer-signup" href="/signup" onClick={closeNow}>
                    Get started <ArrowRight size={15} />
                  </Link>
                </>
              )}
            </div>
          </aside>
        </div>
      )}
    </header>
  );
}
