'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LoaderCircle, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { useCurrentUser } from './AuthProvider';

export default function AdminProtectedPage({ children }) {
  const { user, isAdmin, loading } = useCurrentUser();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (!isAdmin) {
      router.replace('/app');
    }
  }, [loading, user, isAdmin, router]);

  if (loading || !user) {
    return (
      <div className="auth-loading">
        <LoaderCircle className="spin-icon" size={26} />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="auth-loading">
        <div className="empty-state">
          <ShieldAlert size={28} />
          <h3>Administrator access required</h3>
          <p>Redirecting you to your ESTAVO workspace...</p>
          <Link href="/app" className="inline-cta">
            Go to My Workspace
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
