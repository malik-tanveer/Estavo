import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import AuthForms from '../ui/AuthForms';

export const metadata = { title: 'Login' };

export default function LoginPage() {
  return (
    <main className="account-page account-page--standalone">
      <div className="auth-topbar">
        <Link href="/" className="brand">
          <img src="/brand-logo.jpg" alt="" />
          <span>
            ESTAVO<small>BY SOFOTONIC</small>
          </span>
        </Link>
        <Link href="/" className="auth-back-home">
          <ArrowLeft size={15} />
          Back to home
        </Link>
      </div>
      <AuthForms mode="login" />
    </main>
  );
}
