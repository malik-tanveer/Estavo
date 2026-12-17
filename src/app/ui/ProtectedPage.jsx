'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LoaderCircle, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { useCurrentUser } from './AuthProvider';

export default function ProtectedPage({ children, allowedRoles = null }) {
  const { user, profile, role, isAdmin, loading } = useCurrentUser();
  const router = useRouter();

  const isSuspended =
    profile?.accountStatus === 'suspended' || profile?.approvalStatus === 'suspended';

  const roleAllowed =
    !allowedRoles || isAdmin || allowedRoles.includes(role);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (!roleAllowed) {
      router.replace('/app');
    }
  }, [loading, user, roleAllowed, router]);

  if (loading || !user) {
    return (
      <div className="auth-loading">
        <LoaderCircle className="spin-icon" size={26} />
      </div>
    );
  }

  if (isSuspended) {
    return (
      <div className="auth-loading">
        <div className="empty-state">
          <ShieldAlert size={28} />
          <h3>Account suspended</h3>
          <p>Your ESTAVO account is currently suspended. Please contact support for assistance.</p>
          <Link href="/contact" className="inline-cta">
            Contact Support
          </Link>
        </div>
      </div>
    );
  }

  if (!roleAllowed) {
    return (
      <div className="auth-loading">
        <div className="empty-state">
          <ShieldAlert size={28} />
          <h3>Access restricted</h3>
          <p>You do not have permission to view this section.</p>
          <Link href="/app" className="inline-cta">
            Return to Workspace
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
