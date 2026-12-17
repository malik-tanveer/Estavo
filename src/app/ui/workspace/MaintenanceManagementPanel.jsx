'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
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
  LoaderCircle,
  PlusCircle,
  Wrench,
} from 'lucide-react';
import { db } from '../../../lib/firebase';
import { uploadFileToStorage } from '../../../lib/storage';
import { logActivity } from '../../../lib/activityLog';
import { createNotification } from '../../../lib/notifications';
import { ROLES } from '../../../lib/rbac';
import { useCurrentUser } from '../AuthProvider';

const CATEGORIES = [
  'Electrical',
  'Plumbing',
  'Water',
  'Internet',
  'HVAC',
  'Cleaning',
  'Structural Repairs',
  'Other',
];

const STATUSES = ['Submitted', 'Approved', 'Assigned', 'In Progress', 'Completed', 'Rejected'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

export default function MaintenanceManagementPanel() {
  const { user, profile, role } = useCurrentUser();
  const isTenant = role === ROLES.TENANT;
  const isStaff = role === ROLES.MAINTENANCE_STAFF;
  const isManagerOrOwner = !isTenant && !isStaff;

  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState([]);
  const [properties, setProperties] = useState([]);
  const [units, setUnits] = useState([]);
  const [tenantProfile, setTenantProfile] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');

  // Create Request Form (Tenant, Owner, Manager)
  const [showForm, setShowForm] = useState(false);
  const [reqForm, setReqForm] = useState({
    propertyId: '',
    unitId: '',
    category: 'Electrical',
    priority: 'Medium',
    description: '',
  });
  const [issueImages, setIssueImages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  // Manager / Staff Update Modal
  const [activeReq, setActiveReq] = useState(null);
  const [updateForm, setUpdateForm] = useState({
    status: 'Approved',
    priority: 'Medium',
    deadline: '',
    assignedStaffUid: '',
    assignedStaffName: '',
    internalNotes: '',
    completionNotes: '',
  });
  const [completionFiles, setCompletionFiles] = useState([]);

  const loadAll = useCallback(async () => {
    if (!db || !user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      if (isStaff) {
        const snap = await getDocs(
          query(collection(db, 'maintenance_requests'), where('assignedStaffUid', '==', user.uid), orderBy('createdAt', 'desc'))
        ).catch(() => null);
        setRequests(snap ? snap.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      } else if (isTenant) {
        const [mSnap, tSnap] = await Promise.all([
          getDocs(query(collection(db, 'maintenance_requests'), where('tenantUid', '==', user.uid), orderBy('createdAt', 'desc'))).catch(() => null),
          getDocs(query(collection(db, 'tenants'), where('userUid', '==', user.uid))).catch(() => null),
        ]);
        setRequests(mSnap ? mSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
        const tDoc = tSnap?.docs[0] ? { id: tSnap.docs[0].id, ...tSnap.docs[0].data() } : null;
        setTenantProfile(tDoc);
        if (tDoc) {
          setReqForm((prev) => ({
            ...prev,
            propertyId: tDoc.propertyId || '',
            unitId: tDoc.unitId || '',
          }));
        }
      } else {
        const [mOwn, mMgr, pOwn, pMgr, uOwn, uMgr] = await Promise.all([
          getDocs(query(collection(db, 'maintenance_requests'), where('ownerUid', '==', user.uid), orderBy('createdAt', 'desc'))).catch(() => null),
          getDocs(query(collection(db, 'maintenance_requests'), where('managerUids', 'array-contains', user.uid))).catch(() => null),
          getDocs(query(collection(db, 'properties'), where('ownerUid', '==', user.uid))).catch(() => null),
          getDocs(query(collection(db, 'properties'), where('managerUids', 'array-contains', user.uid))).catch(() => null),
          getDocs(query(collection(db, 'units'), where('ownerUid', '==', user.uid))).catch(() => null),
          getDocs(query(collection(db, 'units'), where('managerUids', 'array-contains', user.uid))).catch(() => null),
        ]);

        const mergeSnaps = (a, b) => {
          const m = new Map();
          a?.docs.forEach((d) => m.set(d.id, { id: d.id, ...d.data() }));
          b?.docs.forEach((d) => {
            if (!m.has(d.id)) m.set(d.id, { id: d.id, ...d.data() });
          });
          return Array.from(m.values());
        };

        setRequests(mergeSnaps(mOwn, mMgr));
        setProperties(mergeSnaps(pOwn, pMgr));
        setUnits(mergeSnaps(uOwn, uMgr));
      }
    } finally {
      setLoading(false);
    }
  }, [user, isStaff, isTenant]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const submitRequest = async (e) => {
    e.preventDefault();
    if (!db || !user) return;
    setBusy(true);
    setErr('');
    setMsg('');
    try {
      const uploaded = [];
      for (const file of issueImages) {
        uploaded.push(await uploadFileToStorage(`maintenance-images/${user.uid}`, file));
      }

      const prop = properties.find((p) => p.id === reqForm.propertyId);
      const unit = units.find((u) => u.id === reqForm.unitId);

      const payload = {
        propertyId: reqForm.propertyId || tenantProfile?.propertyId || '',
        propertyName: prop?.name || prop?.title || tenantProfile?.propertyName || 'Property',
        unitId: reqForm.unitId || tenantProfile?.unitId || '',
        unitNumber: unit?.unitNumber || tenantProfile?.unitNumber || 'General',
        category: reqForm.category,
        priority: isTenant ? 'Medium' : reqForm.priority,
        description: reqForm.description.trim(),
        images: uploaded,
        completionImages: [],
        status: 'Submitted',
        tenantUid: isTenant ? user.uid : '',
        tenantName: isTenant ? profile?.name || user.displayName || tenantProfile?.fullName || '' : '',
        ownerUid: prop?.ownerUid || tenantProfile?.ownerUid || user.uid,
        managerUids: prop?.managerUids || tenantProfile?.managerUids || [],
        assignedStaffUid: '',
        assignedStaffName: '',
        deadline: '',
        internalNotes: '',
        completionNotes: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const ref = await addDoc(collection(db, 'maintenance_requests'), payload);

      if (payload.ownerUid && payload.ownerUid !== user.uid) {
        await createNotification({
          recipientUid: payload.ownerUid,
          title: 'New Maintenance Request',
          message: `${payload.category} issue submitted for ${payload.propertyName} (${payload.unitNumber}).`,
          type: 'maintenance',
          linkTab: 'maintenance',
        });
      }

      await logActivity({
        actorUid: user.uid,
        actorName: profile?.name || user.displayName || '',
        actorEmail: user.email || '',
        actorRole: role,
        action: 'Maintenance Request Created',
        targetType: 'maintenance_requests',
        targetId: ref.id,
        description: `${payload.category} request at ${payload.propertyName} (${payload.unitNumber})`,
      });

      setReqForm({
        propertyId: tenantProfile?.propertyId || '',
        unitId: tenantProfile?.unitId || '',
        category: 'Electrical',
        priority: 'Medium',
        description: '',
      });
      setIssueImages([]);
      setShowForm(false);
      setMsg('Maintenance request submitted.');
      await loadAll();
    } catch (error) {
      setErr(error.message || 'Could not submit maintenance request.');
    } finally {
      setBusy(false);
    }
  };

  const openManageModal = (req) => {
    setActiveReq(req);
    setUpdateForm({
      status: req.status || 'Approved',
      priority: req.priority || 'Medium',
      deadline: req.deadline || '',
      assignedStaffUid: req.assignedStaffUid || '',
      assignedStaffName: req.assignedStaffName || '',
      internalNotes: req.internalNotes || '',
      completionNotes: req.completionNotes || '',
    });
    setCompletionFiles([]);
  };

  const saveTaskUpdate = async (e) => {
    e.preventDefault();
    if (!db || !activeReq) return;
    setBusy(true);
    setErr('');
    try {
      const compImgs = [];
      for (const file of completionFiles) {
        compImgs.push(await uploadFileToStorage(`maintenance-images/${user.uid}`, file));
      }

      const patch = isStaff
        ? {
            status: updateForm.status,
            completionNotes: updateForm.completionNotes.trim(),
            completionImages: compImgs.length
              ? [...(activeReq.completionImages || []), ...compImgs]
              : activeReq.completionImages || [],
            updatedAt: serverTimestamp(),
          }
        : {
            status: updateForm.status,
            priority: updateForm.priority,
            deadline: updateForm.deadline,
            assignedStaffUid: updateForm.assignedStaffUid.trim(),
            assignedStaffName: updateForm.assignedStaffName.trim(),
            internalNotes: updateForm.internalNotes.trim(),
            updatedAt: serverTimestamp(),
          };

      await updateDoc(doc(db, 'maintenance_requests', activeReq.id), patch);

      if (patch.assignedStaffUid && patch.assignedStaffUid !== activeReq.assignedStaffUid) {
        await createNotification({
          recipientUid: patch.assignedStaffUid,
          title: 'Maintenance Task Assigned',
          message: `You were assigned a ${activeReq.category} task at ${activeReq.propertyName} (${activeReq.unitNumber}).`,
          type: 'maintenance',
          linkTab: 'maintenance',
        });
      }

      if (activeReq.tenantUid) {
        await createNotification({
          recipientUid: activeReq.tenantUid,
          title: 'Maintenance Status Updated',
          message: `Your ${activeReq.category} request is now "${patch.status}".`,
          type: 'maintenance',
          linkTab: 'maintenance',
        });
      }

      setActiveReq(null);
      setMsg('Maintenance task updated.');
      await loadAll();
    } catch (error) {
      setErr(error.message || 'Could not update task.');
    } finally {
      setBusy(false);
    }
  };

  const filteredRequests = useMemo(
    () => requests.filter((r) => statusFilter === 'All' || r.status === statusFilter),
    [requests, statusFilter]
  );

  if (loading) {
    return (
      <div className="auth-loading">
        <LoaderCircle className="spin-icon" size={26} />
      </div>
    );
  }

  return (
    <section className="registered-list">
      <div className="registered-list__head">
        <div>
          <h2>Maintenance Operations ({filteredRequests.length})</h2>
          <p className="muted-note">
            {isStaff
              ? 'View assigned tasks, update progress, and upload completion photos.'
              : isTenant
              ? 'Submit maintenance issues and track resolution progress.'
              : 'Review requests, set priorities, assign maintenance staff, and track completion.'}
          </p>
        </div>
        {!isStaff && (
          <button
            type="button"
            className="topbar-cta"
            onClick={() => setShowForm((v) => !v)}
          >
            <PlusCircle size={16} />
            {showForm ? 'Close Form' : 'Submit Request'}
          </button>
        )}
      </div>

      <div className="marketplace-filters" style={{ marginBottom: 16 }}>
        {['All', ...STATUSES].map((st) => (
          <button
            key={st}
            type="button"
            className={statusFilter === st ? 'is-active' : ''}
            onClick={() => setStatusFilter(st)}
          >
            {st}
          </button>
        ))}
      </div>

      {err && <p className="auth-error">{err}</p>}
      {msg && (
        <p className="listing-sent">
          <CheckCircle2 size={15} /> {msg}
        </p>
      )}

      {!isStaff && showForm && (
        <form className="listing-form" onSubmit={submitRequest} style={{ marginBottom: 20 }}>
          <h3>Submit Maintenance Request</h3>
          <div className="profile-grid">
            {isManagerOrOwner ? (
              <>
                <label>
                  Property *
                  <select
                    required
                    value={reqForm.propertyId}
                    onChange={(e) => setReqForm({ ...reqForm, propertyId: e.target.value, unitId: '' })}
                  >
                    <option value="">Select Property</option>
                    {properties.map((p) => (
                      <option key={p.id} value={p.id}>{p.name || p.title}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Unit
                  <select
                    value={reqForm.unitId}
                    onChange={(e) => setReqForm({ ...reqForm, unitId: e.target.value })}
                  >
                    <option value="">General / Common Area</option>
                    {units
                      .filter((u) => !reqForm.propertyId || u.propertyId === reqForm.propertyId)
                      .map((u) => (
                        <option key={u.id} value={u.id}>{u.unitNumber}</option>
                      ))}
                  </select>
                </label>
              </>
            ) : (
              <label>
                Assigned Property &amp; Unit
                <input
                  disabled
                  value={
                    tenantProfile
                      ? `${tenantProfile.propertyName || ''} — ${tenantProfile.unitNumber || ''}`
                      : 'General'
                  }
                />
              </label>
            )}
            <label>
              Issue Category *
              <select
                value={reqForm.category}
                onChange={(e) => setReqForm({ ...reqForm, category: e.target.value })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            {isManagerOrOwner && (
              <label>
                Priority
                <select
                  value={reqForm.priority}
                  onChange={(e) => setReqForm({ ...reqForm, priority: e.target.value })}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </label>
            )}
            <label>
              Upload Issue Images
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => setIssueImages(Array.from(e.target.files || []))}
              />
            </label>
          </div>
          <label>
            Issue Description *
            <textarea
              required
              rows={3}
              value={reqForm.description}
              onChange={(e) => setReqForm({ ...reqForm, description: e.target.value })}
              placeholder="Describe the issue clearly..."
            />
          </label>
          <button className="account-submit" disabled={busy}>
            {busy ? <LoaderCircle size={16} className="spin-icon" /> : <Wrench size={16} />}
            Submit Request
          </button>
        </form>
      )}

      {filteredRequests.length === 0 ? (
        <div className="empty-state">
          <Wrench size={28} />
          <h3>No maintenance requests</h3>
          <p>Requests matching this filter will appear here.</p>
        </div>
      ) : (
        <div className="registered-cards">
          {filteredRequests.map((r) => (
            <article key={r.id} className="registered-item">
              <div className="registered-item__top">
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span className="status-pill">{r.status}</span>
                  <small>{r.priority || 'Medium'} Priority</small>
                </div>
                {(isManagerOrOwner || isStaff) && (
                  <button
                    type="button"
                    className="profile-back-link"
                    onClick={() => openManageModal(r)}
                  >
                    {isStaff ? 'Update Task' : 'Manage / Assign'}
                  </button>
                )}
              </div>
              <h3>{r.category} — {r.propertyName} ({r.unitNumber || 'Unit'})</h3>
              <p className="registered-item__desc">{r.description}</p>
              {r.assignedStaffName && (
                <p className="registered-item__sub">
                  Assigned Staff: {r.assignedStaffName}
                  {r.deadline ? ` · Deadline: ${r.deadline}` : ''}
                </p>
              )}
              {r.completionNotes && (
                <p className="registered-item__sub">Completion Notes: {r.completionNotes}</p>
              )}
              {r.images?.length > 0 && (
                <div className="admin-thumbs" style={{ marginTop: 8 }}>
                  {r.images.map((src, i) => (
                    <img key={i} src={src} alt="Issue" />
                  ))}
                </div>
              )}
              {r.completionImages?.length > 0 && (
                <div className="admin-thumbs" style={{ marginTop: 8 }}>
                  {r.completionImages.map((src, i) => (
                    <img key={i} src={src} alt="Completion" />
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {/* Update / Assign Modal */}
      {activeReq && (
        <div className="estavo-modal-backdrop" role="dialog" aria-modal="true">
          <form className="estavo-modal" onSubmit={saveTaskUpdate}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0 }}>{isStaff ? 'Update Assigned Task' : 'Manage Maintenance Request'}</h3>
              <button type="button" className="profile-back-link" onClick={() => setActiveReq(null)}>
                Close
              </button>
            </div>
            <label>
              Status
              <select
                value={updateForm.status}
                onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value })}
              >
                {(isStaff ? ['Assigned', 'In Progress', 'Completed'] : STATUSES).map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>

            {isManagerOrOwner ? (
              <>
                <label>
                  Priority
                  <select
                    value={updateForm.priority}
                    onChange={(e) => setUpdateForm({ ...updateForm, priority: e.target.value })}
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Deadline
                  <input
                    type="date"
                    value={updateForm.deadline}
                    onChange={(e) => setUpdateForm({ ...updateForm, deadline: e.target.value })}
                  />
                </label>
                <label>
                  Assign Staff UID
                  <input
                    value={updateForm.assignedStaffUid}
                    onChange={(e) => setUpdateForm({ ...updateForm, assignedStaffUid: e.target.value })}
                    placeholder="Maintenance Staff Firebase UID"
                  />
                </label>
                <label>
                  Assigned Staff Name
                  <input
                    value={updateForm.assignedStaffName}
                    onChange={(e) => setUpdateForm({ ...updateForm, assignedStaffName: e.target.value })}
                    placeholder="Staff Member Name"
                  />
                </label>
                <label>
                  Internal Notes
                  <textarea
                    rows={2}
                    value={updateForm.internalNotes}
                    onChange={(e) => setUpdateForm({ ...updateForm, internalNotes: e.target.value })}
                  />
                </label>
              </>
            ) : (
              <>
                <label>
                  Work &amp; Completion Notes
                  <textarea
                    rows={3}
                    value={updateForm.completionNotes}
                    onChange={(e) => setUpdateForm({ ...updateForm, completionNotes: e.target.value })}
                    placeholder="Describe work performed..."
                  />
                </label>
                <label>
                  Upload Completion Photos
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => setCompletionFiles(Array.from(e.target.files || []))}
                  />
                </label>
              </>
            )}

            <button className="account-submit" disabled={busy}>
              {busy ? <LoaderCircle size={16} className="spin-icon" /> : null}
              Save Update
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
