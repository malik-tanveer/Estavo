export default function Overview({
  usersList,
  activeUsers,
  suspendedUsers,
  societies,
  societyApps,
  roleRequests,
  properties,
  agentsList,
  agentApps,
  totalOwners,
  totalManagers,
  totalStaff,
  totalTenants,
  activityLogs,
  fmtDate,
}) {
  return (
    <section className="admin-overview">
      <div className="dashboard-cards">
        {[
          ["Total Registered Users", usersList.length, `${activeUsers} active · ${suspendedUsers} suspended`],
          ["Active Societies", societies.length, `${societyApps.filter((a) => a.status === "pending").length} pending application(s)`],
          ["Role Change Requests", roleRequests.filter((r) => r.status === "pending").length, `${roleRequests.length} total requests`],
          ["Pending Properties", properties.filter((p) => p.approvalStatus === "pending").length, `${properties.length} total properties`],
          ["Agents & Applications", agentsList.length, `${agentApps.filter((a) => a.approvalStatus === "pending").length} pending`],
          ["Owners / Managers / Staff", `${totalOwners} / ${totalManagers} / ${totalStaff}`, `${totalTenants} tenants`],
        ].map(([title, val, sub]) => (
          <article key={title}>
            <small className="dashboard-card__tag">{title}</small>
            <h2 style={{ fontSize: 28, margin: "8px 0 6px" }}>{val}</h2>
            <p>{sub}</p>
          </article>
        ))}
      </div>

      <div className="registered-list" style={{ marginTop: 22 }}>
        <h2>Recent Platform Activities</h2>
        {activityLogs.length === 0 ? (
          <p className="muted-note">No activity logs recorded yet.</p>
        ) : (
          <div className="registered-cards">
            {activityLogs.slice(0, 10).map((log) => (
              <div key={log.id} className="registered-item">
                <div className="registered-item__top">
                  <strong>{log.action}</strong>
                  <small>{fmtDate(log.createdAt)}</small>
                </div>
                <p className="registered-item__sub">{log.description}</p>
                <small>{log.actorEmail || log.actorUid}</small>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
