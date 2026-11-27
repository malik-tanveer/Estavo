import React from 'react';
import { Link } from 'react-router-dom';
import { LockKeyhole, Scale } from 'lucide-react';
import PublicNavbar from '../../components/layout/PublicNavbar';
import PublicFooter from '../../components/layout/PublicFooter';

const privacySections = [
  ['Information you provide', 'Depending on the features you use, ESTAVO may process account and contact details, organization information, property and unit records, tenant details, rent and expense entries, maintenance requests, team invitations, and messages sent to support. Please only add personal information that you are authorized to manage.'],
  ['How information is used', 'We use information to provide and maintain the website and property-management workspace, display agent directory entries, support account and team workflows, respond to requests, protect the service, and troubleshoot errors. Financial summaries and reports are based on records entered by users.'],
  ['Firebase and service providers', 'ESTAVO uses Firebase services for authentication and data storage. Information may be processed by infrastructure providers that help operate the service. Their handling of data is subject to their own terms and privacy documentation.'],
  ['Sharing and visibility', 'Workspace information may be visible to users who have access to that organization. Public directory information may be visible to website visitors. Do not enter confidential information into public agent profiles or messages intended for public display. We do not describe user records as private from organization members who are authorized to access them.'],
  ['Retention and deletion', 'Information is retained while needed to operate the service, support the account, meet legitimate operational needs, or resolve disputes. Some records may remain in backups or logs for a limited period. Contact us to ask about correcting or deleting information; we may need to verify your request and authority first.'],
  ['Security', 'We use the access controls and safeguards available in the platform and its providers, but no online service can guarantee absolute security. Use a unique password, keep account credentials private, and tell us promptly if you suspect unauthorized access.'],
  ['Your choices', 'You can review and update certain account and property records through available product features. You may contact us about access, correction, or deletion requests. The response may depend on the account, your role, and applicable requirements.'],
  ['Children and third-party information', 'ESTAVO is intended for property owners and professional users, not children. If you add information about another person, ensure you have an appropriate reason and authority to do so.'],
  ['Policy updates', 'We may revise this notice as the service changes. The current version will be posted on this page with its updated date. Material changes should be reviewed before you continue using the service.'],
];

const termsSections = [
  ['Using the service', 'Use ESTAVO only for lawful property and rental-management work. You are responsible for the accuracy, completeness, and legality of information you submit, including property listings, tenant records, financial entries, and agent profiles.'],
  ['Accounts and access', 'Keep your login details confidential and use the account assigned to you. You are responsible for activity performed through your account. Do not attempt to access another organization’s data, bypass access controls, or share access with people who are not authorized.'],
  ['Property and financial records', 'ESTAVO provides record-keeping and workflow tools; it does not independently verify ownership, tenancy, payments, identity, or legal compliance. Review entries and reports before relying on them, and retain any contracts, receipts, or source documents you need.'],
  ['Directory and communications', 'Only publish information that you may lawfully share. Do not post misleading, unlawful, abusive, or infringing content. Contact details and public directory material may be visible to visitors.'],
  ['Availability and changes', 'We may update, maintain, or change features over time. We aim to keep the service useful, but do not promise uninterrupted availability or that every feature will suit every workflow.'],
  ['Suspension and termination', 'We may restrict access where needed to protect users, investigate abuse, comply with legal obligations, or address a material breach of these terms. You may stop using the service and contact us about your account or data.'],
  ['Contact', 'Questions about these terms can be sent through the Contact page. These terms should be read together with the Privacy Policy.'],
];

export default function LegalPage({ type = 'privacy' }) {
  const isPrivacy = type === 'privacy';
  const sections = isPrivacy ? privacySections : termsSections;
  return <div className="min-h-screen flex flex-col bg-[#f5f8f8] text-[#0b2e33]"><PublicNavbar/><main className="w-full flex-1 px-5 py-12 sm:px-8 sm:py-16"><article className="mx-auto max-w-4xl rounded-3xl border border-[#d5e5e7] bg-white p-6 shadow-sm sm:p-10 lg:p-12">
    <span className="grid size-12 place-items-center rounded-2xl bg-[#b8e3e9] text-[#0b2e33]">{isPrivacy?<LockKeyhole/>:<Scale/>}</span><p className="mt-6 text-xs font-bold uppercase tracking-[.18em] text-[#4f7c82]">ESTAVO · Legal</p><h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{isPrivacy?'Privacy Policy':'Terms and Conditions'}</h1><p className="mt-3 text-sm text-[#4f7c82]">Last updated: November 27, 2026</p>
    <p className="mt-7 border-l-4 border-[#93b1b5] pl-4 leading-relaxed text-[#4f7c82]">{isPrivacy?'This notice explains what information may be handled when you use ESTAVO and the choices available to you.':'These terms describe the basic conditions for using ESTAVO’s website and property-management tools.'}</p>
    <div className="mt-8 space-y-7">{sections.map(([heading,body],index)=><section key={heading} className="border-t border-[#e4eff0] pt-6"><h2 className="text-lg font-bold"><span className="mr-2 text-[#93b1b5]">{String(index+1).padStart(2,'0')}</span>{heading}</h2><p className="mt-2 leading-7 text-[#4f7c82]">{body}</p></section>)}</div>
    <p className="mt-8 rounded-2xl bg-[#edf7f8] p-5 leading-relaxed text-[#355f64]">Questions or requests? <Link to="/contact" className="font-bold underline">Contact the ESTAVO team</Link>.</p>
  </article></main><PublicFooter/></div>;
}
