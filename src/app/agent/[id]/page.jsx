import SiteHeader from '../../ui/SiteHeader';
import SiteFooter from '../../ui/SiteFooter';
import AgentProfileClient from '../../ui/AgentProfileClient';

export const metadata = { title: 'Agent Profile' };

export default async function AgentProfilePage({ params }) {
  const { id } = await params;
  return (
    <>
      <SiteHeader />
      <main className="property-detail-shell">
        <div className="property-detail-card">
          <AgentProfileClient agentId={id} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
