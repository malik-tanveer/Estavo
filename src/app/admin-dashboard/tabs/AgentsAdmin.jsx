import {
  Edit3,
  LoaderCircle,
  PlusCircle,
  Trash2,
} from "lucide-react";

export default function AgentsAdmin({
  filteredAgents,
  agentSearch,
  setAgentSearch,
  agentStatusFilter,
  setAgentStatusFilter,
  showAgentForm,
  setShowAgentForm,
  setEditingAgentId,
  editingAgentId,
  agentForm,
  setAgentForm,
  agentRoles,
  setAgentPhotoFile,
  actionBusy,
  saveAgent,
  setSelectedAgent,
  toggleAgentStatus,
  removeAgent,
}) {
  return (
            <section className="registered-list">
              <div className="registered-list__head">
                <div>
                  <h2>Agent &amp; Team Management ({filteredAgents.length})</h2>
                  <p className="muted-note">
                    Manage team agents, explicit roles, responsibilities, and
                    account status.
                  </p>
                </div>
                <button
                  type="button"
                  className="topbar-cta"
                  onClick={() => {
                    setEditingAgentId(null);
                    setShowAgentForm((v) => !v);
                  }}
                >
                  <PlusCircle size={16} />
                  {showAgentForm ? "Close Form" : "Add Agent"}
                </button>
              </div>

              <div className="estavo-filter-bar">
                <input
                  style={{ flex: 1, minWidth: 220 }}
                  placeholder="Search agents by name, email, or role..."
                  value={agentSearch}
                  onChange={(e) => setAgentSearch(e.target.value)}
                />
                <select
                  value={agentStatusFilter}
                  onChange={(e) => setAgentStatusFilter(e.target.value)}
                >
                  <option value="all">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              {showAgentForm && (
                <form
                  className="listing-form"
                  onSubmit={saveAgent}
                  style={{
                    marginBottom: 24,
                    padding: 24,
                    border: "1px solid #e5e7eb",
                    borderRadius: 16,
                    background: "#ffffff",
                    boxShadow: "0 12px 32px rgba(15, 23, 42, 0.08)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      gap: 16,
                      marginBottom: 20,
                    }}
                  >
                    <div>
                      <h3 style={{ margin: 0, color: "#111827" }}>
                        {editingAgentId ? "Edit Agent" : "Add New Agent"}
                      </h3>
                      <p style={{ margin: "6px 0 0", color: "#6b7280", fontSize: 13 }}>
                        Enter the agent details and assign their team role.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="profile-back-link"
                      onClick={() => {
                        setShowAgentForm(false);
                        setEditingAgentId(null);
                      }}
                    >
                      Close
                    </button>
                  </div>

                  <div
                    className="profile-grid"
                    style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 18 }}
                  >
                    <label style={{ display: "grid", gap: 8, color: "#374151", fontWeight: 600 }}>
                      Full Name *
                      <input
                        required
                        placeholder="e.g. Amara Okafor"
                        value={agentForm.fullName}
                        style={{ borderRadius: 10, border: "1px solid #d1d5db", padding: "11px 12px", background: "#fff" }}
                        onChange={(e) =>
                          setAgentForm({
                            ...agentForm,
                            fullName: e.target.value,
                          })
                        }
                      />
                    </label>
                    <label style={{ display: "grid", gap: 8, color: "#374151", fontWeight: 600 }}>
                      Email *
                      <input
                        type="email"
                        required
                        placeholder="name@example.com"
                        value={agentForm.email}
                        style={{ borderRadius: 10, border: "1px solid #d1d5db", padding: "11px 12px", background: "#fff" }}
                        onChange={(e) =>
                          setAgentForm({ ...agentForm, email: e.target.value })
                        }
                      />
                    </label>
                    <label style={{ display: "grid", gap: 8, color: "#374151", fontWeight: 600 }}>
                      Phone Number *
                      <input
                        required
                        placeholder="+234 800 000 0000"
                        value={agentForm.phone}
                        style={{ borderRadius: 10, border: "1px solid #d1d5db", padding: "11px 12px", background: "#fff" }}
                        onChange={(e) =>
                          setAgentForm({ ...agentForm, phone: e.target.value })
                        }
                      />
                    </label>
                    <label style={{ display: "grid", gap: 8, color: "#374151", fontWeight: 600 }}>
                      Agent Role
                      <select
                        value={agentForm.agentRole}
                        style={{ borderRadius: 10, border: "1px solid #d1d5db", padding: "11px 12px", background: "#fff" }}
                        onChange={(e) =>
                          setAgentForm({
                            ...agentForm,
                            agentRole: e.target.value,
                          })
                        }
                      >
                        {agentRoles.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label style={{ display: "grid", gap: 8, color: "#374151", fontWeight: 600 }}>
                      Account Status
                      <select
                        value={agentForm.accountStatus}
                        style={{ borderRadius: 10, border: "1px solid #d1d5db", padding: "11px 12px", background: "#fff" }}
                        onChange={(e) =>
                          setAgentForm({
                            ...agentForm,
                            accountStatus: e.target.value,
                          })
                        }
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </label>
                    <label style={{ display: "grid", gap: 8, color: "#374151", fontWeight: 600 }}>
                      Joining Date
                      <input
                        type="date"
                        value={agentForm.joiningDate}
                        style={{ borderRadius: 10, border: "1px solid #d1d5db", padding: "11px 12px", background: "#fff" }}
                        onChange={(e) =>
                          setAgentForm({
                            ...agentForm,
                            joiningDate: e.target.value,
                          })
                        }
                      />
                    </label>
                    <label style={{ display: "grid", gap: 8, color: "#374151", fontWeight: 600 }}>
                      Profile Picture
                      <input
                        type="file"
                        accept="image/*"
                        style={{ borderRadius: 10, border: "1px solid #d1d5db", padding: "8px", background: "#fff" }}
                        onChange={(e) =>
                          setAgentPhotoFile(e.target.files?.[0] || null)
                        }
                      />
                    </label>
                  </div>
                  <label style={{ display: "grid", gap: 8, marginTop: 18, color: "#374151", fontWeight: 600 }}>
                    Responsibilities
                    <textarea
                      rows={3}
                      value={agentForm.responsibilities}
                      onChange={(e) =>
                        setAgentForm({
                          ...agentForm,
                          responsibilities: e.target.value,
                        })
                      }
                      placeholder="Describe assigned regions, specialties, or operational duties..."
                      style={{ resize: "vertical", borderRadius: 10, border: "1px solid #d1d5db", padding: "11px 12px", background: "#fff" }}
                    />
                  </label>
                  <button
                    className="account-submit"
                    disabled={actionBusy === "agent-form"}
                    style={{ marginTop: 18, background: "#111827", borderColor: "#111827", color: "#ffffff", borderRadius: 10 }}
                  >
                    {actionBusy === "agent-form" ? (
                      <LoaderCircle size={16} className="spin-icon" />
                    ) : null}
                    {editingAgentId ? "Save Agent" : "Create Agent"}
                  </button>
                </form>
              )}

              <div className="registered-cards">
                {filteredAgents.map((a) => {
                  const isActive =
                    a.accountStatus === "active" ||
                    a.approvalStatus === "approved";
                  return (
                    <article key={a.id} className="registered-item">
                      <div className="registered-item__top">
                        <span className="status-pill">
                          {isActive ? "Active" : "Inactive"}
                        </span>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="profile-back-link"
                            onClick={() => setSelectedAgent(a)}
                          >
                            Profile
                          </button>
                          <button
                            type="button"
                            className="profile-back-link"
                            onClick={() => {
                              setEditingAgentId(a.id);
                              setAgentForm({
                                fullName: a.fullName || "",
                                email: a.email || "",
                                phone: a.phone || "",
                                agentRole:
                                  a.agentRole ||
                                  a.accountRole ||
                                  "Operations Agent",
                                accountStatus: isActive ? "active" : "inactive",
                                joiningDate: a.joiningDate || "",
                                responsibilities:
                                  a.responsibilities || a.bio || "",
                              });
                              setShowAgentForm(true);
                            }}
                          >
                            <Edit3 size={12} /> Edit
                          </button>
                          <button
                            type="button"
                            className="profile-back-link"
                            onClick={() => toggleAgentStatus(a)}
                          >
                            {isActive ? "Deactivate" : "Activate"}
                          </button>
                          <button
                            type="button"
                            className="profile-back-link"
                            onClick={() => removeAgent(a)}
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                      <h3>{a.fullName}</h3>
                      <p className="registered-item__sub">
                        {a.agentRole || a.accountRole} · {a.email} · {a.phone}
                      </p>
                      {a.responsibilities && (
                        <p className="registered-item__desc">
                          {a.responsibilities}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
  );
}
