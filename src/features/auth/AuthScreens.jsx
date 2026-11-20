import { useState } from 'react';
import { ArrowLeft, ArrowRight, Building2, Check, LogOut, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Brand from '../../components/Brand';

export function AuthScreen({ mode, onSignup, onLogin, busy, error }) {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const submit = async (event) => {
    event.preventDefault();
    if (mode === 'signup') await onSignup({ name, email, password });
    else await onLogin({ email, password });
  };
  return <div className="auth-screen"><aside className="auth-aside"><Brand /><div className="auth-message"><span className="auth-overline">PROPERTY MANAGEMENT, MADE CLEAR</span><h1>A calmer way to run your rental business.</h1><p>Bring your properties, tenants, and day to day operations together in one workspace.</p><div className="auth-highlights"><div><Check size={15} /> Your properties in one view</div><div><Check size={15} /> Rent tracking built around real records</div><div><Check size={15} /> A workspace that grows with your team</div></div></div><div className="auth-aside-foot">© {new Date().getFullYear()} Estavo</div></aside><main className="auth-main"><form className="auth-form" onSubmit={submit}><div className="mobile-brand"><Brand /></div><span className="form-overline">{mode === 'signup' ? 'GET STARTED' : 'WELCOME BACK'}</span><h2>{mode === 'signup' ? 'Create your account' : 'Sign in to Estavo'}</h2><p className="auth-intro">{mode === 'signup' ? 'Start building a clearer picture of your rental business.' : 'Enter your details to access your workspace.'}</p>{error && <div className="form-error" role="alert">{error}</div>}{mode === 'signup' && <label>Your name<input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex Morgan" required /></label>}<label>Email address<input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required /></label><label>Password<input type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" minLength="6" required /></label>{mode === 'login' && <Link className="forgot-link" to="/reset-password">Forgot password?</Link>}<button className="primary-button auth-submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'}<ArrowRight size={16} /></button><p className="auth-switch">{mode === 'signup' ? 'Already have an account?' : 'New to Estavo?'} <button type="button" onClick={() => navigate(mode === 'signup' ? '/login' : '/signup')}>{mode === 'signup' ? 'Sign in' : 'Create an account'}</button></p><p className="auth-legal"><ShieldCheck size={14} /> Your workspace data is private to your organization.</p></form></main></div>;
}

export function ResetPasswordScreen({ onReset, busy, error, sent }) {
  const [email, setEmail] = useState('');
  return <div className="center-screen"><Brand /><form className="setup-card" onSubmit={(event) => { event.preventDefault(); onReset(email); }}><div className="setup-icon"><ShieldCheck size={22} /></div><span className="form-overline">ACCOUNT ACCESS</span><h1>Reset your password</h1><p>We’ll email you a secure link to choose a new password.</p>{error && <div className={sent ? 'form-success' : 'form-error'} role="status">{error}</div>}<label>Email address<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required /></label><button className="primary-button full-button" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}<ArrowRight size={16} /></button><Link className="back-link" to="/login"><ArrowLeft size={14} /> Back to sign in</Link></form></div>;
}

export function VerificationScreen({ user, onRefresh, onResend, onLogout, busy, error }) {
  return <div className="center-screen"><Brand /><div className="setup-card"><div className="setup-icon"><ShieldCheck size={22} /></div><span className="form-overline">ONE QUICK STEP</span><h1>Verify your email</h1><p>We sent a verification link to <b>{user.email}</b>. Verify your email to create your Estavo workspace.</p>{error && <div className="form-error">{error}</div>}<button className="primary-button full-button" onClick={onRefresh} disabled={busy}>{busy ? 'Checking…' : 'I have verified my email'}<ArrowRight size={16} /></button><button className="subtle-button full-button" onClick={onResend} disabled={busy}>Resend verification email</button><button className="signout-link" onClick={onLogout}><LogOut size={14} /> Sign out</button></div></div>;
}

export function WorkspaceSetup({ user, onCreate, onLogout, busy, error }) {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const submit = (event) => { event.preventDefault(); onCreate({ name: name.trim(), company: company.trim() }); };
  return <div className="center-screen"><Brand /><form className="setup-card" onSubmit={submit}><div className="setup-icon"><Building2 size={22} /></div><span className="form-overline">WELCOME TO ESTAVO</span><h1>Create your workspace</h1><p>This is where your properties, tenants, and team will come together.</p>{error && <div className="form-error">{error}</div>}<label>Workspace name<input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="e.g. Northstar Realty" required /></label><label>Your name<input value={name} onChange={(e) => setName(e.target.value)} placeholder={user.displayName || 'Alex Morgan'} required /></label><div className="setup-note"><ShieldCheck size={15} /><span>Your organization gets its own private data space.</span></div><button className="primary-button full-button" disabled={busy}>{busy ? 'Creating workspace…' : 'Create workspace'}<ArrowRight size={16} /></button><button type="button" className="signout-link" onClick={onLogout}><LogOut size={14} /> Sign out</button></form></div>;
}

