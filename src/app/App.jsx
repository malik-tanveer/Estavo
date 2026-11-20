import React, { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { Settings, X } from 'lucide-react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { auth, firebaseConfigured } from '../firebase';
import Brand from '../components/Brand';
import { authRoutes, dashboardRoutes } from './routes';
import { AuthScreen, ResetPasswordScreen, VerificationScreen, WorkspaceSetup } from '../features/auth/AuthScreens';
import Dashboard from '../features/dashboard/Dashboard';
import AddPropertyModal from '../features/properties/AddPropertyModal';
import { loginAccount, logoutAccount, refreshVerifiedUser, registerAccount, requestPasswordReset, sendVerificationEmail } from '../features/auth/authService';
import { createWorkspace as saveWorkspace, getUserProfile, watchWorkspace } from '../features/workspace/workspaceService';
import { addProperty, removeProperty, watchProperties } from '../features/properties/propertyService';
import authError from '../utils/authError';

function ConfigurationNotice() {
  return <div className="config-screen"><Brand /><div className="config-card"><span className="config-icon"><Settings size={21} /></span><h1>Connect your Firebase project</h1><p>Estavo is ready to use Firebase. Add your web app credentials to <code>.env.local</code>, then restart the development server.</p><ol><li>Create a Firebase project and register a web app.</li><li>Enable Email/Password in Authentication.</li><li>Create a Cloud Firestore database and deploy <code>firestore.rules</code>.</li><li>Copy <code>.env.example</code> to <code>.env.local</code> and add your project credentials.</li></ol></div></div>;
}

function App() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [organization, setOrganization] = useState(null);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingProperties, setLoadingProperties] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [modal, setModal] = useState(false);

  useEffect(() => onAuthStateChanged(auth, async (nextUser) => {
    setLoading(true); setError(''); setUser(nextUser); setOrganization(null); setProperties([]);
    if (!nextUser || !nextUser.emailVerified) { setProfile(null); setLoading(false); return; }
    try {
      setProfile(await getUserProfile(nextUser.uid));
    } catch (cause) { setError(cause.message); setProfile({}); }
    setLoading(false);
  }), []);

  useEffect(() => {
    if (!profile?.organizationId || !user) { setOrganization(null); return undefined; }
    setLoadingProperties(true);
    const stopOrg = watchWorkspace(profile.organizationId, setOrganization, (cause) => setError(authError(cause)));
    const stopProperties = watchProperties(profile.organizationId, (items) => {
      setProperties(items);
      setLoadingProperties(false);
    }, (cause) => { setError(cause.message); setLoadingProperties(false); });
    return () => { stopOrg(); stopProperties(); };
  }, [profile?.organizationId, user]);

  const handleSignup = async ({ name, email, password }) => {
    setBusy(true); setError('');
    try { const result = await registerAccount({ name, email, password }); setUser(result); }
    catch (cause) { setError(authError(cause)); }
    finally { setBusy(false); }
  };
  const handleLogin = async ({ email, password }) => {
    setBusy(true); setError('');
    try { await loginAccount({ email, password }); }
    catch (cause) { setError(authError(cause)); }
    finally { setBusy(false); }
  };
  const handleReset = async (email) => {
    setBusy(true); setError(''); setResetSent(false);
    try { await requestPasswordReset(email); setError('If an account exists for that address, a reset email is on its way.'); setResetSent(true); }
    catch (cause) { setError(authError(cause)); }
    finally { setBusy(false); }
  };
  const createWorkspace = async ({ name, company }) => {
    setBusy(true); setError('');
    try {
      const workspace = await saveWorkspace({ user, name, company });
      setProfile({ organizationId: workspace.id, name, email: user.email });
    } catch (cause) { setError(authError(cause)); }
    finally { setBusy(false); }
  };
  const saveProperty = async (property) => {
    if (!profile?.organizationId) return;
    setBusy(true); setError('');
    try {
      await addProperty(profile.organizationId, user.uid, property);
      setModal(false);
    } catch (cause) { setError(authError(cause)); }
    finally { setBusy(false); }
  };
  const deleteProperty = async (propertyId) => {
    if (!window.confirm('Delete this property from your workspace?')) return;
    try { await removeProperty(profile.organizationId, propertyId); }
    catch (cause) { setError(authError(cause)); }
  };
  const refreshVerification = async () => { setBusy(true); setError(''); try { setUser(await refreshVerifiedUser()); } catch (cause) { setError(authError(cause)); } finally { setBusy(false); } };
  const resendVerification = async () => { setBusy(true); setError(''); try { await sendVerificationEmail(user); setError('A fresh verification link has been sent.'); } catch (cause) { setError(authError(cause)); } finally { setBusy(false); } };

  if (!firebaseConfigured) return <ConfigurationNotice />;
  if (loading) return <div className="boot-screen"><Brand /><div className="loader" /><span>Preparing your workspace…</span></div>;
  if (!user) return <Routes><Route path={authRoutes.login} element={<AuthScreen mode="login" onSignup={handleSignup} onLogin={handleLogin} busy={busy} error={error} />} /><Route path={authRoutes.signup} element={<AuthScreen mode="signup" onSignup={handleSignup} onLogin={handleLogin} busy={busy} error={error} />} /><Route path={authRoutes.resetPassword} element={<ResetPasswordScreen onReset={handleReset} busy={busy} error={error} sent={resetSent} />} /><Route path="*" element={<Navigate to={authRoutes.login} replace />} /></Routes>;
  if (!user.emailVerified) return <Routes><Route path={authRoutes.verifyEmail} element={<VerificationScreen user={user} onRefresh={refreshVerification} onResend={resendVerification} onLogout={logoutAccount} busy={busy} error={error} />} /><Route path="*" element={<Navigate to={authRoutes.verifyEmail} replace />} /></Routes>;
  if (!profile?.organizationId) return <Routes><Route path={authRoutes.setup} element={<WorkspaceSetup user={user} onCreate={createWorkspace} onLogout={logoutAccount} busy={busy} error={error} />} /><Route path="*" element={<Navigate to={authRoutes.setup} replace />} /></Routes>;
  if (!organization) return <div className="boot-screen"><Brand /><p>{error || 'Loading organization…'}</p><button className="subtle-button" onClick={logoutAccount}>Sign out</button></div>;
  const dashboardProps = { user, organization, properties, loadingProperties, onLogout: logoutAccount, onAddProperty: () => { setError(''); setModal(true); }, onDeleteProperty: deleteProperty };
  return <><Routes>{dashboardRoutes.map(({ path, page }) => <Route key={path} path={path} element={<Dashboard {...dashboardProps} page={page} />} />)}<Route path="*" element={<Navigate to="/app" replace />} /></Routes>{modal && <AddPropertyModal onClose={() => setModal(false)} onSave={saveProperty} busy={busy} error={error} />}{error && !modal && <div className="error-toast" role="alert">{error}<button onClick={() => setError('')}><X size={14} /></button></div>}</>;
}

export default App;
