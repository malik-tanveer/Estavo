import { Check, X } from "lucide-react";
import { ROLE_LABELS } from "../../../lib/rbac";

export default function RoleRequest({
  roleRequests,
  actionBusy,
  handleGlobalRoleRequest,
}) {
  return (
            <section className="registered-list">
              <h2>Platform Role Change Requests ({roleRequests.length})</h2>
              {roleRequests.length === 0 ? (
                <p className="muted-note">No role change requests submitted.</p>
              ) : (
                <div className="registered-cards">
                  {roleRequests.map((r) => (
                    <article key={r.id} className="registered-item">
                      <div className="registered-item__top">
                        <span className="status-pill">
                          {r.status || "pending"}
                        </span>
                        {r.status === "pending" && (
                          <div className="row-actions">
                            <button
                              type="button"
                              className="profile-back-link"
                              disabled={actionBusy === r.id}
                              onClick={() =>
                                handleGlobalRoleRequest(r, "approved")
                              }
                            >
                              <Check size={12} /> Approve
                            </button>
                            <button
                              type="button"
                              className="profile-back-link"
                              disabled={actionBusy === r.id}
                              onClick={() =>
                                handleGlobalRoleRequest(r, "rejected")
                              }
                            >
                              <X size={12} /> Reject
                            </button>
                          </div>
                        )}
                      </div>
                      <h3>
                        {r.userName} ({r.userEmail})
                      </h3>
                      <p className="registered-item__sub">
                        {r.societyName || "No Society"} ·{" "}
                        {ROLE_LABELS[r.currentRole] || r.currentRole} →{" "}
                        <strong>
                          {ROLE_LABELS[r.requestedRole] || r.requestedRole}
                        </strong>
                      </p>
                      <p className="registered-item__desc">{r.reason}</p>
                    </article>
                  ))}
                </div>
              )}
    </section>
  );
}