'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { BadgeCheck, CheckCircle2, ExternalLink, LoaderCircle } from 'lucide-react';
import ProtectedPage from '../../../ui/ProtectedPage';
import { useCurrentUser } from '../../../ui/AuthProvider';
import { db } from '../../../../lib/firebase';
import { uploadFileToStorage } from '../../../../lib/storage';
import { getWorkspaceTabsForRole } from '../../../../lib/rbac';
import AppShell from '../../../ui/workspace/AppShell';
import { WORKSPACE_NAV_ITEMS } from '../../page';

function AgentApplyContent() {
  const { user, profile, role } = useCurrentUser();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    experience: '',
    agencyName: '',
    professionalInfo: '',
    description: '',
  });
  const [idDocFile, setIdDocFile] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const allowedIds = getWorkspaceTabsForRole(role);
  const navItems = WORKSPACE_NAV_ITEMS.filter((t) => allowedIds.includes(t.id));

  const loadApps = useCallback(async () => {
    if (!db || !user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const snap = await getDocs(
        query(
          collection(db, 'agentApplications'),
          where('uid', '==', user.uid),
          orderBy('createdAt', 'desc')
        )
      ).catch(() => null);
      setApps(snap ? snap.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || profile?.name || user.displayName || '',
        email: prev.email || user.email || '',
        phone: prev.phone || profile?.phone || '',
      }));
    }
    loadApps();
  }, [user, profile, loadApps]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!db || !user) return;
    setBusy(true);
    setErr('');
    setMsg('');
    try {
      let verificationDocUrl = '';
      if (idDocFile) {
        verificationDocUrl = await uploadFileToStorage(`verifications/${user.uid}`, idDocFile);
      }
      let photoURL = profile?.photoURL || '';
      if (photoFile) {
        photoURL = await uploadFileToStorage(`profile-images/${user.uid}`, photoFile);
      }

      await addDoc(collection(db, 'agentApplications'), {
        uid: user.uid,
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        societyId: profile?.societyId || '',
        societyName: profile?.societyName || '',
        location: profile?.societyName || profile?.city || '',
        experience: form.experience.trim(),
        agencyName: form.agencyName.trim(),
        professionalInfo: form.professionalInfo.trim(),
        bio: form.description.trim(),
        verificationDocUrl,
        photoURL,
        accountRole: 'Property Agent',
        approvalStatus: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setMsg('Agent application submitted! Admin will review your documents and activate your Agent portal.');
      await loadApps();
    } catch (error) {
      setErr(error.message || 'Could not submit agent application.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppShell title="Property Agent Application" navItems={navItems}>
      <div className="account-card account-card--wide" style={{ display: 'grid', gap: 22 }}>
        <form className="profile-form" onSubmit={handleSubmit}>
          <p className="eyebrow eyebrow--dark">
            <span />
            AGENT VERIFICATION
          </p>
          <h1>Apply to Become a Verified Property Agent</h1>
          <p className="account-form__intro">
            Submit your professional profile and identity verification documents. Once approved by
            your Society Admin or Platform Super Admin, your Agent Portal will be activated.
          </p>

          <div className="profile-grid">
            <label>
              Full Name *
              <input
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </label>
            <label>
              Email *
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </label>
            <label>
              Phone Number *
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </label>
            <label>
              Society
              <input value={profile?.societyName || 'Unassigned'} disabled />
            </label>
            <label>
              Years of Experience *
              <input
                required
                value={form.experience}
                onChange={(e) => setForm({ ...form, experience: e.target.value })}
                placeholder="e.g. 5 Years"
              />
            </label>
            <label>
              Agency Name (optional)
              <input
                value={form.agencyName}
                onChange={(e) => setForm({ ...form, agencyName: e.target.value })}
              />
            </label>
            <label>
              Professional / License Info
              <input
                value={form.professionalInfo}
                onChange={(e) => setForm({ ...form, professionalInfo: e.target.value })}
                placeholder="License # or specialization"
              />
            </label>
            <label>
              Identity Verification Document (CNIC / License) *
              <input
                type="file"
                required
                accept="image/*,application/pdf"
                onChange={(e) => setIdDocFile(e.target.files?.[0] || null)}
              />
            </label>
            <label>
              Profile Photo
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>
          <label>
            Application Description *
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe your real estate background and areas covered..."
            />
          </label>

          {err && <p className="auth-error">{err}</p>}
          {msg && (
            <p className="listing-sent">
              <CheckCircle2 size={15} /> {msg}
            </p>
          )}

          <button className="account-submit" disabled={busy}>
            {busy ? <LoaderCircle size={16} className="spin-icon" /> : <BadgeCheck size={16} />}
            Submit Agent Application
          </button>
        </form>

        <section className="registered-list">
          <h2>Application History ({apps.length})</h2>
          {loading ? (
            <div className="auth-loading"><LoaderCircle className="spin-icon" size={22} /></div>
          ) : apps.length === 0 ? (
            <p className="muted-note">No agent applications submitted yet.</p>
          ) : (
            <div className="registered-cards">
              {apps.map((a) => (
                <article key={a.id} className="registered-item">
                  <div className="registered-item__top">
                    <span className="status-pill">{a.approvalStatus || 'pending'}</span>
                    <small>{a.societyName || a.location}</small>
                  </div>
                  <h3>{a.fullName} {a.agencyName ? `— ${a.agencyName}` : ''}</h3>
                  <p className="registered-item__desc">{a.bio}</p>
                  {a.adminNote && <p className="auth-error">Admin Note: {a.adminNote}</p>}
                  {a.verificationDocUrl && (
                    <a href={a.verificationDocUrl} target="_blank" rel="noreferrer" className="inline-link">
                      View Document <ExternalLink size={12} />
                    </a>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}

export default function AgentApplyPage() {
  return (
    <ProtectedPage>
      <AgentApplyContent />
    </ProtectedPage>
  );
}
