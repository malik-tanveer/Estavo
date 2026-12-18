'use client';

import { useState } from 'react';
import Link from 'next/link';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { ArrowLeft, Building2, CheckCircle2, LoaderCircle } from 'lucide-react';
import SiteHeader from '../../ui/SiteHeader';
import SiteFooter from '../../ui/SiteFooter';
import { useCurrentUser } from '../../ui/AuthProvider';
import { db } from '../../../lib/firebase';
import { uploadFileToStorage } from '../../../lib/storage';

export default function RegisterSocietyPage() {
  const { user, profile } = useCurrentUser();
  const [form, setForm] = useState({
    societyName: '',
    city: '',
    address: '',
    contactEmail: '',
    contactPhone: '',
    registrationNumber: '',
    preferredCode: '',
    description: '',
  });
  const [logoFile, setLogoFile] = useState(null);
  const [docFile, setDocFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!db) return;
    if (!user) {
      setErr('Please login or create an account first to submit a Society registration.');
      return;
    }
    setBusy(true);
    setErr('');
    try {
      let logoUrl = '';
      if (logoFile) {
        logoUrl = await uploadFileToStorage(`property-images/${user.uid}`, logoFile);
      }
      let documentUrl = '';
      if (docFile) {
        documentUrl = await uploadFileToStorage(`property-documents/${user.uid}`, docFile);
      }

      await addDoc(collection(db, 'society_applications'), {
        societyName: form.societyName.trim(),
        city: form.city.trim(),
        address: form.address.trim(),
        contactEmail: form.contactEmail.trim() || user.email || '',
        contactPhone: form.contactPhone.trim(),
        registrationNumber: form.registrationNumber.trim(),
        preferredCode: form.preferredCode.trim().toUpperCase(),
        description: form.description.trim(),
        logoUrl,
        documentUrl,
        applicantUid: user.uid,
        applicantName: profile?.name || user.displayName || '',
        applicantEmail: user.email || '',
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setSubmitted(true);
    } catch (error) {
      setErr(error.message || 'Could not submit Society application.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <SiteHeader />
      <main className="account-page">
        <div className="account-card account-card--wide">
          {submitted ? (
            <div className="empty-state">
              <CheckCircle2 size={32} />
              <h2>Society Application Submitted</h2>
              <p>
                Your registration request for <strong>{form.societyName}</strong> has been sent to
                the Platform Super Admin. Upon approval, your Society workspace and unique Society
                Code will be generated.
              </p>
              <Link href="/app" className="topbar-cta">
                Go to Workspace
              </Link>
            </div>
          ) : (
            <form className="profile-form" onSubmit={handleSubmit}>
              <div className="profile-form__top">
                <div>
                  <p className="eyebrow eyebrow--dark">
                    <span />
                    MULTI-SOCIETY ONBOARDING
                  </p>
                  <h1>Register Your Society / Organization</h1>
                </div>
                <Link href="/" className="profile-back-link">
                  <ArrowLeft size={15} /> Back Home
                </Link>
              </div>
              <p className="account-form__intro">
                Submit your housing society or real estate organization details. Once reviewed and
                approved by the Platform Super Admin, you will receive a unique Society Code (e.g.{' '}
                <code>MALIR-2026</code>) and Society Admin access.
              </p>

              {!user && (
                <p className="auth-error">
                  Please <Link href="/login">Login</Link> or <Link href="/signup">Sign Up</Link>{' '}
                  before submitting a Society registration.
                </p>
              )}

              <div className="profile-grid">
                <label>
                  Society / Organization Name *
                  <input
                    required
                    value={form.societyName}
                    onChange={(e) => setForm({ ...form, societyName: e.target.value })}
                    placeholder="e.g. Malir Society"
                  />
                </label>
                <label>
                  City *
                  <input
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="e.g. Karachi"
                  />
                </label>
                <label>
                  Full Address *
                  <input
                    required
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="Sector / Block / Main Boulevard"
                  />
                </label>
                <label>
                  Official Contact Email *
                  <input
                    type="email"
                    required
                    value={form.contactEmail}
                    onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                    placeholder="admin@society.com"
                  />
                </label>
                <label>
                  Official Phone *
                  <input
                    required
                    value={form.contactPhone}
                    onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                    placeholder="+92 300 0000000"
                  />
                </label>
                <label>
                  Registration / License Number
                  <input
                    value={form.registrationNumber}
                    onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })}
                    placeholder="Govt / Cooperative Reg #"
                  />
                </label>
                <label>
                  Preferred Society Code (optional)
                  <input
                    value={form.preferredCode}
                    onChange={(e) => setForm({ ...form, preferredCode: e.target.value })}
                    placeholder="e.g. MALIR-2026"
                  />
                </label>
                <label>
                  Society Logo (optional)
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                  />
                </label>
                <label>
                  Supporting Documents (PDF / Image)
                  <input
                    type="file"
                    accept="application/pdf,image/*"
                    onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>
              <label>
                Society Description
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe blocks, phases, total units, and management scope..."
                />
              </label>

              {err && <p className="auth-error">{err}</p>}

              <button className="account-submit" disabled={busy || !user}>
                {busy ? <LoaderCircle size={16} className="spin-icon" /> : <Building2 size={16} />}
                Submit Society Application
              </button>
            </form>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
