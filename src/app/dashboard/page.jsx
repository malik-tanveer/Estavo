'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LoaderCircle } from 'lucide-react';

export default function LegacyAdminDashboardRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/admin-dashboard');
  }, [router]);

  return (
    <div className="auth-loading">
      <LoaderCircle className="spin-icon" size={26} />
    </div>
  );
}
