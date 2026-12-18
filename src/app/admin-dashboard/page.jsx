"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import {
  Activity,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Globe,
  Home,
  LoaderCircle,
  Mail,
  RefreshCw,
  UserCheck,
  UserRound,
  Users,
} from "lucide-react";
import AdminProtectedPage from "../ui/AdminProtectedPage";
import { useCurrentUser } from "../ui/AuthProvider";
import { db } from "../../lib/firebase";
import { uploadFileToStorage } from "../../lib/storage";
import { logActivity } from "../../lib/activityLog";
import { ROLE_LABELS } from "../../lib/rbac";
import AppShell from "../ui/workspace/AppShell";
import Overview from "./tabs/Overview";
import Societies from "./tabs/Societies";
import UsersApproverls from "./tabs/UsersApproverls";
import RoleRequest from "./tabs/RoleRequest";
import PropertiesAdmin from "./tabs/PropertiesAdmin";
import AgentsAdmin from "./tabs/AgentsAdmin";
import Staff from "./tabs/Staff";
import Buildings from "./tabs/Buildings";
import Logs from "./tabs/Logs";
import Profile from "./tabs/Profile";

const ADMIN_NAV_ITEMS = [
  { id: "overview", label: "Dashboard Overview", Icon: Activity },
  { id: "societies", label: "Society Management", Icon: Globe },
  { id: "users", label: "User Management", Icon: Users },
  { id: "role_requests", label: "Role Approvals", Icon: RefreshCw },
  { id: "properties", label: "Property Approvals", Icon: Home },
  { id: "agents", label: "Agent Management", Icon: BadgeCheck },
  { id: "staff", label: "Staff Management", Icon: UserCheck },
  { id: "buildings", label: "Buildings & Facilities", Icon: Building2 },
  { id: "logs", label: "Activity & Support", Icon: Mail },
  { id: "profile", label: "My Admin Profile", Icon: UserRound },
];

const AGENT_ROLES = [
  "Operations Agent",
  "Leasing Agent",
  "Support Agent",
  "Verification Specialist",
  "Regional Coordinator",
];

function fmtDate(ts) {
  if (!ts) return "—";
  try {
    const d = typeof ts.toDate === "function" ? ts.toDate() : new Date(ts);
    return d.toLocaleDateString();
  } catch {
    return "—";
  }
}

function AdminDashboardContent() {
  const { user, profile } = useCurrentUser();
  const [tab, setTab] = useState("overview");
  const [loading, setLoading] = useState(true);

  const [usersList, setUsersList] = useState([]);
  const [societies, setSocieties] = useState([]);
  const [societyApps, setSocietyApps] = useState([]);
  const [roleRequests, setRoleRequests] = useState([]);
  const [properties, setProperties] = useState([]);
  const [agentApps, setAgentApps] = useState([]);
  const [agentsList, setAgentsList] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [contactMessages, setContactMessages] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);

  const [newSocietyForm, setNewSocietyForm] = useState({
    name: "",
    code: "",
    city: "",
    address: "",
    contactEmail: "",
    contactPhone: "",
  });
  const [adminProfileForm, setAdminProfileForm] = useState({
    name: "",
    phone: "",
    whatsapp: "",
    jobTitle: "",
    department: "",
    country: "",
    city: "",
    timezone: "",
    address: "",
    bio: "",
  });

  // Filters
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("all");
  const [agentSearch, setAgentSearch] = useState("");
  const [agentStatusFilter, setAgentStatusFilter] = useState("all");
  const [propFilter, setPropFilter] = useState("all");

  // Modals & Forms
  const [selectedUser, setSelectedUser] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [userEditForm, setUserEditForm] = useState({
    name: "",
    phone: "",
    role: "owner",
    city: "",
  });

  const [showAgentForm, setShowAgentForm] = useState(false);
  const [editingAgentId, setEditingAgentId] = useState(null);
  const [agentForm, setAgentForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    agentRole: "Operations Agent",
    accountStatus: "active",
    joiningDate: new Date().toISOString().slice(0, 10),
    responsibilities: "",
  });
  const [agentPhotoFile, setAgentPhotoFile] = useState(null);
  const [selectedAgent, setSelectedAgent] = useState(null);

  const [actionBusy, setActionBusy] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [editingSociety, setEditingSociety] = useState(null);

  useEffect(() => {
    if (!msg && !err) return undefined;
    const timer = window.setTimeout(() => {
      setMsg("");
      setErr("");
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [msg, err]);

  const loadAll = useCallback(async () => {
    if (!db) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [u, soc, socApps, rReqs, p, aa, ag, b, inq, cm, logs] =
        await Promise.all([
          getDocs(collection(db, "users")).catch(() => null),
          getDocs(collection(db, "societies")).catch(() => null),
          getDocs(
            query(
              collection(db, "society_applications"),
              orderBy("createdAt", "desc"),
            ),
          ).catch(() => null),
          getDocs(
            query(
              collection(db, "role_change_requests"),
              orderBy("createdAt", "desc"),
            ),
          ).catch(() => null),
          getDocs(
            query(collection(db, "properties"), orderBy("createdAt", "desc")),
          ).catch(() => null),
          getDocs(collection(db, "agentApplications")).catch(() => null),
          getDocs(collection(db, "agents")).catch(() => null),
          getDocs(
            query(collection(db, "buildings"), orderBy("createdAt", "desc")),
          ).catch(() => null),
          getDocs(
            query(
              collection(db, "inquiries"),
              orderBy("createdAt", "desc"),
              limit(50),
            ),
          ).catch(() => null),
          getDocs(
            query(
              collection(db, "contactMessages"),
              orderBy("createdAt", "desc"),
              limit(50),
            ),
          ).catch(() => null),
          getDocs(
            query(
              collection(db, "activity_logs"),
              orderBy("createdAt", "desc"),
              limit(80),
            ),
          ).catch(() => null),
        ]);

      setUsersList(u ? u.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setSocieties(soc ? soc.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setSocietyApps(
        socApps ? socApps.docs.map((d) => ({ id: d.id, ...d.data() })) : [],
      );
      setRoleRequests(
        rReqs ? rReqs.docs.map((d) => ({ id: d.id, ...d.data() })) : [],
      );
      setProperties(p ? p.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setAgentApps(aa ? aa.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setAgentsList(ag ? ag.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setBuildings(b ? b.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setInquiries(inq ? inq.docs.map((d) => ({ id: d.id, ...d.data() })) : []);
      setContactMessages(
        cm ? cm.docs.map((d) => ({ id: d.id, ...d.data() })) : [],
      );
      setActivityLogs(
        logs ? logs.docs.map((d) => ({ id: d.id, ...d.data() })) : [],
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (profile) {
      setAdminProfileForm({
        name: profile.name || user?.displayName || "",
        phone: profile.phone || "",
        whatsapp: profile.whatsapp || "",
        jobTitle: profile.jobTitle || "",
        department: profile.department || "",
        country: profile.country || "",
        city: profile.city || "",
        timezone: profile.timezone || "",
        address: profile.address || "",
        bio: profile.bio || "",
      });
    }
  }, [profile, user]);

  const handleCreateSociety = async (e) => {
    e.preventDefault();
    if (!db) return;
    setActionBusy("create-society");
    setErr("");
    setMsg("");
    const societyName = newSocietyForm.name.trim();
    const code = newSocietyForm.code.trim().toUpperCase();
    try {
      const payload = {
        name: societyName,
        code,
        city: newSocietyForm.city.trim(),
        address: newSocietyForm.address.trim(),
        contactEmail: newSocietyForm.contactEmail.trim(),
        contactPhone: newSocietyForm.contactPhone.trim(),
        status: "active",
        updatedAt: serverTimestamp(),
      };

      if (editingSociety) {
        await updateDoc(doc(db, "societies", editingSociety.id), payload);
        setMsg(`Updated Society "${societyName}".`);
      } else {
        const sRef = await addDoc(collection(db, "societies"), {
          ...payload,
          adminUid: user.uid,
          createdAt: serverTimestamp(),
        });
        setMsg(`Created Society "${societyName}" with code ${code}.`);
        await logActivity({
          actorUid: user.uid,
          actorEmail: user.email || "",
          actorRole: "super_admin",
          action: "Society Created",
          targetType: "societies",
          targetId: sRef.id,
          description: `Created Society ${societyName} (${code})`,
        });
      }

      setEditingSociety(null);
      setNewSocietyForm({
        name: "",
        code: "",
        city: "",
        address: "",
        contactEmail: "",
        contactPhone: "",
      });
      await loadAll();
    } catch (error) {
      setErr(error.message || "Could not save society.");
    } finally {
      setActionBusy("");
    }
  };

  const handleModerateSocietyApp = async (app, nextStatus) => {
    setActionBusy(app.id);
    setErr("");
    setMsg("");
    try {
      if (nextStatus === "approved") {
        const prefix = (app.societyName || "SOC")
          .replace(/[^A-Za-z0-9]/g, "")
          .slice(0, 6)
          .toUpperCase();
        const generatedCode =
          app.preferredCode || `${prefix}-${new Date().getFullYear()}`;
        const socRef = await addDoc(collection(db, "societies"), {
          name: app.societyName,
          code: generatedCode,
          city: app.city || "",
          address: app.address || "",
          contactEmail: app.contactEmail || "",
          contactPhone: app.contactPhone || "",
          logoUrl: app.logoUrl || "",
          description: app.description || "",
          status: "active",
          adminUid: app.applicantUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        await updateDoc(doc(db, "society_applications", app.id), {
          status: "approved",
          generatedCode,
          societyId: socRef.id,
          reviewedBy: user.uid,
          reviewedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        if (app.applicantUid) {
          await updateDoc(doc(db, "users", app.applicantUid), {
            role: "society_admin",
            societyId: socRef.id,
            societyName: app.societyName,
            societyCode: generatedCode,
            societyVerified: true,
            approvalStatus: "approved",
            updatedAt: serverTimestamp(),
          }).catch(() => {});

          await addDoc(collection(db, "notifications"), {
            recipientUid: app.applicantUid,
            title: "Society Registration Approved",
            message: `${app.societyName} is approved! Your Society Code is ${generatedCode}.`,
            type: "society",
            linkTab: "overview",
            read: false,
            createdAt: serverTimestamp(),
          }).catch(() => {});
        }
        setMsg(`Approved ${app.societyName} (Code: ${generatedCode}).`);
      } else {
        await updateDoc(doc(db, "society_applications", app.id), {
          status: "rejected",
          reviewedBy: user.uid,
          reviewedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setMsg(`Rejected application for ${app.societyName}.`);
      }
      await loadAll();
    } catch (error) {
      setErr(error.message || "Could not process society application.");
    } finally {
      setActionBusy("");
    }
  };

  const handleGlobalRoleRequest = async (req, nextStatus) => {
    setActionBusy(req.id);
    setErr("");
    setMsg("");
    try {
      let reason = "";
      if (nextStatus === "rejected") {
        reason = window.prompt("Rejection reason (optional):", "") || "";
      }
      await updateDoc(doc(db, "role_change_requests", req.id), {
        status: nextStatus,
        rejectionReason: reason,
        reviewedBy: user.uid,
        reviewedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      if (nextStatus === "approved") {
        await updateDoc(doc(db, "users", req.userUid), {
          role: req.requestedRole,
          approvalStatus: "approved",
          updatedAt: serverTimestamp(),
        });
      }
      await addDoc(collection(db, "notifications"), {
        recipientUid: req.userUid,
        title: `Role Change ${nextStatus === "approved" ? "Approved" : "Rejected"}`,
        message:
          nextStatus === "approved"
            ? `Your role has been updated to ${ROLE_LABELS[req.requestedRole] || req.requestedRole}.`
            : `Your role request was rejected.${reason ? ` Note: ${reason}` : ""}`,
        type: "role",
        linkTab: "overview",
        read: false,
        createdAt: serverTimestamp(),
      }).catch(() => {});
      setMsg(`Role request ${nextStatus}.`);
      await loadAll();
    } catch (error) {
      setErr(error.message || "Could not update role request.");
    } finally {
      setActionBusy("");
    }
  };

  const handleSaveAdminProfile = async (e) => {
    e.preventDefault();
    if (!db || !user) return;
    setActionBusy("admin-profile");
    setErr("");
    setMsg("");
    try {
      await updateDoc(doc(db, "users", user.uid), {
        name: adminProfileForm.name.trim(),
        phone: adminProfileForm.phone.trim(),
        whatsapp: adminProfileForm.whatsapp.trim(),
        jobTitle: adminProfileForm.jobTitle.trim(),
        department: adminProfileForm.department.trim(),
        country: adminProfileForm.country.trim(),
        city: adminProfileForm.city.trim(),
        timezone: adminProfileForm.timezone.trim(),
        address: adminProfileForm.address.trim(),
        bio: adminProfileForm.bio.trim(),
        updatedAt: serverTimestamp(),
      });
      setMsg("Admin profile updated.");
    } catch (error) {
      setErr(error.message || "Could not update admin profile.");
    } finally {
      setActionBusy("");
    }
  };

  const handleApproveUser = async (target, nextApproval) => {
    setActionBusy(target.id);
    setErr("");
    setMsg("");
    try {
      await updateDoc(doc(db, "users", target.id), {
        approvalStatus: nextApproval,
        updatedAt: serverTimestamp(),
      });
      await logActivity({
        actorUid: user.uid,
        actorName: profile?.name || user.displayName || "",
        actorEmail: user.email || "",
        actorRole: "admin",
        action: `Portal Access ${nextApproval === "approved" ? "Approved" : "Rejected"}`,
        targetType: "users",
        targetId: target.id,
        description: `Set portal approvalStatus=${nextApproval} for ${target.email || target.id}`,
      });
      setMsg(
        `User ${target.name || target.email} portal access set to ${nextApproval}.`,
      );
      await loadAll();
    } catch (error) {
      setErr(error.message || "Could not update approval status.");
    } finally {
      setActionBusy("");
    }
  };

  const handleHirePion = async (target) => {
    const isCurrentlyPion = target.role === "pion";
    const nextRole = isCurrentlyPion ? "property_manager" : "pion";
    setActionBusy(target.id);
    setErr("");
    setMsg("");
    try {
      await updateDoc(doc(db, "users", target.id), {
        role: nextRole,
        approvalStatus: "approved",
        societyVerified: true,
        societyName: target.societyName || "Malir",
        updatedAt: serverTimestamp(),
      });
      await logActivity({
        actorUid: user.uid,
        actorName: profile?.name || user.displayName || "",
        actorEmail: user.email || "",
        actorRole: "admin",
        action: isCurrentlyPion ? "PION Role Removed" : "PION Hired",
        targetType: "users",
        targetId: target.id,
        description: `Updated ${target.email || target.id} role to ${nextRole}`,
      });
      setMsg(
        isCurrentlyPion
          ? `${target.name || target.email} removed from PION.`
          : `${target.name || target.email} hired as Operations PION with Admin Console access.`,
      );
      await loadAll();
    } catch (error) {
      setErr(error.message || "Could not update PION status.");
    } finally {
      setActionBusy("");
    }
  };

  const handleToggleUserStatus = async (target) => {
    setActionBusy(target.id);
    setErr("");
    setMsg("");
    const nextStatus =
      target.accountStatus === "suspended" ? "active" : "suspended";
    try {
      await updateDoc(doc(db, "users", target.id), {
        accountStatus: nextStatus,
        approvalStatus: nextStatus === "suspended" ? "suspended" : "approved",
        updatedAt: serverTimestamp(),
      });
      await logActivity({
        actorUid: user.uid,
        actorName: profile?.name || user.displayName || "",
        actorEmail: user.email || "",
        actorRole: "admin",
        action:
          nextStatus === "suspended"
            ? "Account Suspended"
            : "Account Activated",
        targetType: "users",
        targetId: target.id,
        description: `${nextStatus} account for ${target.email || target.id}`,
      });
      setMsg(`User ${target.name || target.email} is now ${nextStatus}.`);
      await loadAll();
    } catch (error) {
      setErr(error.message || "Could not update user status.");
    } finally {
      setActionBusy("");
    }
  };

  const handleSaveUserEdit = async (e) => {
    e.preventDefault();
    if (!editingUser || !db) return;
    setActionBusy(editingUser.id);
    setErr("");
    try {
      await updateDoc(doc(db, "users", editingUser.id), {
        name: userEditForm.name.trim(),
        phone: userEditForm.phone.trim(),
        city: userEditForm.city.trim(),
        role: userEditForm.role,
        updatedAt: serverTimestamp(),
      });
      if (userEditForm.role === "admin") {
        await setDoc(doc(db, "admins", editingUser.id), {
          uid: editingUser.id,
          grantedBy: user.uid,
          grantedAt: serverTimestamp(),
        });
      } else if (
        editingUser.role === "admin" &&
        userEditForm.role !== "admin"
      ) {
        await deleteDoc(doc(db, "admins", editingUser.id)).catch(() => {});
      }
      setEditingUser(null);
      setMsg("User updated.");
      await loadAll();
    } catch (error) {
      setErr(error.message || "Could not update user.");
    } finally {
      setActionBusy("");
    }
  };

  const handleDeleteUser = async (target) => {
    if (
      !window.confirm(
        `Delete user ${target.name || target.email}? This cannot be undone.`,
      )
    )
      return;
    setActionBusy(target.id);
    setErr("");
    try {
      await deleteDoc(doc(db, "users", target.id));
      await deleteDoc(doc(db, "admins", target.id)).catch(() => {});
      setMsg("User account removed from database.");
      await loadAll();
    } catch (error) {
      setErr(error.message || "Could not delete user.");
    } finally {
      setActionBusy("");
    }
  };

  const saveAgent = async (e) => {
    e.preventDefault();
    if (!db || !user) return;
    setActionBusy("agent-form");
    setErr("");
    setMsg("");
    try {
      const existing = editingAgentId
        ? agentsList.find((a) => a.id === editingAgentId)
        : null;
      let photoURL = existing?.photoURL || "";
      if (agentPhotoFile) {
        photoURL = await uploadFileToStorage(
          `profile-images/${user.uid}`,
          agentPhotoFile,
        );
      }

      const payload = {
        fullName: agentForm.fullName.trim(),
        email: agentForm.email.trim(),
        phone: agentForm.phone.trim(),
        photoURL,
        agentRole: agentForm.agentRole,
        accountRole: agentForm.agentRole,
        accountStatus: agentForm.accountStatus,
        approvalStatus:
          agentForm.accountStatus === "active" ? "approved" : "suspended",
        joiningDate: agentForm.joiningDate,
        responsibilities: agentForm.responsibilities.trim(),
        updatedAt: serverTimestamp(),
      };

      if (editingAgentId) {
        await updateDoc(doc(db, "agents", editingAgentId), payload);
        setMsg(`Updated agent ${payload.fullName}.`);
      } else {
        const ref = await addDoc(collection(db, "agents"), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        await logActivity({
          actorUid: user.uid,
          actorName: profile?.name || user.displayName || "",
          actorEmail: user.email || "",
          actorRole: "admin",
          action: "Agent Added",
          targetType: "agents",
          targetId: ref.id,
          description: `Added agent ${payload.fullName} (${payload.agentRole})`,
        });
        setMsg(`Added agent ${payload.fullName}.`);
      }

      setEditingAgentId(null);
      setAgentForm({
        fullName: "",
        email: "",
        phone: "",
        agentRole: "Operations Agent",
        accountStatus: "active",
        joiningDate: new Date().toISOString().slice(0, 10),
        responsibilities: "",
      });
      setAgentPhotoFile(null);
      setShowAgentForm(false);
      await loadAll();
    } catch (error) {
      setErr(error.message || "Could not save agent.");
    } finally {
      setActionBusy("");
    }
  };

  const removeAgent = async (agent) => {
    if (!db || !window.confirm(`Remove agent ${agent.fullName}?`)) return;
    await deleteDoc(doc(db, "agents", agent.id));
    await logActivity({
      actorUid: user.uid,
      actorName: profile?.name || user.displayName || "",
      actorEmail: user.email || "",
      actorRole: "admin",
      action: "Agent Removed",
      targetType: "agents",
      targetId: agent.id,
      description: `Removed agent ${agent.fullName}`,
    });
    await loadAll();
  };

  const toggleAgentStatus = async (agent) => {
    const next = agent.accountStatus === "active" ? "inactive" : "active";
    await updateDoc(doc(db, "agents", agent.id), {
      accountStatus: next,
      approvalStatus: next === "active" ? "approved" : "suspended",
      updatedAt: serverTimestamp(),
    });
    await loadAll();
  };

  const moderateProperty = async (prop, newApproval) => {
    setActionBusy(prop.id);
    try {
      await updateDoc(doc(db, "properties", prop.id), {
        approvalStatus: newApproval,
        status:
          newApproval === "approved" ? "published" : prop.status || "Active",
        updatedAt: serverTimestamp(),
      });
      await loadAll();
    } finally {
      setActionBusy("");
    }
  };

  // Overview stats
  const totalOwners = usersList.filter(
    (u) => (u.role || "owner") === "owner",
  ).length;
  const totalManagers = usersList.filter(
    (u) => u.role === "property_manager",
  ).length;
  const totalStaff = usersList.filter(
    (u) => u.role === "maintenance_staff",
  ).length;
  const totalTenants = usersList.filter((u) => u.role === "tenant").length;
  const activeUsers = usersList.filter(
    (u) => u.accountStatus !== "suspended" && u.approvalStatus !== "suspended",
  ).length;
  const suspendedUsers = usersList.length - activeUsers;

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return usersList.filter((u) => {
      const matchQ =
        !q ||
        (u.name || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q);
      const r = u.role || "owner";
      const matchRole = userRoleFilter === "all" || r === userRoleFilter;
      return matchQ && matchRole;
    });
  }, [usersList, userSearch, userRoleFilter]);

  const filteredAgents = useMemo(() => {
    const q = agentSearch.trim().toLowerCase();
    return agentsList.filter((a) => {
      const matchQ =
        !q ||
        (a.fullName || "").toLowerCase().includes(q) ||
        (a.email || "").toLowerCase().includes(q) ||
        (a.agentRole || "").toLowerCase().includes(q);
      const st =
        a.accountStatus ||
        (a.approvalStatus === "approved" ? "active" : "inactive");
      const matchSt = agentStatusFilter === "all" || st === agentStatusFilter;
      return matchQ && matchSt;
    });
  }, [agentsList, agentSearch, agentStatusFilter]);

  const filteredProperties = properties.filter(
    (p) =>
      propFilter === "all" || (p.approvalStatus || "pending") === propFilter,
  );

  const currentAdminTab = ADMIN_NAV_ITEMS.find((t) => t.id === tab);

  return (
    <AppShell
      title={`Admin · ${currentAdminTab?.label || "Overview"}`}
      navItems={ADMIN_NAV_ITEMS}
      activeTab={tab}
      onSelectTab={setTab}
      isAdminShell={true}
      onRefresh={loadAll}
    >
      <div className="dashboard-welcome" style={{ marginBottom: 22 }}>
        <div>
          <p className="eyebrow eyebrow--dark">
            <span />
            PRIVATE ADMIN CONSOLE
          </p>
          <h1>ESTAVO Administration</h1>
          <p>
            Manage registered users, roles, agents &amp; team members,
            properties, and system audit logs.
          </p>
        </div>
      </div>

      {err && <p className="auth-error">{err}</p>}
      {msg && (
        <p className="listing-sent" style={{ marginBottom: 14 }}>
          <CheckCircle2 size={15} /> {msg}
        </p>
      )}

      {loading ? (
        <div className="auth-loading">
          <LoaderCircle className="spin-icon" size={26} />
        </div>
      ) : (
        <>
          {tab === "overview" && (
            <Overview
              usersList={usersList}
              activeUsers={activeUsers}
              suspendedUsers={suspendedUsers}
              societies={societies}
              societyApps={societyApps}
              roleRequests={roleRequests}
              properties={properties}
              agentsList={agentsList}
              agentApps={agentApps}
              totalOwners={totalOwners}
              totalManagers={totalManagers}
              totalStaff={totalStaff}
              totalTenants={totalTenants}
              activityLogs={activityLogs}
              fmtDate={fmtDate}
            />
          )}
          {tab === "societies" && (
            <Societies societies={societies} societyApps={societyApps} editingSociety={editingSociety} setEditingSociety={setEditingSociety}
              newSocietyForm={newSocietyForm} setNewSocietyForm={setNewSocietyForm} actionBusy={actionBusy}
              handleCreateSociety={handleCreateSociety} handleModerateSocietyApp={handleModerateSocietyApp} />
          )}
          {tab === "role_requests" && (
            <RoleRequest roleRequests={roleRequests} actionBusy={actionBusy} handleGlobalRoleRequest={handleGlobalRoleRequest} />
          )}
          {tab === "staff" && <Staff />}
          {tab === "profile" && (
            <Profile user={user} profile={profile} adminProfileForm={adminProfileForm} setAdminProfileForm={setAdminProfileForm}
              actionBusy={actionBusy} handleSaveAdminProfile={handleSaveAdminProfile} />
          )}
          {tab === "users" && (
            <UsersApproverls filteredUsers={filteredUsers} userSearch={userSearch} setUserSearch={setUserSearch}
              userRoleFilter={userRoleFilter} setUserRoleFilter={setUserRoleFilter} actionBusy={actionBusy} user={user}
              setSelectedUser={setSelectedUser} setEditingUser={setEditingUser} setUserEditForm={setUserEditForm}
              handleApproveUser={handleApproveUser} handleHirePion={handleHirePion}
              handleToggleUserStatus={handleToggleUserStatus} handleDeleteUser={handleDeleteUser} />
          )}
          {tab === "agents" && (
            <AgentsAdmin filteredAgents={filteredAgents} agentSearch={agentSearch} setAgentSearch={setAgentSearch}
              agentStatusFilter={agentStatusFilter} setAgentStatusFilter={setAgentStatusFilter} showAgentForm={showAgentForm}
              setShowAgentForm={setShowAgentForm} setEditingAgentId={setEditingAgentId} editingAgentId={editingAgentId}
              agentForm={agentForm} setAgentForm={setAgentForm} agentRoles={AGENT_ROLES}
              setAgentPhotoFile={setAgentPhotoFile} actionBusy={actionBusy} saveAgent={saveAgent}
              setSelectedAgent={setSelectedAgent} toggleAgentStatus={toggleAgentStatus} removeAgent={removeAgent} />
          )}
          {tab === "properties" && (
            <PropertiesAdmin filteredProperties={filteredProperties} propFilter={propFilter} setPropFilter={setPropFilter}
              actionBusy={actionBusy} moderateProperty={moderateProperty} />
          )}
          {tab === "buildings" && <Buildings buildings={buildings} />}
          {tab === "logs" && (
            <Logs activityLogs={activityLogs} contactMessages={contactMessages} inquiries={inquiries} fmtDate={fmtDate} />
          )}
        </>
      )}


      {/* Inspect User Modal */}
      {selectedUser && (
        <div
          className="estavo-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelectedUser(null);
          }}
        >
          <div
            className="estavo-modal"
            style={{ maxWidth: 620, width: "calc(100% - 32px)", padding: 0, overflow: "hidden" }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 22px", borderBottom: "1px solid #e5e7eb" }}>
              <div>
                <small style={{ color: "#64748b", fontWeight: 700 }}>USER PROFILE</small>
                <h3 style={{ margin: "3px 0 0", color: "#0f172a" }}>{selectedUser.name || "Unnamed User"}</h3>
              </div>
              <button type="button" className="profile-back-link" onClick={() => setSelectedUser(null)}>Close</button>
            </div>
            <div style={{ padding: 22 }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
                {[
                  ["Email", selectedUser.email || "—"],
                  ["Phone", selectedUser.phone || "—"],
                  ["Role", ROLE_LABELS[selectedUser.role] || selectedUser.role || "Owner"],
                  ["Account", selectedUser.accountStatus === "suspended" ? "Suspended" : "Active"],
                  ["Portal approval", selectedUser.approvalStatus || "pending"],
                  ["Location", [selectedUser.city, selectedUser.country].filter(Boolean).join(", ") || "—"],
                  ["Society", selectedUser.societyName || (selectedUser.societyVerified ? "Verified" : "Not assigned")],
                  ["Registered", fmtDate(selectedUser.createdAt)],
                ].map(([label, value]) => (
                  <div key={label} style={{ border: "1px solid #e5e7eb", borderRadius: 8, padding: "11px 12px", background: "#fafafa" }}>
                    <div style={{ fontSize: 11, color: "#64748b", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".04em" }}>{label}</div>
                    <div style={{ marginTop: 4, color: "#1e293b", overflowWrap: "anywhere" }}>{value}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 12, fontSize: 12, color: "#64748b" }}>
                User ID: {selectedUser.id} · Last login: {fmtDate(selectedUser.lastLoginAt)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div
          className="estavo-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setEditingUser(null);
          }}
        >
          <form
            className="estavo-modal"
            onSubmit={handleSaveUserEdit}
            style={{ maxWidth: 560, width: "calc(100% - 32px)", padding: 0, overflow: "hidden" }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 22px", borderBottom: "1px solid #e5e7eb" }}>
              <div>
                <small style={{ color: "#64748b", fontWeight: 700 }}>ACCOUNT SETTINGS</small>
                <h3 style={{ margin: "3px 0 0", color: "#0f172a" }}>Edit User &amp; Role</h3>
              </div>
              <button type="button" className="profile-back-link" onClick={() => setEditingUser(null)}>Close</button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 14, padding: 22 }}>
              <label style={{ gridColumn: "1 / -1" }}>
                Full Name
                <input required value={userEditForm.name} onChange={(e) => setUserEditForm({ ...userEditForm, name: e.target.value })} />
              </label>
              <label>
                Phone
                <input value={userEditForm.phone} onChange={(e) => setUserEditForm({ ...userEditForm, phone: e.target.value })} />
              </label>
              <label>
                City
                <input value={userEditForm.city} onChange={(e) => setUserEditForm({ ...userEditForm, city: e.target.value })} />
              </label>
              <label style={{ gridColumn: "1 / -1" }}>
                Assigned Role
                <select value={userEditForm.role} onChange={(e) => setUserEditForm({ ...userEditForm, role: e.target.value })}>
                  <option value="owner">Property Owner / Seller</option>
                  <option value="buyer">Buyer</option>
                  <option value="tenant">Tenant</option>
                  <option value="property_manager">Property Manager</option>
                  <option value="maintenance_staff">Maintenance Staff</option>
                  <option value="agent">Agent / Broker</option>
                  <option value="pion">Operations Operator (PION)</option>
                  <option value="admin">Administrator</option>
                </select>
              </label>
              <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end", gap: 10, paddingTop: 4 }}>
                <button type="button" className="profile-back-link" onClick={() => setEditingUser(null)}>Cancel</button>
                <button className="account-submit" disabled={actionBusy === editingUser.id} style={{ marginTop: 0 }}>
                  {actionBusy === editingUser.id ? "Saving…" : "Save Changes"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Agent Profile Modal */}
      {selectedAgent && (
        <div className="estavo-modal-backdrop" role="dialog" aria-modal="true">
          <div className="estavo-modal">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <h3 style={{ margin: 0 }}>{selectedAgent.fullName}</h3>
              <button
                type="button"
                className="profile-back-link"
                onClick={() => setSelectedAgent(null)}
              >
                Close
              </button>
            </div>
            <p>
              <strong>Role:</strong>{" "}
              {selectedAgent.agentRole || selectedAgent.accountRole}
            </p>
            <p>
              <strong>Email:</strong> {selectedAgent.email} ·{" "}
              <strong>Phone:</strong> {selectedAgent.phone}
            </p>
            <p>
              <strong>Joining Date:</strong> {selectedAgent.joiningDate || "—"}
            </p>
            <p>
              <strong>Responsibilities:</strong>{" "}
              {selectedAgent.responsibilities || "—"}
            </p>
          </div>
        </div>
      )}
    </AppShell>
  );
}

export default function AdminDashboardPage() {
  return (
    <AdminProtectedPage>
      <AdminDashboardContent />
    </AdminProtectedPage>
  );
}
