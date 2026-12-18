import { BadgeCheck, Building2, Check, Edit3, Globe, Home, Mail, PlusCircle, UserRound, X } from "lucide-react";

export default function Societies({
  societies,
  societyApps,
  editingSociety,
  setEditingSociety,
  newSocietyForm,
  setNewSocietyForm,
  actionBusy,
  handleCreateSociety,
  handleModerateSocietyApp,
}) {
  return (
            <div style={{ display: "grid", gap: 22 }}>
              <section
                className="registered-list"
                style={{
                  overflow: "hidden",
                  border: "1px solid rgba(124,58,237,.18)",
                  background:
                    "linear-gradient(145deg, rgba(255,255,255,.98), rgba(248,250,255,.96))",
                  boxShadow: "0 22px 60px rgba(79,70,229,.12)",
                }}
              >
                <div
                  style={{
                    margin: "-22px -22px 24px",
                    padding: "24px 26px",
                  }}
                >
                  <div
                    className="registered-list__head"
                    style={{ alignItems: "center" }}
                  >
                    <div>
                      <h2 style={{ margin: "5px 0 0", fontSize: 24 }}>
                        {editingSociety
                          ? "Polish Society Details"
                          : "Create a New Society"}
                      </h2>
                      <p
                        style={{
                          margin: "6px 0 0",
                          opacity: 0.82,
                          fontSize: 13,
                        }}
                      >
                        {editingSociety
                          ? "Update the community profile below."
                          : "Add a vibrant new community to the platform."}
                      </p>
                    </div>
                    {editingSociety && (
                      <button
                        type="button"
                        className="profile-back-link"
                        style={{
                          borderColor: "rgba(255,255,255,.5)",
                          background: "rgba(255,255,255,.14)",
                        }}
                        onClick={() => {
                          setEditingSociety(null);
                          setNewSocietyForm({
                            name: "",
                            code: "",
                            city: "",
                            address: "",
                            contactEmail: "",
                            contactPhone: "",
                          });
                        }}
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                </div>
                <form className="listing-form" onSubmit={handleCreateSociety}>
                  <div className="profile-grid" style={{ gap: 18 }}>
                    {[
                      {
                        key: "name",
                        label: "Society Name",
                        placeholder: "e.g. Malir Garden",
                        icon: Building2,
                        required: true,
                        type: "text",
                      },
                      {
                        key: "code",
                        label: "Society Code",
                        placeholder: "e.g. MALIR-2026",
                        icon: BadgeCheck,
                        required: true,
                        type: "text",
                      },
                      {
                        key: "city",
                        label: "City",
                        placeholder: "e.g. Karachi",
                        icon: Globe,
                        required: true,
                        type: "text",
                      },
                      {
                        key: "address",
                        label: "Full Address",
                        placeholder: "Enter the complete address",
                        icon: Home,
                        required: false,
                        type: "text",
                      },
                      {
                        key: "contactEmail",
                        label: "Contact Email",
                        placeholder: "society@example.com",
                        icon: Mail,
                        required: false,
                        type: "email",
                      },
                      {
                        key: "contactPhone",
                        label: "Contact Number",
                        placeholder: "e.g. +92 300 1234567",
                        icon: UserRound,
                        required: false,
                        type: "tel",
                      },
                    ].map((field) => {
                      const Icon = field.icon;
                      return (
                        <label
                          key={field.key}
                          style={{ gap: 8, color: "#312e81", fontWeight: 750 }}
                        >
                          <span
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 7,
                              paddingBottom: 4,
                            }}
                          >
                            <Icon size={15} style={{ color: "#7c3aed" }} />{" "}
                            {field.label}
                          </span>
                          <span
                            style={{ position: "relative", display: "block" }}
                          >
                            <input
                              required={field.required}
                              type={field.type}
                              value={newSocietyForm[field.key]}
                              onChange={(e) =>
                                setNewSocietyForm({
                                  ...newSocietyForm,
                                  [field.key]: e.target.value,
                                })
                              }
                              placeholder={field.placeholder}
                              style={{
                                width: "100%",
                                minHeight: 48,
                                padding: "12px 14px",
                                border: "1.5px solid #ddd6fe",
                                borderRadius: 14,
                                background: "rgba(255,255,255,.92)",
                                color: "#1e1b4b",
                                fontWeight: 600,
                                boxShadow: "0 8px 24px rgba(99,102,241,.08)",
                                outline: "none",
                                transition: "all .2s ease",
                              }}
                            />
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 16,
                      marginTop: 22,
                    }}
                  >
                    <small style={{ color: "#64748b" }}>
                      Fields marked required must be completed.
                    </small>
                    <button
                      className="account-submit"
                      disabled={actionBusy === "create-society"}
                      style={{
                        minWidth: 190,
                        justifyContent: "center",
                        background:
                          "linear-gradient(100deg,#4f46e5,#7c3aed,#ec4899)",
                        boxShadow: "0 12px 28px rgba(124,58,237,.28)",
                      }}
                    >
                      {editingSociety ? (
                        <Edit3 size={16} />
                      ) : (
                        <PlusCircle size={16} />
                      )}
                      {editingSociety
                        ? "Save Society Changes"
                        : "Launch Society"}
                    </button>
                  </div>
                </form>
              </section>

              <section className="registered-list">
                <h2>
                  Society Registration Applications ({societyApps.length})
                </h2>
                {societyApps.length === 0 ? (
                  <p className="muted-note">
                    No society registration applications yet.
                  </p>
                ) : (
                  <div className="registered-cards">
                    {societyApps.map((app) => (
                      <article key={app.id} className="registered-item">
                        <div className="registered-item__top">
                          <span className="status-pill">
                            {app.status || "pending"}
                          </span>
                          {app.status === "pending" && (
                            <div className="row-actions">
                              <button
                                type="button"
                                className="profile-back-link"
                                disabled={actionBusy === app.id}
                                onClick={() =>
                                  handleModerateSocietyApp(app, "approved")
                                }
                              >
                                <Check size={12} /> Approve Society
                              </button>
                              <button
                                type="button"
                                className="profile-back-link"
                                disabled={actionBusy === app.id}
                                onClick={() =>
                                  handleModerateSocietyApp(app, "rejected")
                                }
                              >
                                <X size={12} /> Reject
                              </button>
                            </div>
                          )}
                        </div>
                        <h3>
                          {app.societyName} ({app.city})
                        </h3>
                        <p className="registered-item__sub">
                          Applicant: {app.applicantName} ({app.applicantEmail})
                          · Code:{" "}
                          {app.generatedCode || app.preferredCode || "Auto"}
                        </p>
                        <p className="registered-item__desc">
                          {app.description}
                        </p>
                      </article>
                    ))}
                  </div>
                )}
              </section>

              <section className="registered-list">
                <h2>Active Societies ({societies.length})</h2>
                <div className="registered-cards">
                  {societies.map((s) => (
                    <article key={s.id} className="registered-item">
                      <div className="registered-item__top">
                        <span className="status-pill">
                          {s.status || "active"}
                        </span>
                        <div className="row-actions">
                          <strong>Code: {s.code}</strong>
                          <button
                            type="button"
                            className="profile-back-link"
                            onClick={() => {
                              setEditingSociety(s);
                              setNewSocietyForm({
                                name: s.name || "",
                                code: s.code || "",
                                city: s.city || "",
                                address: s.address || "",
                                contactEmail: s.contactEmail || "",
                                contactPhone: s.contactPhone || "",
                              });
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                          >
                            <Edit3 size={12} /> Edit
                          </button>
                        </div>
                      </div>
                      <h3>{s.name}</h3>
                      <p className="registered-item__sub">
                        {s.city} · {s.address}
                      </p>
                      {(s.contactEmail || s.contactPhone) && (
                        <p className="registered-item__desc">
                          {s.contactEmail}
                          {s.contactEmail && s.contactPhone ? " · " : ""}
                          {s.contactPhone}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              </section>
            </div>
  );
}