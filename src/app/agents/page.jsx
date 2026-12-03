import SiteHeader from '../ui/SiteHeader';
import SiteFooter from '../ui/SiteFooter';
import AgentsClient from '../ui/AgentsClient';

export const metadata = {
  title: 'Approved Agents & Brokers',
  description: 'Browse verified real estate agents and brokers on ESTAVO.',
};

export default function AgentsPage() {
  return (
    <>
      <SiteHeader />
      <main className="content-page">
        <header className="content-hero">
          <p className="eyebrow eyebrow--dark">
            <span />
            PUBLIC AGENT &amp; BROKER DIRECTORY
          </p>
          <h1>Verified Real Estate Agents &amp; Brokers.</h1>
          <p>
            Browse approved professionals across Pakistan and globally. View their listings,
            experience, and areas of operation—login and complete your profile to send inquiries.
          </p>
        </header>
        <div className="content-body content-body--wide">
          <AgentsClient />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
