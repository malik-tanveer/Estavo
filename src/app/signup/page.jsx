import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import AuthForms from '../ui/AuthForms';

export const metadata = { title: 'Create account' };

export default function SignupPage() {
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
      <AuthForms mode="signup" />
    </main>
  );
}
