import SiteHeader from '../../ui/SiteHeader';
import SiteFooter from '../../ui/SiteFooter';
import PropertyDetailClient from '../../ui/PropertyDetailClient';

export const metadata = { title: 'Property Details' };

export default async function PropertyDetailPage({ params }) {
  const { id } = await params;
  return (
    <>
      <SiteHeader />
      <main className="content-page">
        <div className="content-body content-body--wide">
          <PropertyDetailClient propertyId={id} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
