'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LoaderCircle } from 'lucide-react';
import { useCurrentUser } from './AuthProvider';

export default function ProtectedPage({ children, requireCompleteProfile = false }) {
  const { user, profile, isAdmin, loading } = useCurrentUser();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (requireCompleteProfile && !isAdmin && !profile?.profileComplete) {
      router.replace('/app/profile');
    }
  }, [loading, user, profile, isAdmin, requireCompleteProfile, router]);

  if (loading || !user || (requireCompleteProfile && !isAdmin && !profile?.profileComplete)) {
    return (
      <div className="auth-loading">
        <LoaderCircle className="spin-icon" size={26} />
      </div>
    );
  }

  return children;
}
