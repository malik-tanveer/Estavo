'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { updateProfile } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { ArrowLeft, ArrowRight, Camera, CheckCircle2, LoaderCircle, UserRound } from 'lucide-react';
import SiteHeader from '../../ui/SiteHeader';
import SiteFooter from '../../ui/SiteFooter';
import ProtectedPage from '../../ui/ProtectedPage';
import { useCurrentUser } from '../../ui/AuthProvider';
import { db } from '../../../lib/firebase';
import { uploadFileToStorage } from '../../../lib/storage';

const ACCOUNT_TYPES = [
  ['buyer', 'Property Buyer — Browse, save favorites & send inquiries'],
  ['seller', 'Property Seller — List properties for sale or rent'],
  ['owner', 'Property Owner / Landlord — Register buildings, units, tenants & rent'],
  ['agent', 'Real Estate Agent / Broker — Apply for verified directory & leads'],
  ['manager', 'Property Manager — Manage assigned buildings & operations'],
];

function ProfileForm() {
  const { user, isAdmin, refreshProfile } = useCurrentUser();
  const router = useRouter();

  const [form, setForm] = useState({
    name: '',
    phone: '',
    accountType: 'buyer',
    companyName: '',
    address: '',
    city: '',
    country: 'Pakistan',
    photoURL: '',
  });
  const [alreadyComplete, setAlreadyComplete] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [photoFile, setPhotoFile] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (!db) {
      setForm((v) => ({
        ...v,
        name: v.name || user.displayName || '',
        photoURL: user.photoURL || '',
      }));
      setLoadingProfile(false);
      return;
    }

    getDoc(doc(db, 'users', user.uid))
      .then((snap) => {
        const data = snap.exists() ? snap.data() : {};
        setAlreadyComplete(Boolean(data.profileComplete));
        setForm({
          name: data.name || user.displayName || '',
          phone: data.phone || '',
          accountType: data.accountType || 'buyer',
          companyName: data.companyName || '',
          address: data.address || '',
          city: data.city || '',
          country: data.country || 'Pakistan',
          photoURL: data.photoURL || user.photoURL || '',
        });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoadingProfile(false));
  }, [user]);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (!db) {
        throw new Error('Firebase Firestore is not configured. Check .env.');
      }

      const trimmedName = form.name.trim();
      const trimmedPhone = form.phone.trim();
      const trimmedCity = form.city.trim();
      const trimmedCountry = form.country.trim();

      if (!trimmedName || !trimmedPhone || !trimmedCity || !trimmedCountry || !form.accountType) {
        throw new Error('Please fill in all required profile fields.');
      }

      let photoURL = form.photoURL;
      if (photoFile) {
        photoURL = await uploadFileToStorage(`users/${user.uid}`, photoFile);
      }

      await updateProfile(user, {
        displayName: trimmedName,
        ...(photoURL ? { photoURL } : {}),
      });

      await setDoc(
        doc(db, 'users', user.uid),
        {
          uid: user.uid,
          name: trimmedName,
          email: user.email || '',
          phone: trimmedPhone,
          accountType: form.accountType,
          companyName: form.companyName.trim(),
          address: form.address.trim(),
          city: trimmedCity,
          country: trimmedCountry,
          photoURL: photoURL || '',
          profileComplete: true,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      await refreshProfile(user);
      router.replace(isAdmin ? '/dashboard' : '/app');
    } catch (err) {
      setError(err.message || 'Could not save your profile. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  if (loadingProfile) {
    return (
      <div className="auth-loading">
        <LoaderCircle className="spin-icon" size={24} />
      </div>
    );
  }

  return (
    <div className="account-card account-card--wide">
      <form className="profile-form" onSubmit={submit}>
        <div className="profile-form__top">
          <div>
            <p className="eyebrow eyebrow--dark">
              <span />
              {alreadyComplete ? 'YOUR PROFILE' : 'STEP 2 OF 2 · COMPLETE PROFILE'}
            </p>
            <h1>{alreadyComplete ? 'Update your ESTAVO profile' : 'Complete your ESTAVO profile'}</h1>
          </div>
          {alreadyComplete && (
            <Link href={isAdmin ? '/dashboard' : '/app'} className="profile-back-link">
              <ArrowLeft size={15} />
              Back to workspace
            </Link>
          )}
        </div>

        <p className="account-form__intro">
          Complete your details before creating property listings, registering a building, or
          applying as an agent or broker.
        </p>

        <div className="profile-photo-row">
          <div className="profile-avatar">
            {photoFile ? (
              <img src={URL.createObjectURL(photoFile)} alt="Preview" />
            ) : form.photoURL ? (
              <img src={form.photoURL} alt={form.name || 'Profile'} />
            ) : (
              <UserRound size={28} />
            )}
          </div>
          <label className="profile-upload-btn">
            <Camera size={15} />
            <span>{photoFile ? photoFile.name : 'Upload profile photo (optional)'}</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
              hidden
            />
          </label>
        </div>

        <div className="profile-grid">
          <label>
            Full name *
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your full name"
            />
          </label>
          <label>
            Email address
            <input value={user.email || ''} disabled />
          </label>
          <label>
            Phone number *
            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+92 300 1234567"
            />
          </label>
          <label>
            Primary Account Type *
            <select
              required
              value={form.accountType}
              onChange={(e) => setForm({ ...form, accountType: e.target.value })}
            >
              {ACCOUNT_TYPES.map(([val, label]) => (
                <option key={val} value={val}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            City *
            <input
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="e.g. Karachi"
            />
          </label>
          <label>
            Country *
            <input
              required
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
              placeholder="e.g. Pakistan"
            />
          </label>
          <label>
            Agency or Portfolio Name
            <input
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              placeholder="Optional"
            />
          </label>
          <label>
            Office or Mailing Address
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Optional"
            />
          </label>
        </div>

        <p className="profile-role">
          <CheckCircle2 size={16} />
          You can browse, buy, or sell properties anytime. Agent/broker directory listings require admin approval.
        </p>

        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}

        <button className="account-submit" disabled={busy}>
          {busy ? <LoaderCircle className="spin-icon" size={17} /> : null}
          {alreadyComplete ? 'Save changes' : 'Complete Profile & Continue'}
          <ArrowRight size={16} />
        </button>
      </form>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <>
      <SiteHeader />
      <main className="account-page">
        <ProtectedPage>
          <ProfileForm />
        </ProtectedPage>
      </main>
      <SiteFooter />
    </>
  );
}
