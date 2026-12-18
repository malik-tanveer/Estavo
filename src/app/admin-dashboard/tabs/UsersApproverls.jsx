import {
  Check,
  Edit3,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { ROLE_LABELS } from "../../../lib/rbac";

export default function UsersApproverls({
  filteredUsers,
  userSearch,
  setUserSearch,
  userRoleFilter,
  setUserRoleFilter,
  actionBusy,
  user,
  setSelectedUser,
  setEditingUser,
  setUserEditForm,
  handleApproveUser,
  handleHirePion,
  handleToggleUserStatus,
  handleDeleteUser,
}) {
  return (
    <section className="registered-list">
      <div className="registered-list__head">
        <h2>User Management ({filteredUsers.length})</h2>
      </div>
      <div className="estavo-filter-bar">
        <div style={{ position: "relative", flex: 1, minWidth: 220 }}>
          <Search
            size={15}
            style={{
              position: "absolute",
              left: 12,
              top: 13,
              opacity: 0.6,
            }}
          />
          <input
            style={{ paddingLeft: 34, width: "100%" }}
            placeholder="Search by name or email..."
            value={userSearch}
            onChange={(e) => setUserSearch(e.target.value)}
          />
        </div>
        <select
          value={userRoleFilter}
          onChange={(e) => setUserRoleFilter(e.target.value)}
        >
          <option value="all">All Roles</option>
          <option value="owner">Owner / Seller</option>
          <option value="buyer">Buyer</option>
          <option value="tenant">Tenant</option>
          <option value="property_manager">Property Manager</option>
          <option value="maintenance_staff">Maintenance Staff</option>
          <option value="agent">Agent / Broker</option>
          <option value="pion">Operations PION</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email &amp; Phone</th>
              <th>Role &amp; Society</th>
              <th>Portal Approval</th>
              <th>Account</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((u) => {
              const suspended =
                u.accountStatus === "suspended" ||
                u.approvalStatus === "suspended";
              const approval = u.approvalStatus || "pending";
              return (
                <tr key={u.id}>
                  <td>
                    <strong>{u.name || "Unnamed"}</strong>
                  </td>
                  <td>
                    {u.email}
                    <br />
                    <small>{u.phone || "No phone"}</small>
                  </td>
                  <td>
                    {ROLE_LABELS[u.role] || u.role || "owner"}
                    <br />
                    <small>
                      {u.societyVerified
                        ? `Society: ${u.societyName || "Malir"}`
                        : "Code Pending"}
                    </small>
                  </td>
                  <td>
                    <span className={`status-pill status-pill--${approval}`}>
                      {approval}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`status-pill status-pill--${suspended ? "suspended" : "approved"}`}
                    >
                      {suspended ? "suspended" : "active"}
                    </span>
                  </td>
                  <td className="row-actions">
                    <button
                      type="button"
                      className="profile-back-link"
                      onClick={() => setSelectedUser(u)}
                    >
                      Details
                    </button>
                    {approval !== "approved" && (
                      <button
                        type="button"
                        className="profile-back-link"
                        disabled={actionBusy === u.id}
                        onClick={() => handleApproveUser(u, "approved")}
                      >
                        <Check size={12} /> Approve
                      </button>
                    )}
                    {approval !== "rejected" &&
                      u.role !== "admin" &&
                      u.role !== "super_admin" && (
                        <button
                          type="button"
                          className="profile-back-link"
                          disabled={actionBusy === u.id}
                          onClick={() => handleApproveUser(u, "rejected")}
                        >
                          <X size={12} /> Reject
                        </button>
                      )}
                    {u.role !== "admin" && u.role !== "super_admin" && (
                      <button
                        type="button"
                        className="profile-back-link"
                        disabled={actionBusy === u.id}
                        onClick={() => handleHirePion(u)}
                      >
                        {u.role === "pion" ? "Remove PION" : "Hire as PION"}
                      </button>
                    )}
                    <button
                      type="button"
                      className="profile-back-link"
                      onClick={() => {
                        setEditingUser(u);
                        setUserEditForm({
                          name: u.name || "",
                          phone: u.phone || "",
                          role: u.role || "owner",
                          city: u.city || "",
                        });
                      }}
                    >
                      <Edit3 size={12} /> Edit
                    </button>
                    <button
                      type="button"
                      className="profile-back-link"
                      disabled={actionBusy === u.id}
                      onClick={() => handleToggleUserStatus(u)}
                    >
                      {suspended ? "Activate" : "Suspend"}
                    </button>
                    {u.id !== user?.uid && (
                      <button
                        type="button"
                        className="profile-back-link"
                        disabled={actionBusy === u.id}
                        onClick={() => handleDeleteUser(u)}
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
