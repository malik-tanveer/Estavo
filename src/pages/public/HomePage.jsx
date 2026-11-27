import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowRight, Building2, ChartNoAxesCombined, CircleDollarSign, ClipboardList, ShieldCheck, Users, Wrench } from 'lucide-react';
import PublicNavbar from '../../components/layout/PublicNavbar';
import PublicFooter from '../../components/layout/PublicFooter';
import './HomePage.scss';
import './HomePage.scss';

const features = [
  { icon: Building2, title: 'Properties & units', text: 'Keep buildings, unit details, occupancy, and property notes organized in one portfolio.' },
  { icon: Users, title: 'Tenant records', text: 'Maintain tenant contacts and tenancy information alongside the property they belong to.' },
  { icon: CircleDollarSign, title: 'Rent & finances', text: 'Record invoices, payments, and expenses, then review clear portfolio summaries.' },
  { icon: Wrench, title: 'Maintenance', text: 'Log repair requests, assign priorities, and follow work through to completion.' },
];

export default function HomePage() {
  return <div className="home-page min-h-screen bg-[#f5f8f8] text-[#0b2e33]"><PublicNavbar/><main>
    <section className="home-hero"><div className="home-hero__glow"/><div className="home-hero__inner"><p className="home-kicker"><span/>PROPERTY OPERATIONS, MADE CLEARER</p><h1>Take care of every property <em>with confidence.</em></h1><p className="home-hero__lead">ESTAVO brings property records, tenants, rent activity, and maintenance into one practical workspace for owners and their teams.</p><div className="home-hero__actions"><Link to="/dashboard" className="home-button home-button--light">Explore ESTAVO <ArrowRight size={17}/></Link><Link to="/about" className="home-text-link">See what you can do <ArrowDownRight size={16}/></Link></div><div className="home-hero__note"><ShieldCheck size={17}/> Clear records. Organized work. Better visibility.</div></div><div className="home-hero__visual" aria-hidden="true"><div className="home-orbit home-orbit--one"/><div className="home-orbit home-orbit--two"/><div className="home-hero__card"><div className="home-card-top"><span>PORTFOLIO OVERVIEW</span><span className="home-status-dot"/></div><div className="home-card-building"><span className="home-building-icon"><Building2 size={22}/></span><div><b>Your properties</b><small>One organized view</small></div></div><div className="home-card-metric"><div><small>RENT ACTIVITY</small><b>Up to date</b></div><ChartNoAxesCombined size={26}/></div><div className="home-card-row"><span><Users size={15}/> Tenant records</span><span>Organized</span></div><div className="home-card-row"><span><ClipboardList size={15}/> Open tasks</span><span>In view</span></div></div></div></section>
    <section className="home-intro"><div><p className="home-kicker home-kicker--dark">ONE WORKSPACE FOR THE DETAILS</p><h2>Less scattered paperwork.<br/><span>More clarity day to day.</span></h2></div><p>From a single rental unit to a growing portfolio, keep essential property work in one place. ESTAVO helps you see what is recorded, what is due, and what needs attention.</p></section>
    <section className="home-features">{features.map(({icon:Icon,title,text},i)=><article className="home-feature" key={title}><span className="home-feature__icon"><Icon size={23}/></span><span className="home-feature__number">0{i+1}</span><h3>{title}</h3><p>{text}</p></article>)}</section>
    <section className="home-workflow"><div className="home-workflow__copy"><p className="home-kicker home-kicker--dark">A SIMPLE WORKFLOW</p><h2>Know where things stand, without chasing every detail.</h2><p>Bring your portfolio basics together, keep records current, and give your team a shared view of the work ahead.</p><Link to="/help" className="home-inline-link">Learn how ESTAVO works <ArrowRight size={16}/></Link></div><div className="home-steps"><div><span>01</span><p><b>Add your properties</b><small>Set up buildings and units with the details you rely on.</small></p></div><div><span>02</span><p><b>Keep records together</b><small>Connect tenant, rent, and maintenance activity to your portfolio.</small></p></div><div><span>03</span><p><b>Review and act</b><small>Use summaries to spot pending payments and work that needs follow-up.</small></p></div></div></section>
    <section className="home-cta"><div><p className="home-kicker">BUILT FOR PROPERTY OWNERS</p><h2>Make property management feel more manageable.</h2><p>See how ESTAVO can support your day-to-day operations.</p></div><Link to="/contact" className="home-button home-button--light">Talk to our team <ArrowRight size={17}/></Link></section>
  </main><PublicFooter/></div>;
}
