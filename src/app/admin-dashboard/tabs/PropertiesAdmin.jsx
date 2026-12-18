import { Check, X } from "lucide-react";

export default function PropertiesAdmin({
  filteredProperties,
  propFilter,
  setPropFilter,
  actionBusy,
  moderateProperty,
}) {
  return (
            <section className="registered-list">
              <div className="registered-list__head">
                <h2>Property Listings ({filteredProperties.length})</h2>
                <div className="marketplace-filters">
                  {["all", "pending", "approved", "rejected"].map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={propFilter === st ? "is-active" : ""}
                      onClick={() => setPropFilter(st)}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
              <div className="registered-cards">
                {filteredProperties.map((p) => (
                  <article key={p.id} className="registered-item">
                    <div className="registered-item__top">
                      <span className="status-pill">
                        {p.approvalStatus || p.status || "Active"}
                      </span>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="profile-back-link"
                          disabled={actionBusy === p.id}
                          onClick={() => moderateProperty(p, "approved")}
                        >
                          <Check size={13} /> Approve
                        </button>
                        <button
                          type="button"
                          className="profile-back-link"
                          disabled={actionBusy === p.id}
                          onClick={() => moderateProperty(p, "rejected")}
                        >
                          <X size={13} /> Reject
                        </button>
                      </div>
                    </div>
                    <h3>{p.name || p.title}</h3>
                    <p className="registered-item__sub">
                      {p.propertyType} · {p.city} · Owner:{" "}
                      {p.ownerName || p.ownerEmail}
                    </p>
                  </article>
                ))}
              </div>
            </section>
  );
}