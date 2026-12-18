import SiteHeader from '../../ui/SiteHeader';
import SiteFooter from '../../ui/SiteFooter';
import PropertyDetailClient from '../../ui/PropertyDetailClient';

export const metadata = { title: 'Property Details' };

export default async function PropertyDetailPage({ params }) {
  const { id } = await params;
  return (
    <>
      <SiteHeader />
      <main className="property-detail-shell">
        <div className="property-detail-card">
          <PropertyDetailClient propertyId={id} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
