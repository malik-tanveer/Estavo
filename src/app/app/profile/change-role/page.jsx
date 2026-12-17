'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  addDoc,
  collection,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { ArrowLeft, CheckCircle2, LoaderCircle, RefreshCw, ShieldCheck } from 'lucide-react';
import ProtectedPage from '../../../ui/ProtectedPage';
import { useCurrentUser } from '../../../ui/AuthProvider';
import { db } from '../../../../lib/firebase';
import { uploadFileToStorage } from '../../../../lib/storage';
import { getWorkspaceTabsForRole, ROLE_LABELS, SELECTABLE_ROLES } from '../../../../lib/rbac';
import AppShell from '../../../ui/workspace/AppShell';
import { WORKSPACE_NAV_ITEMS } from '../../page';

function ChangeRoleContent() {
  const { user, profile, role } = useCurrentUser();
  const [requestedRole, setRequestedRole] = useState('agent');
  const [reason, setReason] = useState('');
  const [docFile, setDocFile] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const allowedIds = getWorkspaceTabsForRole(role);
  const navItems = WORKSPACE_NAV_ITEMS.filter((t) => allowedIds.includes(t.id));

  const loadRequests = useCallback(async () => {
    if (!db || !user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const snap = await getDocs(
        query(
          collection(db, 'role_change_requests'),
          where('userUid', '==', user.uid),
          orderBy('createdAt', 'desc')
        )
      ).catch(() => null);
      setRequests(snap ? snap.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const hasPending = requests.some((r) => r.status === 'pending');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!db || !user) return;
    if (requestedRole === role) {
      setErr('You already hold this verified role.');
      return;
    }
    if (hasPending) {
      setErr('You already have a pending role change request under review.');
      return;
    }
    setBusy(true);
    setErr('');
    setMsg('');
    try {
      let documentUrl = '';
      if (docFile) {
        documentUrl = await uploadFileToStorage(`verifications/${user.uid}`, docFile);
      }

      await addDoc(collection(db, 'role_change_requests'), {
        userUid: user.uid,
        userName: profile?.name || user.displayName || '',
        userEmail: user.email || '',
        societyId: profile?.societyId || '',
        societyName: profile?.societyName || '',
        currentRole: role,
        requestedRole,
        reason: reason.trim(),
        documentUrl,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setReason('');
      setDocFile(null);
      setMsg(
        'Role change request submitted! Your current verified role remains active while an Admin reviews your request.'
      );
      await loadRequests();
    } catch (error) {
      setErr(error.message || 'Could not submit role change request.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppShell title="Request Role Change" navItems={navItems}>
      <div className="account-card account-card--wide" style={{ display: 'grid', gap: 22 }}>
        <form className="profile-form" onSubmit={handleSubmit}>
          <div className="profile-form__top">
            <div>
              <p className="eyebrow eyebrow--dark">
                <span />
                ROLE GOVERNANCE
              </p>
              <h1>Request a Role Change</h1>
            </div>
            <Link href="/app/profile" className="profile-back-link">
              <ArrowLeft size={15} /> Back to Profile
            </Link>
          </div>

          <p className="profile-role">
            <ShieldCheck size={16} />
            Current Verified Role: <strong>{ROLE_LABELS[role] || role}</strong>
            {profile?.societyName ? ` · Society: ${profile.societyName}` : ''}
          </p>

          <div className="profile-grid">
            <label>
              Requested New Role *
              <select
                value={requestedRole}
                onChange={(e) => setRequestedRole(e.target.value)}
              >
                {SELECTABLE_ROLES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Verification Document (ID / License / Letter)
              <input
                type="file"
                accept="image/*,application/pdf"
                onChange={(e) => setDocFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <label>
            Reason &amp; Supporting Details *
            <textarea
              required
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why you are requesting this role and any relevant experience..."
            />
          </label>

          {err && <p className="auth-error">{err}</p>}
          {msg && (
            <p className="listing-sent">
              <CheckCircle2 size={15} /> {msg}
            </p>
          )}

          <button className="account-submit" disabled={busy || hasPending}>
            {busy ? <LoaderCircle size={16} className="spin-icon" /> : <RefreshCw size={16} />}
            {hasPending ? 'Pending Request Already Under Review' : 'Submit Role Change Request'}
          </button>
        </form>

        <section className="registered-list">
          <h2>Role Change History ({requests.length})</h2>
          {loading ? (
            <div className="auth-loading"><LoaderCircle className="spin-icon" size={22} /></div>
          ) : requests.length === 0 ? (
            <p className="muted-note">No role change requests submitted yet.</p>
          ) : (
            <div className="registered-cards">
              {requests.map((r) => (
                <article key={r.id} className="registered-item">
                  <div className="registered-item__top">
                    <span className="status-pill">{r.status}</span>
                    <small>{ROLE_LABELS[r.currentRole] || r.currentRole} → {ROLE_LABELS[r.requestedRole] || r.requestedRole}</small>
                  </div>
                  <p className="registered-item__desc">{r.reason}</p>
                  {r.rejectionReason && (
                    <p className="auth-error" style={{ marginTop: 8 }}>Note: {r.rejectionReason}</p>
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

export default function ChangeRolePage() {
  return (
    <ProtectedPage>
      <ChangeRoleContent />
    </ProtectedPage>
  );
}
