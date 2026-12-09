import SiteHeader from '../ui/SiteHeader';
import SiteFooter from '../ui/SiteFooter';
import AgentsClient from '../ui/AgentsClient';

export const metadata = {
  title: 'Real Estate Professionals',
  description:
    'Explore the ESTAVO directory to discover real estate agents and brokers who are listed on the platform.',
};

export default function AgentsPage() {
  return (
    <>
      <SiteHeader />
      <main className="agents-page">
        <div className="agents-container">
          <header className="static-hero">
            <p className="eyebrow eyebrow--dark">
              <span />
              REAL ESTATE PROFESSIONALS
            </p>
            <h1>Connect with real estate professionals.</h1>
            <p className="static-hero__intro">
              Explore the ESTAVO directory to discover real estate agents and brokers who are listed
              on the platform. Review available professional profiles and explore their published
              property listings.
            </p>
          </header>

          <AgentsClient />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
