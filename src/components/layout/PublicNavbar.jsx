import React, { useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';
import { gsap } from 'gsap';
import Brand from '../Brand';
import { useAuth } from '../../context/AuthContext';
import './PublicNavbar.scss';

const links = [
  { label: 'Home', to: '/' },
  { label: 'Agents', to: '/agents' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
  { label: 'Help', to: '/help' },
];

export default function PublicNavbar() {
  const [open, setOpen] = useState(false);
  const overlayRef = useRef(null);
  const drawerRef = useRef(null);
  const { user, role, isDemo } = useAuth();

  useLayoutEffect(() => {
    if (!open) return undefined;
    document.body.style.overflow = 'hidden';
    const context = gsap.context(() => {
      gsap.fromTo(overlayRef.current, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'power1.out' });
      gsap.fromTo(drawerRef.current, { xPercent: 100 }, { xPercent: 0, duration: 0.34, ease: 'power3.out' });
      gsap.fromTo('.mobile-drawer__item', { x: 14, opacity: 0 }, { x: 0, opacity: 1, duration: 0.24, stagger: 0.035, delay: 0.12, ease: 'power2.out' });
    }, drawerRef);
    const onKeyDown = (event) => { if (event.key === 'Escape') closeDrawer(); };
    window.addEventListener('keydown', onKeyDown);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKeyDown); context.revert(); };
  }, [open]);

  const closeDrawer = () => {
    if (!drawerRef.current) { setOpen(false); return; }
    gsap.to(drawerRef.current, { xPercent: 100, duration: 0.22, ease: 'power2.in', onComplete: () => setOpen(false) });
    gsap.to(overlayRef.current, { opacity: 0, duration: 0.2 });
  };

  return <>
    <header className="public-header">
      <div className="public-header__inner">
        <Brand />
        <nav className="public-header__nav" aria-label="Main navigation">
          {links.map(({label,to}) => <NavLink key={to} to={to} end={to === '/'} className={({isActive}) => `public-header__link${isActive?' is-active':''}`}>{label}</NavLink>)}
        </nav>
        <div className="public-header__actions">
          {user ? <Link to={isDemo?'/demo':'/app'} className="public-header__primary">Workspace <span className="public-header__role">{role}</span></Link> : <><Link to="/login" className="public-header__signin">Sign in</Link><Link to="/signup" className="public-header__primary">Get started <ArrowRight size={15}/></Link></>}
        </div>
        <button type="button" className="public-header__menu" onClick={() => setOpen(true)} aria-label="Open navigation menu" aria-expanded={open}><Menu size={22}/></button>
      </div>
    </header>

    {open && <div ref={overlayRef} className="mobile-drawer__overlay" onMouseDown={(event) => { if(event.target===overlayRef.current) closeDrawer(); }}>
      <aside ref={drawerRef} className="mobile-drawer" aria-label="Mobile navigation" aria-modal="true" role="dialog">
        <div className="mobile-drawer__head"><Brand/><button type="button" onClick={closeDrawer} className="mobile-drawer__close" aria-label="Close navigation menu"><X size={21}/></button></div>
        <p className="mobile-drawer__eyebrow">Explore ESTAVO</p>
        <nav className="mobile-drawer__links">{links.map(({label,to},index)=><NavLink key={to} to={to} end={to==='/'} onClick={closeDrawer} className={({isActive})=>`mobile-drawer__item${isActive?' is-active':''}`}><span className="mobile-drawer__number">0{index+1}</span>{label}<ArrowRight size={16}/></NavLink>)}</nav>
        <div className="mobile-drawer__bottom">{user ? <Link to={isDemo?'/demo':'/app'} onClick={closeDrawer} className="public-header__primary">Open workspace <ArrowRight size={16}/></Link> : <><Link to="/login" onClick={closeDrawer} className="mobile-drawer__secondary">Sign in</Link><Link to="/signup" onClick={closeDrawer} className="public-header__primary">Create account <ArrowRight size={16}/></Link></>}<p>Property management, made clearer.</p></div>
      </aside>
    </div>}
  </>;
}
