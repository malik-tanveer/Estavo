import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, CircleHelp, CreditCard, Users, Wrench } from 'lucide-react';
import PublicNavbar from '../../components/layout/PublicNavbar';
import PublicFooter from '../../components/layout/PublicFooter';

const topics = [
  { icon: Building2, title: 'Properties and units', text: 'Create property records, organize units, and keep addresses, unit details, occupancy, and notes together. The dashboard gives owners a single place to review their portfolio.' },
  { icon: Users, title: 'Tenants and team', text: 'Maintain tenant records and invite team members to help with property operations. Keep contact and tenancy details current, and limit access to people who need it.' },
  { icon: CreditCard, title: 'Rent and payments', text: 'Record invoices, payments, and expenses to understand what is due and what has been collected. Review entries carefully and keep your own supporting financial records.' },
  { icon: Wrench, title: 'Maintenance', text: 'Log repair requests, set priorities, and track work from open to completed. Add clear descriptions so owners and team members can follow progress.' },
];

const faqs = [
  ['How do I get started?', 'Create an account, set up your organization, and add your first property. From there, you can add units, tenant details, and records that match your workflow.'],
  ['Can I invite a colleague?', 'Use Team & Invites in the dashboard to invite a colleague by email and choose an available role. Only invite people who should have access to your organization.'],
  ['How do I update an agent profile?', 'Open the owner dashboard at /dashboard, sign in to the dashboard, and use the agent directory controls. Firestore changes require an authenticated Firebase session.'],
  ['Where can I get help with my account?', 'Contact the ESTAVO team from the Contact page. Include the email associated with your account and a short description of the issue. Do not send your password or sensitive tenant documents by email.'],
];

export default function HelpPage() {
  return <div className="min-h-screen flex flex-col bg-[#f5f8f8] text-[#0b2e33]"><PublicNavbar/><main className="mx-auto w-full max-w-6xl flex-1 px-5 py-14 sm:px-8 sm:py-20">
    <header className="max-w-3xl"><p className="text-sm font-bold uppercase tracking-[.18em] text-[#4f7c82]">Help center</p><h1 className="mt-3 text-4xl font-extrabold leading-tight sm:text-5xl">A clearer way to manage your properties</h1><p className="mt-5 text-lg leading-relaxed text-[#4f7c82]">Find practical guidance for ESTAVO’s property, tenant, finance, and maintenance tools. Start with a topic below or browse the common questions.</p><Link to="/contact" className="mt-7 inline-flex rounded-xl bg-[#0b2e33] px-5 py-3 font-bold text-white hover:bg-[#4f7c82]">Contact support</Link></header>
    <section className="mt-14 grid gap-5 sm:grid-cols-2">{topics.map(({icon:Icon,title,text})=><article key={title} className="rounded-3xl border border-[#d5e5e7] bg-white p-6 shadow-sm sm:p-7"><span className="grid size-12 place-items-center rounded-2xl bg-[#b8e3e9] text-[#0b2e33]"><Icon size={22}/></span><h2 className="mt-5 text-xl font-bold">{title}</h2><p className="mt-2 leading-relaxed text-[#4f7c82]">{text}</p></article>)}</section>
    <section className="mt-16"><div className="flex items-center gap-3"><CircleHelp className="text-[#4f7c82]"/><h2 className="text-2xl font-extrabold">Common questions</h2></div><div className="mt-5 divide-y divide-[#d5e5e7] rounded-3xl border border-[#d5e5e7] bg-white px-6">{faqs.map(([question,answer])=><details key={question} className="group py-5"><summary className="cursor-pointer list-none pr-8 font-bold marker:hidden">{question}<span className="float-right text-[#4f7c82] group-open:rotate-45">＋</span></summary><p className="mt-3 max-w-3xl leading-relaxed text-[#4f7c82]">{answer}</p></details>)}</div></section>
    <aside className="mt-12 rounded-3xl bg-[#0b2e33] p-7 text-white sm:p-9"><h2 className="text-2xl font-bold">Still need a hand?</h2><p className="mt-2 max-w-2xl leading-relaxed text-[#b8e3e9]">Tell us what you were trying to do and what happened. We’ll use those details to point you to the right next step.</p><Link to="/contact" className="mt-5 inline-block rounded-xl bg-[#b8e3e9] px-5 py-3 font-bold text-[#0b2e33]">Get in touch</Link></aside>
  </main><PublicFooter/></div>;
}
