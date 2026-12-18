'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LoaderCircle } from 'lucide-react';
import { useCurrentUser } from '../ui/AuthProvider';
import { getPortalRouteForRole } from '../../lib/rbac';

export default function RolePortalRedirect() {
  const router = useRouter();
  const { user, profile, role, loading } = useCurrentUser();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    router.replace(getPortalRouteForRole(role, profile));
  }, [loading, user, role, profile, router]);

  return (
    <div className="auth-loading">
      <LoaderCircle className="spin-icon" size={26} />
    </div>
  );
}
