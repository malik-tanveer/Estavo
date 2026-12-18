"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import {
  ArrowRight,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Phone,
  RefreshCw,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { gsap } from "gsap";
import { useCurrentUser } from "./AuthProvider";
import { auth } from "../../lib/firebase";
import { getPortalRouteForRole, ROLE_LABELS, ROLES } from "../../lib/rbac";
import ThemeToggle from "./ThemeToggle";

const links = [
  ["Home", "/"],
  ["About", "/about"],
  ["Contact", "/contact"],
  ["Properties", "/properties"],
  ["Agents", "/agents"],
  ["Help", "/help"],
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const overlay = useRef(null);
  const drawer = useRef(null);
  const trigger = useRef(null);
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, role, isAdmin, loading } = useCurrentUser();
  const portalHref = getPortalRouteForRole(role, profile);
  const roleLabel = ROLE_LABELS[role] || "Member";

  const isLinkActive = (href) => {
    if (href === "/") return pathname === "/";
    if (href.startsWith("/#")) return false;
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
      ease: "power2.in",
      onComplete: () => {
        setOpen(false);
        trigger.current?.focus();
      },
    });
    gsap.to(overlay.current, { opacity: 0, duration: 0.18 });
  };

  useLayoutEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const ctx = gsap.context(() => {
      gsap.fromTo(
        overlay.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.2 },
      );
      gsap.fromTo(
        drawer.current,
        { xPercent: 100 },
        { xPercent: 0, duration: 0.32, ease: "power3.out" },
      );
      gsap.fromTo(
        ".drawer-links a, .drawer-bottom > *",
        { x: 14, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.22,
          stagger: 0.035,
          delay: 0.08,
          ease: "power2.out",
          clearProps: "transform,opacity",
        },
      );
    }, drawer);

    const onKey = (e) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      ctx.revert();
    };
  }, [open]);

  const closeNow = () => setOpen(false);

  const handleLogout = async () => {
    closeNow();
    if (auth) await signOut(auth);
    router.replace("/login");
  };

  const accountLabel = profile?.name || user?.displayName || "Account";

  return (
    <header className="topbar estavo-header">
      <Link href="/" className="brand estavo-brand">
        <img src="/brand-logo.jpg" alt="ESTAVO logo" />
        <span>
          ESTAVO
          <small>PROPERTY MANAGEMENT</small>
        </span>
      </Link>

      <nav aria-label="Main navigation" className="estavo-nav">
        {links.map(([label, href]) => {
          const active = isLinkActive(href);
          return (
            <Link
              href={href}
              key={href}
              className={active ? "is-active" : undefined}
              aria-current={active ? "page" : undefined}
            >
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="topbar-actions estavo-actions">
        <ThemeToggle />
        <button
          type="button"
          className="theme-toggle"
          onClick={() => window.location.reload()}
          aria-label="Refresh page"
          title="Refresh"
        >
          <RefreshCw size={16} />
        </button>
        {!loading && user ? (
          <>
            <Link href={portalHref} className="login-link estavo-chip-link">
              <LayoutDashboard size={15} />
              Portal
            </Link>
            {isAdmin && (
              <Link
                href="/admin-dashboard"
                className="topbar-cta estavo-admin-pill"
              >
                <ShieldCheck size={15} />
                Admin
              </Link>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="login-link logout-inline estavo-logout-btn"
              aria-label="Log out"
              title="Log out"
            >
              <LogOut size={15} />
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

      {open &&
        createPortal(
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
                  <small>PROPERTY MANAGEMENT</small>
                </span>
              </Link>
              <button
                type="button"
                className="drawer-close estavo-drawer-close"
                onClick={close}
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>

            {!loading && user && (
              <div className="estavo-drawer-user">
                <span className="estavo-drawer-user__badge">{roleLabel.toUpperCase()}</span>
                <strong>{accountLabel}</strong>
                {user.email && <small>{user.email}</small>}
              </div>
            )}

            <p className="drawer-label estavo-drawer-label">Navigation</p>
            <nav
              className="drawer-links estavo-drawer-nav"
              aria-label="Mobile navigation"
            >
              {links.map(([label, href]) => {
                const active = isLinkActive(href);
                return (
                  <Link
                    href={href}
                    key={href}
                    onClick={closeNow}
                    className={active ? "is-active" : undefined}
                    aria-current={active ? "page" : undefined}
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
              <button
                type="button"
                className="estavo-d-secondary"
                onClick={() => window.location.reload()}
              >
                <RefreshCw size={15} />
                Refresh
              </button>
              {!loading && user ? (
                <>
                  <Link
                    className="drawer-signup estavo-d-primary"
                    href={portalHref}
                    onClick={closeNow}
                  >
                    <LayoutDashboard size={15} />
                    Open Portal Dashboard
                  </Link>
                  {role === ROLES.SOCIETY_ADMIN && profile?.approvalStatus === 'approved' && (
                    <Link
                      className="drawer-login estavo-d-secondary"
                      href="/app"
                      onClick={closeNow}
                    >
                      <LayoutDashboard size={15} />
                      Personal Workspace
                    </Link>
                  )}
                  {isAdmin && (
                    <Link
                      className="drawer-login estavo-d-secondary"
                      href="/admin-dashboard"
                      onClick={closeNow}
                    >
                      <ShieldCheck size={15} />
                      Admin Dashboard
                    </Link>
                  )}
                  <button
                    type="button"
                    className="drawer-logout estavo-d-logout"
                    onClick={handleLogout}
                  >
                    <LogOut size={15} />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    className="drawer-login estavo-d-secondary"
                    href="/login"
                    onClick={closeNow}
                  >
                    Login
                  </Link>
                  <Link
                    className="drawer-signup estavo-d-primary"
                    href="/signup"
                    onClick={closeNow}
                  >
                    Get Started <ArrowRight size={15} />
                  </Link>
                </>
              )}
            </div>
          </aside>
        </div>,
        document.body
      )}
    </header>
  );
}
