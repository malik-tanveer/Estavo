'use client';

import { useEffect, useState } from 'react';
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
  Building2,
  CheckCircle2,
  CircleDollarSign,
  ImagePlus,
  LoaderCircle,
  PlusCircle,
  Users,
  Wrench,
} from 'lucide-react';
import { db } from '../../../lib/firebase';
import { uploadFileToStorage } from '../../../lib/storage';
import { useCurrentUser } from '../AuthProvider';

export default function BuildingOperationsPanel() {
  const { user, profile } = useCurrentUser();
  const [buildings, setBuildings] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(true);

  // Building registration form
  const [bForm, setBForm] = useState({
    name: '',
    buildingType: 'Apartment Building',
    city: '',
    location: '',
    address: '',
    totalFloors: '',
    totalUnits: '',
    ownershipInfo: '',
    description: '',
    managerUid: '',
  });
  const [bImage, setBImage] = useState(null);
  const [savingB, setSavingB] = useState(false);
  const [bMsg, setBMsg] = useState('');
  const [bErr, setBErr] = useState('');

  // Selected building sub-records
  const [units, setUnits] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [payments, setPayments] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [maintenance, setMaintenance] = useState([]);

  // Quick add forms
  const [unitForm, setUnitForm] = useState({ unitNumber: '', unitType: 'Apartment', floor: '', area: '', monthlyRent: '' });
  const [tenantForm, setTenantForm] = useState({ fullName: '', phone: '', email: '', unitNumber: '', monthlyRent: '' });
  const [payForm, setPayForm] = useState({ tenantName: '', unitNumber: '', month: 'December 2026', amount: '', status: 'paid' });
  const [expForm, setExpForm] = useState({ title: '', amount: '' });
  const [maintForm, setMaintForm] = useState({ title: '', unitNumber: '', kind: 'Maintenance', priority: 'Normal' });

  useEffect(() => {
    if (!db || !user) {
      setLoading(false);
      return;
    }

    Promise.all([
      getDocs(
        query(collection(db, 'buildings'), where('ownerUid', '==', user.uid), orderBy('createdAt', 'desc'))
      ).catch(() => null),
      getDocs(
        query(collection(db, 'buildings'), where('managerUid', '==', user.uid))
      ).catch(() => null),
    ])
      .then(([ownedSnap, managedSnap]) => {
        const map = new Map();
        ownedSnap?.docs.forEach((d) => map.set(d.id, { id: d.id, ...d.data(), access: 'Owner' }));
        managedSnap?.docs.forEach((d) => {
          if (!map.has(d.id)) map.set(d.id, { id: d.id, ...d.data(), access: 'Assigned Manager' });
        });
        const list = Array.from(map.values());
        setBuildings(list);
        if (list.length > 0) setSelectedId(list[0].id);
      })
      .finally(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    if (!db || !selectedId) return;
    Promise.all([
      getDocs(query(collection(db, 'units'), where('buildingId', '==', selectedId))).catch(() => null),
      getDocs(query(collection(db, 'tenants'), where('buildingId', '==', selectedId))).catch(() => null),
      getDocs(query(collection(db, 'payments'), where('buildingId', '==', selectedId))).catch(() => null),
      getDocs(query(collection(db, 'expenses'), where('buildingId', '==', selectedId))).catch(() => null),
      getDocs(query(collection(db, 'maintenance'), where('buildingId', '==', selectedId))).catch(() => null),
    ]).then(([u, t, p, e, m]) => {
      setUnits(u ? u.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setTenants(t ? t.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setPayments(p ? p.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setExpenses(e ? e.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setMaintenance(m ? m.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
    });
  }, [selectedId]);

  const registerBuilding = async (e) => {
    e.preventDefault();
    if (!db || !user) return;
    setSavingB(true);
    setBErr('');
    setBMsg('');
    try {
      let imageUrl = '';
      if (bImage) {
        imageUrl = await uploadFileToStorage(`buildings/${user.uid}`, bImage);
      }
      const payload = {
        name: bForm.name.trim(),
        buildingType: bForm.buildingType,
        city: bForm.city.trim() || profile?.city || '',
        location: bForm.location.trim(),
        address: bForm.address.trim(),
        totalFloors: Number(bForm.totalFloors || 1),
        totalUnits: Number(bForm.totalUnits || 1),
        ownershipInfo: bForm.ownershipInfo.trim(),
        description: bForm.description.trim(),
        managerUid: bForm.managerUid.trim(),
        images: imageUrl ? [imageUrl] : [],
        ownerUid: user.uid,
        ownerName: profile?.name || user.displayName || '',
        ownerEmail: user.email || '',
        approvalStatus: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      const ref = await addDoc(collection(db, 'buildings'), payload);
      const created = { id: ref.id, ...payload, access: 'Owner' };
      setBuildings((prev) => [created, ...prev]);
      setSelectedId(ref.id);
      setBForm({
        name: '',
        buildingType: 'Apartment Building',
        city: '',
        location: '',
        address: '',
        totalFloors: '',
        totalUnits: '',
        ownershipInfo: '',
        description: '',
        managerUid: '',
      });
      setBImage(null);
      setBMsg('Building registered and submitted for admin review.');
    } catch (err) {
      setBErr(err.message || 'Could not register building.');
    } finally {
      setSavingB(false);
    }
  };

  const addUnit = async (e) => {
    e.preventDefault();
    if (!db || !selectedId) return;
    const payload = {
      ...unitForm,
      monthlyRent: Number(unitForm.monthlyRent || 0),
      occupancyStatus: 'Vacant',
      buildingId: selectedId,
      ownerUid: user.uid,
      createdAt: serverTimestamp(),
    };
    const ref = await addDoc(collection(db, 'units'), payload);
    setUnits((p) => [...p, { id: ref.id, ...payload }]);
    setUnitForm({ unitNumber: '', unitType: 'Apartment', floor: '', area: '', monthlyRent: '' });
  };

  const addTenant = async (e) => {
    e.preventDefault();
    if (!db || !selectedId) return;
    const payload = {
      ...tenantForm,
      monthlyRent: Number(tenantForm.monthlyRent || 0),
      buildingId: selectedId,
      ownerUid: user.uid,
      createdAt: serverTimestamp(),
    };
    const ref = await addDoc(collection(db, 'tenants'), payload);
    setTenants((p) => [...p, { id: ref.id, ...payload }]);
    setTenantForm({ fullName: '', phone: '', email: '', unitNumber: '', monthlyRent: '' });
  };

  const addPayment = async (e) => {
    e.preventDefault();
    if (!db || !selectedId) return;
    const payload = {
      ...payForm,
      amount: Number(payForm.amount || 0),
      buildingId: selectedId,
      ownerUid: user.uid,
      createdAt: serverTimestamp(),
    };
    const ref = await addDoc(collection(db, 'payments'), payload);
    setPayments((p) => [...p, { id: ref.id, ...payload }]);
    setPayForm({ tenantName: '', unitNumber: '', month: 'December 2026', amount: '', status: 'paid' });
  };

  const addExpense = async (e) => {
    e.preventDefault();
    if (!db || !selectedId) return;
    const payload = {
      title: expForm.title.trim(),
      amount: Number(expForm.amount || 0),
      buildingId: selectedId,
      ownerUid: user.uid,
      createdAt: serverTimestamp(),
    };
    const ref = await addDoc(collection(db, 'expenses'), payload);
    setExpenses((p) => [...p, { id: ref.id, ...payload }]);
    setExpForm({ title: '', amount: '' });
  };

  const addMaintenance = async (e) => {
    e.preventDefault();
    if (!db || !selectedId) return;
    const payload = {
      ...maintForm,
      status: 'open',
      buildingId: selectedId,
      ownerUid: user.uid,
      createdAt: serverTimestamp(),
    };
    const ref = await addDoc(collection(db, 'maintenance'), payload);
    setMaintenance((p) => [...p, { id: ref.id, ...payload }]);
    setMaintForm({ title: '', unitNumber: '', kind: 'Maintenance', priority: 'Normal' });
  };

  const toggleMaintStatus = async (item) => {
    const next = item.status === 'resolved' ? 'open' : 'resolved';
    await updateDoc(doc(db, 'maintenance', item.id), { status: next });
    setMaintenance((p) => p.map((m) => (m.id === item.id ? { ...m, status: next } : m)));
  };

  const totalRent = payments.filter((p) => p.status === 'paid').reduce((s, p) => s + Number(p.amount || 0), 0);
  const totalExp = expenses.reduce((s, x) => s + Number(x.amount || 0), 0);
  const selectedBuilding = buildings.find((b) => b.id === selectedId);

  return (
    <div className="ops-stack">
      <div className="dashboard-workspace">
        <form className="register-property-form" onSubmit={registerBuilding}>
          <p className="eyebrow eyebrow--dark">
            <span />
            BUILDING REGISTRATION
          </p>
          <h2>Register a Building</h2>
          <p className="account-form__intro">
            Property owners can register buildings, assign a property manager UID, and manage
            apartments, shops, tenants, and rent ledgers.
          </p>

          <div className="profile-grid">
            <label>
              Building Name *
              <input
                required
                value={bForm.name}
                onChange={(e) => setBForm({ ...bForm, name: e.target.value })}
                placeholder="e.g. Al-Noor Residency"
              />
            </label>
            <label>
              Building Type *
              <select
                value={bForm.buildingType}
                onChange={(e) => setBForm({ ...bForm, buildingType: e.target.value })}
              >
                <option value="Apartment Building">Apartment Building</option>
                <option value="Commercial Plaza">Commercial Plaza</option>
                <option value="Mixed Use">Mixed Use (Shops + Flats)</option>
                <option value="Warehouse Complex">Warehouse Complex</option>
              </select>
            </label>
            <label>
              City *
              <input
                required
                value={bForm.city}
                onChange={(e) => setBForm({ ...bForm, city: e.target.value })}
                placeholder="e.g. Karachi"
              />
            </label>
            <label>
              Location / Area *
              <input
                required
                value={bForm.location}
                onChange={(e) => setBForm({ ...bForm, location: e.target.value })}
                placeholder="e.g. Gulshan-e-Iqbal"
              />
            </label>
            <label className="profile-grid__wide">
              Full Address *
              <input
                required
                value={bForm.address}
                onChange={(e) => setBForm({ ...bForm, address: e.target.value })}
              />
            </label>
            <label>
              Total Floors *
              <input
                type="number"
                min="1"
                required
                value={bForm.totalFloors}
                onChange={(e) => setBForm({ ...bForm, totalFloors: e.target.value })}
              />
            </label>
            <label>
              Total Units *
              <input
                type="number"
                min="1"
                required
                value={bForm.totalUnits}
                onChange={(e) => setBForm({ ...bForm, totalUnits: e.target.value })}
              />
            </label>
            <label>
              Ownership Reference
              <input
                value={bForm.ownershipInfo}
                onChange={(e) => setBForm({ ...bForm, ownershipInfo: e.target.value })}
                placeholder="Deed / Plot Ref (optional)"
              />
            </label>
            <label>
              Assign Property Manager UID (optional)
              <input
                value={bForm.managerUid}
                onChange={(e) => setBForm({ ...bForm, managerUid: e.target.value })}
                placeholder="Manager Firebase UID"
              />
            </label>
            <label className="profile-grid__wide">
              Building Photo (optional)
              <span className="profile-upload-btn">
                <ImagePlus size={16} />
                <span>{bImage ? bImage.name : 'Upload building photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => setBImage(e.target.files?.[0] || null)}
                />
              </span>
            </label>
            <label className="profile-grid__wide">
              Description
              <textarea
                rows={2}
                value={bForm.description}
                onChange={(e) => setBForm({ ...bForm, description: e.target.value })}
              />
            </label>
          </div>

          {bErr && <p className="auth-error">{bErr}</p>}
          {bMsg && (
            <p className="listing-sent">
              <CheckCircle2 size={15} /> {bMsg}
            </p>
          )}

          <button className="account-submit" disabled={savingB}>
            {savingB ? <LoaderCircle size={16} className="spin-icon" /> : <PlusCircle size={16} />}
            Register Building
          </button>
        </form>

        <div className="registered-list">
          <p className="eyebrow eyebrow--dark">
            <span />
            YOUR BUILDINGS
          </p>
          <h2>Owned &amp; Assigned Buildings ({buildings.length})</h2>

          {loading ? (
            <LoaderCircle className="spin-icon" size={22} />
          ) : buildings.length === 0 ? (
            <div className="empty-state">
              <Building2 size={26} />
              <p>Register a building or ask an owner to assign your manager UID.</p>
            </div>
          ) : (
            <div className="registered-cards">
              {buildings.map((b) => (
                <button
                  type="button"
                  key={b.id}
                  onClick={() => setSelectedId(b.id)}
                  className={`registered-item registered-item--selectable ${
                    selectedId === b.id ? 'is-selected' : ''
                  }`}
                >
                  <div className="registered-item__top">
                    <span className={`status-pill status-pill--${b.approvalStatus || 'pending'}`}>
                      {b.approvalStatus || 'pending'}
                    </span>
                    <small>{b.access}</small>
                  </div>
                  <h3>{b.name}</h3>
                  <p className="registered-item__sub">
                    {b.buildingType} · {b.city} · {b.totalFloors} Floors · {b.totalUnits} Units
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {selectedBuilding && (
        <section className="registered-list">
          <div className="registered-list__head">
            <div>
              <p className="eyebrow eyebrow--dark">
                <span />
                BUILDING OPERATIONS
              </p>
              <h2>Managing: {selectedBuilding.name}</h2>
            </div>
            <div className="finance-summary">
              <span>Rent Collected: <strong>PKR {totalRent.toLocaleString()}</strong></span>
              <span>Expenses: <strong>PKR {totalExp.toLocaleString()}</strong></span>
              <span>Net Income: <strong>PKR {(totalRent - totalExp).toLocaleString()}</strong></span>
            </div>
          </div>

          <div className="ops-grid">
            {/* Units */}
            <div className="ops-panel">
              <h3><Building2 size={16} /> Units ({units.length})</h3>
              <form onSubmit={addUnit} className="ops-mini-form">
                <input required placeholder="Unit # (e.g. A-101)" value={unitForm.unitNumber} onChange={(e) => setUnitForm({ ...unitForm, unitNumber: e.target.value })} />
                <select value={unitForm.unitType} onChange={(e) => setUnitForm({ ...unitForm, unitType: e.target.value })}>
                  <option value="Apartment">Apartment</option>
                  <option value="Flat">Flat</option>
                  <option value="Shop">Shop</option>
                  <option value="Office">Office</option>
                </select>
                <input placeholder="Floor" value={unitForm.floor} onChange={(e) => setUnitForm({ ...unitForm, floor: e.target.value })} />
                <input type="number" placeholder="Monthly Rent" value={unitForm.monthlyRent} onChange={(e) => setUnitForm({ ...unitForm, monthlyRent: e.target.value })} />
                <button className="account-submit">Add Unit</button>
              </form>
              <ul className="ops-list">
                {units.map((u) => (
                  <li key={u.id}>
                    <strong>{u.unitNumber}</strong> ({u.unitType}) — PKR {Number(u.monthlyRent || 0).toLocaleString()}
                  </li>
                ))}
              </ul>
            </div>

            {/* Tenants */}
            <div className="ops-panel">
              <h3><Users size={16} /> Tenants ({tenants.length})</h3>
              <form onSubmit={addTenant} className="ops-mini-form">
                <input required placeholder="Tenant Name" value={tenantForm.fullName} onChange={(e) => setTenantForm({ ...tenantForm, fullName: e.target.value })} />
                <input required placeholder="Phone" value={tenantForm.phone} onChange={(e) => setTenantForm({ ...tenantForm, phone: e.target.value })} />
                <input placeholder="Unit #" value={tenantForm.unitNumber} onChange={(e) => setTenantForm({ ...tenantForm, unitNumber: e.target.value })} />
                <button className="account-submit">Register Tenant</button>
              </form>
              <ul className="ops-list">
                {tenants.map((t) => (
                  <li key={t.id}>
                    <strong>{t.fullName}</strong> ({t.unitNumber || 'Unit N/A'}) — {t.phone}
                  </li>
                ))}
              </ul>
            </div>

            {/* Rent & Expenses */}
            <div className="ops-panel">
              <h3><CircleDollarSign size={16} /> Rent Ledger &amp; Expenses</h3>
              <form onSubmit={addPayment} className="ops-mini-form">
                <input required placeholder="Tenant / Unit" value={payForm.tenantName} onChange={(e) => setPayForm({ ...payForm, tenantName: e.target.value })} />
                <input required type="number" placeholder="Rent Amount" value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })} />
                <select value={payForm.status} onChange={(e) => setPayForm({ ...payForm, status: e.target.value })}>
                  <option value="paid">Paid</option>
                  <option value="pending">Pending</option>
                </select>
                <button className="account-submit">Log Rent</button>
              </form>
              <form onSubmit={addExpense} className="ops-mini-form" style={{ marginTop: 8 }}>
                <input required placeholder="Expense (e.g. Elevator repair)" value={expForm.title} onChange={(e) => setExpForm({ ...expForm, title: e.target.value })} />
                <input required type="number" placeholder="Expense Amount" value={expForm.amount} onChange={(e) => setExpForm({ ...expForm, amount: e.target.value })} />
                <button className="profile-back-link">Add Expense</button>
              </form>
              <ul className="ops-list">
                {payments.map((p) => (
                  <li key={p.id}>
                    Rent: <strong>{p.tenantName}</strong> — PKR {Number(p.amount).toLocaleString()} ({p.status})
                  </li>
                ))}
                {expenses.map((x) => (
                  <li key={x.id}>
                    Expense: <strong>{x.title}</strong> — PKR {Number(x.amount).toLocaleString()}
                  </li>
                ))}
              </ul>
            </div>

            {/* Maintenance & Inspections */}
            <div className="ops-panel">
              <h3><Wrench size={16} /> Maintenance &amp; Inspections ({maintenance.length})</h3>
              <form onSubmit={addMaintenance} className="ops-mini-form">
                <input required placeholder="Issue or Inspection" value={maintForm.title} onChange={(e) => setMaintForm({ ...maintForm, title: e.target.value })} />
                <input placeholder="Unit #" value={maintForm.unitNumber} onChange={(e) => setMaintForm({ ...maintForm, unitNumber: e.target.value })} />
                <select value={maintForm.kind} onChange={(e) => setMaintForm({ ...maintForm, kind: e.target.value })}>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Inspection">Inspection</option>
                </select>
                <button className="account-submit">Add Record</button>
              </form>
              <ul className="ops-list">
                {maintenance.map((m) => (
                  <li key={m.id}>
                    <span>
                      <strong>{m.kind}:</strong> {m.title} ({m.unitNumber || 'Building'})
                    </span>
                    <button type="button" className="mini-btn" onClick={() => toggleMaintStatus(m)}>
                      {m.status}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
