import SiteHeader from '../ui/SiteHeader';
import SiteFooter from '../ui/SiteFooter';
import PropertiesClient from '../ui/PropertiesClient';

export const metadata = {
  title: 'Properties Marketplace',
  description: 'Browse admin-approved residential and commercial properties for sale or rent on ESTAVO.',
};

export default async function PropertiesPage({ searchParams }) {
  const params = await searchParams;
  return (
    <>
      <SiteHeader />
      <main className="content-page">
        <header className="content-hero">
          <p className="eyebrow eyebrow--dark">
            <span />
            ESTAVO MARKETPLACE
          </p>
          <h1>Approved Properties for Sale &amp; Rent.</h1>
          <p>
            Search verified residential and commercial listings across Pakistan and globally. Save
            favorites or contact sellers and agents directly.
          </p>
        </header>
        <div className="content-body content-body--wide">
          <PropertiesClient
            initialQuery={params?.q || ''}
            initialPurpose={params?.purpose || 'All'}
            initialCategory={params?.category || 'All'}
          />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
