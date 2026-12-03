'use client';

import { useEffect, useState } from 'react';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { BadgeCheck, CheckCircle2, FileUp, LoaderCircle, Send } from 'lucide-react';
import { db } from '../../../lib/firebase';
import { uploadFileToStorage } from '../../../lib/storage';
import { useCurrentUser } from '../AuthProvider';

export default function AgentApplicationPanel() {
  const { user, profile } = useCurrentUser();
  const [appData, setAppData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    accountRole: 'Agent',
    fullName: '',
    title: 'Real Estate Consultant',
    agencyName: '',
    location: '',
    experience: '',
    areasOfOperation: '',
    bio: '',
  });
  const [docFile, setDocFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!db || !user) {
      setLoading(false);
      return;
    }

    getDoc(doc(db, 'agentApplications', user.uid))
      .then((snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setAppData(data);
          setForm({
            accountRole: data.accountRole || 'Agent',
            fullName: data.fullName || profile?.name || '',
            title: data.title || 'Real Estate Consultant',
            agencyName: data.agencyName || profile?.companyName || '',
            location: data.location || profile?.city || '',
            experience: data.experience || '',
            areasOfOperation: data.areasOfOperation || '',
            bio: data.bio || '',
          });
        } else {
          setForm((v) => ({
            ...v,
            fullName: profile?.name || user.displayName || '',
            agencyName: profile?.companyName || '',
            location: [profile?.city, profile?.country].filter(Boolean).join(', '),
          }));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user, profile]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!db || !user) return;
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      let verificationDocUrl = appData?.verificationDocUrl || '';
      if (docFile) {
        verificationDocUrl = await uploadFileToStorage(`verifications/${user.uid}`, docFile);
      }

      const payload = {
        uid: user.uid,
        email: user.email || '',
        phone: profile?.phone || '',
        photoURL: profile?.photoURL || user.photoURL || '',
        accountRole: form.accountRole,
        fullName: form.fullName.trim(),
        title: form.title.trim(),
        agencyName: form.agencyName.trim(),
        location: form.location.trim(),
        experience: form.experience.trim(),
        areasOfOperation: form.areasOfOperation.trim(),
        bio: form.bio.trim(),
        verificationDocUrl,
        approvalStatus: 'pending',
        updatedAt: serverTimestamp(),
        ...(appData ? {} : { createdAt: serverTimestamp() }),
      };

      await setDoc(doc(db, 'agentApplications', user.uid), payload, { merge: true });
      setAppData(payload);
      setSuccess('Application submitted! Admin will review your credentials before publishing to /agents.');
    } catch (err) {
      setError(err.message || 'Could not submit application.');
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="auth-loading">
        <LoaderCircle className="spin-icon" size={24} />
      </div>
    );
  }

  return (
    <div className="dashboard-workspace">
      <form className="register-property-form" onSubmit={handleSubmit}>
        <p className="eyebrow eyebrow--dark">
          <span />
          AGENT &amp; BROKER VERIFICATION
        </p>
        <h2>Apply for Public Agent / Broker Profile</h2>
        <p className="account-form__intro">
          Submit your agency details and verification document. Approved profiles appear publicly
          on <strong>/agents</strong>.
        </p>

        <div className="profile-grid">
          <label>
            Role *
            <select
              value={form.accountRole}
              onChange={(e) => setForm({ ...form, accountRole: e.target.value })}
            >
              <option value="Agent">Real Estate Agent</option>
              <option value="Broker">Property Broker</option>
            </select>
          </label>
          <label>
            Full Name *
            <input
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
          </label>
          <label>
            Professional Title *
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Senior Property Advisor"
            />
          </label>
          <label>
            Agency / Brokerage Name *
            <input
              required
              value={form.agencyName}
              onChange={(e) => setForm({ ...form, agencyName: e.target.value })}
              placeholder="e.g. Horizon Estates"
            />
          </label>
          <label>
            Primary Location *
            <input
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="e.g. DHA Karachi"
            />
          </label>
          <label>
            Experience
            <input
              value={form.experience}
              onChange={(e) => setForm({ ...form, experience: e.target.value })}
              placeholder="e.g. 5+ years"
            />
          </label>
          <label className="profile-grid__wide">
            Areas of Operation *
            <input
              required
              value={form.areasOfOperation}
              onChange={(e) => setForm({ ...form, areasOfOperation: e.target.value })}
              placeholder="e.g. Clifton, DHA Phase 1-8, Bahria Town"
            />
          </label>
          <label className="profile-grid__wide">
            Verification Document (CNIC / License PDF or Image)
            <span className="profile-upload-btn">
              <FileUp size={16} />
              <span>
                {docFile
                  ? docFile.name
                  : appData?.verificationDocUrl
                    ? 'Document uploaded (click to replace)'
                    : 'Upload verification document'}
              </span>
              <input
                type="file"
                accept="image/*,application/pdf"
                hidden
                onChange={(e) => setDocFile(e.target.files?.[0] || null)}
              />
            </span>
          </label>
          <label className="profile-grid__wide">
            Short Professional Bio *
            <textarea
              rows={3}
              required
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Describe your real estate expertise..."
            />
          </label>
        </div>

        {error && <p className="auth-error">{error}</p>}
        {success && (
          <p className="listing-sent">
            <CheckCircle2 size={15} /> {success}
          </p>
        )}

        <button className="account-submit" disabled={busy}>
          {busy ? <LoaderCircle size={16} className="spin-icon" /> : <Send size={16} />}
          {appData ? 'Update & Resubmit Application' : 'Submit Application'}
        </button>
      </form>

      <div className="registered-list">
        <p className="eyebrow eyebrow--dark">
          <span />
          APPLICATION STATUS
        </p>
        <h2>Verification Status</h2>

        {!appData ? (
          <div className="empty-state">
            <BadgeCheck size={26} />
            <h3>Not applied yet</h3>
            <p>Fill out the form to apply for a verified agent or broker profile.</p>
          </div>
        ) : (
          <div className="registered-item">
            <div className="registered-item__top">
              <strong>{appData.agencyName}</strong>
              <span className={`status-pill status-pill--${appData.approvalStatus || 'pending'}`}>
                {appData.approvalStatus || 'pending'}
              </span>
            </div>
            <p className="registered-item__sub">
              {appData.accountRole} · {appData.location}
            </p>
            <p className="registered-item__desc">{appData.bio}</p>
            {appData.adminNote && (
              <p className="auth-error">
                <strong>Admin note:</strong> {appData.adminNote}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
