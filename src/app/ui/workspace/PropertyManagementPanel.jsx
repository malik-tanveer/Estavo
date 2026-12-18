'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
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
  Building2,
  CheckCircle2,
  DoorOpen,
  Edit3,
  ExternalLink,
  FileText,
  Home,
  Layers,
  LoaderCircle,
  PlusCircle,
  Search,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { db } from '../../../lib/firebase';
import { uploadFileToStorage } from '../../../lib/storage';
import { logActivity } from '../../../lib/activityLog';
import { isAdminOrPion, ROLES } from '../../../lib/rbac';
import { useCurrentUser } from '../AuthProvider';

const PROPERTY_TYPES = [
  'Residential',
  'Commercial',
  'Mixed Use',
  'Apartment Building',
  'Office Building',
  'Shopping Plaza',
];

const PROPERTY_STATUSES = [
  'Draft',
  'Pending Approval',
  'Under Review',
  'Changes Requested',
  'Approved',
  'Rejected',
  'Published',
  'Sold',
  'Rented',
  'Archived',
];
const UNIT_TYPES = ['Flat', 'Shop', 'Office', 'Studio', 'Penthouse', 'Warehouse'];
const UNIT_STATUSES = ['Available', 'Occupied', 'Reserved', 'Under Maintenance'];

const EMPTY_PROP = {
  name: '',
  propertyType: 'Apartment Building',
  purpose: 'Rent',
  address: '',
  city: '',
  country: 'Pakistan',
  areaSize: '',
  bedrooms: '',
  bathrooms: '',
  description: '',
  totalFloors: '',
  totalUnits: '',
  purchasePrice: '',
  monthlyRent: '',
  agentName: '',
  status: 'Pending Approval',
  managerUidsText: '',
};

export default function PropertyManagementPanel() {
  const { user, profile, role } = useCurrentUser();
  const isManagerOnly = role === ROLES.PROPERTY_MANAGER;

  const [loading, setLoading] = useState(true);
  const [properties, setProperties] = useState([]);
  const [selectedPropId, setSelectedPropId] = useState('');
  const [buildings, setBuildings] = useState([]);
  const [selectedBuildingId, setSelectedBuildingId] = useState('');
  const [units, setUnits] = useState([]);

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Property Form
  const [showPropForm, setShowPropForm] = useState(false);
  const [editingPropId, setEditingPropId] = useState(null);
  const [propForm, setPropForm] = useState(EMPTY_PROP);
  const [propImages, setPropImages] = useState([]);
  const [propDocs, setPropDocs] = useState([]);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [managerUserSearch, setManagerUserSearch] = useState('');
  const [savingProp, setSavingProp] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  // Building Form
  const [buildingName, setBuildingName] = useState('');
  const [floorsInput, setFloorsInput] = useState('Ground Floor, First Floor, Second Floor');
  const [savingBuilding, setSavingBuilding] = useState(false);

  // Add Floor to selected building
  const [newFloorName, setNewFloorName] = useState('');

  // Unit Form
  const [editingUnitId, setEditingUnitId] = useState(null);
  const [unitForm, setUnitForm] = useState({
    unitNumber: '',
    unitType: 'Flat',
    floor: 'Ground Floor',
    monthlyRent: '',
    securityDeposit: '',
    occupancyStatus: 'Available',
    notes: '',
  });
  const [unitImages, setUnitImages] = useState([]);
  const [savingUnit, setSavingUnit] = useState(false);

  // Confirm delete modal
  const [confirmDelete, setConfirmDelete] = useState(null);

  const loadProperties = useCallback(async () => {
    if (!db || !user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const snaps = await Promise.all([
        getDocs(
          query(collection(db, 'properties'), where('ownerUid', '==', user.uid), orderBy('createdAt', 'desc'))
        ).catch(() => null),
        getDocs(
          query(collection(db, 'properties'), where('managerUids', 'array-contains', user.uid))
        ).catch(() => null),
      ]);
      const map = new Map();
      snaps[0]?.docs.forEach((d) => map.set(d.id, { id: d.id, ...d.data() }));
      snaps[1]?.docs.forEach((d) => {
        if (!map.has(d.id)) map.set(d.id, { id: d.id, ...d.data() });
      });
      const list = Array.from(map.values());
      setProperties(list);
      setSelectedPropId((prev) => (prev && map.has(prev) ? prev : list[0]?.id || ''));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadProperties();
  }, [loadProperties]);

  useEffect(() => {
    if (!db) return;
    let cancelled = false;
    (async () => {
      const [usersSnap, profilesSnap] = await Promise.all([
        getDocs(collection(db, 'users')).catch(() => null),
        getDocs(collection(db, 'profiles')).catch(() => null),
      ]);
      const byUid = new Map();
      [usersSnap, profilesSnap].forEach((snap) => {
        snap?.docs.forEach((d) => {
          const data = d.data();
          const uid = data.uid || d.id;
          if (!byUid.has(uid)) byUid.set(uid, { uid, ...data });
        });
      });
      if (!cancelled) {
        setAvailableUsers(Array.from(byUid.values()).sort((a, b) =>
          String(a.name || a.fullName || a.displayName || a.email || '').localeCompare(
            String(b.name || b.fullName || b.displayName || b.email || '')
          )
        ));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const loadPropertyHierarchy = useCallback(async (propId) => {
    if (!db || !propId) {
      setBuildings([]);
      setUnits([]);
      setSelectedBuildingId('');
      return;
    }
    const [bSnap, uSnap] = await Promise.all([
      getDocs(query(collection(db, 'buildings'), where('propertyId', '==', propId))).catch(() => null),
      getDocs(query(collection(db, 'units'), where('propertyId', '==', propId))).catch(() => null),
    ]);
    const bList = bSnap ? bSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : [];
    const uList = uSnap ? uSnap.docs.map((d) => ({ id: d.id, ...d.data() })) : [];
    setBuildings(bList);
    setUnits(uList);
    setSelectedBuildingId((prev) => (prev && bList.some((b) => b.id === prev) ? prev : bList[0]?.id || ''));
  }, []);

  useEffect(() => {
    loadPropertyHierarchy(selectedPropId);
  }, [selectedPropId, loadPropertyHierarchy]);

  const filteredProperties = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return properties.filter((p) => {
      const name = (p.name || p.title || '').toLowerCase();
      const city = (p.city || '').toLowerCase();
      const addr = (p.address || p.location || '').toLowerCase();
      const matchesQ = !q || name.includes(q) || city.includes(q) || addr.includes(q);
      const matchesType = typeFilter === 'All' || p.propertyType === typeFilter;
      const matchesStatus = statusFilter === 'All' || (p.status || 'Active') === statusFilter;
      return matchesQ && matchesType && matchesStatus;
    });
  }, [properties, searchTerm, typeFilter, statusFilter]);

  const selectedProperty = properties.find((p) => p.id === selectedPropId) || null;
  const selectedBuilding = buildings.find((b) => b.id === selectedBuildingId) || null;

  const startEditProperty = (prop) => {
    setEditingPropId(prop.id);
    setPropForm({
      name: prop.name || prop.title || '',
      propertyType: prop.propertyType || 'Apartment Building',
      purpose: prop.purpose || 'Rent',
      address: prop.address || '',
      city: prop.city || '',
      country: prop.country || 'Pakistan',
      areaSize: prop.areaSize || '',
      bedrooms: prop.bedrooms ? String(prop.bedrooms) : '',
      bathrooms: prop.bathrooms ? String(prop.bathrooms) : '',
      description: prop.description || '',
      totalFloors: prop.totalFloors ? String(prop.totalFloors) : '',
      totalUnits: prop.totalUnits ? String(prop.totalUnits) : '',
      purchasePrice: prop.purchasePrice ? String(prop.purchasePrice) : '',
      monthlyRent: prop.monthlyRent ? String(prop.monthlyRent) : '',
      agentName: prop.agentName || '',
      status: prop.status || 'Pending Approval',
      managerUidsText: Array.isArray(prop.managerUids) ? prop.managerUids.join(', ') : '',
    });
    setPropImages([]);
    setPropDocs([]);
    setShowPropForm(true);
  };

  const saveProperty = async (e) => {
    e.preventDefault();
    if (!db || !user) return;
    setSavingProp(true);
    setErr('');
    setMsg('');
    try {
      const imageUrls = [];
      for (const file of propImages) {
        imageUrls.push(await uploadFileToStorage(`property-images/${user.uid}`, file));
      }
      const docUrls = [];
      for (const file of propDocs) {
        const url = await uploadFileToStorage(`property-documents/${user.uid}`, file);
        docUrls.push({ name: file.name, url });
      }

      const managerUids = propForm.managerUidsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const existing = editingPropId ? properties.find((p) => p.id === editingPropId) : null;

      const payload = {
        name: propForm.name.trim(),
        title: propForm.name.trim(),
        propertyType: propForm.propertyType,
        purpose: propForm.purpose || 'Rent',
        address: propForm.address.trim(),
        city: propForm.city.trim(),
        country: propForm.country.trim(),
        areaSize: propForm.areaSize?.trim() || '',
        bedrooms: propForm.bedrooms ? Number(propForm.bedrooms) : 0,
        bathrooms: propForm.bathrooms ? Number(propForm.bathrooms) : 0,
        description: propForm.description.trim(),
        totalFloors: Number(propForm.totalFloors || 0),
        totalUnits: Number(propForm.totalUnits || 0),
        purchasePrice: propForm.purchasePrice ? Number(propForm.purchasePrice) : null,
        monthlyRent: propForm.monthlyRent ? Number(propForm.monthlyRent) : null,
        agentName: propForm.agentName?.trim() || '',
        status: isAdminOrPion(role) ? propForm.status : 'Pending Approval',
        approvalStatus: existing?.approvalStatus || (isAdminOrPion(role) ? 'approved' : 'pending'),
        societyId: existing?.societyId || profile?.societyId || '',
        societyName: existing?.societyName || profile?.societyName || '',
        managerUids,
        images: imageUrls.length ? [...(existing?.images || []), ...imageUrls] : existing?.images || [],
        documents: docUrls.length ? [...(existing?.documents || []), ...docUrls] : existing?.documents || [],
        ownerUid: existing?.ownerUid || user.uid,
        ownerName: existing?.ownerName || profile?.name || user.displayName || '',
        ownerEmail: existing?.ownerEmail || user.email || '',
        updatedAt: serverTimestamp(),
      };

      if (editingPropId) {
        await updateDoc(doc(db, 'properties', editingPropId), payload);
        await logActivity({
          actorUid: user.uid,
          actorName: profile?.name || user.displayName || '',
          actorEmail: user.email || '',
          actorRole: role,
          action: 'Property Updated',
          targetType: 'properties',
          targetId: editingPropId,
          description: `Updated property "${payload.name}"`,
        });
        setMsg('Property updated successfully.');
      } else {
        const created = await addDoc(collection(db, 'properties'), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        await logActivity({
          actorUid: user.uid,
          actorName: profile?.name || user.displayName || '',
          actorEmail: user.email || '',
          actorRole: role,
          action: 'Property Created',
          targetType: 'properties',
          targetId: created.id,
          description: `Created property "${payload.name}"`,
        });
        setSelectedPropId(created.id);
        setMsg('Property created successfully.');
      }

      setPropForm(EMPTY_PROP);
      setEditingPropId(null);
      setPropImages([]);
      setPropDocs([]);
      setShowPropForm(false);
      await loadProperties();
    } catch (error) {
      setErr(error.message || 'Could not save property.');
    } finally {
      setSavingProp(false);
    }
  };

  const executeDelete = async () => {
    if (!db || !confirmDelete) return;
    const { type, id, label } = confirmDelete;
    setConfirmDelete(null);
    try {
      await deleteDoc(doc(db, type, id));
      if (type === 'properties') {
        await loadProperties();
      } else {
        await loadPropertyHierarchy(selectedPropId);
      }
      setMsg(`Deleted ${label}.`);
    } catch (error) {
      setErr(error.message || 'Delete failed.');
    }
  };

  const addBuilding = async (e) => {
    e.preventDefault();
    if (!db || !selectedProperty || !buildingName.trim()) return;
    setSavingBuilding(true);
    setErr('');
    try {
      const floors = floorsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const ref = await addDoc(collection(db, 'buildings'), {
        propertyId: selectedProperty.id,
        propertyName: selectedProperty.name || selectedProperty.title,
        name: buildingName.trim(),
        floors: floors.length ? floors : ['Ground Floor'],
        ownerUid: selectedProperty.ownerUid,
        managerUids: selectedProperty.managerUids || [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setBuildingName('');
      await loadPropertyHierarchy(selectedProperty.id);
      setSelectedBuildingId(ref.id);
      setMsg('Building added.');
    } catch (error) {
      setErr(error.message || 'Could not add building.');
    } finally {
      setSavingBuilding(false);
    }
  };

  const addFloorToBuilding = async (e) => {
    e.preventDefault();
    if (!db || !selectedBuilding || !newFloorName.trim()) return;
    const nextFloors = Array.from(
      new Set([...(selectedBuilding.floors || []), newFloorName.trim()])
    );
    await updateDoc(doc(db, 'buildings', selectedBuilding.id), {
      floors: nextFloors,
      updatedAt: serverTimestamp(),
    });
    setNewFloorName('');
    await loadPropertyHierarchy(selectedPropId);
  };

  const saveUnit = async (e) => {
    e.preventDefault();
    if (!db || !selectedProperty || !selectedBuilding) return;
    setSavingUnit(true);
    setErr('');
    try {
      const uploaded = [];
      for (const file of unitImages) {
        uploaded.push(await uploadFileToStorage(`property-images/${user.uid}`, file));
      }
      const existing = editingUnitId ? units.find((u) => u.id === editingUnitId) : null;
      const payload = {
        propertyId: selectedProperty.id,
        propertyName: selectedProperty.name || selectedProperty.title,
        buildingId: selectedBuilding.id,
        buildingName: selectedBuilding.name,
        ownerUid: selectedProperty.ownerUid,
        managerUids: selectedProperty.managerUids || [],
        unitNumber: unitForm.unitNumber.trim(),
        unitType: unitForm.unitType,
        floor: unitForm.floor,
        monthlyRent: Number(unitForm.monthlyRent || 0),
        securityDeposit: Number(unitForm.securityDeposit || 0),
        occupancyStatus: unitForm.occupancyStatus,
        notes: unitForm.notes.trim(),
        images: uploaded.length ? [...(existing?.images || []), ...uploaded] : existing?.images || [],
        updatedAt: serverTimestamp(),
      };

      if (editingUnitId) {
        await updateDoc(doc(db, 'units', editingUnitId), payload);
        setMsg(`Updated unit ${payload.unitNumber}.`);
      } else {
        await addDoc(collection(db, 'units'), {
          ...payload,
          tenantId: '',
          tenantUid: '',
          tenantName: '',
          agreementId: '',
          createdAt: serverTimestamp(),
        });
        setMsg(`Added unit ${payload.unitNumber}.`);
      }

      setEditingUnitId(null);
      setUnitForm({
        unitNumber: '',
        unitType: 'Flat',
        floor: (selectedBuilding.floors && selectedBuilding.floors[0]) || 'Ground Floor',
        monthlyRent: '',
        securityDeposit: '',
        occupancyStatus: 'Available',
        notes: '',
      });
      setUnitImages([]);
      await loadPropertyHierarchy(selectedProperty.id);
    } catch (error) {
      setErr(error.message || 'Could not save unit.');
    } finally {
      setSavingUnit(false);
    }
  };

  const buildingUnits = units.filter((u) => u.buildingId === selectedBuildingId);
  const buildingFloors = useMemo(() => {
    const base = selectedBuilding?.floors || [];
    const fromUnits = buildingUnits.map((u) => u.floor).filter(Boolean);
    return Array.from(new Set([...base, ...fromUnits]));
  }, [selectedBuilding, buildingUnits]);

  if (loading) {
    return (
      <div className="auth-loading">
        <LoaderCircle className="spin-icon" size={26} />
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: 22 }}>
      {/* Header & Actions */}
      <section className="registered-list">
        <div className="registered-list__head">
          <div>
            <h2>Properties Portfolio ({filteredProperties.length})</h2>
            <p className="muted-note">
              Manage properties, buildings, floors, units, images, documents, and assigned managers.
            </p>
          </div>
          {!isManagerOnly && (
            <button
              type="button"
              className="topbar-cta"
              onClick={() => {
                setEditingPropId(null);
                setPropForm(EMPTY_PROP);
                setShowPropForm((v) => !v);
              }}
            >
              <PlusCircle size={16} />
              {showPropForm ? 'Close Form' : 'Add New Property'}
            </button>
          )}
        </div>

        <div className="estavo-filter-bar">
          <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: 13, opacity: 0.6 }} />
            <input
              style={{ paddingLeft: 34, width: '100%' }}
              placeholder="Search by property name, city, or address..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="All">All Property Types</option>
            {PROPERTY_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="All">All Statuses</option>
            {PROPERTY_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {err && <p className="auth-error">{err}</p>}
        {msg && (
          <p className="listing-sent">
            <CheckCircle2 size={15} /> {msg}
          </p>
        )}

        {/* Add/Edit Property Form */}
        {showPropForm && (
          <form className="listing-form" onSubmit={saveProperty} style={{ marginTop: 14, marginBottom: 20, display: 'grid', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <h3 style={{ margin: 0 }}>{editingPropId ? 'Edit Property' : 'Register New Property'}</h3>
                <p className="muted-note" style={{ margin: '4px 0 0' }}>
                  Fill in the property details below. Photo and document uploads are optional and stored directly in Firestore.
                </p>
              </div>
              <button
                type="button"
                className="profile-back-link"
                onClick={() => {
                  setShowPropForm(false);
                  setEditingPropId(null);
                  setPropForm(EMPTY_PROP);
                  setPropImages([]);
                  setPropDocs([]);
                }}
              >
                <X size={14} /> Cancel
              </button>
            </div>

            <div className="estavo-form-section">
              <p className="estavo-form-section__title">Basic Information</p>
              <div className="profile-grid">
                <label>
                  Property Name *
                  <input
                    required
                    value={propForm.name}
                    onChange={(e) => setPropForm({ ...propForm, name: e.target.value })}
                    placeholder="e.g. Estavo Residency"
                  />
                </label>
                <label>
                  Property Type *
                  <select
                    value={propForm.propertyType}
                    onChange={(e) => setPropForm({ ...propForm, propertyType: e.target.value })}
                  >
                    {PROPERTY_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Purpose
                  <select
                    value={propForm.purpose}
                    onChange={(e) => setPropForm({ ...propForm, purpose: e.target.value })}
                  >
                    <option value="Rent">Rent</option>
                    <option value="Sale">Sale</option>
                    <option value="Both">Rent &amp; Sale</option>
                  </select>
                </label>
                {isAdminOrPion(role) && (
                  <label>
                    Property Status
                    <select
                      value={propForm.status}
                      onChange={(e) => setPropForm({ ...propForm, status: e.target.value })}
                    >
                      {PROPERTY_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
            </div>

            <div className="estavo-form-section">
              <p className="estavo-form-section__title">Location Details</p>
              <div className="profile-grid">
                <label>
                  Address *
                  <input
                    required
                    value={propForm.address}
                    onChange={(e) => setPropForm({ ...propForm, address: e.target.value })}
                    placeholder="Plot / Street / Sector"
                  />
                </label>
                <label>
                  City *
                  <input
                    required
                    value={propForm.city}
                    onChange={(e) => setPropForm({ ...propForm, city: e.target.value })}
                    placeholder="e.g. Karachi / Lahore"
                  />
                </label>
                <label>
                  Country *
                  <input
                    required
                    value={propForm.country}
                    onChange={(e) => setPropForm({ ...propForm, country: e.target.value })}
                  />
                </label>
                <label>
                  Area Size (optional)
                  <input
                    value={propForm.areaSize}
                    onChange={(e) => setPropForm({ ...propForm, areaSize: e.target.value })}
                    placeholder="e.g. 240 Sq Yds / 10 Marla"
                  />
                </label>
              </div>
            </div>

            <div className="estavo-form-section">
              <p className="estavo-form-section__title">Capacity, Pricing &amp; Assignment</p>
              <div className="profile-grid">
                <label>
                  Total Floors
                  <input
                    type="number"
                    min="0"
                    value={propForm.totalFloors}
                    onChange={(e) => setPropForm({ ...propForm, totalFloors: e.target.value })}
                    placeholder="e.g. 4"
                  />
                </label>
                <label>
                  Total Units
                  <input
                    type="number"
                    min="0"
                    value={propForm.totalUnits}
                    onChange={(e) => setPropForm({ ...propForm, totalUnits: e.target.value })}
                    placeholder="e.g. 12"
                  />
                </label>
                <label>
                  Monthly Rent (PKR, optional)
                  <input
                    type="number"
                    min="0"
                    value={propForm.monthlyRent}
                    onChange={(e) => setPropForm({ ...propForm, monthlyRent: e.target.value })}
                    placeholder="e.g. 65000"
                  />
                </label>
                <label>
                  Purchase Price (PKR, optional)
                  <input
                    type="number"
                    min="0"
                    value={propForm.purchasePrice}
                    onChange={(e) => setPropForm({ ...propForm, purchasePrice: e.target.value })}
                    placeholder="e.g. 25000000"
                  />
                </label>
                <label>
                  Bedrooms (optional)
                  <input
                    type="number"
                    min="0"
                    value={propForm.bedrooms}
                    onChange={(e) => setPropForm({ ...propForm, bedrooms: e.target.value })}
                    placeholder="0"
                  />
                </label>
                <label>
                  Bathrooms (optional)
                  <input
                    type="number"
                    min="0"
                    value={propForm.bathrooms}
                    onChange={(e) => setPropForm({ ...propForm, bathrooms: e.target.value })}
                    placeholder="0"
                  />
                </label>
                <div className="estavo-manager-picker">
                  <span className="estavo-manager-picker__label">Assign Property Managers (optional)</span>
                  <input
                    type="search"
                    value={managerUserSearch}
                    onChange={(e) => setManagerUserSearch(e.target.value)}
                    placeholder="Search all users by name or email"
                    aria-label="Search users"
                  />
                  <div className="estavo-manager-picker__list" role="group" aria-label="Available users">
                    {availableUsers
                      .filter((u) => {
                        const haystack = `${u.name || ''} ${u.fullName || ''} ${u.displayName || ''} ${u.email || ''} ${u.uid || ''}`.toLowerCase();
                        return haystack.includes(managerUserSearch.trim().toLowerCase());
                      })
                      .map((u) => {
                        const selected = propForm.managerUidsText
                          .split(',')
                          .map((id) => id.trim())
                          .includes(u.uid);
                        return (
                          <label key={u.uid} className="estavo-manager-picker__user">
                            <input
                              type="checkbox"
                              checked={selected}
                              onChange={(e) => {
                                const ids = propForm.managerUidsText.split(',').map((id) => id.trim()).filter(Boolean);
                                const next = e.target.checked
                                  ? Array.from(new Set([...ids, u.uid]))
                                  : ids.filter((id) => id !== u.uid);
                                setPropForm({ ...propForm, managerUidsText: next.join(', ') });
                              }}
                            />
                            <span>
                              <strong>{u.name || u.fullName || u.displayName || u.email || 'Unnamed user'}</strong>
                              <small>{u.email || u.uid}</small>
                            </span>
                          </label>
                        );
                      })}
                    {availableUsers.length === 0 && (
                      <p className="muted-note">No users found.</p>
                    )}
                    {availableUsers.length > 0 && availableUsers.filter((u) => {
                      const haystack = `${u.name || ''} ${u.fullName || ''} ${u.displayName || ''} ${u.email || ''} ${u.uid || ''}`.toLowerCase();
                      return haystack.includes(managerUserSearch.trim().toLowerCase());
                    }).length === 0 && (
                      <p className="muted-note">No matching users.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="estavo-form-section">
              <p className="estavo-form-section__title">Description &amp; Optional Media</p>
              <label>
                Description
                <textarea
                  rows={3}
                  value={propForm.description}
                  onChange={(e) => setPropForm({ ...propForm, description: e.target.value })}
                  placeholder="Overview of the property, amenities, and access..."
                />
              </label>
              <div className="profile-grid">
                <label>
                  Property Photos (Optional — saved in Firestore)
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => setPropImages(Array.from(e.target.files || []))}
                  />
                  {propImages.length > 0 && (
                    <div className="estavo-thumb-grid">
                      {propImages.map((file, idx) => (
                        <div key={`${file.name}-${idx}`} className="estavo-thumb-card">
                          <img src={URL.createObjectURL(file)} alt={file.name} />
                          <button
                            type="button"
                            aria-label="Remove image"
                            onClick={() =>
                              setPropImages((prev) => prev.filter((_, i) => i !== idx))
                            }
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </label>
                <label>
                  Property Documents (Optional — max 450 KB each)
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    multiple
                    onChange={(e) => setPropDocs(Array.from(e.target.files || []))}
                  />
                </label>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button className="account-submit" disabled={savingProp}>
                {savingProp ? <LoaderCircle size={16} className="spin-icon" /> : <Home size={16} />}
                {editingPropId ? 'Save Property Changes' : 'Register Property'}
              </button>
            </div>
          </form>
        )}

        {/* Properties Grid */}
        {filteredProperties.length === 0 ? (
          <div className="empty-state">
            <Building2 size={28} />
            <h3>No properties found</h3>
            <p>Add your first property to begin organizing buildings, floors, and rental units.</p>
          </div>
        ) : (
          <div className="registered-cards">
            {filteredProperties.map((p) => (
              <article
                key={p.id}
                className="registered-item"
                style={{
                  borderColor: p.id === selectedPropId ? 'var(--estavo-ink, #0B2E33)' : undefined,
                  cursor: 'pointer',
                }}
                onClick={() => setSelectedPropId(p.id)}
              >
                <div className="registered-item__top">
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <span className="status-pill">{p.status || 'Active'}</span>
                    <span className="status-pill">
                      Review: {p.approvalStatus || 'pending'}
                    </span>
                  </div>
                  <div className="row-actions" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      className="profile-back-link"
                      onClick={() => startEditProperty(p)}
                    >
                      <Edit3 size={13} /> Edit
                    </button>
                    {p.ownerUid === user?.uid && (
                      <button
                        type="button"
                        className="profile-back-link"
                        onClick={() =>
                          setConfirmDelete({
                            type: 'properties',
                            id: p.id,
                            label: p.name || p.title || 'Property',
                          })
                        }
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    )}
                  </div>
                </div>
                <h3>{p.name || p.title}</h3>
                <p className="registered-item__sub">
                  {p.propertyType} · {p.city}, {p.country}
                </p>
                <p className="registered-item__sub">
                  {p.address || p.location} · {p.totalFloors || 0} Floors · {p.totalUnits || 0} Units
                </p>
                {p.documents?.length > 0 && (
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                    {p.documents.map((d, idx) => (
                      <a
                        key={idx}
                        href={d.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-link"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <FileText size={12} /> {d.name} <ExternalLink size={11} />
                      </a>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Building -> Floor -> Unit Hierarchy */}
      {selectedProperty && (
        <section className="registered-list">
          <div className="registered-list__head">
            <div>
              <h2>
                <Layers size={18} /> {selectedProperty.name || selectedProperty.title} — Buildings, Floors &amp; Units
              </h2>
              <p className="muted-note">
                Dynamically add buildings, customize floors, and manage individual flats, shops, or offices.
              </p>
            </div>
          </div>

          {/* Add Building */}
          <form onSubmit={addBuilding} className="estavo-filter-bar" style={{ marginTop: 10 }}>
            <input
              required
              placeholder="Building Name (e.g. Building A)"
              value={buildingName}
              onChange={(e) => setBuildingName(e.target.value)}
            />
            <input
              style={{ flex: 1, minWidth: 240 }}
              placeholder="Floors (comma-separated: Ground Floor, First Floor, Second Floor)"
              value={floorsInput}
              onChange={(e) => setFloorsInput(e.target.value)}
            />
            <button className="topbar-cta" disabled={savingBuilding}>
              {savingBuilding ? <LoaderCircle size={15} className="spin-icon" /> : <PlusCircle size={15} />}
              Add Building
            </button>
          </form>

          {/* Building Selector Tabs */}
          {buildings.length > 0 && (
            <div className="workspace-tabs" style={{ marginBottom: 16 }}>
              {buildings.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  className={`workspace-tab ${selectedBuildingId === b.id ? 'is-active' : ''}`}
                  onClick={() => setSelectedBuildingId(b.id)}
                >
                  <Building2 size={15} /> {b.name}
                </button>
              ))}
            </div>
          )}

          {selectedBuilding && (
            <div style={{ display: 'grid', gap: 18 }}>
              {/* Floors Management */}
              <div className="registered-item">
                <div className="registered-item__top">
                  <strong>Floors in {selectedBuilding.name}</strong>
                  {selectedProperty.ownerUid === user?.uid && (
                    <button
                      type="button"
                      className="profile-back-link"
                      onClick={() =>
                        setConfirmDelete({
                          type: 'buildings',
                          id: selectedBuilding.id,
                          label: selectedBuilding.name,
                        })
                      }
                    >
                      <Trash2 size={13} /> Delete Building
                    </button>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '10px 0' }}>
                  {buildingFloors.map((fl) => (
                    <span key={fl} className="status-pill">{fl}</span>
                  ))}
                </div>
                <form onSubmit={addFloorToBuilding} className="estavo-filter-bar" style={{ marginBottom: 0 }}>
                  <input
                    placeholder="Add custom floor (e.g. Third Floor / Basement)"
                    value={newFloorName}
                    onChange={(e) => setNewFloorName(e.target.value)}
                  />
                  <button type="submit" className="profile-back-link">
                    <PlusCircle size={14} /> Add Floor
                  </button>
                </form>
              </div>

              {/* Add / Edit Unit Form */}
              <form className="listing-form" onSubmit={saveUnit}>
                <h3>{editingUnitId ? 'Edit Unit' : `Add Unit to ${selectedBuilding.name}`}</h3>
                <div className="profile-grid">
                  <label>
                    Unit Number *
                    <input
                      required
                      value={unitForm.unitNumber}
                      onChange={(e) => setUnitForm({ ...unitForm, unitNumber: e.target.value })}
                      placeholder="e.g. Shop 01 / Flat 101"
                    />
                  </label>
                  <label>
                    Unit Type
                    <select
                      value={unitForm.unitType}
                      onChange={(e) => setUnitForm({ ...unitForm, unitType: e.target.value })}
                    >
                      {UNIT_TYPES.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Floor *
                    <select
                      value={unitForm.floor}
                      onChange={(e) => setUnitForm({ ...unitForm, floor: e.target.value })}
                    >
                      {buildingFloors.map((fl) => (
                        <option key={fl} value={fl}>{fl}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Monthly Rent (PKR) *
                    <input
                      type="number"
                      required
                      min="0"
                      value={unitForm.monthlyRent}
                      onChange={(e) => setUnitForm({ ...unitForm, monthlyRent: e.target.value })}
                    />
                  </label>
                  <label>
                    Security Deposit (PKR)
                    <input
                      type="number"
                      min="0"
                      value={unitForm.securityDeposit}
                      onChange={(e) => setUnitForm({ ...unitForm, securityDeposit: e.target.value })}
                    />
                  </label>
                  <label>
                    Occupancy Status
                    <select
                      value={unitForm.occupancyStatus}
                      onChange={(e) => setUnitForm({ ...unitForm, occupancyStatus: e.target.value })}
                    >
                      {UNIT_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Unit Photos (Optional — saved in Firestore)
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => setUnitImages(Array.from(e.target.files || []))}
                    />
                    {unitImages.length > 0 && (
                      <div className="estavo-thumb-grid">
                        {unitImages.map((file, idx) => (
                          <div key={`${file.name}-${idx}`} className="estavo-thumb-card">
                            <img src={URL.createObjectURL(file)} alt={file.name} />
                            <button
                              type="button"
                              aria-label="Remove image"
                              onClick={() =>
                                setUnitImages((prev) => prev.filter((_, i) => i !== idx))
                              }
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </label>
                  <label>
                    Additional Notes
                    <input
                      value={unitForm.notes}
                      onChange={(e) => setUnitForm({ ...unitForm, notes: e.target.value })}
                      placeholder="Optional notes"
                    />
                  </label>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button className="account-submit" disabled={savingUnit}>
                    {savingUnit ? <LoaderCircle size={16} className="spin-icon" /> : <DoorOpen size={16} />}
                    {editingUnitId ? 'Update Unit' : 'Save Unit'}
                  </button>
                  {editingUnitId && (
                    <button
                      type="button"
                      className="profile-back-link"
                      onClick={() => {
                        setEditingUnitId(null);
                        setUnitForm({
                          unitNumber: '',
                          unitType: 'Flat',
                          floor: buildingFloors[0] || 'Ground Floor',
                          monthlyRent: '',
                          securityDeposit: '',
                          occupancyStatus: 'Available',
                          notes: '',
                        });
                      }}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              {/* Units grouped by Floor */}
              {buildingFloors.map((floorName) => {
                const floorUnits = buildingUnits.filter((u) => u.floor === floorName);
                return (
                  <div key={floorName} className="registered-item">
                    <div className="registered-item__top">
                      <strong>{floorName}</strong>
                      <small>{floorUnits.length} unit(s)</small>
                    </div>
                    {floorUnits.length === 0 ? (
                      <p className="muted-note" style={{ marginTop: 6 }}>No units on this floor yet.</p>
                    ) : (
                      <div className="registered-cards" style={{ marginTop: 10 }}>
                        {floorUnits.map((u) => (
                          <div key={u.id} className="registered-item">
                            <div className="registered-item__top">
                              <span className="status-pill">{u.occupancyStatus || 'Available'}</span>
                              <div className="row-actions">
                                <button
                                  type="button"
                                  className="profile-back-link"
                                  onClick={() => {
                                    setEditingUnitId(u.id);
                                    setUnitForm({
                                      unitNumber: u.unitNumber || '',
                                      unitType: u.unitType || 'Flat',
                                      floor: u.floor || floorName,
                                      monthlyRent: u.monthlyRent || '',
                                      securityDeposit: u.securityDeposit || '',
                                      occupancyStatus: u.occupancyStatus || 'Available',
                                      notes: u.notes || '',
                                    });
                                  }}
                                >
                                  <Edit3 size={12} /> Edit
                                </button>
                                <button
                                  type="button"
                                  className="profile-back-link"
                                  onClick={() =>
                                    setConfirmDelete({
                                      type: 'units',
                                      id: u.id,
                                      label: u.unitNumber,
                                    })
                                  }
                                >
                                  <Trash2 size={12} /> Delete
                                </button>
                              </div>
                            </div>
                            <h4>{u.unitNumber} · {u.unitType}</h4>
                            <p className="registered-item__sub">
                              Rent: PKR {Number(u.monthlyRent || 0).toLocaleString()} · Deposit: PKR{' '}
                              {Number(u.securityDeposit || 0).toLocaleString()}
                            </p>
                            {u.tenantName && (
                              <p className="registered-item__sub">
                                <UserPlus size={12} /> Tenant: {u.tenantName}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Confirmation Modal */}
      {confirmDelete && (
        <div className="estavo-modal-backdrop" role="dialog" aria-modal="true">
          <div className="estavo-modal">
            <h3>Confirm Deletion</h3>
            <p>
              Are you sure you want to delete <strong>{confirmDelete.label}</strong>? This action cannot
              be undone.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button type="button" className="profile-back-link" onClick={() => setConfirmDelete(null)}>
                Cancel
              </button>
              <button type="button" className="logout-button" onClick={executeDelete}>
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
