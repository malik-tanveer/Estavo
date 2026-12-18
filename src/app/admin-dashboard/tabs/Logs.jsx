export default function Logs({ activityLogs, contactMessages, inquiries, fmtDate }) {
  return (
            <div className="dashboard-workspace">
              <section className="registered-list">
                <h2>System Audit Logs ({activityLogs.length})</h2>
                <div className="registered-cards">
                  {activityLogs.map((log) => (
                    <article key={log.id} className="registered-item">
                      <div className="registered-item__top">
                        <strong>{log.action}</strong>
                        <small>{fmtDate(log.createdAt)}</small>
                      </div>
                      <p className="registered-item__sub">{log.description}</p>
                      <small>
                        Actor: {log.actorEmail || log.actorUid} (
                        {log.actorRole || "user"})
                      </small>
                    </article>
                  ))}
                </div>
              </section>

              <section className="registered-list">
                <h2>
                  Support Messages &amp; Inquiries (
                  {contactMessages.length + inquiries.length})
                </h2>
                <div className="registered-cards">
                  {contactMessages.map((m) => (
                    <article key={m.id} className="registered-item">
                      <div className="registered-item__top">
                        <strong>{m.subject}</strong>
                        <small>{m.email}</small>
                      </div>
                      <p className="registered-item__desc">{m.message}</p>
                    </article>
                  ))}
                </div>
              </section>
            </div>
  );
}