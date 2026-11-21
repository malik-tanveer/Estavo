import React from 'react';
import PublicNavbar from '../../components/layout/PublicNavbar';
import PublicFooter from '../../components/layout/PublicFooter';

export default function LegalPage({ type = 'privacy' }) {
  const isPrivacy = type === 'privacy';

  return (
    <div className="min-h-screen bg-[#f5f8f8] flex flex-col text-[#18393d]">
      <PublicNavbar />
      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-14">
        <article className="max-w-3xl mx-auto bg-white border border-[#e3eded] rounded-3xl p-6 sm:p-10 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-widest text-[#41767d]">
            ESTAVO Legal
          </span>
          <h1 className="font-['Manrope'] mt-2 text-3xl sm:text-4xl font-extrabold text-[#0b2e33]">
            {isPrivacy ? 'Privacy Policy' : 'Terms of Service'}
          </h1>
          <p className="mt-3 text-sm text-[#6b898c]">
            Last updated: November 20, 2026
          </p>

          {isPrivacy ? (
            <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#4f7074]">
              <section>
                <h2 className="font-bold text-[#0b2e33] mb-2">Information We Collect</h2>
                <p>ESTAVO may collect account details, contact information, property records, tenant information, and marketplace activity needed to provide the platform.</p>
              </section>
              <section>
                <h2 className="font-bold text-[#0b2e33] mb-2">How Information Is Used</h2>
                <p>Information is used to operate listings, manage rental operations, provide support, secure accounts, generate reports, and improve platform reliability.</p>
              </section>
              <section>
                <h2 className="font-bold text-[#0b2e33] mb-2">Data Protection</h2>
                <p>Access to account and portfolio data is restricted to authorized users. Users should protect their passwords and report suspected unauthorized activity.</p>
              </section>
            </div>
          ) : (
            <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#4f7074]">
              <section>
                <h2 className="font-bold text-[#0b2e33] mb-2">Using ESTAVO</h2>
                <p>Users must provide accurate information and use the platform only for lawful property, rental, marketplace, and management purposes.</p>
              </section>
              <section>
                <h2 className="font-bold text-[#0b2e33] mb-2">Account Responsibility</h2>
                <p>You are responsible for activity performed through your account and for the accuracy of listings, tenancy records, invoices, and maintenance details you submit.</p>
              </section>
              <section>
                <h2 className="font-bold text-[#0b2e33] mb-2">Platform Availability</h2>
                <p>ESTAVO is provided as a property management platform and may be updated or maintained to improve security and functionality.</p>
              </section>
            </div>
          )}
        </article>
      </main>
      <PublicFooter />
    </div>
  );
}
