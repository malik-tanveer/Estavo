import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import AuthForms from '../ui/AuthForms';

export const metadata = { title: 'Forgot Password' };

export default function ForgotPasswordPage() {
  return (
    <main className="account-page account-page--standalone">
      <div className="auth-topbar">
        <Link href="/" className="brand">
          <img src="/brand-logo.jpg" alt="" />
          <span>
            ESTAVO<small>BY SOFOTONIC</small>
          </span>
        </Link>
        <Link href="/login" className="auth-back-home">
          <ArrowLeft size={15} />
          Back to login
        </Link>
      </div>
      <AuthForms mode="forgot-password" />
    </main>
  );
}
