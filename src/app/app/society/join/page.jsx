'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, KeyRound, LoaderCircle } from 'lucide-react';
import ProtectedPage from '../../../ui/ProtectedPage';
import { useCurrentUser } from '../../../ui/AuthProvider';
import { getWorkspaceTabsForRole } from '../../../../lib/rbac';
import { requestSocietyMembership, validateSocietyCode } from '../../../../lib/society';
import AppShell from '../../../ui/workspace/AppShell';
import { WORKSPACE_NAV_ITEMS } from '../../page';

function JoinSocietyContent() {
  const { user, profile, role, refreshProfile } = useCurrentUser();
  const router = useRouter();
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const allowedIds = getWorkspaceTabsForRole(role);
  const navItems = WORKSPACE_NAV_ITEMS.filter((t) => allowedIds.includes(t.id));

  const handleJoin = async (e) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const society = await validateSocietyCode(code);
      if (!society) {
        throw new Error(
          'Invalid or inactive Society Code. Please check the code with your Society Admin.'
        );
      }
      await requestSocietyMembership({ user, profile, society, requestedRole: role });
      await refreshProfile(user);
      router.replace('/app');
    } catch (error) {
      setErr(error.message || 'Could not validate Society Code.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppShell title="Join a Society" navItems={profile?.societyVerified ? navItems : []}>
      <div className="account-card" style={{ maxWidth: 540, margin: '24px auto' }}>
        <form className="account-form" onSubmit={handleJoin}>
          <p className="eyebrow eyebrow--dark">
            <span />
            SOCIETY MEMBERSHIP
          </p>
          <h1>Join a Society</h1>
          <p className="account-form__intro">
            Enter your Society Code (for example <code>MALIR-2026</code>) to submit a membership
            request. Access to private Society data is granted after verification and Admin approval.
          </p>

          <label>
            Society Code *
            <input
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. MALIR-2026"
            />
          </label>

          {err && <p className="auth-error">{err}</p>}

          <button className="account-submit" disabled={busy}>
            {busy ? <LoaderCircle size={16} className="spin-icon" /> : <KeyRound size={16} />}
            Validate &amp; Request Membership
            <ArrowRight size={16} />
          </button>

          <p className="auth-switch">
            Want to register a new Society?{' '}
            <Link href="/societies/register">Apply here</Link>
          </p>
        </form>
      </div>
    </AppShell>
  );
}

export default function JoinSocietyPage() {
  return (
    <ProtectedPage>
      <JoinSocietyContent />
    </ProtectedPage>
  );
}
