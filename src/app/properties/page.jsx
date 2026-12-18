import SiteHeader from '../ui/SiteHeader';
import SiteFooter from '../ui/SiteFooter';
import PropertiesClient from '../ui/PropertiesClient';

export const metadata = {
  title: 'Properties Marketplace',
  description:
    'Browse verified residential and commercial properties for sale or rent across cities and neighborhoods on ESTAVO.',
};

export default async function PropertiesPage({ searchParams }) {
  const params = await searchParams;
  return (
    <>
      <SiteHeader />
      <main className="estavo-props-page">
        <div className="estavo-props-container">
          <header className="estavo-props-hero">
            <p className="eyebrow eyebrow--dark">
              <span />
              ESTAVO PROPERTY MARKETPLACE
            </p>
            <h1>Explore properties for sale and rent.</h1>
            <p>
              Browse residential houses, apartments, commercial shops, offices, and multi-unit
              buildings. Filter by purpose, property type, location, or budget to compare practical
              options in one place.
            </p>
          </header>

          <PropertiesClient
            initialQuery={params?.q || ''}
            initialPurpose={params?.purpose || 'All'}
            initialCategory={params?.category || 'All'}
            initialType={params?.type || 'All'}
          />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
