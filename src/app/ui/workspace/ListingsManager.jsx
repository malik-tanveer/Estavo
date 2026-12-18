'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  CheckCircle2,
  ExternalLink,
  ImagePlus,
  LoaderCircle,
  PlusCircle,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { db } from '../../../lib/firebase';
import { uploadFileToStorage } from '../../../lib/storage';
import { useCurrentUser } from '../AuthProvider';

const EMPTY_FORM = {
  title: '',
  description: '',
  propertyType: 'House',
  purpose: 'Buy',
  category: 'Residential',
  price: '',
  priceNumeric: '',
  city: '',
  location: '',
  address: '',
  areaSize: '',
  areaUnit: 'Marla',
  bedrooms: '',
  bathrooms: '',
  floors: '',
  amenities: '',
  videoUrl: '',
};

export default function ListingsManager() {
  const { user, profile } = useCurrentUser();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [imageFiles, setImageFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!db || !user) {
      setLoading(false);
      return;
    }
    getDocs(
      query(
        collection(db, 'properties'),
        where('ownerUid', '==', user.uid),
        orderBy('createdAt', 'desc')
      )
    )
      .then((snap) => setListings(snap.docs.map((d) => ({ id: d.id, ...d.data() }))))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!db || !user) return;
    setBusy(true);
    setError('');
    setSuccess('');

    try {
      const uploadedUrls = [];
      for (const file of imageFiles) {
        const url = await uploadFileToStorage(`properties/${user.uid}`, file);
        uploadedUrls.push(url);
      }

      const amenitiesList = form.amenities
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const basePayload = {
        title: form.title.trim(),
        description: form.description.trim(),
        propertyType: form.propertyType,
        purpose: form.purpose,
        category: form.category,
        price: form.price.trim(),
        priceNumeric: Number(form.priceNumeric || 0),
        city: form.city.trim() || profile?.city || '',
        location: form.location.trim(),
        address: form.address.trim(),
        areaSize: form.areaSize.trim(),
        areaUnit: form.areaUnit,
        bedrooms: Number(form.bedrooms || 0),
        bathrooms: Number(form.bathrooms || 0),
        floors: Number(form.floors || 0),
        amenities: amenitiesList,
        videoUrl: form.videoUrl.trim(),
        ownerUid: user.uid,
        ownerName: profile?.name || user.displayName || '',
        ownerEmail: user.email || '',
        ...(profile?.accountType === 'agent' ? { agentUid: user.uid } : {}),
        status: 'published',
        approvalStatus: 'pending',
        rejectionReason: '',
        updatedAt: serverTimestamp(),
      };

      if (editingId) {
        const existing = listings.find((l) => l.id === editingId);
        const finalImages = uploadedUrls.length ? uploadedUrls : existing?.images || [];
        await updateDoc(doc(db, 'properties', editingId), {
          ...basePayload,
          images: finalImages,
        });
        setListings((prev) =>
          prev.map((item) =>
            item.id === editingId ? { ...item, ...basePayload, images: finalImages } : item
          )
        );
        setSuccess('Listing updated and resubmitted for admin approval.');
        setEditingId(null);
      } else {
        const createPayload = {
          ...basePayload,
          images: uploadedUrls,
          featured: false,
          createdAt: serverTimestamp(),
        };
        const ref = await addDoc(collection(db, 'properties'), createPayload);
        setListings((prev) => [{ id: ref.id, ...createPayload }, ...prev]);
        setSuccess('Listing submitted! It will appear publicly once approved by the admin.');
      }

      setForm(EMPTY_FORM);
      setImageFiles([]);
    } catch (err) {
      setError(err.message || 'Could not save listing.');
    } finally {
      setBusy(false);
    }
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setForm({
      title: item.title || '',
      description: item.description || '',
      propertyType: item.propertyType || 'House',
      purpose: item.purpose || 'Buy',
      category: item.category || 'Residential',
      price: item.price || '',
      priceNumeric: item.priceNumeric ? String(item.priceNumeric) : '',
      city: item.city || '',
      location: item.location || '',
      address: item.address || '',
      areaSize: item.areaSize || '',
      areaUnit: item.areaUnit || 'Marla',
      bedrooms: item.bedrooms ? String(item.bedrooms) : '',
      bathrooms: item.bathrooms ? String(item.bathrooms) : '',
      floors: item.floors ? String(item.floors) : '',
      amenities: Array.isArray(item.amenities) ? item.amenities.join(', ') : '',
      videoUrl: item.videoUrl || '',
    });
    setSuccess('');
    setError('');
  };

  const togglePublish = async (item) => {
    const nextStatus = item.status === 'published' ? 'unpublished' : 'published';
    await updateDoc(doc(db, 'properties', item.id), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
    setListings((prev) =>
      prev.map((l) => (l.id === item.id ? { ...l, status: nextStatus } : l))
    );
  };

  const removeListing = async (id) => {
    await deleteDoc(doc(db, 'properties', id));
    setListings((prev) => prev.filter((l) => l.id !== id));
  };

  return (
    <div className="dashboard-workspace">
      <form className="register-property-form" onSubmit={handleSubmit}>
        <p className="eyebrow eyebrow--dark">
          <span />
          {editingId ? 'EDIT & RESUBMIT LISTING' : 'CREATE PROPERTY LISTING'}
        </p>
        <h2>{editingId ? 'Update Listing' : 'Submit a Property for Sale or Rent'}</h2>
        <p className="account-form__intro">
          All new listings start as <strong>pending</strong> and become publicly visible once
          approved by the ESTAVO admin.
        </p>

        <div className="profile-grid">
          <label className="profile-grid__wide">
            Property Title *
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. 10 Marla Modern House in DHA Phase 6"
            />
          </label>
          <label>
            Purpose *
            <select value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })}>
              <option value="Buy">For Sale (Buy)</option>
              <option value="Rent">For Rent</option>
            </select>
          </label>
          <label>
            Category *
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              <option value="Residential">Residential</option>
              <option value="Commercial">Commercial</option>
            </select>
          </label>
          <label>
            Property Type *
            <select
              value={form.propertyType}
              onChange={(e) => setForm({ ...form, propertyType: e.target.value })}
            >
              <option value="House">House</option>
              <option value="Apartment">Apartment / Flat</option>
              <option value="Commercial Shop">Commercial Shop</option>
              <option value="Office">Office</option>
              <option value="Plot">Plot</option>
              <option value="Building">Building</option>
              <option value="Warehouse">Warehouse</option>
            </select>
          </label>
          <label>
            Display Price *
            <input
              required
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              placeholder="e.g. PKR 3.2 Crore"
            />
          </label>
          <label>
            Numeric Price (for filtering)
            <input
              type="number"
              value={form.priceNumeric}
              onChange={(e) => setForm({ ...form, priceNumeric: e.target.value })}
              placeholder="e.g. 32000000"
            />
          </label>
          <label>
            City *
            <input
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="e.g. Lahore"
            />
          </label>
          <label>
            Location / Area *
            <input
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="e.g. DHA Phase 6"
            />
          </label>
          <label>
            Street Address
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Optional"
            />
          </label>
          <label>
            Area Size
            <input
              value={form.areaSize}
              onChange={(e) => setForm({ ...form, areaSize: e.target.value })}
              placeholder="e.g. 10"
            />
          </label>
          <label>
            Area Unit
            <select value={form.areaUnit} onChange={(e) => setForm({ ...form, areaUnit: e.target.value })}>
              <option value="Marla">Marla</option>
              <option value="Kanal">Kanal</option>
              <option value="Sq Ft">Sq Ft</option>
              <option value="Sq Yd">Sq Yd</option>
            </select>
          </label>
          <label>
            Bedrooms
            <input
              type="number"
              min="0"
              value={form.bedrooms}
              onChange={(e) => setForm({ ...form, bedrooms: e.target.value })}
            />
          </label>
          <label>
            Bathrooms
            <input
              type="number"
              min="0"
              value={form.bathrooms}
              onChange={(e) => setForm({ ...form, bathrooms: e.target.value })}
            />
          </label>
          <label>
            Floors
            <input
              type="number"
              min="0"
              value={form.floors}
              onChange={(e) => setForm({ ...form, floors: e.target.value })}
            />
          </label>
          <label>
            Amenities (comma separated)
            <input
              value={form.amenities}
              onChange={(e) => setForm({ ...form, amenities: e.target.value })}
              placeholder="Parking, Elevator, Backup Power"
            />
          </label>
          <label className="profile-grid__wide">
            Video URL (optional)
            <input
              type="url"
              value={form.videoUrl}
              onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
              placeholder="https://..."
            />
          </label>
          <label className="profile-grid__wide">
            Property Images (Optional — saved in Firestore)
            <span className="profile-upload-btn">
              <ImagePlus size={16} />
              <span>
                {imageFiles.length > 0
                  ? `${imageFiles.length} image(s) selected`
                  : 'Select property photos (optional)'}
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                hidden
                onChange={(e) => setImageFiles(Array.from(e.target.files || []))}
              />
            </span>
          </label>
          <label className="profile-grid__wide">
            Description *
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe key features, nearby landmarks, and condition..."
            />
          </label>
        </div>

        {error && <p className="auth-error">{error}</p>}
        {success && (
          <p className="listing-sent">
            <CheckCircle2 size={15} /> {success}
          </p>
        )}

        <div className="listing-actions">
          <button className="account-submit" disabled={busy}>
            {busy ? <LoaderCircle size={16} className="spin-icon" /> : <PlusCircle size={16} />}
            {editingId ? 'Save & Resubmit' : 'Submit for Admin Approval'}
          </button>
          {editingId && (
            <button
              type="button"
              className="profile-back-link"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="registered-list">
        <div className="registered-list__head">
          <div>
            <p className="eyebrow eyebrow--dark">
              <span />
              YOUR LISTINGS
            </p>
            <h2>My Property Listings ({listings.length})</h2>
          </div>
          <Link href="/properties" className="profile-back-link">
            Marketplace →
          </Link>
        </div>

        {loading ? (
          <LoaderCircle className="spin-icon" size={22} />
        ) : listings.length === 0 ? (
          <div className="empty-state">
            <p>You haven&apos;t submitted any property listings yet.</p>
          </div>
        ) : (
          <div className="registered-cards">
            {listings.map((item) => (
              <article key={item.id} className="registered-item">
                <div className="registered-item__top">
                  <span className={`status-pill status-pill--${item.approvalStatus || 'pending'}`}>
                    {item.approvalStatus || 'pending'}
                  </span>
                  <div className="row-actions">
                    {item.approvalStatus === 'approved' && (
                      <Link href={`/properties/${item.id}`} className="profile-back-link">
                        <ExternalLink size={13} /> View
                      </Link>
                    )}
                    <button
                      type="button"
                      className="profile-back-link"
                      onClick={() => startEdit(item)}
                    >
                      <RefreshCw size={13} /> Edit
                    </button>
                    <button
                      type="button"
                      className="profile-back-link"
                      onClick={() => togglePublish(item)}
                    >
                      {item.status === 'published' ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      className="delete-icon-btn"
                      onClick={() => removeListing(item.id)}
                      aria-label="Delete listing"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <h3>{item.title}</h3>
                <p className="registered-item__sub">
                  {item.purpose} · {item.propertyType} · {item.city}
                </p>
                <p className="listing-price">{item.price}</p>
                {item.rejectionReason && (
                  <p className="auth-error">
                    <strong>Admin feedback:</strong> {item.rejectionReason}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
